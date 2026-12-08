import numpy as np
import logging
import hashlib
from app.services.nlp_utils import tokenize, normalize_text

logger = logging.getLogger("factshield.embeddings")

# Try initializing SentenceTransformer model or fallback to deterministic subword hashing vector
try:
    from sentence_transformers import SentenceTransformer
    _model = SentenceTransformer('all-MiniLM-L6-v2')
    _has_st = True
except Exception as e:
    logger.info(f"SentenceTransformer optional fallback mode: {e}")
    _model = None
    _has_st = False


def _hash_bucket(feature: str, dim: int = 384) -> tuple[int, float]:
    digest = hashlib.blake2b(feature.encode("utf-8"), digest_size=8).digest()
    val = int.from_bytes(digest, "little")
    idx = val % dim
    sign = 1.0 if ((val >> 16) & 1) == 0 else -1.0
    return idx, sign


def get_embedding(text: str) -> np.ndarray:
    if _has_st and _model is not None:
        try:
            return _model.encode(text, convert_to_numpy=True)
        except Exception:
            pass

    # Deterministic 384-d word + character n-gram TF projection fallback
    dim = 384
    vec = np.zeros(dim, dtype=np.float32)
    tokens = tokenize(text, remove_stopwords=True)
    if not tokens:
        tokens = normalize_text(text).lower().split()

    for w in tokens:
        idx, sign = _hash_bucket(f"w:{w}", dim)
        vec[idx] += sign * 2.0

        # Add character 3-grams for morphological similarity (e.g., founder / founded)
        padded = f"^{w}$"
        for i in range(max(1, len(padded) - 2)):
            ngram = padded[i : i + 3]
            n_idx, n_sign = _hash_bucket(f"c:{ngram}", dim)
            vec[n_idx] += n_sign * 0.5

    norm = np.linalg.norm(vec)
    if norm == 0:
        return vec
    return vec / (norm + 1e-8)


def compute_similarity(vec1: np.ndarray, vec2: np.ndarray) -> float:
    dot = float(np.dot(vec1, vec2))
    norm1 = float(np.linalg.norm(vec1))
    norm2 = float(np.linalg.norm(vec2))
    if norm1 == 0 or norm2 == 0:
        return 0.0
    # Clamp cosine similarity to [0, 1] for normalized scoring
    return max(0.0, min(1.0, dot / (norm1 * norm2)))
