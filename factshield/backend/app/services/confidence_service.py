from typing import Dict, Any

def calculate_confidence_score(
    semantic_similarity: float,
    nli_confidence: float,
    nli_label: str,
    source_reliability: float = 0.85,
    evidence_found: bool = True,
    claim_status: str = ""
) -> Dict[str, Any]:
    """
    Calculates weighted factual confidence score using 4 core factors:
    1. Semantic Similarity / Hybrid Retrieval Alignment (Weight: 0.35)
    2. NLI Probability / Entailment (Weight: 0.35)
    3. Source Reliability (Weight: 0.15)
    4. Evidence Consistency & Availability (Weight: 0.15)

    Confidence Levels:
    - 0% - 59%   -> Low Confidence
    - 60% - 79%  -> Moderate Confidence
    - 80% - 100% -> High Confidence
    """
    status_upper = (claim_status or "").upper()

    if not evidence_found or status_upper == "UNSUPPORTED":
        score = round(min(0.45, max(0.20, 0.25 + 0.20 * semantic_similarity)), 2)
        return {
            "score": score,
            "percentage": int(round(score * 100)),
            "level": "Low",
            "weights": {
                "semantic_similarity": 0.35,
                "nli_confidence": 0.35,
                "source_reliability": 0.15,
                "evidence_consistency": 0.15
            }
        }

    w_sim = 0.35
    w_nli = 0.35
    w_src = 0.15
    w_cons = 0.15

    if nli_label == "CONTRADICTION" or status_upper == "CONTRADICTED":
        # Contradicted claim has low factual trustworthiness despite high detection confidence
        trust_score = round(max(0.10, 0.30 - 0.15 * nli_confidence), 2)
        return {
            "score": trust_score,
            "percentage": int(round(trust_score * 100)),
            "level": "Low",
            "weights": {
                "semantic_similarity": w_sim,
                "nli_confidence": w_nli,
                "source_reliability": w_src,
                "evidence_consistency": w_cons
            }
        }

    consistency = 0.92 if nli_label == "ENTAILMENT" else 0.50
    raw_score = (
        (semantic_similarity * w_sim) +
        (nli_confidence * w_nli) +
        (source_reliability * w_src) +
        (consistency * w_cons)
    )

    # Ensure grounded SUPPORTED claims reflect strong confidence
    if status_upper == "SUPPORTED" and nli_label == "ENTAILMENT":
        raw_score = max(raw_score, 0.78)

    final_score = round(min(0.99, max(0.10, raw_score)), 2)
    percentage = int(round(final_score * 100))

    if percentage >= 80:
        level = "High"
    elif percentage >= 60:
        level = "Moderate"
    else:
        level = "Low"

    return {
        "score": final_score,
        "percentage": percentage,
        "level": level,
        "weights": {
            "semantic_similarity": w_sim,
            "nli_confidence": w_nli,
            "source_reliability": w_src,
            "evidence_consistency": w_cons
        }
    }
