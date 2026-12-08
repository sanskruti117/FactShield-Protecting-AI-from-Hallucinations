import math
import re
import numpy as np
import logging
from typing import List, Dict, Any, Optional
from app.services.embedding_service import get_embedding, compute_similarity
from app.services.wiki_service import search_wikipedia_passages, search_wikipedia_parallel
from app.services.nlp_utils import (
    tokenize,
    stem_basic,
    extract_proper_entities,
    extract_years,
    normalize_text,
    analyze_question_intent,
    ACRONYM_EXPANSIONS,
)

logger = logging.getLogger("factshield.rag")

# Baseline Authoritative Reference Corpus (combined with dynamic web/Wikipedia sources)
STATIC_REFERENCE_CORPUS = [
    {
        "sourceName": "Wikipedia: Alexander Graham Bell",
        "sourceUrl": "https://en.wikipedia.org/wiki/Alexander_Graham_Bell",
        "title": "Alexander Graham Bell",
        "snippet": "Alexander Graham Bell was granted the official U.S. Patent No. 174,465 for the telephone in 1876.",
        "source_reliability": 0.90
    },
    {
        "sourceName": "US Patent Records",
        "sourceUrl": "https://www.uspto.gov",
        "title": "USPTO Patent Archive",
        "snippet": "The United States Patent and Trademark Office granted Patent 174,465 to Alexander Graham Bell on March 7, 1876.",
        "source_reliability": 0.95
    },
    {
        "sourceName": "NASA Solar System Exploration",
        "sourceUrl": "https://solarsystem.nasa.gov",
        "title": "Mars Exploration",
        "snippet": "Mars is the fourth planet from the Sun and possesses two small natural satellites named Phobos and Deimos.",
        "source_reliability": 0.95
    },
    {
        "sourceName": "NASA History Division",
        "sourceUrl": "https://history.nasa.gov",
        "title": "Apollo Program History",
        "snippet": "No human astronaut crew has ever landed on Mars. The Apollo program targeted the Moon, and Apollo 17 in 1972 was the final Apollo mission.",
        "source_reliability": 0.95
    },
    {
        "sourceName": "Australian Government Portal",
        "sourceUrl": "https://www.australia.gov.au",
        "title": "Australian Capital Territory",
        "snippet": "The capital of Australia is Canberra, selected in 1908 as a compromise between Sydney and Melbourne.",
        "source_reliability": 0.95
    },
    {
        "sourceName": "Wikipedia: Microsoft",
        "sourceUrl": "https://en.wikipedia.org/wiki/Microsoft",
        "title": "Microsoft",
        "snippet": "Microsoft Corporation was founded by Bill Gates and Paul Allen on April 4, 1975, in Albuquerque, New Mexico.",
        "source_reliability": 0.90
    },
    {
        "sourceName": "Wikipedia: Water",
        "sourceUrl": "https://en.wikipedia.org/wiki/Water",
        "title": "Water",
        "snippet": "Water is an inorganic compound with the chemical formula H2O, composed of two hydrogen atoms and one oxygen atom.",
        "source_reliability": 0.92
    },
    {
        "sourceName": "IETF RFC 9293 / Wikipedia: Transmission Control Protocol",
        "sourceUrl": "https://en.wikipedia.org/wiki/Transmission_Control_Protocol",
        "title": "Transmission Control Protocol",
        "snippet": "Transmission Control Protocol (TCP) is a connection-oriented transport layer protocol that provides reliable, ordered, and error-checked delivery of data using acknowledgments and retransmission.",
        "source_reliability": 0.94
    },
    {
        "sourceName": "IETF RFC 768 / Wikipedia: User Datagram Protocol",
        "sourceUrl": "https://en.wikipedia.org/wiki/User_Datagram_Protocol",
        "title": "User Datagram Protocol",
        "snippet": "User Datagram Protocol (UDP) is a connectionless transport layer protocol that sends datagrams with minimal overhead and no guarantee of delivery, ordering, or error recovery.",
        "source_reliability": 0.94
    },
    {
        "sourceName": "RFC 9293 & RFC 768 Comparison",
        "sourceUrl": "https://en.wikipedia.org/wiki/Transport_layer",
        "title": "TCP vs UDP Reliability",
        "snippet": "TCP is more reliable than UDP because TCP establishes a connection and guarantees ordered delivery via acknowledgments and retransmissions, whereas UDP is faster with lower latency but unreliable.",
        "source_reliability": 0.94
    }
]

