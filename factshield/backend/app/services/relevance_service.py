import re
import logging
from typing import Dict, Any, List
from app.services.embedding_service import get_embedding, compute_similarity
from app.services.nlp_utils import (
    analyze_question_intent,
    tokenize,
    stem_basic,
    extract_proper_entities,
    extract_years,
    extract_numbers,
    extract_chemical_formulas,
    normalize_text,
    ACRONYM_EXPANSIONS,
)

logger = logging.getLogger("factshield.relevance")

_NON_PERSON_HINTS = {
    "corporation", "company", "inc", "corp", "ltd", "llc", "conglomerate",
    "american", "multinational", "technology", "software", "headquartered",
    "redmond", "washington", "united", "states", "university", "institute",
    "planet", "mars", "earth", "sun", "moon", "water", "oxygen", "hydrogen"
}

_CORPORATE_BG_MARKERS = [
    "multinational", "conglomerate", "headquartered in", "publicly traded",
    "market capitalization", "fortune 500", "subsidiary", "revenue"
]

_LIST_OR_TANGENT_MARKERS = [
    r"^(this is a list of|list of |the following is a list|index of )",
    r"\bport numbers used by protocols\b",
]

_UNVERIFIABLE_MARKERS = [
    "cannot be verified", "unable to verify", "cannot determine",
    "do not have enough information", "not enough information"
]


def _extract_candidate_person_entities(text: str, subject_terms: List[str]) -> List[str]:
    subj_set = {s.lower() for s in subject_terms}
    entities = extract_proper_entities(text)
    candidates = []
    for ent in entities:
        low = ent.lower()
        words = low.split()
        if low in subj_set or all(w in subj_set or w in _NON_PERSON_HINTS for w in words):
            continue
        if any(h in words for h in ("corporation", "company", "conglomerate", "inc", "corp", "city", "state", "planet")):
            continue
        if len(words) >= 2 or low not in _NON_PERSON_HINTS:
            candidates.append(ent)
    return candidates


def _topic_is_defined(topic: str, response_norm: str) -> bool:
    """Checks whether a topic (e.g., TCP, UDP) is actually defined/explained, not merely mentioned."""
    t_low = topic.lower()
    t_exp = ACRONYM_EXPANSIONS.get(t_low, "").lower()
    r_low = response_norm.lower()

    # Check definitional verb patterns directly tied to topic or its expansion
    patterns = [
        rf"\b{re.escape(t_low)}\b[^.!?]{{0,50}}\b(is a|is an|are |refers to|stands for|provides|sends|guarantees|ensures|delivers|protocol that)\b",
        rf"\b(is a|is an|refers to|called)\s+[^.!?]{{0,40}}\b{re.escape(t_low)}\b",
    ]
    if t_exp:
        patterns.append(rf"\b{re.escape(t_exp)}\b[^.!?]{{0,40}}\b(is a|is an|refers to|provides|sends|protocol)\b")

    return any(re.search(p, r_low) for p in patterns)


