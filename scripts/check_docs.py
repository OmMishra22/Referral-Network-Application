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
if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(files)} Markdown files and relative file links.")
