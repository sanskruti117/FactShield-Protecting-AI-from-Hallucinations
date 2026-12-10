import re
from typing import List, Dict, Any

def extract_claims(text: str) -> List[Dict[str, Any]]:
    """
    Deconstructs LLM response text into atomic factual propositions/claims.
    Returns structured list of claim objects:
    [
        {"claim_id": 1, "text": "...", "type": "factual"},
        ...
    ]
    """
    if not text or not text.strip():
        return []

    # Clean bullet points, markdown bolding, and list numbers
    cleaned_text = re.sub(r'^\s*[\*\-\•\d+\.]\s*', '', text, flags=re.MULTILINE)
    cleaned_text = re.sub(r'\*\*(.*?)\*\*', r'\1', cleaned_text)

    # Split text into sentences using regex boundary
    raw_sentences = re.split(r'(?<=[.!?])\s+', cleaned_text.strip())

    structured_claims = []
    claim_counter = 1

    for s in raw_sentences:
        clean_sentence = s.strip()

        # Skip headers or very short fragments
        if len(clean_sentence) < 12:
            continue

        # Sub-split complex compound sentences joined by semicolon or strong conjunctions
        if ';' in clean_sentence:
            parts = clean_sentence.split(';')
            for p in parts:
                p_clean = p.strip()
                if len(p_clean) >= 12:
                    structured_claims.append({
                        "claim_id": claim_counter,
                        "text": p_clean if p_clean.endswith('.') else f"{p_clean}.",
                        "type": "factual"
                    })
                    claim_counter += 1
        else:
            structured_claims.append({
                "claim_id": claim_counter,
                "text": clean_sentence,
                "type": "factual"
            })
            claim_counter += 1

    if not structured_claims:
        structured_claims.append({
            "claim_id": 1,
            "text": text.strip(),
            "type": "factual"
        })

    return structured_claims
