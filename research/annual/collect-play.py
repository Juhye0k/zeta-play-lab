"""uv run --with google-play-scraper==1.2.7 python research/annual/collect-play.py"""
import json
import socket
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

from google_play_scraper import Sort
from google_play_scraper.constants.google_play import Device
from google_play_scraper.features.reviews import ElementSpecs, Formats, Regex, post


APP = "com.scatterlab.messenger"
KST = timezone(timedelta(hours=9))
START = "2025-12-04"
END = "2026-12-03"
CACHE = Path(__file__).resolve().parents[1] / "work" / "annual"
URL = Formats.Reviews.build(lang="ko", country="kr")
socket.setdefaulttimeout(45)


def fetch_page(score, device, sort, cursor):
    # The public library's high-level reviews() turns fetch errors into empty pages.
    # Parse the pinned library's page format so failures can be retried explicitly.
    for attempt in range(4):
        try:
            payload = Formats.Reviews.build_body(APP, sort.value, 500,
                "null" if score is None else score, "null" if device is None else device, cursor)
            response = post(URL, payload, {"content-type": "application/x-www-form-urlencoded"})
            batch = json.loads(Regex.REVIEWS.findall(response)[0])
            data = json.loads(batch[0][2])
            if not isinstance(data, list) or not data:
                raise ValueError("Unrecognized review page")
            items = data[0]
            if items is None and data[1] is None:
                return [], None  # TV returns a successful page with empty items and no continuation.
            if not isinstance(items, list):
                raise ValueError("Unrecognized review rows")
            pagination = data[-2] if len(data) >= 2 else None
            token = pagination[-1] if pagination else None
            if token and not isinstance(token, str):
                raise ValueError("Unrecognized review pagination")
            return items, token
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 ** (attempt + 1))


def collect(score=None, device=None, sort=Sort.NEWEST):
    name = device.name.lower() if device else (str(score or "all") if sort == Sort.NEWEST else sort.name.lower())
    audit = {"score": score, "device": device.name if device else None,
             "sort": sort.name, "started": datetime.now(KST).isoformat(), "pages": 0,
             "duplicate_rows": 0, "date_reversals": 0, "first": None, "last": None}
    audit_path = CACHE / (name + ".json")
    cursor = None
    previous_day = None
    cursors = set()
    ids = set()
    with (CACHE / (name + ".jsonl")).open("w", encoding="utf-8") as output:
        while True:
            items, next_cursor = fetch_page(score, device.value if device else None, sort, cursor)
            audit["pages"] += 1
            for item in items:
                def field(key):
                    return ElementSpecs.Review[key].extract_content(item)
                day = field("at").astimezone(KST).date().isoformat()
                rid, stars = field("reviewId"), field("score")
                if not rid or stars not in range(1, 6) or (score and score != stars):
                    raise ValueError("Malformed review or mismatched score")
                if previous_day and day > previous_day:
                    audit["date_reversals"] += 1
                previous_day = day
                audit["first"] = audit["first"] or day
                audit["last"] = day
                if day < START:
                    audit.setdefault("first_before_window", {"id": rid, "date": day})
                if not START <= day <= END:
                    continue
                if rid in ids:
                    audit["duplicate_rows"] += 1
                    continue
                ids.add(rid)
                row = {"id": "GP-" + rid, "date": day, "stars": stars, "body": field("content") or ""}
                output.write(json.dumps(row, ensure_ascii=False) + "\n")
            output.flush()
            audit["in_window_unique"] = len(ids)
            if sort == Sort.NEWEST and audit.get("first_before_window") and not audit["date_reversals"]:
                audit["stop"] = "crossed_start"
            elif not isinstance(next_cursor, str) or not next_cursor:
                audit["stop"] = "no_next_page"
            elif next_cursor in cursors or not items:
                raise RuntimeError(f"{name} pagination stalled")
            audit_path.write_text(json.dumps(audit, indent=2), encoding="utf-8")
            if audit["pages"] % 10 == 0 or "stop" in audit:
                print(name, audit["pages"], len(ids), previous_day, audit.get("stop", ""), flush=True)
            if "stop" in audit:
                break
            cursors.add(next_cursor)
            cursor = next_cursor
            time.sleep(0.45)
    audit["ended"] = datetime.now(KST).isoformat()
    audit_path.write_text(json.dumps(audit, indent=2), encoding="utf-8")


if __name__ == "__main__":
    CACHE.mkdir(parents=True, exist_ok=True)
    tasks = {"all": {}, **{str(n): {"score": n} for n in range(1, 6)},
             **{d.name.lower(): {"device": d} for d in Device},
             **{s.name.lower(): {"sort": s} for s in (Sort.MOST_RELEVANT, Sort.RATING)}}
    for requested in sys.argv[1:] or tasks:
        collect(**tasks[requested])
