"""Export a reviewed Git snapshot, aggregate CI links and PR IDs. No machine credentials or logs."""
from pathlib import Path
import hashlib
import json
import subprocess
import sys
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
def run(*args):
    return subprocess.check_output(args, cwd=root)

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 scripts/competition-pack.py OUTPUT.zip")
out = Path(sys.argv[1]).resolve()
if out.is_relative_to(root) or out.suffix != ".zip":
    raise SystemExit("Choose a new ZIP path outside the repository")
repo = "OmMishra22/Referral-Network-Application"
sha = run("git","rev-parse","HEAD").decode().strip()
base = "https://github.com/"+repo
files = ["README.md","PLANS.md","AGENTS.md","CHANGELOG.md","CONTRIBUTING.md",
         "docs/decisions.md","docs/progress.md","docs/business-rules.md","docs/testing.md",
         "docs/deployment.md","docs/security.md","docs/judge.md","docs/verification.md","docs/windows-commands.txt","docs/practice-accounts.txt",
         "ops/aws/README.md",".github/workflows/verify.yml",".github/workflows/aws-pilot.yml"]
files.extend(run("git","ls-tree","-r","--name-only",sha,"docs/competition").decode().splitlines())
files = [name for name in files if Path(name).suffix in {".md",".txt",".yml"}]
fields = "number,mergedAt,mergeCommit"
prs = json.loads(run("gh","pr","list","--repo",repo,"--state","merged","--limit","500","--json",fields))
runs = json.loads(run("gh","run","list","--repo",repo,"--limit","500",
                      "--json","workflowName,headSha,status,conclusion,url,createdAt"))
history = run("git","log",sha,"--format=%H %cI").decode().splitlines()
included = {line.split()[0] for line in history}
index = ["# Referral Network competition snapshot", "", f"[Source at {sha}]({base}/tree/{sha})",
         "", "Start with [the challenge checklist](docs/competition/challenge.md) and [the evidence pack](docs/competition/evidence-pack.md).",
         "Private infrastructure, individual test credentials and raw logs are excluded.",
         "GitHub links reflect results available at export. Use the source link for files outside this snapshot.",
         "", "## Merged changes in this history", ""]
for pr in sorted(prs,key=lambda row:row["number"]):
    commit = (pr["mergeCommit"] or {}).get("oid")
    if commit in included:
        n = pr["number"]
        index.append(f"- [PR {n}]({base}/pull/{n}) · {pr['mergedAt']} · {commit}")
index.extend(["","## Actions at export (latest 500 runs filtered to this history)",""])
for row in runs:
    if row["headSha"] in included:
        index.append(f"- [{row['workflowName']}]({row['url']}) · {row['createdAt']} · "
                     f"{row['headSha'][:12]} · {row['conclusion'] or row['status']}")
payload = {name:run("git","show",f"{sha}:{name}") for name in files}
payload["START-HERE.md"] = ("\n".join(index)+"\n").encode()
payload["commits.txt"] = ("\n".join(history)+"\n").encode()
payload["SHA256SUMS.txt"] = "".join(f"{hashlib.sha256(data).hexdigest()}  {name}\n" for name,data in payload.items()).encode()
with ZipFile(out,"x",compression=ZIP_DEFLATED) as archive:
    for name,data in payload.items():
        archive.writestr(name,data)
print(f"Exported {len(payload)} entries from {sha}")
