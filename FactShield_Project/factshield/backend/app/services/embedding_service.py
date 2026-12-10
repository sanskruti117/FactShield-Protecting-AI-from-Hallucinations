import numpy as np
import logging

logger = logging.getLogger("factshield.embeddings")

# Try initializing SentenceTransformer model or fallback to vector similarity math
try:
    from sentence_transformers import SentenceTransformer
    _model = SentenceTransformer('all-MiniLM-L6-v2')
    _has_st = True
except Exception as e:
    logger.info(f"SentenceTransformer optional fallback mode: {e}")
    _model = None
    _has_st = False

def get_embedding(text: str) -> np.ndarray:
    if _has_st and _model is not None:
        try:
            return _model.encode(text, convert_to_numpy=True)
        except Exception:
            pass
            
    # Lightweight TF-IDF / character vector embedding fallback
    words = text.lower().split()
    vec = np.zeros(384, dtype=np.float32)
    for idx, w in enumerate(words):
        pos = sum(ord(c) for c in w) % 384
        vec[pos] += 1.0
    norm = np.linalg.norm(vec)
    return vec / (norm + 1e-8)

def compute_similarity(vec1: np.ndarray, vec2: np.ndarray) -> float:
    dot = np.dot(vec1, vec2)
    norm1 = np.linalg.norm(vec1)
    norm2 = np.linalg.norm(vec2)
    if norm1 == 0 or norm2 == 0:
        return 0.0
    return float(dot / (norm1 * norm2))
