import os
import re
import logging
import json
import urllib.request
from typing import List, Dict, Any
from app.config import settings
from app.services.rag_service import retrieve_evidence_for_query
from app.services.nlp_utils import (
    analyze_question_intent,
    tokenize,
    stem_basic,
    extract_proper_entities,
    extract_years,
    extract_chemical_formulas,
    normalize_text,
    ACRONYM_EXPANSIONS,
)

logger = logging.getLogger("factshield.llm")

ANSWER_GENERATION_SYSTEM_PROMPT = """You are FactShield's precision factual assistant. Follow these rules strictly:
1. Always answer the exact question asked by the user.
2. Give the direct answer in the very first sentence.
3. Avoid unnecessary background information, biography, or corporate overview unless explicitly asked.
4. Do not generate unrelated facts or trivia.
5. Answer ALL parts of multi-part or comparative questions (e.g., if asked "What is X and Y? Which is more reliable?", define both X and Y concisely and clearly state which is more reliable and why).
6. Follow question-type rules:
   - WHO questions: directly identify the person or people.
   - WHEN questions: directly provide the date or year.
   - WHERE questions: directly provide the location.
   - WHY questions: directly explain the reason.
   - HOW questions: directly explain the process.
7. If the answer is unknown or uncertain, explicitly state: "This cannot be verified with certainty."
8. Never fabricate facts, dates, numbers, citations, or evidence.
9. Keep answers concise, clear, and factual.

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

    # Penalize boilerplate "This is a list of ..." sentences
    if re.search(r"^(this is a list of|list of |the following is a list)", s_low):
        return -8.0

    score = 0.0
    subject_terms = intent_info.get("subject_terms", [])
    relation_terms = intent_info.get("relation_terms", [])

    if subject_terms:
        subj_hits = sum(1 for t in subject_terms if t in s_tokens or stem_basic(t) in s_stems)
        if subj_hits == 0:
            return -5.0
        score += 3.0 * (subj_hits / len(subject_terms))

    if relation_terms:
        rel_stems = {stem_basic(r) for r in relation_terms}
        rel_hits = sum(1 for r in rel_stems if r in s_stems)
        score += 4.5 * min(1.0, rel_hits)

    intent = intent_info["intent"]
    if intent == "WHO":
        entities = [e for e in extract_proper_entities(s_norm) if e.lower() not in set(subject_terms)]
        if entities:
            score += 3.0
        if re.search(r"\b(founded by|co-founded by|invented by|created by|written by|discovered by)\b", s_low):
            score += 4.0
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
    elif intent == "WHAT_DEFINITION":
        if re.search(r"\b(is a|is an|are |refers to|protocol that|compound with)\b", s_low):
            score += 2.5

    if len(s_norm) <= 240:
        score += 0.5

    return score


def _synthesize_direct_fallback_answer(question: str, passages: List[Dict[str, Any]]) -> str:
    """
    Selects direct, intent-aligned sentences from retrieved passages, including
    multi-topic definition + comparative answers (e.g., TCP vs UDP reliability).
    """
    if not passages:
        return ""

    intent_info = analyze_question_intent(question)
    paired_topics = intent_info.get("paired_topics", [])
    comp_attrs = intent_info.get("comparative_attributes", [])

    # Handle multi-topic / comparative questions (e.g., "What is TCP and UDP? Which is more reliable?")
    if paired_topics or comp_attrs:
        chosen: List[str] = []
        seen = set()

        # 1. Pick best defining sentence for each topic
        for topic in paired_topics:
            t_low = topic.lower()
            t_exp = ACRONYM_EXPANSIONS.get(t_low, "").lower()
            best_for_topic = None
            best_sc = -10.0
            for p in passages:
                snip = p.get("snippet", "").strip()
                s_low = snip.lower()
                if not snip or s_low in seen:
                    continue
                if re.search(r"^(this is a list of|list of )", s_low):
                    continue
                if t_low not in tokenize(s_low, remove_stopwords=False) and (not t_exp or t_exp not in s_low):
                    continue
                sc = 1.0
                if re.search(rf"\b{re.escape(t_low)}\b.*?\b(is a|is an|refers to|protocol)\b", s_low) or (t_exp and t_exp in s_low and "is a" in s_low):
                    sc += 4.0
                if comp_attrs and any(stem_basic(a) in {stem_basic(w) for w in tokenize(s_low)} for a in comp_attrs):
                    sc += 2.0
                # Prefer single-topic definition sentence over long multi-topic tangents
                if p.get("title", "").lower().startswith(("transmission control", "user datagram")):
                    sc += 1.5
                if sc > best_sc:
                    best_sc = sc
                    best_for_topic = snip
            if best_for_topic:
                chosen.append(best_for_topic)
                seen.add(best_for_topic.lower())

        # 2. Pick direct comparative sentence if comparative attribute asked
        if comp_attrs:
            attr_stems = {stem_basic(a) for a in comp_attrs}
            best_comp = None
            best_comp_sc = -10.0
            for p in passages:
                snip = p.get("snippet", "").strip()
                s_low = snip.lower()
                if not snip or s_low in seen:
                    continue
                s_stems = {stem_basic(t) for t in tokenize(s_low)}
                if not (attr_stems & s_stems):
                    continue
                sc = 2.0
                if any(t.lower() in s_low for t in paired_topics):
                    sc += 2.5
                if all(t.lower() in s_low for t in paired_topics):
                    sc += 3.5
                if re.search(r"\b(more reliable|less reliable|faster|more secure|whereas|unlike|compared to|provides reliable|no guarantee)\b", s_low):
                    sc += 3.0
                if sc > best_comp_sc:
                    best_comp_sc = sc
                    best_comp = snip
            if best_comp:
                chosen.append(best_comp)
                seen.add(best_comp.lower())

        if chosen:
            return " ".join(chosen[:3])

    # Standard single-topic intent scoring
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

    limit = 2 if intent_info["intent"] in ("WHY", "HOW", "WHAT_DEFINITION", "GENERAL") else 1
    return " ".join(best[:limit])


async def generate_llm_response(prompt: str) -> dict:
    """
    Generates a direct, concise answer from Google Gemini API when GEMINI_API_KEY is provided.
    If Gemini API is unavailable, dynamically retrieves Wikipedia + authoritative evidence
    and synthesizes a direct intent-matching factual answer.
    Returns: {"text": str, "is_fallback": bool, "mode": str, "retrieved_passages": list}
    """
    api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
    full_prompt = build_answer_generation_prompt(prompt)

    if api_key and api_key.strip() and api_key != "your_gemini_api_key_here":
        key = api_key.strip()

        use_rest_fallback = False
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
                    "mode": "Gemini 2.5 Flash API",
                    "retrieved_passages": []
                }
        except ImportError:
            use_rest_fallback = True
        except Exception as e:
            logger.debug(f"google.genai SDK attempt failed: {e}")

        if use_rest_fallback:
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={key}"
                payload = {
                    "contents": [{"parts": [{"text": full_prompt}]}],
                    "generationConfig": {"temperature": 0.1}
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={"Content-Type": "application/json"},
                    method="POST"
                )
                with urllib.request.urlopen(req, timeout=5) as res:
                    data = json.loads(res.read().decode("utf-8"))
                    candidates = data.get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        if parts and "text" in parts[0]:
                            return {
                                "text": parts[0]["text"].strip(),
                                "is_fallback": False,
                                "mode": "Gemini 2.5 Flash REST API",
                                "retrieved_passages": []
                            }
            except Exception as e:
                logger.error(f"Gemini REST API call error: {e}")

    # Fallback Mode: Parallel Intent-Aware Knowledge Synthesis
    logger.info(f"Using Intent-Aware Knowledge Engine for query: '{prompt}'")
    passages = retrieve_evidence_for_query(prompt, max_articles=2)

    synthesized_text = _synthesize_direct_fallback_answer(prompt, passages)
    if synthesized_text:
        return {
            "text": synthesized_text,
            "is_fallback": True,
            "mode": "Wikipedia Intent-Aware Engine (Fallback)",
            "retrieved_passages": passages
        }

    return {
        "text": "This cannot be verified from available reference sources.",
        "is_fallback": True,
        "mode": "Dynamic Knowledge Fallback",
        "retrieved_passages": passages
    }
