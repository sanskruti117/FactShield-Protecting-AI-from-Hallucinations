from typing import Dict, Any

def calculate_confidence_score(
    semantic_similarity: float,
    nli_confidence: float,
    nli_label: str,
    source_reliability: float = 0.85,
    evidence_found: bool = True
) -> Dict[str, Any]:
    """
    Calculates weighted confidence score using 4 core factors:
    1. Semantic Similarity (Weight: 0.35)
    2. NLI Probability / Entailment (Weight: 0.35)
    3. Source Reliability (Weight: 0.15)
    4. Evidence Consistency & Availability (Weight: 0.15)
    
    Confidence Levels:
    - 0% – 59%  -> Low Confidence
    - 60% – 79% -> Moderate Confidence
    - 80% – 100% -> High Confidence
    """
    if not evidence_found:
        return {
            "score": 0.35,
            "percentage": 35,
            "level": "Low",
            "weights": {
                "semantic_similarity": 0.35,
                "nli_confidence": 0.35,
                "source_reliability": 0.15,
                "evidence_consistency": 0.15
            }
        }

    # Factor weights
    w_sim = 0.35
    w_nli = 0.35
    w_src = 0.15
    w_cons = 0.15

    # Consistency adjustment based on NLI status
    consistency = 0.90 if nli_label == "ENTAILMENT" else (0.20 if nli_label == "CONTRADICTION" else 0.50)

    # Weighted calculation formula
    raw_score = (
        (semantic_similarity * w_sim) +
        (nli_confidence * w_nli) +
        (source_reliability * w_src) +
        (consistency * w_cons)
    )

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
