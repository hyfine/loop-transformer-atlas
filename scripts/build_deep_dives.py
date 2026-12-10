"""Compile standalone bilingual paper deep dives into static HTML JSON for GitHub Pages.

From the repository root: python3 scripts/build_deep_dives.py [--check]
Build-only dependencies: markdown-it-py, beautifulsoup4, node (to read data/deep-dives.mjs).
"""
import argparse
import html as html_lib
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import urlsplit

from bs4 import BeautifulSoup
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parents[1]
REPO_BLOB = "https://github.com/hyfine/loop-transformer-atlas/blob/main/"
READER = MarkdownIt("commonmark", {"html": True}).enable("table")

LATEX_SYMBOLS = [
    (r"\\operatorname\{([^}]+)\}", r"\1"),
    (r"\\text\{([^}]+)\}", r"\1"),
    (r"\\mathbf\{([^}]+)\}", r"\1"),
    (r"\\mathcal\{([^}]+)\}", r"\1"),
    (r"\\mathbb\{([^}]+)\}", r"\1"),
    (r"\\bigl|\\bigr|\\left|\\right|\\!|\\;|\\,|\\quad|\\qquad", " "),
    (r"\\underbrace\{([^}]+)\}_\{([^}]+)\}", r"\1 [\2]"),
    (r"\\frac\{([^}]+)\}\{([^}]+)\}", r"(\1) / (\2)"),
    (r"\\tfrac\{([^}]+)\}\{([^}]+)\}", r"(\1)/(\2)"),
    (r"\\sqrt\{([^}]+)\}", r"√(\1)"),
    (r"\\sum_\{([^}]+)\}\^\{([^}]+)\}", r"Σ(\1 → \2)"),
    (r"\\tanh", "tanh"),
    (r"\\bar\{([^}]+)\}", r"\1̄"),
    (r"\\hat\{([^}]+)\}", r"\1̂"),
    (r"\\lVert|\\rVert", "‖"),
    (r"\\Theta", "Θ"),
    (r"\\Delta", "Δ"),
    (r"\\omega", "ω"),
    (r"\\varepsilon|\\epsilon", "ε"),
    (r"\\lambda", "λ"),
    (r"\\beta", "β"),
    (r"\\ell", "ℓ"),
    (r"\\odot", "⊙"),
    (r"\\cdot", "·"),
    (r"\\times", "×"),
    (r"\\approx", "≈"),
    (r"\\le|\\leq", "≤"),
    (r"\\ge|\\geq", "≥"),
    (r"\\neq", "≠"),
    (r"\\in\b", "∈"),
    (r"\\dots|\\ldots", "…"),
    (r"\\partial", "∂"),
    (r"\\to|\\rightarrow", "→"),
]


def pretty_math(expr: str) -> str:
    s = expr.strip()
    for pat, repl in LATEX_SYMBOLS:
        s = re.sub(pat, repl, s)
    s = s.replace("{", "").replace("}", "")
    s = re.sub(r"\s+", " ", s).strip()
    return html_lib.escape(s)


def preprocess_math(md: str) -> str:
    # Protect fenced code blocks from math rewriting.
    blocks = []

    def hold_code(m):
        blocks.append(m.group(0))
        return f"@@CODEBLOCK{len(blocks) - 1}@@"

    text = re.sub(r"```[\s\S]*?```", hold_code, md)

    # Display math $$...$$
    def repl_display(m):
        return f'\n<div class="math-block"><code>{pretty_math(m.group(1))}</code></div>\n'

    text = re.sub(r"\$\$([\s\S]+?)\$\$", repl_display, text)

    # Inline math $...$ (avoid currency like $50 or $44)
    def repl_inline(m):
        inner = m.group(1)
        if re.match(r"^\d", inner.strip()) and not re.search(r"[\\^_=<>+]", inner):
            return m.group(0)
        return f'<span class="math-inline">{pretty_math(inner)}</span>'

    text = re.sub(r"(?<!\$)\$(?!\$)([^\n$]+?)(?<!\$)\$(?!\$)", repl_inline, text)

    for i, block in enumerate(blocks):
        text = text.replace(f"@@CODEBLOCK{i}@@", block)
    return text


def load_registry():
    out = subprocess.check_output(
        ["node", "--input-type=module", "-e", "import {deepDives} from './data/deep-dives.mjs'; console.log(JSON.stringify(deepDives));"],
        cwd=ROOT,
        text=True,
    )
    return json.loads(out)


