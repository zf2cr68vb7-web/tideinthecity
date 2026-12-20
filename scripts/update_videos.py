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
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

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
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "videos.json")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "TideInTheCity-site-updater"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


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
    if not videos:
        print("No videos fetched; leaving data/videos.json unchanged.", *errors, sep="\n", file=sys.stderr)
        return 1
    if errors:
        print("Some feeds failed:", *errors, sep="\n", file=sys.stderr)

    # Do not rewrite the file (and trigger a deploy) when nothing changed.
    try:
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
        if old.get("videos") == videos:
            print(f"No change ({len(videos)} videos).")
            return 0
    except (OSError, ValueError):
        pass

    data = {
        "_comment": "Generated automatically by scripts/update_videos.py from the YouTube channel feeds. Do not edit by hand.",
        "channel": "https://www.youtube.com/@TideInTheCity",
        "updated": datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "videos": videos,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"Wrote {len(videos)} videos to data/videos.json.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
