import uuid
import time
import asyncio
import logging
from datetime import datetime
from typing import Dict, Any, Optional, List
from app.services.llm_service import generate_llm_response
from app.services.relevance_service import check_answer_relevance
from app.services.completeness_service import check_answer_completeness
from app.services.claim_extraction import extract_claims
from app.services.rag_service import perform_dynamic_rag, retrieve_evidence_for_query
from app.services.nli_service import verify_nli_entailment
from app.services.confidence_service import calculate_confidence_score

logger = logging.getLogger("factshield.verifier")


def _build_final_assessment(
    relevance: Dict[str, Any],
    completeness: Dict[str, Any],
    supported_claims: list,
    contradicted_claims: list,
    unsupported_claims: list,
    uncertain_claims: list,
    has_question: bool
) -> Dict[str, Any]:
    """
    Combines claim-level factual verification with answer-level relevance & completeness
    into a clear 6-category final assessment without conflating irrelevance/incompleteness
    with factual hallucination.
    """
    if contradicted_claims:
        factual_status = "Contradicted"
    elif unsupported_claims and not supported_claims:
        factual_status = "Unsupported"
    elif uncertain_claims and not supported_claims:
        factual_status = "Uncertain"
    elif unsupported_claims:
        factual_status = "Unsupported"
    elif uncertain_claims:
        factual_status = "Uncertain"
    elif supported_claims:
        factual_status = "Supported"
    else:
        factual_status = "Unsupported"

    rel_status = relevance.get("status", "Not Evaluated")
    comp_status = completeness.get("status", "Not Evaluated")
    missing_info = completeness.get("missingInfo", [])

    if has_question:
        if rel_status == "Irrelevant":
            answer_quality = "Irrelevant (Poor)"
        elif comp_status in ("Incomplete", "Partially Complete"):
            answer_quality = f"{rel_status} ({comp_status})"
        else:
            answer_quality = f"{rel_status} & {comp_status}"
    else:
        answer_quality = "Not Evaluated (No Question Provided)"

    # 1. False claims ALWAYS flagged as Contradicted (Hallucination), even if relevant
    if contradicted_claims:
        return {
            "category": "Contradicted",
            "hallucinationDetected": True,
            "answerQualityStatus": answer_quality,
            "factualVerificationStatus": factual_status,
            "summary": (
                f"Hallucination Alert: {len(contradicted_claims)} claim(s) directly contradict trusted reference evidence. "
                f"Answer relevance is '{rel_status}' and completeness is '{comp_status}'."
            )
        }

    # 2. Irrelevant response -> Irrelevant (and Unsupported if claims lack evidence)
    if has_question and rel_status == "Irrelevant":
        return {
            "category": "Irrelevant",
            "hallucinationDetected": False,
            "answerQualityStatus": answer_quality,
            "factualVerificationStatus": factual_status,
            "summary": (
                "The response does not answer the user's question (Irrelevant & Incomplete). "
                + (
                    "Its claims also lack supporting evidence for this question (Unsupported)."
                    if factual_status == "Unsupported"
                    else "No factual contradictions were found in its statements—this is a relevance issue rather than a hallucination."
                )
            )
        }

    # 3. Relevant / Partially Relevant but missing essential info -> Incomplete
    if has_question and comp_status in ("Incomplete", "Partially Complete"):
        missing_str = "; ".join(missing_info[:3]) if missing_info else "essential details"
        return {
            "category": "Incomplete",
            "hallucinationDetected": False,
            "answerQualityStatus": answer_quality,
            "factualVerificationStatus": factual_status,
            "summary": (
                f"The response is {comp_status.lower()} for the question ({missing_str}). "
                "No factual contradictions were detected."
            )
        }

    # 4. Unsupported claims
    if factual_status == "Unsupported":
        return {
            "category": "Unsupported",
            "hallucinationDetected": False,
            "answerQualityStatus": answer_quality,
            "factualVerificationStatus": factual_status,
            "summary": "Sufficient supporting evidence was unavailable in reference sources to verify one or more claims."
        }

    # 5. Uncertain / conflicting evidence
    if factual_status == "Uncertain":
        return {
            "category": "Uncertain",
            "hallucinationDetected": False,
            "answerQualityStatus": answer_quality,
            "factualVerificationStatus": factual_status,
            "summary": "Retrieved evidence is conflicting or inconclusive for one or more claims."
        }

    # 6. Fully Supported, Relevant, and Complete
    return {
        "category": "Supported",
        "hallucinationDetected": False,
        "answerQualityStatus": answer_quality,
        "factualVerificationStatus": factual_status,
        "summary": "All extracted claims are supported by retrieved evidence, and the response directly and completely answers the question."
    }


def _verify_single_claim_sync(
    item: Dict[str, Any],
    clean_question: Optional[str],
    shared_passages: List[Dict[str, Any]],
    is_irrelevant_response: bool
) -> Dict[str, Any]:
    claim_str = item["text"]
    claim_id = item["claim_id"]

    rag_res = perform_dynamic_rag(
        claim_str,
        query_context=clean_question or "",
        pre_fetched_passages=shared_passages
    )

    nli_res = verify_nli_entailment(
        claim=claim_str,
        premise=rag_res["snippet"],
        similarity_score=rag_res["similarity"],
        evidence_found=rag_res["evidence_found"],
        top_evidences=rag_res.get("top_evidences", [])
    )

    # If the overall response is irrelevant and claim wasn't definitively supported or contradicted, mark UNSUPPORTED
    if is_irrelevant_response and nli_res["status"] == "UNCERTAIN":
        nli_res["status"] = "UNSUPPORTED"
        nli_res["user_status"] = "Unsupported"
        nli_res["nli_user_label"] = "Response is irrelevant and claim lacks supporting evidence"
        nli_res["explanation"] = "This claim does not answer the question and lacks definitive supporting evidence."

    conf_data = calculate_confidence_score(
        semantic_similarity=rag_res.get("hybrid_score", rag_res["similarity"]),
        nli_confidence=nli_res["nli_confidence"],
        nli_label=nli_res["nli_label"],
        source_reliability=rag_res["source_reliability"],
        evidence_found=rag_res["evidence_found"],
        claim_status=nli_res["status"]
    )

    pct = conf_data["percentage"]
    trust_label = "Highly Trustworthy" if pct >= 80 else ("Moderate Confidence" if pct >= 60 else "Low Confidence")

    return {
        "id": f"c-{claim_id}",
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
        "bm25_score": rag_res.get("bm25_score", 0.0),
        "hybrid_score": rag_res.get("hybrid_score", rag_res["similarity"]),
        "entity_alignment": rag_res.get("entity_alignment", 0.0),
        "nli_confidence": nli_res["nli_confidence"],
        "evidence": rag_res["snippet"],
        "source": rag_res["sourceName"],
        "source_name": rag_res["sourceName"],
        "sourceName": rag_res["sourceName"],
        "source_url": rag_res["sourceUrl"],
        "sourceUrl": rag_res["sourceUrl"],
        "explanation": nli_res["explanation"]
    }


