import re
from typing import List, Dict, Any, Optional
from app.services.nlp_utils import tokenize, extract_proper_entities, normalize_text, lexical_overlap

_INTRO_META_PATTERNS = [
    r"^(sure|certainly|of course|here is|here are|let me|allow me|thank you|great question|good question)\b",
    r"^(in summary|to summarize|in conclusion|overall|to conclude|hope this helps|let me know)\b",
    r"^(according to my knowledge|as an ai|as a language model|i cannot verify|unable to verify)\b",
]

_OPINION_PATTERNS = [
    r"\b(i think|i believe|i feel|in my opinion|in my view|personally|arguably|seemingly)\b",
    r"\b(amazing|wonderful|awesome|terrible|horrible|fantastic|best ever|worst ever|fascinating|interesting|beautiful)\b",
    r"\b(should|ought to|must be great|everyone knows)\b",
]

_VERB_HINT_RE = re.compile(
    r"\b(is|are|was|were|has|have|had|founded|invented|created|established|discovered|built|"
    r"located|headquartered|granted|conducted|landed|plans|became|contains|composed|causes|produces)\b",
    re.I
)

_PRONOUN_LEAD_RE = re.compile(r"^(He|She|It|They)\b")


def _is_intro_or_meta(sentence: str) -> bool:
    low = sentence.strip().lower()
    return any(re.search(pat, low) for pat in _INTRO_META_PATTERNS)


def _is_opinion(sentence: str) -> bool:
    low = sentence.strip().lower()
    if any(re.search(pat, low) for pat in _OPINION_PATTERNS):
        # Allow if it is an attributed factual report like "Historians believe..."
        if re.match(r"^(historians|scientists|researchers|experts)\b", low):
            return False
        return True
    return False


def _split_sentences_safe(text: str) -> List[str]:
    protected = re.sub(r"\b(U\.S|U\.K|Dr|Mr|Mrs|Ms|Inc|Corp|Ltd|No|St|vs|etc)\.", r"\1<DOT>", text)
    raw = re.split(r"(?<=[.!?])\s+", protected.strip())
    return [s.replace("<DOT>", ".").strip() for s in raw if s.strip()]


def _split_compound_clauses(sentence: str) -> List[str]:
    """Splits compound independent clauses on ';' or ', and ' without breaking entity lists."""
    clauses: List[str] = []
    for semi_part in sentence.split(";"):
        part = semi_part.strip()
        if not part:
            continue
        # Split on ", and " only when both sides appear to be full clauses containing a verb
        and_match = re.split(r",\s+and\s+", part, maxsplit=1)
        if len(and_match) == 2 and _VERB_HINT_RE.search(and_match[0]) and _VERB_HINT_RE.search(and_match[1]):
            clauses.extend([and_match[0].strip(), and_match[1].strip()])
        else:
            clauses.append(part)
    return clauses


def _is_duplicate_claim(candidate: str, existing_claims: List[str]) -> bool:
    c_norm = re.sub(r"[^a-z0-9\s]", "", candidate.lower()).strip()
    c_toks = set(tokenize(candidate))
    for ex in existing_claims:
        ex_norm = re.sub(r"[^a-z0-9\s]", "", ex.lower()).strip()
        if c_norm == ex_norm:
            return True
        ex_toks = set(tokenize(ex))
        if c_toks and ex_toks:
            jaccard = len(c_toks & ex_toks) / len(c_toks | ex_toks)
            if jaccard >= 0.85:
                return True
    return False


def extract_claims(text: str, question: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Deconstructs LLM response text into atomic, independently verifiable factual claims.
    Filters out introductory/meta sentences, subjective opinions, duplicates, and irrelevant
    filler statements while preserving coreference context.

    Returns structured list of claim objects:
    [
        {"claim_id": 1, "text": "...", "type": "factual"},
        ...
    ]
    """
    if not text or not text.strip():
        return []

    # Clean bullet points, markdown bolding, and list numbers
    cleaned_text = re.sub(r"^\s*[\*\-\•\d+\.]\s*", "", text, flags=re.MULTILINE)
    cleaned_text = re.sub(r"\*\*(.*?)\*\*", r"\1", cleaned_text)
    cleaned_text = normalize_text(cleaned_text)

    raw_sentences = _split_sentences_safe(cleaned_text)

    candidate_claims: List[str] = []
    last_subject: Optional[str] = None

    for s in raw_sentences:
        if _is_intro_or_meta(s) or _is_opinion(s):
            continue

        for clause in _split_compound_clauses(s):
            c_clean = clause.strip()
            if len(c_clean) < 12:
                continue
            if _is_intro_or_meta(c_clean) or _is_opinion(c_clean):
                continue

            # Track primary proper noun subject for lightweight pronoun context resolution
            entities = extract_proper_entities(c_clean)
            if entities and not _PRONOUN_LEAD_RE.match(c_clean):
                last_subject = entities[0]
            elif _PRONOUN_LEAD_RE.match(c_clean) and last_subject:
                # Resolve leading pronoun so each extracted claim is independently verifiable
                c_clean = _PRONOUN_LEAD_RE.sub(last_subject, c_clean, count=1)

            if not c_clean.endswith((".", "!", "?")):
                c_clean = f"{c_clean}."

            if not _is_duplicate_claim(c_clean, candidate_claims):
                candidate_claims.append(c_clean)

    # Filter out irrelevant filler statements only if the response contains other on-topic claims
    if question and len(candidate_claims) > 1:
        q_toks = set(tokenize(question))
        q_prefixes = {t[:4] for t in q_toks if len(t) >= 4}
        on_topic = [
            c for c in candidate_claims
            if lexical_overlap(question, c) > 0
            or (set(tokenize(c)) & q_toks)
            or ({t[:4] for t in tokenize(c) if len(t) >= 4} & q_prefixes)
        ]
        if on_topic:
            candidate_claims = on_topic

    structured_claims: List[Dict[str, Any]] = []
    for idx, claim_text in enumerate(candidate_claims, start=1):
        structured_claims.append({
            "claim_id": idx,
            "text": claim_text,
            "type": "factual"
        })

    # Handle concise single-entity or non-empty factual responses (e.g. "Bill Gates.")
    if not structured_claims and not _is_intro_or_meta(cleaned_text) and not _is_opinion(cleaned_text):
        fallback_text = cleaned_text.strip()
        if not fallback_text.endswith((".", "!", "?")):
            fallback_text += "."
        structured_claims.append({
            "claim_id": 1,
            "text": fallback_text,
            "type": "factual"
        })

    return structured_claims
