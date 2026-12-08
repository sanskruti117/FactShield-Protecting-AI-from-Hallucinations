import json
import html
import time
import urllib.request
import urllib.parse
import re
import logging
from typing import List, Dict, Any

logger = logging.getLogger("factshield.wiki")

USER_AGENT = "FactShieldAcademicBot/2.0 (Contact: researcher@factshield.ai; Educational AI Verification System)"

# Simple TTL cache to avoid duplicate Wikipedia API calls within the same verification flow
_SEARCH_CACHE: Dict[str, tuple[float, List[Dict[str, Any]]]] = {}
_SUMMARY_CACHE: Dict[str, tuple[float, str]] = {}
_CACHE_TTL_SEC = 300.0


def _split_sentences_clean(text: str) -> List[str]:
    """Splits paragraph text into clean sentences while protecting common abbreviations."""
    protected = re.sub(r"\b(U\.S|U\.K|Dr|Mr|Mrs|Ms|Inc|Corp|Ltd|No|St|vs|etc)\.", r"\1<DOT>", text)
    raw = re.split(r"(?<=[.!?])\s+", protected.strip())
    sentences = []
    for s in raw:
        restored = s.replace("<DOT>", ".").strip()
        if len(restored) > 20:
            sentences.append(restored)
    return sentences


def search_wikipedia_passages(query: str, max_articles: int = 3) -> List[Dict[str, Any]]:
    """
    Dynamically queries Wikipedia API for any topic.
    Includes TTL caching, rate-limit compliance, retries, and clean sentence extraction.
    """
    if not query or not query.strip():
        return []

    clean_query = re.sub(r"[?!\"']+", " ", query).strip()
    clean_query = re.sub(
        r"^(please\s+)?(can you\s+)?(tell me about|explain|describe|what is|who is|who was|who are)\s+",
        "",
        clean_query,
        flags=re.I,
    )
    clean_query = re.sub(r"\s+", " ", clean_query).strip()
    if not clean_query:
        return []

    cache_key = f"{clean_query.lower()}::{max_articles}"
    now = time.time()
    if cache_key in _SEARCH_CACHE:
        ts, cached = _SEARCH_CACHE[cache_key]
        if now - ts < _CACHE_TTL_SEC:
            return cached

    search_url = (
        f"https://en.wikipedia.org/w/api.php?action=query&list=search"
        f"&srsearch={urllib.parse.quote(clean_query)}&format=json&utf8=1&srlimit={max_articles}"
    )

    passages: List[Dict[str, Any]] = []
    seen_snippets = set()

    for _attempt in range(2):
        try:
            req = urllib.request.Request(search_url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=6) as response:
                data = json.loads(response.read().decode("utf-8"))
                search_results = data.get("query", {}).get("search", [])

                for item in search_results:
                    title = item.get("title")
                    snippet_raw = item.get("snippet", "")
                    clean_snippet = html.unescape(re.sub(r"<[^>]+>", "", snippet_raw)).strip()

                    if not title:
                        continue

                    # Skip disambiguation stubs when better articles exist
                    if "(disambiguation)" in title.lower():
                        continue

                    summary = fetch_wikipedia_summary(title)
                    if "may refer to:" in summary.lower():
                        continue

                    source_url = f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"
                    source_name = f"Wikipedia: {title}"

                    combined_text = summary if len(summary) > 40 else clean_snippet
                    if combined_text:
                        for s_clean in _split_sentences_clean(combined_text):
                            key = s_clean.lower()
                            if key not in seen_snippets:
                                seen_snippets.add(key)
                                passages.append({
                                    "title": title,
                                    "sourceName": source_name,
                                    "sourceUrl": source_url,
                                    "snippet": s_clean,
                                    "full_summary": combined_text,
                                    "source_reliability": 0.88
                                })

                    # Also preserve search snippet if it contains a distinct matching sentence
                    if clean_snippet and len(clean_snippet) > 30:
                        for s_clean in _split_sentences_clean(clean_snippet):
                            key = s_clean.lower()
                            if key not in seen_snippets and len(s_clean) > 30:
                                seen_snippets.add(key)
                                passages.append({
                                    "title": title,
                                    "sourceName": source_name,
                                    "sourceUrl": source_url,
                                    "snippet": s_clean,
                                    "full_summary": combined_text or clean_snippet,
                                    "source_reliability": 0.86
                                })
                break
        except Exception as e:
            if "429" in str(e):
                logger.debug("Wikipedia rate-limit encountered. Pausing 0.5s...")
                time.sleep(0.5)
            else:
                logger.warning(f"Wikipedia search failed for '{query}': {e}")
                break

    _SEARCH_CACHE[cache_key] = (now, passages)
    return passages


def fetch_wikipedia_summary(title: str) -> str:
    """
    Fetches lead intro extract for a specific Wikipedia title via MediaWiki API
    (falls back to REST summary).
    """
    cache_key = title.strip().lower()
    now = time.time()
    if cache_key in _SUMMARY_CACHE:
        ts, cached = _SUMMARY_CACHE[cache_key]
        if now - ts < _CACHE_TTL_SEC:
            return cached

    extract_text = ""

    # Primary: MediaWiki API intro extract (captures multi-paragraph lead intros)
    mw_url = (
        f"https://en.wikipedia.org/w/api.php?action=query&prop=extracts"
        f"&exintro=1&explaintext=1&titles={urllib.parse.quote(title)}&format=json&utf8=1"
    )
    try:
        req = urllib.request.Request(mw_url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=5) as res:
            data = json.loads(res.read().decode("utf-8"))
            pages = data.get("query", {}).get("pages", {})
            for page in pages.values():
                ext = page.get("extract", "").strip()
                if ext:
                    extract_text = ext[:2500]
                    break
    except Exception as e:
        logger.debug(f"Wikipedia MediaWiki extract failed for '{title}': {e}")

    # Fallback: REST summary endpoint
    if not extract_text:
        rest_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(title.replace(' ', '_'))}"
        try:
            req = urllib.request.Request(rest_url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=5) as res:
                data = json.loads(res.read().decode("utf-8"))
                extract_text = data.get("extract", "").strip()
        except Exception as e:
            logger.debug(f"Wikipedia REST summary fetch failed for '{title}': {e}")

    _SUMMARY_CACHE[cache_key] = (now, extract_text)
    return extract_text
