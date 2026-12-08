import re
import logging
from typing import Dict, Any, List, Optional
from app.services.nlp_utils import (
    tokenize,
    stem_basic,
    extract_years,
    extract_proper_entities,
    extract_chemical_formulas,
    has_negation,
    lexical_overlap,
    normalize_text,
)

logger = logging.getLogger("factshield.nli")

# Optional local RoBERTa-MNLI model (loaded only if already cached locally to avoid blocking requests)
_nli_pipeline = None
_nli_checked = False


def _get_roberta_mnli():
    global _nli_pipeline, _nli_checked
    if _nli_checked:
        return _nli_pipeline
    _nli_checked = True
    try:
        from transformers import pipeline
        _nli_pipeline = pipeline(
            "text-classification",
            model="roberta-large-mnli",
            local_files_only=True,
            top_k=None,
        )
        logger.info("Loaded cached RoBERTa-MNLI model for NLI verification.")
    except Exception as e:
        logger.info(f"RoBERTa-MNLI local weights unavailable; using factual NLI engine: {e}")
        _nli_pipeline = None
    return _nli_pipeline


_ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"]
_SPECULATIVE_RE = re.compile(r"\b(plans to|plan to|will likely|may|might|could|expected to|scheduled to|reportedly|subject to)\b", re.I)


