import re
import logging
from typing import Dict, Any, List, Optional
from app.services.rag_service import retrieve_evidence_for_query
from app.services.relevance_service import _topic_is_defined
from app.services.nlp_utils import (
    analyze_question_intent,
    tokenize,
    stem_basic,
    extract_proper_entities,
    extract_years,
    extract_numbers,
    extract_chemical_formulas,
    normalize_text,
)

logger = logging.getLogger("factshield.completeness")


def _format_formula_display(formula: str) -> str:
    sub_map = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")
    return formula.translate(sub_map)


def _extract_essential_elements(question: str, ref_passages: List[Dict[str, Any]], intent_info: Dict[str, Any]) -> List[str]:
    if not ref_passages:
        return []

    intent = intent_info["intent"]
    subject_terms = [t.lower() for t in intent_info.get("subject_terms", [])]
    relation_terms = intent_info.get("relation_terms", [])
    rel_stems = {stem_basic(r) for r in relation_terms}

    scored_snips = []
    for p in ref_passages:
        snip = p.get("snippet", "")
        s_norm = normalize_text(snip)
        s_low = s_norm.lower()
        s_toks = set(tokenize(s_norm))
        s_stems = {stem_basic(t) for t in s_toks}

        sc = 0
        if subject_terms:
            sc += sum(2 for t in subject_terms if t in s_toks or stem_basic(t) in s_stems)
        if rel_stems:
            sc += sum(3 for rs in rel_stems if rs in s_stems)
        if intent == "WHO" and re.search(r"\b(founded by|co-founded by|invented by|created by|written by|discovered by)\b", s_low):
            sc += 4
        if intent == "WHAT_FORMULA" and (extract_chemical_formulas(s_norm) or "formula" in s_low):
            sc += 5
        scored_snips.append((sc, s_norm))

    scored_snips.sort(key=lambda x: x[0], reverse=True)
    best_snip = scored_snips[0][1] if scored_snips else ""
    combined_snips = " ".join(s for _, s in scored_snips[:2])

    essential: List[str] = []

    if intent == "WHO":
        match = re.search(
            r"\b(?:co-)?(?:founded|invented|created|established|discovered|authored|written|developed)\s+by\s+([^.;]+?)(?:\s+(?:on|in|at|as|for|to|with|during|near|which|who)\b|[.;]|$)",
            combined_snips,
            flags=re.I,
        )
        if match:
            agent_chunk = match.group(1).strip()
            parts = re.split(r"\s*,\s*|\s+and\s+", agent_chunk)
            for part in parts:
                ents = extract_proper_entities(part)
                for e in ents:
                    if e.lower() not in subject_terms and e not in essential:
                        essential.append(e)

        if not essential and best_snip:
            bad_words = {"who", "what", "where", "when", "why", "how", "invented", "founded", "created", "tell", "explain"}
            for e in extract_proper_entities(best_snip):
                words_low = {w.lower() for w in e.split()}
                if e.lower() not in subject_terms and len(e.split()) >= 2 and not (words_low & bad_words):
                    essential.append(e)
                    if len(essential) >= 2:
                        break

    elif intent == "WHAT_FORMULA":
        formulas = extract_chemical_formulas(combined_snips)
        if formulas:
            essential.append(_format_formula_display(formulas[0]))

    elif intent == "WHEN":
        years = extract_years(best_snip or combined_snips)
        if years:
            essential.append(years[0])

    elif intent == "WHERE":
        match = re.search(
            r"\b(?:capital(?:\s+of\s+\w+)?\s+is|headquartered\s+in|located\s+in|situated\s+in)\s+([A-Z][a-zA-Z\s,\-]+?)(?:\s+(?:and|which|as|since|selected|founded)\b|[.;]|$)",
            best_snip or combined_snips,
        )
        if match:
            ents = extract_proper_entities(match.group(1))
            for e in ents[:2]:
                if e.lower() not in subject_terms:
                    essential.append(e)
        if not essential and best_snip:
            for e in extract_proper_entities(best_snip):
                if e.lower() not in subject_terms:
                    essential.append(e)
                    break

    elif intent == "WHAT_NUMERIC":
        nums = extract_numbers(best_snip or combined_snips)
        if nums:
            essential.append(nums[0])

    else:
        if best_snip:
            ignore = set(subject_terms) | {"tell", "explain", "describe", "history", "don", "039", "amp", "quot", "list"}
            ref_toks = [t for t in tokenize(best_snip) if t not in ignore and len(t) >= 4 and not t.isdigit()]
            essential.extend(ref_toks[:5])

    return essential


