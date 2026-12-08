from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class ClaimItem(BaseModel):
    id: Optional[str] = None
    claim_id: Optional[int] = None
    text: str
    status: str  # "SUPPORTED", "CONTRADICTED", "UNSUPPORTED", "UNCERTAIN"
    user_status: Optional[str] = None
    confidence: float
    confidence_percentage: Optional[int] = None
    similarity_score: Optional[float] = None
    bm25_score: Optional[float] = None
    hybrid_score: Optional[float] = None
    evidence: str
    sourceName: Optional[str] = "Trusted Evidence Source"
    sourceUrl: Optional[str] = None
    explanation: Optional[str] = None


class RelevanceResult(BaseModel):
    status: str  # "Relevant", "Partially Relevant", "Irrelevant", "Not Evaluated"
    score: float
    percentage: int
    question_intent: Optional[str] = "GENERAL"
    reason: str


class CompletenessResult(BaseModel):
    status: str  # "Complete", "Partially Complete", "Incomplete", "Not Evaluated"
    score: float
    percentage: int
    missingInfo: List[str] = []
    expectedElements: List[str] = []
    reason: str


class FinalAssessment(BaseModel):
    category: str  # "Supported", "Contradicted", "Unsupported", "Uncertain", "Incomplete", "Irrelevant"
    hallucinationDetected: bool
    answerQualityStatus: str
    factualVerificationStatus: str
    summary: str


class VerificationRequest(BaseModel):
    question: Optional[str] = None
    text: Optional[str] = None
    mode: Optional[str] = "standard"


class VerificationResponse(BaseModel):
    id: str
    question: Optional[str] = ""
    generatedResponse: str
    generationMode: Optional[str] = ""
    relevance: Optional[RelevanceResult] = None
    completeness: Optional[CompletenessResult] = None
    finalAssessment: Optional[FinalAssessment] = None
    claimSummary: Optional[Dict[str, int]] = None
    claims: List[Dict[str, Any]]
    overallConfidence: float
    overallConfidencePercentage: Optional[int] = None
    trustScoreDisplay: Optional[str] = None
    plainEnglishSummary: Optional[Dict[str, str]] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)


class UserRegister(BaseModel):
    name: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict
