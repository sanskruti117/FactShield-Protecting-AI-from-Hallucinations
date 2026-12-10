from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class ClaimItem(BaseModel):
    id: Optional[str] = None
    text: str
    status: str  # "supported", "contradicted", "uncertain"
    confidence: float
    evidence: str
    sourceName: Optional[str] = "Trusted Evidence Source"
    sourceUrl: Optional[str] = None

class VerificationRequest(BaseModel):
    question: Optional[str] = None
    text: Optional[str] = None
    mode: Optional[str] = "standard"

class VerificationResponse(BaseModel):
    id: str
    question: Optional[str] = ""
    generatedResponse: str
    claims: List[ClaimItem]
    overallConfidence: float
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
