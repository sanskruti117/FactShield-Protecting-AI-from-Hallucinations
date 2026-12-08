from fastapi import APIRouter, HTTPException
from app.models.verify import VerificationRequest
from app.services.verifier import run_verification_pipeline
from app.routes.history import record_history_item

router = APIRouter(tags=["Verification"])


@router.post("/verify")
async def verify_response_endpoint(payload: VerificationRequest):
    text = payload.text or payload.question
    if not text:
        raise HTTPException(status_code=400, detail="Must provide question or response text for verification")
    result = await run_verification_pipeline(question=payload.question, response_text=payload.text)
    record_history_item(result)
    return result


@router.post("/generate-and-verify")
async def generate_and_verify_endpoint(payload: VerificationRequest):
    question = payload.question or payload.text
    if not question:
        raise HTTPException(status_code=400, detail="Question is required to generate and verify AI response")
    result = await run_verification_pipeline(question=question)
    record_history_item(result)
    return result
