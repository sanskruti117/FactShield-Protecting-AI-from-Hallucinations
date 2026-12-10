import uuid
import time
import logging
from datetime import datetime
from typing import Dict, Any
from app.services.llm_service import generate_llm_response
from app.services.claim_extraction import extract_claims
from app.services.rag_service import perform_dynamic_rag
from app.services.nli_service import verify_nli_entailment
from app.services.confidence_service import calculate_confidence_score

logger = logging.getLogger("factshield.verifier")

async def run_verification_pipeline(question: str = None, response_text: str = None) -> Dict[str, Any]:
    """
    Executes Full Verification Pipeline internally while producing plain-English user UI outputs:
    - SUPPORTED -> "Verified / Supported"
    - CONTRADICTED -> "Possible AI Hallucination"
    - UNCERTAIN -> "Needs Verification"
    """
    t_start = time.time()
    logger.info(f"Query received: '{question or response_text}' at {datetime.utcnow().isoformat()}")

    # Step 1 & 2: Generate LLM Response
    t0 = time.time()
    if question and not response_text:
        llm_output = await generate_llm_response(question)
        generated_response = llm_output["text"]
        generation_mode = llm_output.get("mode", "Gemini API")
    else:
        generated_response = response_text or "No text provided for analysis."
        generation_mode = "User Pasted Text"
    llm_gen_time = round(time.time() - t0, 3)

    # Step 3: Extract Atomic Factual Claims
    t1 = time.time()
    extracted_claims = extract_claims(generated_response)
    claim_extraction_time = round(time.time() - t1, 3)

    claims_analysis = []
    total_score = 0.0

    supported_claims = []
    contradicted_claims = []
    uncertain_claims = []

    t_rag_start = time.time()
    for item in extracted_claims:
        claim_str = item["text"]
        claim_id = item["claim_id"]

        # Step 4, 5, 6, 7: Dynamic FAISS RAG Retrieval
        rag_res = perform_dynamic_rag(claim_str, query_context=question or "")

        # Step 8: RoBERTa NLI Fact Verification
        nli_res = verify_nli_entailment(
            claim=claim_str,
            premise=rag_res["snippet"],
            similarity_score=rag_res["similarity"],
            evidence_found=rag_res["evidence_found"]
        )

        # Step 9: Multi-Factor Weighted Trust Score Calculation
        conf_data = calculate_confidence_score(
            semantic_similarity=rag_res["similarity"],
            nli_confidence=nli_res["nli_confidence"],
            nli_label=nli_res["nli_label"],
            source_reliability=rag_res["source_reliability"],
            evidence_found=rag_res["evidence_found"]
        )

        pct = conf_data["percentage"]
        trust_label = "Highly Trustworthy" if pct >= 80 else ("Moderate Confidence" if pct >= 60 else "Low Confidence")

        claim_obj = {
            "claim_id": claim_id,
            "text": claim_str,
            "status": nli_res["status"],
            "user_status": nli_res["user_status"],
            "nli_label": nli_res["nli_label"],
            "nli_user_label": nli_res["nli_user_label"],
            "confidence": conf_data["score"],
            "confidence_percentage": pct,
            "trust_score_display": f"{pct}% — {trust_label}",
            "confidence_level": conf_data["level"],
            "similarity_score": rag_res["similarity"],
            "nli_confidence": nli_res["nli_confidence"],
            "evidence": rag_res["snippet"],
            "source": rag_res["sourceName"],
            "source_name": rag_res["sourceName"],
            "source_url": rag_res["sourceUrl"],
            "explanation": nli_res["explanation"]
        }

        claims_analysis.append(claim_obj)
        total_score += conf_data["score"]

        if nli_res["status"] == "SUPPORTED":
            supported_claims.append(claim_str)
        elif nli_res["status"] == "CONTRADICTED":
            contradicted_claims.append(claim_str)
        else:
            uncertain_claims.append(claim_str)

    rag_nli_time = round(time.time() - t_rag_start, 3)
    total_verification_time = round(time.time() - t_start, 3)

    avg_confidence = round(total_score / len(claims_analysis), 2) if claims_analysis else 0.85
    overall_pct = int(round(avg_confidence * 100))

    # Dynamic Plain-English Summary Answering 3 Questions
    plain_english_summary = {
        "what_ai_got_right": (
            f"The AI correctly stated {len(supported_claims)} verified facts: " + "; ".join([f'"{c}"' for c in supported_claims[:2]])
            if supported_claims else "No claims could be fully verified against reference sources."
        ),
        "did_ai_make_mistakes": (
            f"Yes, {len(contradicted_claims)} possible AI hallucination(s) detected: " + "; ".join([f'"{c}"' for c in contradicted_claims[:2]])
            if contradicted_claims else "No direct factual contradictions were detected in this response."
        ),
        "what_to_double_check": (
            f"Please double-check {len(uncertain_claims)} statement(s) that lacked sufficient online evidence: " + "; ".join([f'"{c}"' for c in uncertain_claims[:2]])
            if uncertain_claims else "All extracted factual statements passed reference verification."
        )
    }

    return {
        "id": f"audit-{uuid.uuid4().hex[:8]}",
        "question": question or "Pasted Response Text",
        "generatedResponse": generated_response,
        "generationMode": generation_mode,
        "claims": claims_analysis,
        "overallConfidence": avg_confidence,
        "overallConfidencePercentage": overall_pct,
        "trustScoreDisplay": f"{overall_pct}% — " + ("Highly Trustworthy" if overall_pct >= 80 else ("Moderate Confidence" if overall_pct >= 60 else "Low Confidence")),
        "plainEnglishSummary": plain_english_summary,
        "createdAt": datetime.utcnow().isoformat() + "Z",
        "timings": {
            "llm_generation_time_sec": llm_gen_time,
            "claim_extraction_time_sec": claim_extraction_time,
            "rag_nli_time_sec": rag_nli_time,
            "total_verification_time_sec": total_verification_time
        }
    }