TRUSTED_KNOWLEDGE_BASE = STATIC_REFERENCE_CORPUS

_PRONOUN_START_RE = re.compile(r"^(he|she|it|they|this|that|the company|the organization|the device)\b", re.I)


def expand_acronyms_in_query(query: str) -> List[str]:
    """Expands technical acronyms and splits multi-topic queries for cleaner Wikipedia retrieval."""
    intent_info = analyze_question_intent(query)
    paired = intent_info.get("paired_topics", [])
    queries: List[str] = []

    if paired:
        for topic in paired:
            expanded = ACRONYM_EXPANSIONS.get(topic.lower(), topic)
            queries.append(expanded)
    else:
        tokens = tokenize(query, remove_stopwords=True)
        expanded_tokens = [ACRONYM_EXPANSIONS.get(t.lower(), t) for t in tokens]
        if expanded_tokens != tokens:
            queries.append(" ".join(expanded_tokens))
        queries.append(query)

    return queries


def compute_bm25_scores(query: str, documents: List[str], k1: float = 1.5, b: float = 0.75) -> List[float]:
    """
    Computes normalized BM25Okapi lexical relevance scores for a query against candidate passages.
    """
    if not documents:
        return []

    query_tokens = [stem_basic(t) for t in tokenize(query, remove_stopwords=True)]
    if not query_tokens:
        query_tokens = tokenize(query, remove_stopwords=False)
    if not query_tokens:
        return [0.0] * len(documents)

    doc_tokens_list = [[stem_basic(t) for t in tokenize(doc, remove_stopwords=True)] for doc in documents]
    n_docs = len(doc_tokens_list)
    avgdl = max(sum(len(d) for d in doc_tokens_list) / max(1, n_docs), 1.0)

    df: Dict[str, int] = {}
    for d_toks in doc_tokens_list:
        for term in set(d_toks):
            df[term] = df.get(term, 0) + 1

    raw_scores: List[float] = []
    for d_toks in doc_tokens_list:
        dl = max(len(d_toks), 1)
        tf_map: Dict[str, int] = {}
        for t in d_toks:
            tf_map[t] = tf_map.get(t, 0) + 1

        score = 0.0
        for qt in set(query_tokens):
            if qt not in tf_map:
                continue
            freq = tf_map[qt]
            n_q = df.get(qt, 0)
            idf = math.log(1.0 + (n_docs - n_q + 0.5) / (n_q + 0.5))
            denom = freq + k1 * (1.0 - b + b * (dl / avgdl))
            score += idf * ((freq * (k1 + 1.0)) / denom)
        raw_scores.append(score)

    max_s = max(raw_scores) if raw_scores else 0.0
    if max_s <= 0:
        return [0.0] * len(documents)
    return [round(min(1.0, (s / max(max_s, 3.5)) * 0.85 + (0.15 if s == max_s and s > 1.0 else 0.0)), 4) for s in raw_scores]


def _build_retrieval_query(claim_text: str, query_context: str = "") -> str:
    """
    Constructs an effective retrieval query using the claim text and enriching
    with original question context when the claim has pronouns or is concise.
    """
    c_clean = normalize_text(claim_text)
    q_clean = normalize_text(query_context)
    if not q_clean:
        return c_clean

    q_entities = extract_proper_entities(q_clean)
    c_tokens = set(tokenize(c_clean))
    q_tokens = set(tokenize(q_clean))

    needs_context = bool(_PRONOUN_START_RE.match(c_clean)) or len(c_tokens) < 5 or not (c_tokens & q_tokens)
    if needs_context:
        context_prefix = " ".join(q_entities) if q_entities else " ".join(tokenize(q_clean)[:4])
        if context_prefix and context_prefix.lower() not in c_clean.lower():
            return f"{context_prefix} {c_clean}".strip()
    return c_clean