def _check_single_pair(claim: str, premise: str) -> Dict[str, Any]:
    """Evaluates a single (premise, claim) pair for contradiction, support, or uncertainty."""
    c_norm = normalize_text(claim)
    p_norm = normalize_text(premise)
    c_low = c_norm.lower()
    p_low = p_norm.lower()

    c_toks = set(tokenize(c_norm))
    p_toks = set(tokenize(p_norm))
    c_stems = {stem_basic(t) for t in c_toks}
    p_stems = {stem_basic(t) for t in p_toks}

    overlap_ratio = len(c_stems & p_stems) / max(1, len(c_stems))

    # Guard against comparing distinct subjects (e.g., a UDP claim vs a TCP-only premise)
    c_entities = extract_proper_entities(c_norm)
    p_entities = extract_proper_entities(p_norm)
    _GENERIC_ENTITY_SUFFIXES = {"protocol", "system", "corporation", "company", "university", "program", "layer", "network", "history", "office"}
    if c_entities and p_entities:
        c_primary = {e.lower() for e in c_entities}
        has_shared_entity = any(
            ent in p_low or any(
                part in p_low for part in ent.split()
                if len(part) >= 3 and part not in _GENERIC_ENTITY_SUFFIXES
            )
            for ent in c_primary
        )
        if not has_shared_entity:
            return {
                "verdict": "UNSUPPORTED",
                "confidence": 0.35,
                "reason": "Retrieved passage discusses a different entity than the claim."
            }

    # Fast exact/near-exact entailment check
    c_neg = has_negation(c_norm)
    p_neg = has_negation(p_norm)
    if overlap_ratio >= 0.80 and c_neg == p_neg:
        return {
            "verdict": "SUPPORTED",
            "confidence": 0.96,
            "reason": f"Retrieved reference evidence directly confirms this claim: '{premise}'"
        }

    # 1. Negation opposition check
    if c_neg != p_neg and overlap_ratio >= 0.38:
        return {
            "verdict": "CONTRADICTED",
            "confidence": 0.94,
            "reason": f"The reference source states the opposite: '{premise}'"
        }

    # 2. Year conflict check (e.g., 1974 vs 1972, 1985 vs 1975)
    c_years = set(extract_years(c_norm))
    p_years = set(extract_years(p_norm))
    if c_years and p_years and not (c_years & p_years) and overlap_ratio >= 0.35:
        return {
            "verdict": "CONTRADICTED",
            "confidence": 0.93,
            "reason": f"Year mismatch: claim states {', '.join(sorted(c_years))}, whereas reference records state {', '.join(sorted(p_years))}: '{premise}'"
        }

    # 3. Ordinal conflict check (e.g., fifth planet vs fourth planet)
    c_ords = {o for o in _ORDINALS if re.search(rf"\b{o}\b", c_low)}
    p_ords = {o for o in _ORDINALS if re.search(rf"\b{o}\b", p_low)}
    if c_ords and p_ords and not (c_ords & p_ords) and overlap_ratio >= 0.35:
        return {
            "verdict": "CONTRADICTED",
            "confidence": 0.92,
            "reason": f"Ordinal mismatch ({', '.join(c_ords)} vs {', '.join(p_ords)}): '{premise}'"
        }

    # 4. Capital city conflict
    c_cap = re.search(r"\bcapital(?:\s+of\s+[\w\s]+?)?\s+is\s+([A-Z][a-zA-Z\s]+?)(?:[.,;]|$)", c_norm)
    p_cap = re.search(r"\bcapital(?:\s+of\s+[\w\s]+?)?\s+is\s+([A-Z][a-zA-Z\s]+?)(?:[.,;]|$)", p_norm)
    if c_cap and p_cap:
        c_city = c_cap.group(1).strip().lower()
        p_city = p_cap.group(1).strip().lower()
        if c_city != p_city and c_city not in p_city and p_city not in c_city:
            return {
                "verdict": "CONTRADICTED",
                "confidence": 0.97,
                "reason": f"Reference records state the capital is {p_cap.group(1).strip()}, contradicting {c_cap.group(1).strip()}."
            }

    # 5. Chemical formula conflict
    c_forms = {f.lower() for f in extract_chemical_formulas(c_norm)}
    p_forms = {f.lower() for f in extract_chemical_formulas(p_norm)}
    if c_forms and p_forms and not (c_forms & p_forms):
        return {
            "verdict": "CONTRADICTED",
            "confidence": 0.95,
            "reason": f"Chemical formula mismatch: reference specifies {', '.join(extract_chemical_formulas(p_norm))}."
        }

    # 6. Founder / Inventor attribution conflict
    c_attr = re.search(r"\b(?:founded|co-founded|invented|created)\s+by\s+([A-Z][a-zA-Z\s,]+?)(?:\s+(?:in|on|at)\b|[.,;]|$)", c_norm)
    p_attr = re.search(r"\b(?:founded|co-founded|invented|created)\s+by\s+([A-Z][a-zA-Z\s,]+?)(?:\s+(?:in|on|at)\b|[.,;]|$)", p_norm)
    if c_attr and p_attr:
        c_people = {e.lower() for e in extract_proper_entities(c_attr.group(1))}
        p_people = {e.lower() for e in extract_proper_entities(p_attr.group(1))}
        if c_people and p_people and not (c_people & p_people):
            return {
                "verdict": "CONTRADICTED",
                "confidence": 0.94,
                "reason": f"Attribution mismatch: reference attributes this to {p_attr.group(1).strip()}."
            }

    # 7. Speculative / future statement check
    if _SPECULATIVE_RE.search(c_norm) and overlap_ratio < 0.70:
        return {
            "verdict": "UNCERTAIN",
            "confidence": 0.58,
            "reason": "This statement involves future plans or uncertain projections not definitively confirmed by reference evidence."
        }

    # 8. Optional RoBERTa-MNLI neural signal if locally available
    mnli = _get_roberta_mnli()
    if mnli is not None:
        try:
            preds = mnli({"text": p_norm, "text_pair": c_norm})
            if isinstance(preds, list) and preds and isinstance(preds[0], list):
                preds = preds[0]
            scores_by_label = {d["label"].upper(): float(d["score"]) for d in preds}
            if scores_by_label.get("CONTRADICTION", 0.0) >= 0.70:
                return {
                    "verdict": "CONTRADICTED",
                    "confidence": round(scores_by_label["CONTRADICTION"], 2),
                    "reason": f"RoBERTa-MNLI detected a contradiction against reference evidence: '{premise}'"
                }
            if scores_by_label.get("ENTAILMENT", 0.0) >= 0.72 and overlap_ratio >= 0.42:
                return {
                    "verdict": "SUPPORTED",
                    "confidence": round(scores_by_label["ENTAILMENT"], 2),
                    "reason": f"RoBERTa-MNLI confirmed this statement against reference evidence: '{premise}'"
                }
        except Exception as e:
            logger.debug(f"RoBERTa-MNLI inference fallback: {e}")

    # 9. Grounded entailment check (must verify key entities, years, formulas, AND predicate coverage—never similarity alone!)
    c_entities = extract_proper_entities(c_norm)
    entity_coverage = (
        sum(1 for e in c_entities if e.lower() in p_low or any(part.lower() in p_low for part in e.split())) / len(c_entities)
        if c_entities else 1.0
    )
    years_ok = (not c_years) or bool(c_years & p_years)
    formulas_ok = (not c_forms) or bool(c_forms & p_forms)

    if entity_coverage >= 0.65 and years_ok and formulas_ok and overlap_ratio >= 0.45:
        conf = round(min(0.97, max(0.76, 0.55 + 0.30 * overlap_ratio + 0.12 * entity_coverage)), 2)
        return {
            "verdict": "SUPPORTED",
            "confidence": conf,
            "reason": f"Retrieved reference evidence supports this claim: '{premise}'"
        }

    # Partial topic match without confirming the specific factual assertion
    if entity_coverage >= 0.50 and overlap_ratio >= 0.25:
        return {
            "verdict": "UNSUPPORTED",
            "confidence": 0.40,
            "reason": f"Although the topic matches, the retrieved evidence does not verify the specific assertion in '{claim}'."
        }

    return {
        "verdict": "UNSUPPORTED",
        "confidence": 0.38,
        "reason": "Available reference material does not provide sufficient evidence to support this claim."
    }


