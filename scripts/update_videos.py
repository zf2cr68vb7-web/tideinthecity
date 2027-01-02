#!/usr/bin/env python3
"""Refresh data/videos.json from TideInTheCity's public YouTube feeds.

Runs on a schedule in GitHub Actions (see .github/workflows/update-videos.yml),
so the Recent Videos page stays current without anyone editing the site.
Uses only the Python standard library. No API key is needed.

Sources (public RSS feeds):
  uploads  https://www.youtube.com/feeds/videos.xml?channel_id=CHANNEL_ID   (latest 15 uploads, incl. live streams)
  shorts   https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH + rest of channel id (latest 15 Shorts)
  videos   https://www.youtube.com/feeds/videos.xml?playlist_id=UULF + rest of channel id (latest 15 long videos)
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

CHANNEL_ID = "UCd2qEd9GRcTz-HHorfVQ0Jw"
REST = CHANNEL_ID[2:]
FEEDS = {
    "uploads": f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}",
    "shorts": f"https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH{REST}",
    "videos": f"https://www.youtube.com/feeds/videos.xml?playlist_id=UULF{REST}",
}
NS = {
    "a": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
}
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "data", "videos.json")
VIDEOS_HTML = os.path.join(ROOT, "videos.html")
INDEX_HTML = os.path.join(ROOT, "index.html")
PACIFIC = ZoneInfo("America/Los_Angeles")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "TideInTheCity-site-updater"})
    last_error = None
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as ex:
            last_error = ex
            if ex.code not in (429, 500, 502, 503, 504) or attempt == 5:
                raise
            time.sleep(3 * (attempt + 1))
        except urllib.error.URLError as ex:
            last_error = ex
            if attempt == 5:
                raise
            time.sleep(3 * (attempt + 1))
    raise last_error


def parse(xml_bytes, source):
    root = ET.fromstring(xml_bytes)
    items = []
    for e in root.findall("a:entry", NS):
        vid = e.find("yt:videoId", NS).text.strip()
        link = e.find("a:link", NS).get("href", "")
        is_short = "/shorts/" in link or source == "shorts"
        items.append({
            "id": vid,
            "title": (e.find("a:title", NS).text or "").strip(),
            "published": e.find("a:published", NS).text.strip(),
            "type": "short" if is_short else "video",
            "url": f"https://www.youtube.com/shorts/{vid}" if is_short else f"https://www.youtube.com/watch?v={vid}",
        })
    return items


def html_escape(value):
    return (
        str(value or "")
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#39;")
    )


def format_date(iso):
    try:
        stamp = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    except ValueError:
        return ""
    if stamp.tzinfo is None:
        stamp = stamp.replace(tzinfo=timezone.utc)
    stamp = stamp.astimezone(PACIFIC)
    return f"{stamp.strftime('%b')} {stamp.day}, {stamp.year}"


def video_url(video):
    if str(video.get("url") or "").startswith("https://www.youtube.com/"):
        return video["url"]
    if video.get("type") == "short":
        return f"https://www.youtube.com/shorts/{video['id']}"
    return f"https://www.youtube.com/watch?v={video['id']}"


def video_card(video):
    short = video.get("type") == "short"
    vid = html_escape(video["id"])
    title = html_escape(video.get("title"))
    thumb = f"https://i.ytimg.com/vi/{vid}/oar2.jpg" if short else f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg"
    fallback = f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"
    kind = "short" if short else "video"
    width, height = (1080, 1920) if short else (480, 360)
    return (
        f'<a class="video-card is-{kind}" href="{html_escape(video_url(video))}" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-youtube" data-goatcounter-title="YouTube">'
        f'<span class="video-thumb"><img src="{thumb}" data-fallback="{fallback}" alt="{title}" loading="lazy" decoding="async" width="{width}" height="{height}">'
        '<span class="video-play" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span>'
        f'<span class="video-kind">{"Short" if short else "Video"}</span></span>'
        f'<span class="video-info"><span class="video-title">{title}</span>'
        f'<span class="video-date">{html_escape(format_date(video.get("published") or ""))}</span></span></a>'
    )


def featured_card(video):
    short = video.get("type") == "short"
    vid = html_escape(video["id"])
    title = html_escape(video.get("title"))
    thumb = f"https://i.ytimg.com/vi/{vid}/oar2.jpg" if short else f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg"
    width, height = (720, 1280) if short else (480, 270)
    klass = "video-featured is-short" if short else "video-featured"
    return (
        f'<a class="{klass}" href="{html_escape(video_url(video))}" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-youtube" data-goatcounter-title="YouTube">'
        f'<img src="{thumb}" alt="{title}" width="{width}" height="{height}">'
        f'<div><p class="eyebrow">Newest upload</p><h2>{title}</h2>'
        f'<p class="video-date">{html_escape(format_date(video.get("published") or ""))}</p></div></a>'
    )


def video_json_ld(videos):
    items = []
    for index, video in enumerate(videos, start=1):
        items.append({
            "@type": "ListItem",
            "position": index,
            "url": video_url(video),
            "item": {
                "@type": "VideoObject",
                "name": video.get("title") or "",
                "url": video_url(video),
                "thumbnailUrl": f"https://i.ytimg.com/vi/{video['id']}/hqdefault.jpg",
                "uploadDate": video.get("published") or "",
                "embedUrl": f"https://www.youtube.com/embed/{video['id']}",
            },
        })
    payload = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": "Recent TideInTheCity videos",
        "itemListElement": items,
    }
    return json.dumps(payload, ensure_ascii=False, indent=2).replace("<", "\\u003c")


def replace_marked(html, start, end, inner):
    if start not in html or end not in html:
        raise RuntimeError(f"Missing markers {start} / {end}")
    before, rest = html.split(start, 1)
    _, after = rest.split(end, 1)
    return before + start + "\n" + inner + "\n" + end + after


def write_crawlable_videos(videos, updated=""):
    cards = "\n".join("        " + video_card(video) for video in videos)
    home_cards = "\n".join("          " + video_card(video) for video in videos[:4])
    featured = "        " + featured_card(videos[0]) if videos else ""
    updated_text = ""
    if updated:
        label = format_date(updated)
        if label:
            updated_text = f"List updated {label}"

    with open(VIDEOS_HTML, encoding="utf-8") as f:
        videos_html = f.read()
    videos_html = replace_marked(videos_html, "<!-- tide-featured-start -->", "<!-- tide-featured-end -->", featured)
    videos_html = replace_marked(videos_html, "<!-- tide-videos-start -->", "<!-- tide-videos-end -->", cards)
    videos_html = replace_marked(
        videos_html,
        "<!-- tide-video-updated-start -->",
        "<!-- tide-video-updated-end -->",
        f"        {html_escape(updated_text)}" if updated_text else "",
    )
    videos_html = replace_marked(
        videos_html,
        "<!-- tide-video-ld-start -->",
        "<!-- tide-video-ld-end -->",
        '  <script type="application/ld+json">\n' + video_json_ld(videos) + "\n  </script>",
    )
    with open(VIDEOS_HTML, "w", encoding="utf-8") as f:
        f.write(videos_html)

    with open(INDEX_HTML, encoding="utf-8") as f:
        index_html = f.read()
    index_html = replace_marked(index_html, "<!-- tide-home-videos-start -->", "<!-- tide-home-videos-end -->", home_cards)
    with open(INDEX_HTML, "w", encoding="utf-8") as f:
        f.write(index_html)


def main():
    merged = {}
    errors = []
    for source, url in FEEDS.items():
        try:
            for it in parse(fetch(url), source):
                old = merged.get(it["id"])
                if old is None:
                    merged[it["id"]] = it
                else:
                    # A Short seen in the Shorts playlist stays a Short.
                    if it["type"] == "short":
                        old["type"] = "short"
                        old["url"] = it["url"]
        except Exception as ex:  # keep going; other feeds may work
            errors.append(f"{source}: {ex}")

    videos = sorted(merged.values(), key=lambda v: v["published"], reverse=True)
    if errors:
        # A partial fetch would drop Shorts or long videos from the saved list.
        print("Some feeds failed; leaving data/videos.json unchanged.", *errors, sep="\n", file=sys.stderr)
        return 1
    if not videos:
        print("No videos fetched; leaving data/videos.json unchanged.", file=sys.stderr)
        return 1

    # Do not rewrite the file (and trigger a deploy) when nothing changed.
    updated = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    unchanged = False
    try:
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
        if old.get("videos") == videos:
            unchanged = True
            updated = old.get("updated") or updated
            print(f"No change ({len(videos)} videos).")
    except (OSError, ValueError):
        pass

    if not unchanged:
        data = {
            "_comment": "Generated automatically by scripts/update_videos.py from the YouTube channel feeds. Do not edit by hand.",
            "channel": "https://www.youtube.com/@TideInTheCity",
            "updated": updated,
            "videos": videos,
        }
        with open(OUT, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
        print(f"Wrote {len(videos)} videos to data/videos.json.")

    write_crawlable_videos(videos, updated)
    print("Updated crawlable video HTML.")
    return 0


def refresh_from_json():
    with open(OUT, encoding="utf-8") as f:
        data = json.load(f)
    videos = [v for v in data.get("videos", []) if v and v.get("id")]
    write_crawlable_videos(videos, data.get("updated") or "")
    print(f"Wrote crawlable HTML for {len(videos)} videos from data/videos.json.")
    return 0


if __name__ == "__main__":
    if "--from-json" in sys.argv:
        sys.exit(refresh_from_json())
    sys.exit(main())
