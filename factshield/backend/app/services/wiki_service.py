import json
import html
import time
import urllib.request
import urllib.parse
import re
import logging
from concurrent.futures import ThreadPoolExecutor
from typing import List, Dict, Any

logger = logging.getLogger("factshield.wiki")

USER_AGENT = "FactShieldAcademicBot/2.0 (Contact: researcher@factshield.ai; Educational AI Verification System)"

_SEARCH_CACHE: Dict[str, tuple[float, List[Dict[str, Any]]]] = {}
_CACHE_TTL_SEC = 300.0

_SKIP_TITLE_PREFIXES = ("list of ", "index of ", "outline of ", "timeline of ", "category:")


def _split_sentences_clean(text: str) -> List[str]:
    """Splits paragraph text into clean sentences while protecting common abbreviations."""
    protected = re.sub(r"\b(U\.S|U\.K|Dr|Mr|Mrs|Ms|Inc|Corp|Ltd|No|St|vs|etc|e\.g|i\.e)\.", r"\1<DOT>", text)
    raw = re.split(r"(?<=[.!?])\s+", protected.strip())
    sentences = []
    for s in raw:
        restored = s.replace("<DOT>", ".").strip()
        if len(restored) > 20:
            sentences.append(restored)
    return sentences


def _clean_search_query(query: str) -> str:
    clean_query = re.sub(r"[?!\"']+", " ", query).strip()
    clean_query = re.sub(
        r"^(please\s+)?(can you\s+)?(tell me about|explain|describe|what is|what are|who is|who was|who are|which is)\s+",
        "",
        clean_query,
        flags=re.I,
    )
    return re.sub(r"\s+", " ", clean_query).strip()


def search_wikipedia_passages(query: str, max_articles: int = 3, allow_lists: bool = False) -> List[Dict[str, Any]]:
    """
    Dynamically queries Wikipedia MediaWiki API using generator=search + extracts
    in a single HTTP request (~0.25s) with TTL caching and list/disambiguation filtering.
    """
    if not query or not query.strip():
        return []

    clean_query = _clean_search_query(query)
    if not clean_query:
        return []

    cache_key = f"{clean_query.lower()}::{max_articles}::{allow_lists}"
    now = time.time()
    if cache_key in _SEARCH_CACHE:
        ts, cached = _SEARCH_CACHE[cache_key]
        if now - ts < _CACHE_TTL_SEC:
            return cached

    # Fetch slightly more candidates if filtering out "List of ..." pages
    fetch_limit = min(8, max_articles + 3) if not allow_lists else max_articles
    api_url = (
        "https://en.wikipedia.org/w/api.php?action=query"
        f"&generator=search&gsrsearch={urllib.parse.quote(clean_query)}&gsrlimit={fetch_limit}"
        "&prop=extracts|info&exintro=1&explaintext=1&inprop=url"
        "&format=json&utf8=1"
    )

    passages: List[Dict[str, Any]] = []
    seen_snippets = set()

    for _attempt in range(2):
        try:
            req = urllib.request.Request(api_url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=5) as response:
                data = json.loads(response.read().decode("utf-8"))
                pages_dict = data.get("query", {}).get("pages", {})
                if not pages_dict:
                    break

                # Preserve search relevance order via 'index'
                ordered_pages = sorted(pages_dict.values(), key=lambda p: p.get("index", 999))
                accepted_articles = 0

                for page in ordered_pages:
                    if accepted_articles >= max_articles:
                        break

                    title = page.get("title", "").strip()
                    if not title:
                        continue
                    title_low = title.lower()
                    if "(disambiguation)" in title_low:
                        continue
                    if not allow_lists and title_low.startswith(_SKIP_TITLE_PREFIXES):
                        continue

                    extract_raw = html.unescape(page.get("extract", "")).strip()
                    if not extract_raw or "may refer to:" in extract_raw.lower():
                        continue

                    extract_text = extract_raw[:2500]
                    source_url = page.get("fullurl") or f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"
                    source_name = f"Wikipedia: {title}"

                    accepted_articles += 1
                    for s_clean in _split_sentences_clean(extract_text):
                        key = s_clean.lower()
                        if key not in seen_snippets:
                            seen_snippets.add(key)
                            passages.append({
                                "title": title,
                                "sourceName": source_name,
                                "sourceUrl": source_url,
                                "snippet": s_clean,
                                "full_summary": extract_text,
                                "source_reliability": 0.88
                            })
                break
        except Exception as e:
            if "429" in str(e):
                logger.debug("Wikipedia rate-limit encountered. Pausing 0.4s...")
                time.sleep(0.4)
            else:
                logger.warning(f"Wikipedia search failed for '{query}': {e}")
                break

    _SEARCH_CACHE[cache_key] = (now, passages)
    return passages


def search_wikipedia_parallel(queries: List[str], max_articles_per_query: int = 2) -> List[Dict[str, Any]]:
    """Queries multiple Wikipedia topics in parallel and deduplicates passages."""
    unique_queries = []
    seen_q = set()
    for q in queries:
        qn = q.strip()
        if qn and qn.lower() not in seen_q:
            seen_q.add(qn.lower())
            unique_queries.append(qn)

    if not unique_queries:
        return []
    if len(unique_queries) == 1:
        return search_wikipedia_passages(unique_queries[0], max_articles=max_articles_per_query)

    combined: List[Dict[str, Any]] = []
    seen_snips = set()
    with ThreadPoolExecutor(max_workers=min(4, len(unique_queries))) as executor:
        results = list(executor.map(lambda q: search_wikipedia_passages(q, max_articles=max_articles_per_query), unique_queries))

    for res in results:
        for p in res:
            key = p["snippet"].lower()
            if key not in seen_snips:
                seen_snips.add(key)
                combined.append(p)
    return combined