def check_answer_relevance(question: str, response_text: str) -> Dict[str, Any]:
    """
    Compares the original user question and the generated LLM response to determine
    whether the response actually answers the question's intent (not just keyword overlap).
    """
    if not question or not question.strip():
        return {
            "status": "Not Evaluated",
            "score": 1.0,
            "percentage": 100,
            "question_intent": "NONE",
            "reason": "No original question was provided; relevance check skipped."
        }

    if not response_text or not response_text.strip():
        return {
            "status": "Irrelevant",
            "score": 0.0,
            "percentage": 0,
            "question_intent": analyze_question_intent(question)["intent"],
            "reason": "The generated response is empty and does not answer the question."
        }

    q_norm = normalize_text(question)
    r_norm = normalize_text(response_text)
    r_low = r_norm.lower()

    intent_info = analyze_question_intent(q_norm)
    intent = intent_info["intent"]
    subject_terms = intent_info["subject_terms"]
    relation_terms = intent_info["relation_terms"]
    paired_topics = intent_info.get("paired_topics", [])
    comp_attrs = intent_info.get("comparative_attributes", [])
    has_which = intent_info.get("has_which_question", False)

    r_tokens = set(tokenize(r_norm))
    r_stems = {stem_basic(t) for t in r_tokens}

    if any(m in r_low for m in _UNVERIFIABLE_MARKERS):
        return {
            "status": "Relevant",
            "score": 0.75,
            "percentage": 75,
            "question_intent": intent,
            "reason": "The response directly addresses the question by explicitly stating that the answer cannot be verified."
        }

    # Immediate check for Wikipedia list-page boilerplate or tangential side-topic opening
    if any(re.search(pat, r_low) for pat in _LIST_OR_TANGENT_MARKERS):
        return {
            "status": "Irrelevant",
            "score": 0.15,
            "percentage": 15,
            "question_intent": intent,
            "reason": "The response describes a port-number list or tangential topic instead of answering the question."
        }

    subj_hits = sum(1 for t in subject_terms if t in r_tokens or stem_basic(t) in r_stems) if subject_terms else 0
    subject_ratio = (subj_hits / len(subject_terms)) if subject_terms else 0.5

    rel_stems = {stem_basic(r) for r in relation_terms}
    rel_hits = sum(1 for rs in rel_stems if rs in r_stems)
    has_relation = rel_hits > 0 if relation_terms else True

    sem_sim = compute_similarity(get_embedding(q_norm), get_embedding(r_norm))

    intent_satisfied = False
    partial_intent = False
    intent_reason = ""
    word_count = len(r_norm.split())
    is_short_direct_phrase = word_count <= 8

    # Priority check: Multi-part / Comparative Questions (e.g., "What is TCP and UDP? Which is more reliable?")
    if paired_topics or (has_which and comp_attrs):
        defined_topics = [t for t in paired_topics if _topic_is_defined(t, r_norm)]
        missing_defs = [t for t in paired_topics if t not in defined_topics]

        comp_answered = True
        if comp_attrs or has_which:
            attr_stems = {stem_basic(a) for a in comp_attrs}
            has_attr = bool(attr_stems & r_stems) or bool(re.search(r"\b(more reliable|less reliable|unreliable|faster|slower|better|guarantees|acknowledg|retransmi)\b", r_low))
            has_comparison_choice = bool(
                re.search(r"\b(is more|is less|whereas|unlike|while|compared to|on the other hand)\b", r_low)
                or (len(paired_topics) >= 2 and any(re.search(rf"\b{re.escape(t.lower())}\b[^.!?]{{0,35}}\b(more|reliable|faster|guarantees|unreliable)\b", r_low) for t in paired_topics))
            )
            comp_answered = has_attr and has_comparison_choice

        if paired_topics:
            if not defined_topics and not comp_answered:
                intent_reason = (
                    f"Only mentions keywords ({', '.join(paired_topics)}) tangentially without defining them "
                    f"or answering the comparison question."
                )
            elif not missing_defs and comp_answered:
                intent_satisfied = True
                intent_reason = f"Defines {', '.join(defined_topics)} and directly answers the comparison question."
            else:
                partial_intent = True
                missing_parts = []
                if missing_defs:
                    missing_parts.append(f"definition of {', '.join(missing_defs)}")
                if not comp_answered:
                    missing_parts.append("comparison/choice answer")
                intent_reason = f"Partially answers the question, but misses: {'; '.join(missing_parts)}."
        else:
            if comp_answered and subject_ratio > 0:
                intent_satisfied = True
                intent_reason = "Directly answers the comparative question."
            elif subject_ratio > 0:
                partial_intent = True
                intent_reason = "Mentions the subject, but does not clearly answer the comparison."
            else:
                intent_reason = "Does not address the comparative question."

    elif intent == "WHO":
        person_candidates = _extract_candidate_person_entities(r_norm, subject_terms)
        if person_candidates and (subject_ratio > 0 or is_short_direct_phrase):
            if has_relation or is_short_direct_phrase or any(v in r_low for v in ("is ", "was ", "were ", "are ", "by ")):
                intent_satisfied = True
                intent_reason = f"Identifies person/people ({', '.join(person_candidates[:3])}) relevant to the WHO question."
            else:
                partial_intent = True
                intent_reason = "Mentions people, though the specific relationship asked by the question is indirect."
        elif subject_ratio > 0 and has_relation:
            partial_intent = True
            intent_reason = "Mentions the asked event/relation, but does not clearly identify the person or people."
        else:
            has_bg = any(m in r_low for m in _CORPORATE_BG_MARKERS)
            intent_reason = (
                "Provides general background information without identifying the person or people requested by the WHO question."
                if has_bg or subject_ratio > 0
                else "Does not address the subject or identify the person requested."
            )

    elif intent == "WHEN":
        years = extract_years(r_norm)
        has_date = bool(years or re.search(r"\b(january|february|march|april|may|june|july|august|september|october|november|december|century|bc|ad|ago)\b", r_low))
        if has_date and (subject_ratio > 0 or is_short_direct_phrase):
            intent_satisfied = True
            intent_reason = "Provides the specific date/year requested by the WHEN question."
        elif subject_ratio > 0 and has_relation:
            partial_intent = True
            intent_reason = "Addresses the topic/event, but omits the requested date or year."
        else:
            intent_reason = "Does not provide the date or time period requested."

    elif intent == "WHERE":
        has_loc_cue = bool(re.search(r"\b(in|at|located|headquartered|capital|situated|city|country|state|continent|ocean|region)\b", r_low))
        loc_entities = [e for e in extract_proper_entities(r_norm) if e.lower() not in set(subject_terms)]
        if (has_loc_cue and loc_entities) or (is_short_direct_phrase and bool(loc_entities)):
            intent_satisfied = True
            intent_reason = f"Provides location information ({', '.join(loc_entities[:2])}) answering the WHERE question."
        elif subject_ratio > 0 and (has_loc_cue or loc_entities):
            partial_intent = True
            intent_reason = "Partially references location context without clearly specifying the requested place."
        else:
            intent_reason = "Does not provide the location requested by the question."

    elif intent == "WHY":
        has_causal = bool(re.search(r"\b(because|due to|caused by|since|as a result|so that|in order to|reason|leads to|results in)\b", r_low))
        if has_causal and subject_ratio > 0:
            intent_satisfied = True
            intent_reason = "Provides a causal explanation answering the WHY question."
        elif subject_ratio > 0:
            partial_intent = True
            intent_reason = "Discusses the subject, but lacks an explicit causal explanation (reason)."
        else:
            intent_reason = "Does not explain the reason for the asked topic."

    elif intent == "HOW":
        has_process = bool(re.search(r"\b(by|through|using|via|process|mechanism|works|steps|method|converted|converts|involves)\b", r_low))
        if has_process and subject_ratio > 0:
            intent_satisfied = True
            intent_reason = "Explains the process or mechanism requested by the HOW question."
        elif subject_ratio > 0:
            partial_intent = True
            intent_reason = "Mentions the subject, but only partially explains how the process works."
        else:
            intent_reason = "Does not explain the requested process or method."

    elif intent == "WHAT_FORMULA":
        formulas = extract_chemical_formulas(r_norm)
        if formulas or ("formula" in r_low and re.search(r"\b(hydrogen|oxygen|carbon|sodium|chlorine)\b", r_low)):
            intent_satisfied = True
            intent_reason = f"Provides the chemical formula ({', '.join(formulas) if formulas else 'molecular composition'}) requested."
        else:
            intent_reason = "Discusses the substance without providing its chemical formula."

    elif intent == "WHAT_NUMERIC":
        nums = extract_numbers(r_norm)
        if nums and (subject_ratio > 0 or is_short_direct_phrase):
            intent_satisfied = True
            intent_reason = "Provides the numeric value or quantity requested."
        elif subject_ratio > 0:
            partial_intent = True
            intent_reason = "Mentions the subject without giving the requested numeric value."
        else:
            intent_reason = "Does not provide the requested numeric answer."

    elif intent == "YES_NO":
        has_stance = bool(re.search(r"\b(yes|no|never|not|did|was|were|is|are|true|false|confirmed)\b", r_low))
        if has_stance and subject_ratio > 0:
            intent_satisfied = True
            intent_reason = "Directly addresses the yes/no premise of the question."
        elif subject_ratio > 0:
            partial_intent = True
            intent_reason = "Mentions the topic without giving a clear affirmative or negative answer."
        else:
            intent_reason = "Does not address the premise of the question."

    elif intent == "WHAT_DEFINITION":
        has_def_frame = bool(re.search(r"\b(is a|is an|are |refers to|means|defined as|known as|compound|device|process|protocol)\b", r_low))
        if subject_ratio >= 0.5 and has_def_frame:
            intent_satisfied = True
            intent_reason = "Directly defines and addresses the subject of the question."
        elif subject_ratio > 0:
            partial_intent = True
            intent_reason = "Mentions the subject, but does not provide a clear definition."
        else:
            intent_reason = "Does not define or address the subject asked."

    else:  # GENERAL
        if subject_ratio >= 0.5 and (has_relation or len(r_tokens) >= 4):
            intent_satisfied = True
            intent_reason = "Directly addresses the subject and intent of the question."
        elif subject_ratio > 0 or sem_sim >= 0.45:
            partial_intent = True
            intent_reason = "Touches on the general topic, though key aspects of the question are only partially addressed."
        else:
            intent_reason = "Response content does not match the subject or intent of the question."

    if subject_terms and subject_ratio == 0 and not is_short_direct_phrase:
        intent_satisfied = False
        partial_intent = False
        intent_reason = f"The response does not mention the target subject ({', '.join(subject_terms)})."

    if intent_satisfied:
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", r_norm) if len(s.strip()) > 10]
        if len(sentences) >= 3 and subject_ratio < 0.5:
            score = round(min(0.84, max(0.60, 0.55 + 0.30 * sem_sim)), 2)
            status = "Partially Relevant"
            intent_reason += " However, it includes substantial unrelated background."
        else:
            score = round(min(0.98, max(0.80, 0.65 + 0.20 * subject_ratio + 0.15 * sem_sim)), 2)
            status = "Relevant"
    elif partial_intent:
        score = round(min(0.68, max(0.40, 0.35 + 0.25 * subject_ratio + 0.15 * sem_sim)), 2)
        status = "Partially Relevant"
    else:
        score = round(min(0.30, max(0.05, 0.12 * subject_ratio + 0.15 * sem_sim)), 2)
        status = "Irrelevant"

    return {
        "status": status,
        "score": score,
        "percentage": int(round(score * 100)),
        "question_intent": intent,
        "reason": intent_reason
    }
