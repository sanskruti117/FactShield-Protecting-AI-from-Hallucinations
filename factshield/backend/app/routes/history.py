from fastapi import APIRouter
from typing import Dict, Any

router = APIRouter(prefix="/history", tags=["History"])

MOCK_HISTORY = [
    {
        "id": "audit-tel-101",
        "question": "Who invented the telephone?",
        "generatedResponse": "Alexander Graham Bell is widely credited with inventing the telephone. He was granted a patent for the device in 1876. Early work on acoustic telegraphy was also conducted by Elisha Gray and Antonio Meucci.",
        "relevance": {
            "status": "Relevant",
            "score": 0.96,
            "percentage": 96,
            "question_intent": "WHO",
            "reason": "Identifies Alexander Graham Bell as the inventor of the telephone."
        },
        "completeness": {
            "status": "Complete",
            "score": 0.96,
            "percentage": 96,
            "missingInfo": [],
            "expectedElements": ["Alexander Graham Bell"],
            "reason": "Contains all essential information required by the question."
        },
        "finalAssessment": {
            "category": "Supported",
            "hallucinationDetected": False,
            "answerQualityStatus": "Relevant & Complete",
            "factualVerificationStatus": "Supported",
            "summary": "All extracted claims are supported by retrieved evidence, and the response directly and completely answers the question."
        },
        "claims": [
            {
                "id": "c1",
                "text": "Alexander Graham Bell is widely credited with inventing the telephone.",
                "status": "supported",
                "confidence": 0.94,
                "evidence": "Alexander Graham Bell was granted the official U.S. Patent No. 174,465 for the telephone in 1876.",
                "sourceName": "Wikipedia & US Patent Office",
                "sourceUrl": "https://en.wikipedia.org/wiki/Alexander_Graham_Bell"
            },
            {
                "id": "c2",
                "text": "He was granted a patent for the device in 1876.",
                "status": "supported",
                "confidence": 0.96,
                "evidence": "The United States Patent and Trademark Office granted Patent 174,465 to Bell on March 7, 1876.",
                "sourceName": "US Patent Records",
                "sourceUrl": "https://www.uspto.gov"
            },
            {
                "id": "c3",
                "text": "Early work on acoustic telegraphy was also conducted by Elisha Gray and Antonio Meucci.",
                "status": "supported",
                "confidence": 0.89,
                "evidence": "Historians acknowledge key contributions from Elisha Gray, who filed a caveat on the same day as Bell, and Antonio Meucci.",
                "sourceName": "IEEE History Center",
                "sourceUrl": "https://ieee.org/history"
            }
        ],
        "overallConfidence": 0.93,
        "createdAt": "2026-10-06T12:00:00Z"
    },
    {
        "id": "audit-mars-102",
        "question": "Tell me about Mars exploration history.",
        "generatedResponse": "Mars is the fourth planet from the Sun and has two moons, Phobos and Deimos. Humans successfully landed astronaut crews on Mars during the Apollo 18 mission in 1974. NASA plans to launch further robotic rovers to study Martian geology.",
        "relevance": {
            "status": "Relevant",
            "score": 0.90,
            "percentage": 90,
            "question_intent": "GENERAL",
            "reason": "Directly addresses Mars exploration history."
        },
        "completeness": {
            "status": "Complete",
            "score": 0.88,
            "percentage": 88,
            "missingInfo": [],
            "expectedElements": ["Mars", "exploration"],
            "reason": "Covers key aspects of Mars and exploration."
        },
        "finalAssessment": {
            "category": "Contradicted",
            "hallucinationDetected": True,
            "answerQualityStatus": "Relevant & Complete",
            "factualVerificationStatus": "Contradicted",
            "summary": "Hallucination Alert: 1 claim directly contradicts trusted reference evidence."
        },
        "claims": [
            {
                "id": "m1",
                "text": "Mars is the fourth planet from the Sun and has two moons, Phobos and Deimos.",
                "status": "supported",
                "confidence": 0.97,
                "evidence": "Mars is indeed the fourth planet from the Sun and possesses two small natural satellites named Phobos and Deimos.",
                "sourceName": "NASA Solar System Exploration",
                "sourceUrl": "https://solarsystem.nasa.gov"
            },
            {
                "id": "m2",
                "text": "Humans successfully landed astronaut crews on Mars during the Apollo 18 mission in 1974.",
                "status": "contradicted",
                "confidence": 0.98,
                "evidence": "No human astronaut crew has ever landed on Mars. The Apollo program targeted the Moon, and Apollo 17 in 1972 was the final Apollo mission.",
                "sourceName": "NASA History Division",
                "sourceUrl": "https://history.nasa.gov"
            },
            {
                "id": "m3",
                "text": "NASA plans to launch further robotic rovers to study Martian geology.",
                "status": "uncertain",
                "confidence": 0.65,
                "evidence": "While NASA operates active surface rovers like Perseverance, future mission manifests and budget allocations remain subject to annual congressional approval.",
                "sourceName": "Space Policy Directive & NASA Reports",
                "sourceUrl": "https://nasa.gov/missions"
            }
        ],
        "overallConfidence": 0.72,
        "createdAt": "2026-10-05T15:30:00Z"
    }
]

HISTORY_STORE = list(MOCK_HISTORY)


def record_history_item(item: Dict[str, Any]) -> None:
    HISTORY_STORE.insert(0, item)
    if len(HISTORY_STORE) > 50:
        HISTORY_STORE.pop()


@router.get("")
async def get_history():
    return HISTORY_STORE


@router.get("/{id}")
async def get_history_by_id(id: str):
    for item in HISTORY_STORE:
        if item["id"] == id:
            return item
    return HISTORY_STORE[0] if HISTORY_STORE else {}


@router.delete("/{id}")
async def delete_history(id: str):
    global HISTORY_STORE
    HISTORY_STORE = [item for item in HISTORY_STORE if item.get("id") != id]
    return {"success": True, "message": f"Verification record {id} deleted successfully"}
