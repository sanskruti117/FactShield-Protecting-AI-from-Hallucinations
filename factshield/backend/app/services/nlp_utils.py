import re
import unicodedata
from typing import List, Dict, Any, Set

STOPWORDS: Set[str] = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "must", "can", "of", "in", "on", "at", "to",
    "for", "with", "by", "from", "about", "as", "into", "like", "through",
    "after", "over", "between", "out", "against", "during", "without",
    "before", "under", "around", "among", "and", "or", "but", "if", "then",
    "than", "so", "that", "this", "these", "those", "it", "its", "they",
    "them", "their", "he", "she", "his", "her", "we", "our", "you", "your",
    "who", "whom", "whose", "what", "which", "where", "when", "why", "how",
    "also", "very", "often", "such", "there", "here", "all", "any", "both",
    "each", "more", "most", "other", "some", "no", "not", "only", "own",
    "same", "just", "now"
}

SUBSCRIPT_MAP = str.maketrans("₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹", "01234567890123456789")

NEGATION_PATTERNS = [
    r"\bno\b", r"\bnot\b", r"\bnever\b", r"\bnone\b", r"\bnothing\b",
    r"\bneither\b", r"\bnor\b", r"\bdidn't\b", r"\bwasn't\b", r"\bweren't\b",
    r"\bisn't\b", r"\baren't\b", r"\bdoesn't\b", r"\bdon't\b", r"\bcannot\b",
    r"\bcan't\b", r"\bwon't\b", r"\bfalse\b", r"\bincorrect\b", r"\buntrue\b"
]

PERSON_NAME_STOPWORDS = {
    "The", "This", "That", "These", "Those", "There", "Here", "When", "Where",
    "Who", "What", "Which", "Why", "How", "In", "On", "At", "By", "For", "From",
    "With", "As", "It", "He", "She", "They", "We", "You", "Microsoft", "Corporation",
    "American", "Redmond", "Washington", "Mars", "Sun", "Earth", "Moon", "NASA",
    "Apollo", "Wikipedia", "United", "States", "Australia", "Sydney", "Canberra",
    "Melbourne", "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December", "Monday", "Tuesday",
    "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "Patent", "Office",
    "Founded", "Invented", "Created", "Established", "Discovered", "Born",
    "Located", "Headquartered", "Built", "Written", "Authored", "Sure", "Tell", "Explain",
    "Atop", "Inside", "Under", "Over", "Using", "During", "While", "Although", "However",
    "Because", "Since", "After", "Before", "Between", "Through", "Without"
}

ACRONYM_EXPANSIONS: Dict[str, str] = {
    "tcp": "Transmission Control Protocol",
    "udp": "User Datagram Protocol",
    "http": "Hypertext Transfer Protocol",
    "https": "HTTPS",
    "dns": "Domain Name System",
    "ip": "Internet Protocol",
    "ram": "Random-access memory",
    "rom": "Read-only memory",
    "cpu": "Central processing unit",
    "gpu": "Graphics processing unit",
    "ssd": "Solid-state drive",
    "hdd": "Hard disk drive",
    "ai": "Artificial intelligence",
    "ml": "Machine learning",
    "llm": "Large language model",
    "rag": "Retrieval-augmented generation",
}

COMPARATIVE_ATTRIBUTES = [
    "reliable", "reliability", "faster", "fast", "speed", "secure", "security",
    "safer", "better", "efficient", "difference", "differences", "compare",
    "comparison", "lighter", "larger", "smaller", "cheaper", "expensive"
]


def normalize_text(text: str) -> str:
    """Normalizes Unicode subscripts/superscripts, whitespace, and punctuation."""
    if not text:
        return ""
    norm = unicodedata.normalize("NFKC", text).translate(SUBSCRIPT_MAP)
    return re.sub(r"\s+", " ", norm).strip()


def tokenize(text: str, remove_stopwords: bool = True) -> List[str]:
    """Tokenizes text into lowercase alphanumeric terms."""
    norm = normalize_text(text).lower()
    tokens = re.findall(r"[a-z0-9]+", norm)
    if remove_stopwords:
        return [t for t in tokens if t not in STOPWORDS and len(t) > 1]
    return tokens


