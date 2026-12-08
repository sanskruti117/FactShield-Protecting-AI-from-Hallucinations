import os
import re
import logging
import json
import urllib.request
from typing import List, Dict, Any
from app.config import settings
from app.services.wiki_service import search_wikipedia_passages
from app.services.nlp_utils import (
    analyze_question_intent,
    tokenize,
    stem_basic,
    extract_proper_entities,
    extract_years,
    extract_chemical_formulas,
    normalize_text,
)

logger = logging.getLogger("factshield.llm")

ANSWER_GENERATION_SYSTEM_PROMPT = """You are FactShield's precision factual assistant. Follow these rules strictly:
1. Always answer the exact question asked by the user.
2. Give the direct answer in the very first sentence.
3. Avoid unnecessary background information, biography, or corporate overview unless explicitly asked.
4. Do not generate unrelated facts or trivia.
5. Follow question-type rules:
   - WHO questions: directly identify the person or people.
   - WHEN questions: directly provide the date or year.
   - WHERE questions: directly provide the location.
   - WHY questions: directly explain the reason.
   - HOW questions: directly explain the process.
6. If the answer is unknown or uncertain, explicitly state: "This cannot be verified with certainty."
7. Never fabricate facts, dates, numbers, citations, or evidence.
8. Keep answers concise, clear, and factual (typically 1-2 direct sentences).

Example:
Question: Who founded Microsoft?
Answer: Microsoft was founded by Bill Gates and Paul Allen in 1975."""


def build_answer_generation_prompt(question: str) -> str:
    """Builds a strict, intent-focused prompt for Gemini answer generation."""
    intent_info = analyze_question_intent(question)
    intent_hint = {
        "WHO": "Identify the specific person or people in the first sentence.",
        "WHEN": "Provide the specific date or year in the first sentence.",
        "WHERE": "Provide the specific location in the first sentence.",
        "WHY": "Explain the direct reason in the first sentence.",
        "HOW": "Explain the process clearly starting in the first sentence.",
        "WHAT_FORMULA": "State the exact chemical formula in the first sentence.",
        "WHAT_NUMERIC": "Provide the exact number or quantity in the first sentence.",
    }.get(intent_info["intent"], "Provide the direct factual answer in the first sentence.")

    return (
        f"{ANSWER_GENERATION_SYSTEM_PROMPT}\n\n"
        f"Question Intent Guidance: {intent_hint}\n"
        f"Question: {question.strip()}\n"
        f"Direct Factual Answer:"
    )


def _score_sentence_for_intent(sentence: str, question: str, intent_info: Dict[str, Any]) -> float:
    """Scores a reference sentence on how directly it answers the specific question intent."""
    s_norm = normalize_text(sentence)
    s_low = s_norm.lower()
    s_tokens = set(tokenize(s_norm))
    s_stems = {stem_basic(t) for t in s_tokens}

    score = 0.0
    subject_terms = intent_info.get("subject_terms", [])
    relation_terms = intent_info.get("relation_terms", [])

    # Subject match is essential
    if subject_terms:
        subj_hits = sum(1 for t in subject_terms if t in s_tokens or stem_basic(t) in s_stems)
        if subj_hits == 0:
            return -5.0
        score += 3.0 * (subj_hits / len(subject_terms))

    # Relation match (e.g., founded/founder, invented/inventor, capital, formula)
    if relation_terms:
        rel_stems = {stem_basic(r) for r in relation_terms}
        rel_hits = sum(1 for r in rel_stems if r in s_stems)
        score += 4.5 * min(1.0, rel_hits)

    intent = intent_info["intent"]
    if intent == "WHO":
        # Prefer sentences with person entities and action verbs like founded/invented/created
        entities = [e for e in extract_proper_entities(s_norm) if e.lower() not in set(subject_terms)]
        if entities:
            score += 3.0
        if re.search(r"\b(founded by|co-founded by|invented by|created by|written by|discovered by)\b", s_low):
            score += 4.0
        # Penalize pure corporate/geographical overview when user asked WHO
        if re.search(r"\b(headquartered in|multinational technology conglomerate|publicly traded)\b", s_low) and "found" not in s_low:
            score -= 3.5
    elif intent == "WHEN":
        if extract_years(s_norm):
            score += 4.0
    elif intent == "WHERE":
        if re.search(r"\b(located in|headquartered in|capital of|capital is|situated in|city|country)\b", s_low):
            score += 3.5
    elif intent == "WHY":
        if re.search(r"\b(because|due to|caused by|since|as a result|reason)\b", s_low):
            score += 3.5
    elif intent == "HOW":
        if re.search(r"\b(process|by which|works by|using|through|mechanism|convert)\b", s_low):
            score += 3.0
    elif intent == "WHAT_FORMULA":
        if extract_chemical_formulas(s_norm) or "formula" in s_low:
            score += 5.0

    # Slight preference for concise, direct sentences
    if len(s_norm) <= 220:
        score += 0.5

    return score


