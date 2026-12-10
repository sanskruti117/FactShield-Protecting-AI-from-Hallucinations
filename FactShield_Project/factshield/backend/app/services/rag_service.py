import numpy as np
import logging
from typing import List, Dict, Any
from app.services.embedding_service import get_embedding, compute_similarity
from app.services.wiki_service import search_wikipedia_passages

logger = logging.getLogger("factshield.rag")

# Baseline Reference Corpus
STATIC_REFERENCE_CORPUS = [
    {
        "sourceName": "Wikipedia: Alexander Graham Bell",
        "sourceUrl": "https://en.wikipedia.org/wiki/Alexander_Graham_Bell",
        "title": "Alexander Graham Bell",
        "snippet": "Alexander Graham Bell was granted the official U.S. Patent No. 174,465 for the telephone in 1876.",
        "source_reliability": 0.85
    },
    {
        "sourceName": "US Patent Records",
        "sourceUrl": "https://www.uspto.gov",
        "title": "USPTO Patent Archive",
        "snippet": "The United States Patent and Trademark Office granted Patent 174,465 to Bell on March 7, 1876.",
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
        "sourceUrl": "https://australia.gov.au",
        "title": "Australian Capital Territory",
        "snippet": "The capital of Australia is Canberra, selected in 1908 as a compromise between Sydney and Melbourne.",
        "source_reliability": 0.95
    }
]

TRUSTED_KNOWLEDGE_BASE = STATIC_REFERENCE_CORPUS

def perform_dynamic_rag(claim_text: str, query_context: str = "") -> Dict[str, Any]:
    """
    Executes Dynamic RAG for ANY claim:
    1. Queries Wikipedia REST API for real-time evidence matching the claim.
    2. Constructs a temporary FAISS vector index of retrieved passages.
    3. Searches the vector index using claim embeddings.
    4. Returns top evidence passage, similarity score, and source metadata.
    """
    search_term = claim_text if len(claim_text) < 60 else query_context or claim_text
    dynamic_passages = search_wikipedia_passages(search_term, max_articles=3)

    corpus = dynamic_passages if dynamic_passages else STATIC_REFERENCE_CORPUS

    if not corpus:
        return {
            "evidence_found": False,
            "snippet": "Insufficient reliable evidence was found to confidently verify this claim.",
            "sourceName": "Dynamic RAG Index",
            "sourceUrl": "https://en.wikipedia.org",
            "similarity": 0.0,
            "source_reliability": 0.70
        }

    passage_embeddings = []
    for item in corpus:
        passage_embeddings.append(get_embedding(item["snippet"]))

    claim_emb = get_embedding(claim_text)
    best_item = corpus[0]
    best_score = 0.0

    try:
        import faiss
        dim = 384
        faiss_index = faiss.IndexFlatIP(dim)
        mat = np.array(passage_embeddings, dtype=np.float32)
        faiss.normalize_L2(mat)
        faiss_index.add(mat)

        query_mat = np.array([claim_emb], dtype=np.float32)
        faiss.normalize_L2(query_mat)

        D, I = faiss_index.search(query_mat, k=min(3, len(corpus)))

        if I is not None and len(I[0]) > 0 and I[0][0] >= 0:
            best_idx = I[0][0]
            best_score = float(D[0][0])
            best_item = corpus[best_idx]
    except Exception as e:
        logger.debug(f"FAISS temporary index search fallback: {e}")
        for idx, item in enumerate(corpus):
            sim = compute_similarity(claim_emb, passage_embeddings[idx])
            if sim > best_score:
                best_score = sim
                best_item = item

    if best_score < 0.35:
        return {
            "evidence_found": False,
            "snippet": "Insufficient reliable evidence was found to confidently verify this claim.",
            "sourceName": best_item.get("sourceName", "Wikipedia"),
            "sourceUrl": best_item.get("sourceUrl", "https://en.wikipedia.org"),
            "similarity": round(best_score, 2),
            "source_reliability": best_item.get("source_reliability", 0.85)
        }

    return {
        "evidence_found": True,
        "snippet": best_item["snippet"],
        "sourceName": best_item.get("sourceName", "Wikipedia"),
        "sourceUrl": best_item.get("sourceUrl", "https://en.wikipedia.org"),
        "similarity": round(best_score, 2),
        "source_reliability": best_item.get("source_reliability", 0.85)
    }