def verify_nli_entailment(
    claim: str,
    premise: str,
    similarity_score: float,
    evidence_found: bool = True,
    top_evidences: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Performs Natural Language Inference verification against retrieved evidence passages.
    Outputs one of 4 claim-level statuses:
    - SUPPORTED    -> "Supported" (Evidence supports the claim)
    - CONTRADICTED -> "Contradicted" (Reliable evidence contradicts the claim)
    - UNSUPPORTED  -> "Unsupported" (Sufficient supporting evidence is unavailable)
    - UNCERTAIN    -> "Uncertain" (Evidence is conflicting or inconclusive)
    """
    if not evidence_found or "Insufficient reliable evidence" in premise:
        return {
            "nli_label": "NEUTRAL",
            "nli_user_label": "Sufficient supporting evidence is unavailable",
            "status": "UNSUPPORTED",
            "user_status": "Unsupported",
            "nli_confidence": 0.35,
            "explanation": f"Sufficient reliable reference evidence could not be found to support: '{claim}'."
        }

    candidate_premises = [e["snippet"] for e in (top_evidences or []) if e.get("snippet")]
    if not candidate_premises:
        candidate_premises = [premise]

    pair_results = [_check_single_pair(claim, p) for p in candidate_premises]
    verdicts = [r["verdict"] for r in pair_results]

    # If the top-ranked retrieved passage directly entails the claim with high confidence, trust it
    if pair_results and pair_results[0]["verdict"] == "SUPPORTED" and pair_results[0]["confidence"] >= 0.90:
        return {
            "nli_label": "ENTAILMENT",
            "nli_user_label": "Evidence supports this statement",
            "status": "SUPPORTED",
            "user_status": "Supported",
            "nli_confidence": pair_results[0]["confidence"],
            "explanation": pair_results[0]["reason"]
        }

    # Conflicting evidence across multiple reliable sources -> UNCERTAIN
    if "SUPPORTED" in verdicts and "CONTRADICTED" in verdicts:
        return {
            "nli_label": "NEUTRAL",
            "nli_user_label": "Evidence is conflicting or inconclusive",
            "status": "UNCERTAIN",
            "user_status": "Uncertain",
            "nli_confidence": 0.50,
            "explanation": "Retrieved reference sources contain conflicting or inconclusive evidence regarding this claim."
        }

    # Contradiction takes precedence if any reliable premise contradicts and none cleanly supports
    for res in pair_results:
        if res["verdict"] == "CONTRADICTED":
            return {
                "nli_label": "CONTRADICTION",
                "nli_user_label": "Reference evidence contradicts this statement",
                "status": "CONTRADICTED",
                "user_status": "Contradicted",
                "nli_confidence": res["confidence"],
                "explanation": res["reason"]
            }

    # Support if any top premise entails the claim
    for res in pair_results:
        if res["verdict"] == "SUPPORTED":
            # Blend slight signal from retrieval alignment without treating similarity alone as proof
            conf = round(min(0.98, max(res["confidence"], 0.78)), 2)
            return {
                "nli_label": "ENTAILMENT",
                "nli_user_label": "Evidence supports this statement",
                "status": "SUPPORTED",
                "user_status": "Supported",
                "nli_confidence": conf,
                "explanation": res["reason"]
            }

    # Uncertain vs Unsupported
    for res in pair_results:
        if res["verdict"] == "UNCERTAIN":
            return {
                "nli_label": "NEUTRAL",
                "nli_user_label": "Evidence is inconclusive",
                "status": "UNCERTAIN",
                "user_status": "Uncertain",
                "nli_confidence": res["confidence"],
                "explanation": res["reason"]
            }

    return {
        "nli_label": "NEUTRAL",
        "nli_user_label": "Sufficient supporting evidence is unavailable",
        "status": "UNSUPPORTED",
        "user_status": "Unsupported",
        "nli_confidence": 0.38,
        "explanation": pair_results[0]["reason"] if pair_results else "Sufficient supporting evidence is unavailable for this claim."
    }