def _element_present_in_response(element: str, response_norm: str) -> bool:
    el_norm = normalize_text(element).lower()
    resp_low = response_norm.lower()
    if el_norm in resp_low:
        return True
    resp_stems = {stem_basic(t) for t in tokenize(response_norm)}
    if " " not in el_norm and stem_basic(el_norm) in resp_stems:
        return True
    return False


def check_answer_completeness(
    question: str,
    response_text: str,
    relevance_result: Optional[Dict[str, Any]] = None,
    pre_fetched_passages: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Checks whether the generated response contains all essential information required
    to answer the question by comparing against reference knowledge sources and sub-parts.
    """
    if not question or not question.strip():
        return {
            "status": "Not Evaluated",
            "score": 1.0,
            "percentage": 100,
            "missingInfo": [],
            "expectedElements": [],
            "reason": "No original question provided; completeness check skipped."
        }

    r_norm = normalize_text(response_text)
    if not r_norm:
        return {
            "status": "Incomplete",
            "score": 0.0,
            "percentage": 0,
            "missingInfo": ["Answer is empty"],
            "expectedElements": [],
            "reason": "The response is empty and contains none of the required information."
        }

    r_low = r_norm.lower()
    if any(m in r_low for m in ("cannot be verified", "unable to verify", "cannot determine")):
        return {
            "status": "Incomplete",
            "score": 0.25,
            "percentage": 25,
            "missingInfo": ["Direct verified answer is unavailable"],
            "expectedElements": [],
            "reason": "The model explicitly stated that the answer cannot be verified."
        }

    intent_info = analyze_question_intent(question)
    intent = intent_info["intent"]
    paired_topics = intent_info.get("paired_topics", [])
    comp_attrs = intent_info.get("comparative_attributes", [])
    has_which = intent_info.get("has_which_question", False)
    rel_status = (relevance_result or {}).get("status", "Relevant")

    # Multi-part / comparative completeness check (e.g., "What is TCP and UDP? Which is more reliable?")
    if paired_topics or (has_which and comp_attrs):
        missing_parts: List[str] = []
        expected_parts: List[str] = []

        for topic in paired_topics:
            expected_parts.append(f"Definition of {topic}")
            if not _topic_is_defined(topic, r_norm):
                missing_parts.append(f"Definition of {topic} is missing")

        if comp_attrs or has_which:
            attr_label = comp_attrs[0] if comp_attrs else "comparison"
            expected_parts.append(f"Comparison ({attr_label})")
            r_stems = {stem_basic(t) for t in tokenize(r_norm)}
            attr_stems = {stem_basic(a) for a in comp_attrs}
            has_attr = bool(attr_stems & r_stems) or bool(re.search(r"\b(more reliable|less reliable|unreliable|faster|slower|better|guarantees|acknowledg|retransmi)\b", r_low))
            has_choice = bool(
                re.search(r"\b(is more|is less|whereas|unlike|while|compared to|on the other hand)\b", r_low)
                or (len(paired_topics) >= 2 and any(re.search(rf"\b{re.escape(t.lower())}\b[^.!?]{{0,35}}\b(more|reliable|faster|guarantees|unreliable)\b", r_low) for t in paired_topics))
            )
            if not (has_attr and has_choice):
                missing_parts.append(f"Answer to 'Which is more {attr_label}?' is missing")

        if not missing_parts and rel_status == "Relevant":
            return {
                "status": "Complete",
                "score": 0.96,
                "percentage": 96,
                "missingInfo": [],
                "expectedElements": expected_parts,
                "reason": "Addresses all parts of the question, including definitions and comparison."
            }
        elif len(missing_parts) < len(expected_parts) and rel_status != "Irrelevant":
            ratio = (len(expected_parts) - len(missing_parts)) / max(1, len(expected_parts))
            score = round(0.35 + 0.40 * ratio, 2)
            return {
                "status": "Partially Complete",
                "score": score,
                "percentage": int(round(score * 100)),
                "missingInfo": missing_parts,
                "expectedElements": expected_parts,
                "reason": f"Partially complete, but missing: {'; '.join(missing_parts)}."
            }
        else:
            return {
                "status": "Incomplete",
                "score": 0.15,
                "percentage": 15,
                "missingInfo": missing_parts or ["Required definitions and comparison are missing"],
                "expectedElements": expected_parts,
                "reason": "The response is missing the essential definitions and comparison requested by the question."
            }

    # Retrieve reference passages if not pre-fetched
    ref_passages = pre_fetched_passages if pre_fetched_passages is not None else retrieve_evidence_for_query(question, max_articles=2)
    essential = _extract_essential_elements(question, ref_passages, intent_info)

    # Entity/Fact-based completeness (WHO, WHAT_FORMULA, WHEN, WHERE, WHAT_NUMERIC)
    if intent in ("WHO", "WHAT_FORMULA", "WHEN", "WHERE", "WHAT_NUMERIC") and essential:
        present = [el for el in essential if _element_present_in_response(el, r_norm)]
        missing = [el for el in essential if el not in present]
        missing_messages = [f"{el} is missing" for el in missing]

        if not present:
            score = 0.15
            return {
                "status": "Incomplete",
                "score": score,
                "percentage": 15,
                "missingInfo": missing_messages,
                "expectedElements": essential,
                "reason": f"Missing essential information: {', '.join(missing)}."
            }
        elif missing:
            ratio = len(present) / len(essential)
            score = round(0.40 + 0.35 * ratio, 2)
            return {
                "status": "Partially Complete",
                "score": score,
                "percentage": int(round(score * 100)),
                "missingInfo": missing_messages,
                "expectedElements": essential,
                "reason": f"Includes {', '.join(present)}, but essential information is missing: {', '.join(missing)}."
            }
        else:
            return {
                "status": "Complete",
                "score": 0.96,
                "percentage": 96,
                "missingInfo": [],
                "expectedElements": essential,
                "reason": f"Contains all essential information required by the question ({', '.join(present)})."
            }

    # NEVER allow an Irrelevant response to be marked Complete or Partially Complete
    if rel_status == "Irrelevant":
        missing_msg = [f"{el} is missing" for el in essential[:3]] if essential else [f"Direct answer for {intent_info['expected_type'].replace('_', ' ')} is missing"]
        return {
            "status": "Incomplete",
            "score": 0.15,
            "percentage": 15,
            "missingInfo": missing_msg,
            "expectedElements": essential,
            "reason": "The response does not provide the essential information needed to answer the question."
        }

    if essential:
        present = [el for el in essential if _element_present_in_response(el, r_norm)]
        coverage = len(present) / len(essential)
        if coverage >= 0.60 and rel_status == "Relevant":
            score = round(min(0.95, 0.75 + 0.20 * coverage), 2)
            return {
                "status": "Complete",
                "score": score,
                "percentage": int(round(score * 100)),
                "missingInfo": [],
                "expectedElements": essential,
                "reason": "Covers the key concepts expected for a complete answer."
            }
        elif coverage >= 0.25 or rel_status in ("Relevant", "Partially Relevant"):
            missing_concepts = [el for el in essential if el not in present][:3]
            score = round(0.45 + 0.25 * coverage, 2)
            return {
                "status": "Partially Complete",
                "score": score,
                "percentage": int(round(score * 100)),
                "missingInfo": [f"Additional context on '{m}' is missing" for m in missing_concepts] if missing_concepts else ["Additional supporting detail is missing"],
                "expectedElements": essential,
                "reason": "Provides a partial answer; some expected details from reference sources are missing."
            }

    if rel_status == "Relevant" and len(r_norm.split()) >= 5:
        return {
            "status": "Complete",
            "score": 0.88,
            "percentage": 88,
            "missingInfo": [],
            "expectedElements": essential,
            "reason": "Addresses the question directly with sufficient detail."
        }

    return {
        "status": "Partially Complete",
        "score": 0.55,
        "percentage": 55,
        "missingInfo": ["Additional factual detail may be required"],
        "expectedElements": essential,
        "reason": "The response is brief or only partially covers the question."
    }