def stem_basic(token: str) -> str:
    """Lightweight suffix stemmer for relation matching (founded/founder/founding)."""
    for suffix in ("ation", "ment", "ness", "ing", "ers", "ies", "ied", "ed", "er", "es", "s"):
        if len(token) > len(suffix) + 3 and token.endswith(suffix):
            return token[: -len(suffix)]
    return token


def extract_years(text: str) -> List[str]:
    """Extracts 4-digit calendar years (1000-2099)."""
    return re.findall(r"\b(?:1\d{3}|20\d{2})\b", normalize_text(text))


def extract_numbers(text: str) -> List[str]:
    """Extracts numeric tokens including decimals."""
    return re.findall(r"\b\d+(?:\.\d+)?\b", normalize_text(text))


def extract_chemical_formulas(text: str) -> List[str]:
    """Extracts chemical formulas such as H2O, CO2, NaCl, CH4 (ignoring all-caps acronyms like TCP/UDP)."""
    norm = normalize_text(text)
    candidates = re.findall(r"\b(?:[A-Z][a-z]?\d*){2,}\b|\b[A-Z][a-z]?\d+\b", norm)
    return [
        c for c in candidates
        if any(ch.isdigit() for ch in c) or bool(re.match(r"^(?:[A-Z][a-z])+$", c))
    ]


def extract_proper_entities(text: str) -> List[str]:
    """Extracts capitalized multi-word or single proper noun phrases, stripping leading sentence stopwords."""
    if not text:
        return []
    matches = re.findall(r"\b([A-Z][a-zA-Z'\-]+(?:\s+[A-Z][a-zA-Z'\-]+){0,3})\b", text)
    entities = []
    seen = set()
    for m in matches:
        words = m.strip().split()
        while words and words[0] in PERSON_NAME_STOPWORDS:
            words.pop(0)
        if not words:
            continue
        cleaned = " ".join(words)
        low = cleaned.lower()
        if low not in seen:
            seen.add(low)
            entities.append(cleaned)
    return entities


def has_negation(text: str) -> bool:
    """Detects explicit negation markers."""
    low = normalize_text(text).lower()
    return any(re.search(pat, low) for pat in NEGATION_PATTERNS)


def lexical_overlap(text_a: str, text_b: str) -> float:
    """Computes stopword-filtered token overlap relative to the shorter text."""
    toks_a = set(tokenize(text_a))
    toks_b = set(tokenize(text_b))
    if not toks_a or not toks_b:
        return 0.0
    inter = toks_a & toks_b
    return len(inter) / min(len(toks_a), len(toks_b))


