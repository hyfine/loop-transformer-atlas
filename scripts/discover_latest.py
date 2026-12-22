#!/usr/bin/env python3
"""Discover newly submitted Looped / Recurrent-Depth Transformer papers & GitHub repos.

Zero external dependencies (Python 3.9+ stdlib only).
Deduplicates automatically against:
  - data/survey-library.json  (376 archived survey papers)
  - data/works.mjs            (curated A–F mechanism cases)
  - data/updates.mjs          (post-snapshot frontier feed)
  - data/deep-dives.mjs       (long-form bilingual deep dives)

Examples:
  python3 scripts/discover_latest.py
  python3 scripts/discover_latest.py --since 2026-12-01 --include-github
  python3 scripts/discover_latest.py --since 2026-12-10 --format json
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
USER_AGENT = "loop-transformer-atlas-discover/1.0 (+https://github.com/hyfine/loop-transformer-atlas)"

ARXIV_QUERIES = [
    (
        'ti:"looped transformer" OR ti:"looped language" OR ti:"loop transformer" '
        'OR ti:"recurrent depth" OR ti:"looplm" OR ti:"looped moe" '
        'OR ti:"mixture-of-loops" OR ti:"recursive transformer"'
    ),
    (
        'abs:"looped transformer" OR abs:"looped language model" '
        'OR abs:"recurrent-depth" OR abs:"looped LLM"'
    ),
]

GITHUB_QUERIES = [
    "looped transformer",
    "recurrent depth transformer",
    "looplm",
]


def extract_arxiv_ids(text: str) -> set[str]:
    return set(re.findall(r"\b(\d{4}\.\d{4,5})(?:v\d+)?\b", text))


def load_known_state() -> tuple[set[str], set[str], str]:
    known_arxiv: set[str] = set()
    known_urls: set[str] = set()
    cutoff = "2026-11-26"

    survey_lib = ROOT / "data/survey-library.json"
    if survey_lib.is_file():
        for row in json.loads(survey_lib.read_text(encoding="utf-8")):
            known_arxiv.add(row["id"])

    for rel in ("data/works.mjs", "data/updates.mjs", "data/deep-dives.mjs"):
        p = ROOT / rel
        if not p.is_file():
            continue
        text = p.read_text(encoding="utf-8")
        known_arxiv |= extract_arxiv_ids(text)
        for u in re.findall(r"https://[^\s'\"`)\],]+", text):
            known_urls.add(u.rstrip("/").lower())
        if rel == "data/updates.mjs":
            m = re.search(r"frontierCutoff\s*=\s*'(\d{4}-\d{2}-\d{2})'", text)
            if m:
                cutoff = m.group(1)

    return known_arxiv, known_urls, cutoff


def fetch_arxiv(since: str, max_results: int) -> list[dict]:
    ns = {"a": "http://www.w3.org/2005/Atom", "arxiv": "http://arxiv.org/schemas/atom"}
    by_base: dict[str, dict] = {}
    for q in ARXIV_QUERIES:
        url = "https://export.arxiv.org/api/query?" + urllib.parse.urlencode(
            {
                "search_query": q,
                "sortBy": "submittedDate",
                "sortOrder": "descending",
                "max_results": max_results,
            }
        )
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=30) as resp:
            root = ET.fromstring(resp.read())
        for e in root.findall("a:entry", ns):
            full_id = e.find("a:id", ns).text.split("/abs/")[-1]
            base_id = full_id.split("v")[0]
            pub = e.find("a:published", ns).text[:10]
            upd = e.find("a:updated", ns).text[:10]
            if pub < since and upd < since:
                continue
            title = " ".join(e.find("a:title", ns).text.split())
            summary = " ".join(e.find("a:summary", ns).text.split())
            authors = [a.find("a:name", ns).text for a in e.findall("a:author", ns)]
            comment_el = e.find("arxiv:comment", ns)
            comment = " ".join(comment_el.text.split()) if comment_el is not None and comment_el.text else ""
            urls = sorted(
                {u.rstrip(".,;)") for u in re.findall(r"https?://[^\s\)\],;>\"']+", summary + " " + comment)}
            )
            code_urls = [u for u in urls if "github.com" in u or "huggingface.co" in u]
            by_base[base_id] = {
                "base_id": base_id,
                "version_id": full_id,
                "published": pub,
                "updated": upd,
                "title": title,
                "authors": authors[:4] + (["et al."] if len(authors) > 4 else []),
                "url": f"https://arxiv.org/abs/{full_id}",
                "code_urls": code_urls,
                "comment": comment,
                "abstract_snippet": summary[:280] + ("…" if len(summary) > 280 else ""),
            }
    return sorted(by_base.values(), key=lambda r: (r["published"], r["version_id"]), reverse=True)


def fetch_github_repos(limit: int) -> list[dict]:
    if not shutil.which("gh"):
        return []
    repos: dict[str, dict] = {}
    for q in GITHUB_QUERIES:
        try:
            out = subprocess.check_output(
                [
                    "gh",
                    "search",
                    "repos",
                    q,
                    "--sort",
                    "updated",
                    "--limit",
                    str(limit),
                    "--json",
                    "fullName,description,stargazersCount,updatedAt,url",
                ],
                text=True,
                stderr=subprocess.DEVNULL,
                timeout=20,
            )
            for item in json.loads(out):
                repos[item["fullName"]] = item
        except (subprocess.SubprocessError, json.JSONDecodeError):
            continue
    return sorted(repos.values(), key=lambda r: (r.get("stargazersCount", 0), r.get("updatedAt", "")), reverse=True)


def fetch_upstream_commits(repo: str = "asimfish/awesome_loop_transformer", per_page: int = 5) -> list[dict]:
    if not shutil.which("gh"):
        return []
    try:
        out = subprocess.check_output(
            ["gh", "api", f"repos/{repo}/commits?per_page={per_page}"],
            text=True,
            stderr=subprocess.DEVNULL,
            timeout=15,
        )
        return [
            {
                "date": c["commit"]["author"]["date"][:10],
                "sha": c["sha"][:7],
                "message": c["commit"]["message"].splitlines()[0],
            }
            for c in json.loads(out)
        ]
    except (subprocess.SubprocessError, json.JSONDecodeError):
        return []


def render_markdown(report: dict) -> str:
    lines = [
        f"# Loop Transformer Atlas · Discovery Report (since `{report['since']}`)",
        "",
        f"- **Indexed arXiv IDs already in Atlas:** {report['known_arxiv_count']}",
        f"- **New unindexed arXiv candidates:** {len(report['new_papers'])}",
        f"- **Updated existing arXiv entries:** {len(report['updated_existing'])}",
        "",
        "## New Unindexed arXiv Candidates",
        "",
    ]
    if not report["new_papers"]:
        lines.append("_No new unindexed papers found for the selected window._")
    else:
        lines.append("| Published | arXiv ID | Title | Code / Weights |")
        lines.append("|---|---|---|---|")
        for p in report["new_papers"]:
            code = ", ".join(f"[link]({u})" for u in p["code_urls"]) if p["code_urls"] else "—"
            lines.append(f"| {p['published']} | [{p['version_id']}]({p['url']}) | {p['title']} | {code} |")
    if report["updated_existing"]:
        lines += ["", "## Updated Already-Indexed Papers (Check New Version / Code)", ""]
        for p in report["updated_existing"]:
            lines.append(f"- `{p['updated']}` · [{p['version_id']}]({p['url']}) — {p['title']}")
    if report["github_repos"]:
        lines += ["", "## Recently Active GitHub Repositories (Not Yet Linked)", ""]
        lines.append("| Updated | Stars | Repository | Description |")
        lines.append("|---|---:|---|---|")
        for r in report["github_repos"][:15]:
            desc = (r.get("description") or "—").replace("|", "\\|")
            lines.append(
                f"| {r['updatedAt'][:10]} | {r.get('stargazersCount', 0)} | [{r['fullName']}]({r['url']}) | {desc} |"
            )
    if report["upstream_commits"]:
        lines += ["", "## Upstream `asimfish/awesome_loop_transformer` Recent Commits", ""]
        for c in report["upstream_commits"]:
            lines.append(f"- `{c['date']}` `{c['sha']}` — {c['message']}")
    return "\n".join(lines) + "\n"


def main() -> None:
    known_arxiv, known_urls, default_cutoff = load_known_state()
    parser = argparse.ArgumentParser(description="Discover latest Looped Transformer papers and repos.")
    parser.add_argument("--since", default=default_cutoff, help=f"ISO date YYYY-MM-DD (default: {default_cutoff})")
    parser.add_argument("--max-results", type=int, default=60, help="Max results per arXiv query")
    parser.add_argument("--include-github", action="store_true", help="Also query GitHub repos & upstream via gh CLI")
    parser.add_argument("--format", choices=("md", "json"), default="md", help="Output format")
    args = parser.parse_args()

    papers = fetch_arxiv(args.since, args.max_results)
    new_papers = [p for p in papers if p["base_id"] not in known_arxiv]
    updated_existing = [p for p in papers if p["base_id"] in known_arxiv and p["updated"] >= args.since]

    github_repos = []
    upstream_commits = []
    if args.include_github:
        raw_repos = fetch_github_repos(limit=12)
        github_repos = [
            r for r in raw_repos if r["url"].rstrip("/").lower() not in known_urls
        ]
        upstream_commits = fetch_upstream_commits()

    report = {
        "since": args.since,
        "known_arxiv_count": len(known_arxiv),
        "new_papers": new_papers,
        "updated_existing": updated_existing,
        "github_repos": github_repos,
        "upstream_commits": upstream_commits,
    }
    if args.format == "json":
        json.dump(report, sys.stdout, ensure_ascii=False, indent=2)
        sys.stdout.write("\n")
    else:
        sys.stdout.write(render_markdown(report))


if __name__ == "__main__":
    main()
