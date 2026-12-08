from fastapi import APIRouter

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("")
async def get_analytics():
    return {
        "totalQueries": 42,
        "totalClaims": 138,
        "verifiedClaims": 98,
        "contradictedClaims": 24,
        "uncertainClaims": 16,
        "avgConfidence": 84.5,
        "statusDistribution": [
            { "name": "Supported", "value": 98, "color": "#10B981" },
            { "name": "Contradicted", "value": 24, "color": "#EF4444" },
            { "name": "Uncertain", "value": 16, "color": "#F59E0B" }
        ],
        "confidenceTrend": [
            { "day": "Mon", "score": 82 },
            { "day": "Tue", "score": 86 },
            { "day": "Wed", "score": 84 },
            { "day": "Thu", "score": 89 },
            { "day": "Fri", "score": 85 },
            { "day": "Sat", "score": 91 },
            { "day": "Sun", "score": 87 }
        ],
        "activityOverTime": [
            { "date": "Oct 01", "queries": 4, "claims": 12 },
            { "date": "Oct 02", "queries": 7, "claims": 22 },
            { "date": "Oct 03", "queries": 5, "claims": 17 },
            { "date": "Oct 04", "queries": 9, "claims": 30 },
            { "date": "Oct 05", "queries": 11, "claims": 35 },
            { "date": "Oct 06", "queries": 6, "claims": 22 }
        ],
        "sourceUsage": [
            { "source": "Wikipedia DB", "count": 68 },
            { "source": "NASA Science API", "count": 24 },
            { "source": "US Patent Office", "count": 18 },
            { "source": "IEEE Xplore", "count": 15 },
            { "source": "PubMed Central", "count": 13 }
        ],
        "recentActivity": [
            { "id": "1", "query": "Who invented the telephone?", "status": "Supported", "score": 93, "date": "10 mins ago" },
            { "id": "2", "query": "Mars surface exploration history", "status": "Contradicted", "score": 72, "date": "1 hour ago" },
            { "id": "3", "query": "Quantum computing entanglement limit", "status": "Uncertain", "score": 68, "date": "3 hours ago" }
        ]
    }