def _entity_alignment(claim_text: str, doc_text: str, doc_title: str = "", query_context: str = "") -> float:
    """Measures overlap of proper entities, years, and key subject tokens."""
    combined_doc = f"{doc_title} {doc_text}"
    doc_low = normalize_text(combined_doc).lower()
    doc_tokens = set(tokenize(combined_doc))
    doc_stems = {stem_basic(t) for t in doc_tokens}

    claim_entities = extract_proper_entities(claim_text)
    if not claim_entities and query_context:
        claim_entities = extract_proper_entities(query_context)

    claim_tokens = tokenize(claim_text)
    if not claim_tokens:
        return 0.0

    token_hits = sum(1 for t in claim_tokens if t in doc_tokens or stem_basic(t) in doc_stems)
    token_cov = token_hits / len(claim_tokens)

    claim_years = extract_years(claim_text)
    year_bonus = 0.0
    if claim_years:
        doc_years = set(extract_years(combined_doc))
        year_bonus = 0.15 if (set(claim_years) & doc_years) else 0.0

    if claim_entities:
        ent_hits = sum(1 for ent in claim_entities if ent.lower() in doc_low or any(p.lower() in doc_low for p in ent.split()))
        ent_cov = ent_hits / len(claim_entities)
        return round(min(1.0, 0.55 * ent_cov + 0.45 * token_cov + year_bonus), 4)

    return round(min(1.0, token_cov + year_bonus), 4)


def retrieve_evidence_for_query(query_text: str, max_articles: int = 3) -> List[Dict[str, Any]]:
    """
    Fast multi-topic retrieval for a user question (runs parallel Wikipedia search once
    with acronym expansion + static authoritative references).
    """
    expanded_queries = expand_acronyms_in_query(query_text)
    wiki_passages = search_wikipedia_parallel(expanded_queries, max_articles_per_query=max_articles)

    combined: List[Dict[str, Any]] = []
    seen = set()

    # Check static authoritative corpus first for high-alignment baseline facts
    for static_item in STATIC_REFERENCE_CORPUS:
        if _entity_alignment(query_text, static_item["snippet"], static_item.get("title", ""), query_text) >= 0.25:
            key = static_item["snippet"].lower()
            if key not in seen:
                seen.add(key)
                combined.append(static_item)

    for p in wiki_passages:
        key = p["snippet"].lower()
        if key not in seen:
            seen.add(key)
            combined.append(p)

    return combined[:15]