def compile_markdown(rel_path: str, dive_id: str, lang: str, id_by_doc: dict):
    src = ROOT / rel_path
    md = src.read_text(encoding="utf-8")
    # Remove top/bottom GitHub-only center breadcrumb paragraphs if present
    lines = md.splitlines()
    if lines and lines[0].strip().startswith('<p align="center">'):
        lines = lines[1:]
    while lines and not lines[0].strip():
        lines = lines[1:]
    if lines and lines[-1].strip().startswith('<p align="center">'):
        lines = lines[:-1]
    md = "\n".join(lines)

    # Drop the top H1 (the web page header already renders the title card)
    md = re.sub(r"^#\s+.+\n+", "", md, count=1)

    md = preprocess_math(md)
    rendered = READER.render(md)
    soup = BeautifulSoup(rendered, "html.parser")

    # Strip any unsafe elements defensively
    for bad in soup.select("script, iframe, object, embed, form, style"):
        bad.decompose()

    # Attach explicit anchor IDs from preceding <a id="..."></a> onto the following heading
    headings = []
    seen_ids = set()
    for anchor in list(soup.select("a[id]")):
        aid = anchor.get("id", "").strip()
        if not aid:
            continue
        parent = anchor.parent
        nxt = parent.find_next_sibling() if parent and parent.name == "p" and not parent.get_text(strip=True) else anchor.find_next_sibling()
        if nxt and nxt.name in {"h2", "h3"}:
            scoped = f"dd-{dive_id}-{aid}"
            nxt["id"] = scoped
            if nxt.name == "h2" and aid not in seen_ids:
                seen_ids.add(aid)
                headings.append({"id": scoped, "rawId": aid, "text": nxt.get_text(" ", strip=True)})
            if parent and parent.name == "p" and not parent.get_text(strip=True):
                parent.decompose()
            else:
                anchor.decompose()

    # Drop the markdown TOC section ("## Table of Contents" / "## 目录导航") because we render a clean pill TOC
    for h2 in list(soup.select("h2")):
        txt = h2.get_text(" ", strip=True)
        if txt in {"Table of Contents", "目录导航"}:
            nxt = h2.find_next_sibling()
            if nxt and nxt.name in {"ol", "ul", "p"}:
                nxt.decompose()
            h2.decompose()
            break

    # Also drop quick-nav paragraph starting with "**快速导航" if present
    for p in list(soup.select("p")):
        t = p.get_text(" ", strip=True)
        if t.startswith("快速导航：") or t.startswith("Quick Navigation:"):
            p.decompose()

    # Fold raw Mermaid code blocks cleanly so static pages don't show noisy raw graph text
    for pre in list(soup.select("pre")):
        code = pre.find("code")
        if code and "language-mermaid" in (code.get("class") or []):
            details = soup.new_tag("details", attrs={"class": "mermaid-source"})
            summary = soup.new_tag("summary")
            summary.string = "查看 Mermaid 原始流程图源码（GitHub 页面原生渲染）" if lang == "zh" else "View Mermaid diagram source (rendered natively on GitHub)"
            details.append(summary)
            pre.replace_with(details)
            details.append(pre)

    # Rewrite relative images & wrap them in clean figure plates
    base_dir = src.parent
    for img in list(soup.select("img")):
        raw_src = img.get("src", "")
        if not urlsplit(raw_src).scheme:
            target = (base_dir / raw_src).resolve()
            if not target.is_file() or not target.is_relative_to(ROOT):
                raise ValueError(f"{rel_path}: unresolved image {raw_src}")
            repo_rel = target.relative_to(ROOT).as_posix()
            img["src"] = repo_rel
            img["loading"] = "lazy"
            img["decoding"] = "async"
            parent = img.parent
            if parent and parent.name == "p":
                fig = soup.new_tag("figure", attrs={"class": "dd-figure"})
                link = soup.new_tag("a", href=repo_rel, target="_blank", rel="noopener", **{"data-fig": "1"})
                img.extract()
                link.append(img)
                fig.append(link)
                parent.replace_with(fig)

    # Rewrite relative links cleanly
    for a in soup.select("a[href]"):
        if a.get("data-fig"):
            continue
        href = a["href"]
        if href.startswith("#"):
            raw_id = href[1:]
            a["href"] = f"#dd-{dive_id}-{raw_id}"
            a["data-scroll"] = f"dd-{dive_id}-{raw_id}"
        elif urlsplit(href).scheme in {"http", "https"}:
            a["target"] = "_blank"
            a["rel"] = "noopener"
        else:
            file_part, _, frag = href.partition("#")
            target = (base_dir / file_part).resolve() if file_part else src
            if not target.exists() or not target.is_relative_to(ROOT):
                raise ValueError(f"{rel_path}: broken relative link {href}")
            repo_rel = target.relative_to(ROOT).as_posix()
            if repo_rel in id_by_doc:
                a["href"] = f"#deep-dives/{id_by_doc[repo_rel]}"
            elif repo_rel == "survey/Loop_Transformer_Survey_zh_illustrated.md":
                a["href"] = "#survey/digest"
            else:
                a["href"] = REPO_BLOB + repo_rel + (f"#{frag}" if frag else "")
                a["target"] = "_blank"
                a["rel"] = "noopener"

    # Wrap tables in horizontal scroll containers
    for table in soup.select("table"):
        wrapper = soup.new_tag("div", attrs={"class": "compare-scroll", "tabindex": "0"})
        table.wrap(wrapper)

    return {"headings": headings, "html": str(soup)}


def build():
    dives = load_registry()
    id_by_doc = {}
    for d in dives:
        for k in ("en", "zh"):
            if d["docs"].get(k):
                id_by_doc[d["docs"][k]] = d["id"]
    out = {}
    for d in dives:
        entry = {}
        for k in ("en", "zh"):
            if d["docs"].get(k):
                entry[k] = compile_markdown(d["docs"][k], d["id"], k, id_by_doc)
        out[d["id"]] = entry
    return out


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--check", action="store_true")
    args = p.parse_args()
    data = json.dumps(build(), ensure_ascii=False, separators=(",", ":")) + "\n"
    target = ROOT / "data/deep-dives-reader.json"
    if args.check:
        if not target.exists() or target.read_text(encoding="utf-8") != data:
            raise SystemExit("Out of date: data/deep-dives-reader.json (run python3 scripts/build_deep_dives.py)")
        print("OK: data/deep-dives-reader.json is up to date.")
    else:
        target.write_text(data, encoding="utf-8")
        print(f"Wrote {target.relative_to(ROOT)} ({len(data):,} bytes)")
