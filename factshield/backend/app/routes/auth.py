from fastapi import APIRouter, HTTPException, Depends
from app.models.verify import UserRegister, UserLogin, TokenResponse

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=TokenResponse)
async def register(user_data: UserRegister):
    return {
        "access_token": f"jwt_factshield_{user_data.email}",
        "token_type": "bearer",
        "user": {
            "id": "u-101",
            "name": user_data.name,
            "email": user_data.email
        }
    }

@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    if not credentials.email or not credentials.password:
        raise HTTPException(status_code=400, detail="Email and password required")
        
    return {
        "access_token": f"jwt_factshield_{credentials.email}",
        "token_type": "bearer",
        "user": {
            "id": "u-101",
            "name": credentials.email.split("@")[0].title() or "Researcher",
            "email": credentials.email
        }
    }
