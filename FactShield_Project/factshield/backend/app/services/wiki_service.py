import json
import time
import urllib.request
import urllib.parse
import re
import logging
from typing import List, Dict, Any

logger = logging.getLogger("factshield.wiki")

USER_AGENT = "FactShieldAcademicBot/2.0 (Contact: researcher@factshield.ai; Educational AI Verification System)"

def search_wikipedia_passages(query: str, max_articles: int = 2) -> List[Dict[str, Any]]:
    """
    Dynamically queries Wikipedia API for any topic.
    Includes rate-limit compliance, retries, and passage extraction.
    """
    if not query or not query.strip():
        return []

    clean_query = query.strip()
    search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(clean_query)}&format=json&utf8=1&srlimit={max_articles}"

    passages = []

    for attempt in range(2):
        try:
            req = urllib.request.Request(
                search_url,
                headers={"User-Agent": USER_AGENT}
            )
            with urllib.request.urlopen(req, timeout=6) as response:
                data = json.loads(response.read().decode("utf-8"))
                search_results = data.get("query", {}).get("search", [])

                for item in search_results:
                    title = item.get("title")
                    snippet_raw = item.get("snippet", "")
                    clean_snippet = re.sub(r'<[^>]+>', '', snippet_raw).strip()

                    if title:
                        summary = fetch_wikipedia_summary(title)
                        combined_text = summary if len(summary) > 40 else clean_snippet

                        if combined_text:
                            sentences = re.split(r'(?<=[.!?])\s+', combined_text)
                            for s in sentences:
                                s_clean = s.strip()
                                if len(s_clean) > 25:
                                    passages.append({
                                        "title": title,
                                        "sourceName": f"Wikipedia: {title}",
                                        "sourceUrl": f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}",
                                        "snippet": s_clean,
                                        "full_summary": combined_text,
                                        "source_reliability": 0.85
                                    })
                break  # Successful fetch
        except Exception as e:
            if "429" in str(e):
                logger.debug("Wikipedia rate-limit encounter. Pausing 0.5s...")
                time.sleep(0.5)
            else:
                logger.warning(f"Wikipedia search failed for '{query}': {e}")
                break

    return passages

def fetch_wikipedia_summary(title: str) -> str:
    """
    Fetches lead summary text for a specific Wikipedia title via REST API.
    """
    rest_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(title.replace(' ', '_'))}"
    try:
        req = urllib.request.Request(
            rest_url,
            headers={"User-Agent": USER_AGENT}
        )
        with urllib.request.urlopen(req, timeout=5) as res:
            data = json.loads(res.read().decode("utf-8"))
            return data.get("extract", "").strip()
    except Exception as e:
        logger.debug(f"Wikipedia REST summary fetch failed for '{title}': {e}")
        return ""