def analyze_question_intent(question: str) -> Dict[str, Any]:
    """
    Parses a user question to identify intent type, expected answer type,
    target subject tokens, and target relation terms.
    """
    q_norm = normalize_text(question)
    q_low = q_norm.lower().strip()

    intent = "GENERAL"
    expected_type = "factual_statement"
    relation_terms: List[str] = []

    if re.search(r"\bwho\b|\bfounder\b|\bfounders\b|\binventor\b|\bauthor\b|\bcreator\b|\bpresident\b|\bceo\b", q_low):
        intent = "WHO"
        expected_type = "person_or_people"
    elif re.search(r"\bwhen\b|\bwhat year\b|\bwhich year\b|\bwhat date\b|\bdate of\b", q_low):
        intent = "WHEN"
        expected_type = "date_or_year"
    elif re.search(r"\bwhere\b|\bcapital of\b|\bheadquartered\b|\blocation of\b|\bwhich country\b|\bwhich city\b", q_low):
        intent = "WHERE"
        expected_type = "location"
    elif re.search(r"\bwhy\b|\breason\b|\bcause\b", q_low):
        intent = "WHY"
        expected_type = "causal_explanation"
    elif re.search(r"\bhow does\b|\bhow do\b|\bhow is\b|\bhow are\b|\bhow did\b|\bhow to\b|\bexplain\b", q_low):
        intent = "HOW"
        expected_type = "process_or_explanation"
    elif re.search(r"\bchemical formula\b|\bformula of\b|\bformula for\b|\bmolecular formula\b", q_low):
        intent = "WHAT_FORMULA"
        expected_type = "chemical_formula"
    elif re.search(r"\bhow many\b|\bhow much\b|\bnumber of\b|\bpopulation\b|\bage\b|\bdistance\b|\bheight\b|\bspeed\b", q_low):
        intent = "WHAT_NUMERIC"
        expected_type = "numeric_value"
    elif re.match(r"^(is|are|was|were|did|does|do|can|could|has|have)\b", q_low):
        intent = "YES_NO"
        expected_type = "boolean_confirmation"
    elif re.search(r"\bwhat is\b|\bwhat was\b|\bwhat are\b|\bdefine\b", q_low):
        intent = "WHAT_DEFINITION"
        expected_type = "definition_or_attribute"

    # Extract key relation cues from question
    relation_cues = [
        ("found", ["found", "founded", "founder", "founders", "co-founded", "co-founder", "established", "started"]),
        ("invent", ["invent", "invented", "inventor", "created", "patented", "patent"]),
        ("discover", ["discover", "discovered", "discoverer"]),
        ("write", ["wrote", "written", "author", "authored"]),
        ("capital", ["capital"]),
        ("headquarter", ["headquartered", "headquarters", "located", "based"]),
        ("formula", ["formula", "composed", "chemical"]),
        ("born", ["born", "birth"]),
        ("died", ["died", "death"]),
        ("land", ["land", "landed", "landing", "mission"]),
    ]
    for root, variants in relation_cues:
        if any(re.search(rf"\b{re.escape(v)}\b", q_low) for v in variants):
            relation_terms.extend(variants)

    q_tokens = tokenize(q_norm, remove_stopwords=True)
    # Subject terms exclude generic question relation nouns so subject remains sharp
    generic_rel = {"founder", "founders", "founded", "invented", "inventor", "capital", "chemical", "formula", "explain", "tell", "history"}
    subject_terms = [t for t in q_tokens if t not in generic_rel]
    if not subject_terms:
        subject_terms = q_tokens

    proper_subjects = extract_proper_entities(q_norm)

    # Detect paired/comparative topics (e.g., "TCP and UDP", "HTTP vs HTTPS")
    paired_topics: List[str] = []
    pair_match = re.search(
        r"\b(?:what\s+(?:is|are)|compare|difference\s+between|explain)\s+([A-Za-z0-9\-/]+(?:\s+[A-Za-z0-9\-/]+)?)\s+(?:and|vs\.?|versus|or)\s+([A-Za-z0-9\-/]+(?:\s+[A-Za-z0-9\-/]+)?)\b",
        q_norm,
        flags=re.I,
    )
    if pair_match:
        for grp in (pair_match.group(1).strip(), pair_match.group(2).strip()):
            if grp and grp.lower() not in STOPWORDS:
                paired_topics.append(grp)

    # Detect comparative sub-question (e.g., "Which is more reliable?")
    comp_attrs = [attr for attr in COMPARATIVE_ATTRIBUTES if re.search(rf"\b{re.escape(attr)}\b", q_low)]
    has_which_question = bool(re.search(r"\bwhich\s+(?:one\s+)?(?:is|are|was|has)\b", q_low))
    sub_questions = [sq.strip() for sq in re.split(r"(?<=[?])\s+", q_norm) if sq.strip()]

    # Clean subject terms so comparative adjectives ("reliable", "more") don't pollute subject checks
    clean_subject_terms = [t for t in subject_terms if t not in set(COMPARATIVE_ATTRIBUTES) and t not in {"more", "less", "which"}]
    if not clean_subject_terms:
        clean_subject_terms = subject_terms

    return {
        "intent": intent,
        "expected_type": expected_type,
        "subject_terms": clean_subject_terms,
        "proper_subjects": proper_subjects,
        "paired_topics": paired_topics,
        "comparative_attributes": comp_attrs,
        "has_which_question": has_which_question,
        "sub_questions": sub_questions,
        "relation_terms": list(dict.fromkeys(relation_terms)),
        "all_keywords": q_tokens,
        "is_multi_part": bool(len(sub_questions) > 1 or paired_topics or (re.search(r"\band\b", q_low) and any(w in q_low for w in ["who", "when", "where", "what", "why", "how", "which"]))),
    }