async def run_verification_pipeline(question: Optional[str] = None, response_text: Optional[str] = None) -> Dict[str, Any]:
    """
    Executes the full FactShield Verification Pipeline with shared passage caching and parallel claim verification:
    1. LLM Response Generation (if question provided without pasted text)
    2. Answer Relevance Check (before claim extraction)
    3. Answer Completeness Check (before claim extraction)
    4. Atomic Claim Extraction
    5. Parallel Hybrid Evidence Retrieval (BM25 + Dense Semantic/FAISS) + NLI Verification
    6. Confidence Scoring & Final 6-Category Assessment
    """
    t_start = time.time()
    clean_question = question.strip() if question and question.strip() else None
    logger.info(f"Query received: '{clean_question or response_text}' at {datetime.utcnow().isoformat()}")

    # Step 1: Generate LLM Response
    t0 = time.time()
    shared_passages: List[Dict[str, Any]] = []
    if clean_question and not response_text:
        llm_output = await generate_llm_response(clean_question)
        generated_response = llm_output["text"]
        generation_mode = llm_output.get("mode", "Gemini API")
        shared_passages = llm_output.get("retrieved_passages", []) or []
    else:
        generated_response = (response_text or "No text provided for analysis.").strip()
        generation_mode = "User Pasted Text"
    llm_gen_time = round(time.time() - t0, 3)

    # Fetch shared reference passages once if question is present and not already fetched
    if clean_question and not shared_passages:
        shared_passages = await asyncio.to_thread(retrieve_evidence_for_query, clean_question, 2)

    # Step 2: Answer Relevance Checker (BEFORE claim extraction)
    t_qual = time.time()
    relevance_result = check_answer_relevance(clean_question or "", generated_response)

    # Step 3: Answer Completeness Checker (BEFORE claim extraction, reusing shared_passages)
    completeness_result = check_answer_completeness(
        clean_question or "",
        generated_response,
        relevance_result=relevance_result,
        pre_fetched_passages=shared_passages
    )
    quality_check_time = round(time.time() - t_qual, 3)

    # Step 4: Extract Atomic Factual Claims
    t1 = time.time()
    extracted_claims = extract_claims(generated_response, question=clean_question)
    claim_extraction_time = round(time.time() - t1, 3)

    # Step 5 & 6: Parallel Hybrid RAG Retrieval + NLI Verification per Claim
    t_rag_start = time.time()
    is_irrelevant = bool(clean_question and relevance_result.get("status") == "Irrelevant")
    claims_analysis = await asyncio.gather(*[
        asyncio.to_thread(
            _verify_single_claim_sync,
            item,
            clean_question,
            shared_passages,
            is_irrelevant
        )
        for item in extracted_claims
    ])
    claims_analysis = list(claims_analysis)
    rag_nli_time = round(time.time() - t_rag_start, 3)
    total_verification_time = round(time.time() - t_start, 3)

    total_score = sum(c["confidence"] for c in claims_analysis)
    supported_claims = [c["text"] for c in claims_analysis if c["status"] == "SUPPORTED"]
    contradicted_claims = [c["text"] for c in claims_analysis if c["status"] == "CONTRADICTED"]
    unsupported_claims = [c["text"] for c in claims_analysis if c["status"] == "UNSUPPORTED"]
    uncertain_claims = [c["text"] for c in claims_analysis if c["status"] == "UNCERTAIN"]

    avg_confidence = round(total_score / len(claims_analysis), 2) if claims_analysis else 0.50
    overall_pct = int(round(avg_confidence * 100))

    final_assessment = _build_final_assessment(
        relevance=relevance_result,
        completeness=completeness_result,
        supported_claims=supported_claims,
        contradicted_claims=contradicted_claims,
        unsupported_claims=unsupported_claims,
        uncertain_claims=uncertain_claims,
        has_question=bool(clean_question)
    )

    plain_english_summary = {
        "what_ai_got_right": (
            f"The AI correctly stated {len(supported_claims)} verified fact(s): " + "; ".join([f'"{c}"' for c in supported_claims[:2]])
            if supported_claims else "No claims could be fully verified against reference sources."
        ),
        "did_ai_make_mistakes": (
            f"Yes, {len(contradicted_claims)} possible AI hallucination(s) detected: " + "; ".join([f'"{c}"' for c in contradicted_claims[:2]])
            if contradicted_claims else (
                f"No direct factual contradictions detected, though the response was {relevance_result['status'].lower()} ({completeness_result['status'].lower()})."
                if clean_question and (relevance_result["status"] == "Irrelevant" or completeness_result["status"] != "Complete")
                else "No direct factual contradictions were detected in this response."
            )
        ),
        "what_to_double_check": (
            (
                f"Missing essential information: {'; '.join(completeness_result['missingInfo'])}. "
                if completeness_result.get("missingInfo") else ""
            ) + (
                f"Double-check {len(unsupported_claims) + len(uncertain_claims)} claim(s) lacking definitive support."
                if (unsupported_claims or uncertain_claims)
                else ("All extracted factual statements passed reference verification." if not completeness_result.get("missingInfo") else "")
            )
        ).strip()
    }

    return {
        "id": f"audit-{uuid.uuid4().hex[:8]}",
        "question": clean_question or "Pasted Response Text (No Reference Question)",
        "hasQuestion": bool(clean_question),
        "generatedResponse": generated_response,
        "generationMode": generation_mode,
        "relevance": relevance_result,
        "completeness": completeness_result,
        "finalAssessment": final_assessment,
        "claimSummary": {
            "total": len(claims_analysis),
            "supported": len(supported_claims),
            "contradicted": len(contradicted_claims),
            "unsupported": len(unsupported_claims),
            "uncertain": len(uncertain_claims)
        },
        "claims": claims_analysis,
        "overallConfidence": avg_confidence,
        "overallConfidencePercentage": overall_pct,
        "trustScoreDisplay": f"{overall_pct}% — " + ("Highly Trustworthy" if overall_pct >= 80 else ("Moderate Confidence" if overall_pct >= 60 else "Low Confidence")),
        "plainEnglishSummary": plain_english_summary,
        "createdAt": datetime.utcnow().isoformat() + "Z",
        "timings": {
            "llm_generation_time_sec": llm_gen_time,
            "quality_check_time_sec": quality_check_time,
            "claim_extraction_time_sec": claim_extraction_time,
            "rag_nli_time_sec": rag_nli_time,
            "total_verification_time_sec": total_verification_time
        }
    }