def perform_dynamic_rag(
    claim_text: str,
    query_context: str = "",
    max_articles: int = 2,
    pre_fetched_passages: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Executes Hybrid Dynamic RAG for an individual claim:
    1. Reuses pre-fetched question passages when aligned (for speed), fetching fresh Wikipedia
       evidence only when needed.
    2. Scores candidates using BM25 lexical retrieval + Dense semantic embeddings (FAISS/cosine) + Entity alignment.
    3. Rejects irrelevant documents and preserves source URLs and top evidence references.
    """
    retrieval_query = _build_retrieval_query(claim_text, query_context)
    dynamic_passages: List[Dict[str, Any]] = []
    seen_corpus = set()

    # Reuse pre-fetched passages if they already cover key claim tokens
    if pre_fetched_passages:
        for p in pre_fetched_passages:
            key = p["snippet"].lower()
            if key not in seen_corpus:
                dynamic_passages.append(p)
                seen_corpus.add(key)

    has_strong_prefetched = any(
        _entity_alignment(claim_text, p["snippet"], p.get("title", ""), query_context) >= 0.45
        for p in dynamic_passages
    )

    if not has_strong_prefetched:
        fetched = search_wikipedia_passages(retrieval_query, max_articles=max_articles)
        for p in fetched:
            key = p["snippet"].lower()
            if key not in seen_corpus:
                dynamic_passages.append(p)
                seen_corpus.add(key)

    corpus: List[Dict[str, Any]] = list(dynamic_passages)
    for static_item in STATIC_REFERENCE_CORPUS:
        key = static_item["snippet"].lower()
        if key not in seen_corpus:
            if not dynamic_passages or _entity_alignment(retrieval_query, static_item["snippet"], static_item.get("title", ""), query_context) >= 0.22:
                corpus.append(static_item)
                seen_corpus.add(key)

    if not corpus:
        return {
            "evidence_found": False,
            "snippet": "Insufficient reliable evidence was found to confidently verify this claim.",
            "sourceName": "Dynamic RAG Index",
            "sourceUrl": "https://en.wikipedia.org",
            "similarity": 0.0,
            "bm25_score": 0.0,
            "hybrid_score": 0.0,
            "entity_alignment": 0.0,
            "source_reliability": 0.70,
            "top_evidences": []
        }

    doc_texts = [item["snippet"] for item in corpus]
    bm25_scores = compute_bm25_scores(retrieval_query, doc_texts)

    passage_embeddings = [get_embedding(text) for text in doc_texts]
    claim_emb = get_embedding(retrieval_query)
    semantic_scores = [0.0] * len(corpus)

    try:
        import faiss
        dim = len(claim_emb)
        faiss_index = faiss.IndexFlatIP(dim)
        mat = np.array(passage_embeddings, dtype=np.float32)
        faiss.normalize_L2(mat)
        faiss_index.add(mat)

        query_mat = np.array([claim_emb], dtype=np.float32)
        faiss.normalize_L2(query_mat)

        D, I = faiss_index.search(query_mat, k=len(corpus))
        if I is not None and len(I[0]) > 0:
            for rank_idx, doc_idx in enumerate(I[0]):
                if doc_idx >= 0:
                    semantic_scores[doc_idx] = max(0.0, float(D[0][rank_idx]))
    except Exception as e:
        logger.debug(f"FAISS search fallback to cosine similarity: {e}")
        for idx in range(len(corpus)):
            semantic_scores[idx] = compute_similarity(claim_emb, passage_embeddings[idx])

    ranked_candidates = []
    for idx, item in enumerate(corpus):
        sem = round(float(semantic_scores[idx]), 4)
        bm25 = round(float(bm25_scores[idx]), 4)
        ent_align = _entity_alignment(claim_text, item["snippet"], item.get("title", ""), query_context)
        hybrid = round((0.40 * sem) + (0.40 * bm25) + (0.20 * ent_align), 4)

        is_relevant_doc = (ent_align >= 0.28 and (sem >= 0.24 or bm25 >= 0.22)) or (hybrid >= 0.45 and ent_align >= 0.20)
        ranked_candidates.append({
            **item,
            "similarity": round(sem, 2),
            "bm25_score": round(bm25, 2),
            "entity_alignment": round(ent_align, 2),
            "hybrid_score": round(hybrid, 2),
            "is_relevant_doc": is_relevant_doc
        })

    ranked_candidates.sort(key=lambda x: x["hybrid_score"], reverse=True)
    relevant_candidates = [c for c in ranked_candidates if c["is_relevant_doc"]]

    if not relevant_candidates:
        best_candidate = ranked_candidates[0]
        return {
            "evidence_found": False,
            "snippet": "Insufficient reliable evidence was found to confidently verify this claim.",
            "sourceName": best_candidate.get("sourceName", "Dynamic RAG Index"),
            "sourceUrl": best_candidate.get("sourceUrl", "https://en.wikipedia.org"),
            "similarity": best_candidate["similarity"],
            "bm25_score": best_candidate["bm25_score"],
            "entity_alignment": best_candidate["entity_alignment"],
            "hybrid_score": best_candidate["hybrid_score"],
            "source_reliability": best_candidate.get("source_reliability", 0.75),
            "top_evidences": []
        }

    best = relevant_candidates[0]
    return {
        "evidence_found": True,
        "snippet": best["snippet"],
        "sourceName": best.get("sourceName", "Wikipedia"),
        "sourceUrl": best.get("sourceUrl", "https://en.wikipedia.org"),
        "similarity": best["similarity"],
        "bm25_score": best["bm25_score"],
        "entity_alignment": best["entity_alignment"],
        "hybrid_score": best["hybrid_score"],
        "source_reliability": best.get("source_reliability", 0.88),
        "top_evidences": relevant_candidates[:5]
    }