def _synthesize_direct_fallback_answer(question: str, passages: List[Dict[str, Any]]) -> str:
    """Selects the most direct, intent-aligned sentence(s) from retrieved passages."""
    if not passages:
        return ""

    intent_info = analyze_question_intent(question)
    scored = []
    seen = set()

    for p in passages:
        snip = p.get("snippet", "").strip()
        key = snip.lower()
        if not snip or key in seen:
            continue
        seen.add(key)
        sc = _score_sentence_for_intent(snip, question, intent_info)
        scored.append((sc, snip))

    scored.sort(key=lambda x: x[0], reverse=True)
    best = [snip for sc, snip in scored if sc > 1.5]
    if not best and scored and scored[0][0] > 0:
        best = [scored[0][1]]

    if not best:
        return ""

    # Keep response concise: 1 direct sentence for specific WHO/WHEN/WHERE/FORMULA questions, up to 2 for explanatory ones
    limit = 2 if intent_info["intent"] in ("WHY", "HOW", "WHAT_DEFINITION", "GENERAL") else 1
    return " ".join(best[:limit])


async def generate_llm_response(prompt: str) -> dict:
    """
    Generates a direct, concise answer from Google Gemini API when GEMINI_API_KEY is provided.
    If Gemini API is unavailable, dynamically retrieves Wikipedia evidence and selects
    the most direct intent-matching factual sentence(s) rather than unrelated background.
    Returns: {"text": str, "is_fallback": bool, "mode": str}
    """
    api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
    full_prompt = build_answer_generation_prompt(prompt)

    if api_key and api_key.strip() and api_key != "your_gemini_api_key_here":
        key = api_key.strip()

        # Method 1: Google GenAI SDK with explicit system instruction
        try:
            from google import genai
            from google.genai import types
            client = genai.Client(api_key=key)
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=f"Question: {prompt.strip()}",
                config=types.GenerateContentConfig(
                    system_instruction=ANSWER_GENERATION_SYSTEM_PROMPT,
                    temperature=0.1,
                ),
            )
            if response and hasattr(response, "text") and response.text:
                return {
                    "text": response.text.strip(),
                    "is_fallback": False,
                    "mode": "Gemini 2.5 Flash API"
                }
        except Exception as e:
            logger.debug(f"google.genai SDK attempt: {e}")

        # Method 2: Direct HTTP REST call to Gemini API
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={key}"
            payload = {
                "contents": [{
                    "parts": [{"text": full_prompt}]
                }],
                "generationConfig": {"temperature": 0.1}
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
                            "mode": "Gemini 2.5 Flash REST API"
                        }
        except Exception as e:
            logger.error(f"Gemini REST API call error: {e}")

    # Fallback Mode: Intent-Aware Wikipedia Evidence Synthesis
    logger.info(f"Using Intent-Aware Knowledge Engine for query: '{prompt}'")
    intent_info = analyze_question_intent(prompt)
    subject_query = " ".join(intent_info.get("proper_subjects") or intent_info.get("subject_terms") or [prompt])
    passages = search_wikipedia_passages(prompt, max_articles=3)
    if subject_query and subject_query.lower() != prompt.lower():
        passages.extend(search_wikipedia_passages(subject_query, max_articles=2))

    synthesized_text = _synthesize_direct_fallback_answer(prompt, passages)
    if synthesized_text:
        return {
            "text": synthesized_text,
            "is_fallback": True,
            "mode": "Wikipedia Intent-Aware Engine (Fallback)"
        }

    return {
        "text": "This cannot be verified from available reference sources.",
        "is_fallback": True,
        "mode": "Dynamic Knowledge Fallback"
    }
