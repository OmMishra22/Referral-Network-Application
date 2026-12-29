"""Check the required planning records and relative Markdown file links."""
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parents[1]
required = [
    "AGENTS.md", "PLANS.md", "README.md", "CHANGELOG.md", "CONTRIBUTING.md",
    ".github/pull_request_template.md", "docs/business-rules.md",
    "docs/decisions.md", "docs/progress.md", "docs/testing.md",
    "docs/security.md", "docs/deployment.md", "frontend/README.md",
]
required.extend(f"docs/competition/{name}.md" for name in (
    "evidence-pack", "codex-usage", "human-interventions", "model-decisions", "demo-script"
))
files = set(root.glob("*.md")) | set((root / "docs").rglob("*.md"))
files.update(root / name for name in required)
errors = []
for path in sorted(files):
    if not path.is_file() or not path.read_text(encoding="utf-8").strip():
        errors.append(f"Missing or empty: {path.relative_to(root)}")
        continue
    for link in re.findall(r"\]\(([^)]+)\)", path.read_text(encoding="utf-8")):
        url = urlsplit(link)
        if url.scheme or url.netloc or not url.path:
            continue
        target = (path.parent / unquote(url.path)).resolve()
        if root not in target.parents or not target.is_file():
            errors.append(f"{path.relative_to(root)}: broken file link {link}")
# Each new activity log entry needs a matching, sourced effort record.
competition = root / "docs/competition"
usage = (competition / "codex-usage.md").read_text()
records = (competition / "model-decisions.md").read_text()
for number in re.findall(r"^## P(\d+)\b", usage, re.MULTILINE):
    if int(number) < 8:
        continue
    rows = re.findall(rf"^\| P{number} .*", records, re.MULTILINE)
    fields = [part.strip() for part in rows[0].split("|")[1:-1]] if len(rows) == 1 else []
    if (len(fields) != 4 or not all(fields) or fields[2].lower() == "unavailable"
            or "Source" not in fields[3] or "Validation" not in fields[3]):
        errors.append(f"P{number} requires one model and effort row with Source and Validation")
if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(files)} Markdown files and relative file links.")
