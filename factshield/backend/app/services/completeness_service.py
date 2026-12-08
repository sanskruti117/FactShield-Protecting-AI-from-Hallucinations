import re
import logging
from typing import Dict, Any, List
from app.services.rag_service import retrieve_evidence_for_query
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
    """Formats common chemical formula H2O -> H₂O for readable UI display."""
    sub_map = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")
    return formula.translate(sub_map)


def _extract_essential_elements(question: str, ref_passages: List[Dict[str, Any]], intent_info: Dict[str, Any]) -> List[str]:
    """
    Extracts essential answer elements required by the question from top reference passages.
    """
    if not ref_passages:
        return []

    intent = intent_info["intent"]
    subject_terms = [t.lower() for t in intent_info.get("subject_terms", [])]
    relation_terms = intent_info.get("relation_terms", [])
    rel_stems = {stem_basic(r) for r in relation_terms}

    # Pick reference snippets sorted by relevance to question intent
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
        # Extract agent list following "<verb> by <X and Y>"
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

        # Fallback: extract non-subject proper entities from best sentence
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
        # For WHY / HOW / WHAT_DEFINITION / GENERAL, extract top key content concepts from reference sentence
        if best_snip:
            ignore = set(subject_terms) | {"tell", "explain", "describe", "history", "don", "039", "amp", "quot"}
            ref_toks = [t for t in tokenize(best_snip) if t not in ignore and len(t) >= 4 and not t.isdigit()]
            essential.extend(ref_toks[:5])

    return essential


def _element_present_in_response(element: str, response_norm: str) -> bool:
    """Checks whether an essential element (name, formula, year, concept) appears in the response."""
    el_norm = normalize_text(element).lower()
    resp_low = response_norm.lower()
    if el_norm in resp_low:
        return True
    # Stem match for concept tokens
    resp_stems = {stem_basic(t) for t in tokenize(response_norm)}
    if " " not in el_norm and stem_basic(el_norm) in resp_stems:
        return True
    return False


def check_answer_completeness(
    question: str,
    response_text: str,
    relevance_result: Dict[str, Any] | None = None
) -> Dict[str, Any]:
    """
    Checks whether the generated response contains all essential information required
    to answer the question by comparing against reference knowledge sources.

    Returns:
      {
        "status": "Complete" | "Partially Complete" | "Incomplete" | "Not Evaluated",
        "score": float (0.0 - 1.0),
        "percentage": int (0 - 100),
        "missingInfo": List[str],
        "expectedElements": List[str],
        "reason": str
      }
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

    # Explicit "cannot verify" honesty handling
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
    ref_passages = retrieve_evidence_for_query(question, max_articles=3)
    essential = _extract_essential_elements(question, ref_passages, intent_info)

    rel_status = (relevance_result or {}).get("status", "Relevant")

    # Entity/Fact-based completeness (WHO, WHAT_FORMULA, WHEN, WHERE, WHAT_NUMERIC)
    if intent in ("WHO", "WHAT_FORMULA", "WHEN", "WHERE", "WHAT_NUMERIC") and essential:
        present = [el for el in essential if _element_present_in_response(el, r_norm)]
        missing = [el for el in essential if el not in present]
        missing_messages = [f"{el} is missing" for el in missing]

        if not present:
            # Check if response answered with a wrong entity (e.g. "Steve Jobs" for Microsoft):
            # If response is relevant to WHO/WHAT slot (even if factually wrong), mark missing expected or note mismatch
            score = 0.15
            return {
                "status": "Incomplete",
                "score": score,
                "percentage": int(round(score * 100)),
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
            score = 0.96
            return {
                "status": "Complete",
                "score": score,
                "percentage": 96,
                "missingInfo": [],
                "expectedElements": essential,
                "reason": f"Contains all essential information required by the question ({', '.join(present)})."
            }

    # Concept-based / Irrelevant fallback completeness check
    if rel_status == "Irrelevant":
        missing_msg = [f"Direct answer for {intent_info['expected_type'].replace('_', ' ')} is missing"]
        if essential:
            missing_msg = [f"{el} is missing" for el in essential[:3]]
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

    # Default when reference expectations are sparse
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
