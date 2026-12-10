import os
import logging
import json
import urllib.request
from app.config import settings
from app.services.wiki_service import search_wikipedia_passages

logger = logging.getLogger("factshield.llm")

async def generate_llm_response(prompt: str) -> dict:
    """
    Generates response from Google Gemini API when GEMINI_API_KEY is provided.
    If Gemini API is unavailable, dynamically retrieves Wikipedia evidence for the topic
    and synthesizes an evidence-based answer dynamically.
    Returns: {"text": str, "is_fallback": bool, "mode": str}
    """
    api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")

    if api_key and api_key.strip() and api_key != "your_gemini_api_key_here":
        key = api_key.strip()

        # Method 1: Google GenAI SDK
        try:
            from google import genai
            client = genai.Client(api_key=key)
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
            )
            if response and hasattr(response, 'text') and response.text:
                return {
                    "text": response.text.strip(),
                    "is_fallback": False,
                    "mode": "Gemini 2.5 Flash API"
                }
        except Exception as e:
            logger.debug(f"google.genai SDK attempt: {e}")

        # Method 2: Direct HTTP REST call to Gemini API
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={key}"
            payload = {
                "contents": [{
                    "parts": [{"text": prompt}]
                }]
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=12) as res:
                data = json.loads(res.read().decode("utf-8"))
                candidates = data.get("candidates", [])
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts and "text" in parts[0]:
                        return {
                            "text": parts[0]["text"].strip(),
                            "is_fallback": False,
                            "mode": "Gemini 1.5 REST API"
                        }
        except Exception as e:
            logger.error(f"Gemini REST API call error: {e}")

    # Fallback Mode: Dynamic Wikipedia Evidence Synthesis for Any Question
    logger.info(f"Using Universal Dynamic Knowledge Engine for query: '{prompt}'")
    passages = search_wikipedia_passages(prompt, max_articles=2)

    if passages:
        # Collect distinct lead sentences from top passages
        unique_snippets = []
        for p in passages:
            snip = p["snippet"]
            if snip not in unique_snippets:
                unique_snippets.append(snip)
            if len(unique_snippets) >= 3:
                break

        synthesized_text = " ".join(unique_snippets)
        return {
            "text": synthesized_text,
            "is_fallback": True,
            "mode": "Wikipedia Dynamic Knowledge Engine (Fallback)"
        }

    # Clean domain fallback for edge cases
    return {
        "text": f"{prompt.strip().capitalize()} is a subject of scientific and technological reference. Factual propositions regarding {prompt} can be verified against reference documentation.",
        "is_fallback": True,
        "mode": "Dynamic Knowledge Fallback"
    }
