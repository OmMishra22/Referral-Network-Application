"""Package only the offline fictional UI, instructions and digest manifest."""
from hashlib import sha256
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
if len(sys.argv) != 2 or Path(sys.argv[1]).suffix != ".zip":
    raise SystemExit("Choose a new output.zip path")
out = Path(sys.argv[1])
rev = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
html = (root / "frontend/walkthrough.html").read_bytes()
if b"default-src 'none'" not in html or b'<script type="module">' not in html or b'<script src=' in html:
    raise SystemExit("Expected the self-contained walkthrough with offline content restrictions")
setup = f"""REFERRAL NETWORK | Offline challenge walkthrough

1. Extract this ZIP and open index.html in a modern browser that allows local files.
   No account, network connection, cloud service or payment is required.
2. The guide opens three separate cases. Approve consent opens Product designer.
   Check the private HR recipient and approve or decline sharing.
3. Vouch opens Frontend engineer. Accept, choose HR and write a short vouch.
4. Hire opens QA engineer. Choose Mark hired and confirm.
5. Switch to Candidate for the bell. Switch to Referrer 1 and open Hired
   for the four-field summary. Try HR Reports, Match rank and Connections.
6. Reload to reset the scenarios. Enter fictional details only.

This local simulation uses the shared React screens. Scores are illustrative.
It does not run the backend or evaluate real identities, store accounts,
send mail, upload documents or enforce every server-side policy.

For real Spring Boot and MySQL tests with synthetic accounts, use docs/judge.md
in the source repository. Use JDK 21, Node 24 and Docker Desktop.
Source revision at packaging
https://github.com/OmMishra22/Referral-Network-Application/tree/{rev}
"""
payload = {"index.html": html, "START-HERE.txt": setup.encode()}
payload["SHA256SUMS.txt"] = "".join(
    f"{sha256(data).hexdigest()}  {name}\n" for name, data in payload.items()
).encode()
with ZipFile(out, "x", compression=ZIP_DEFLATED) as archive:
    for name, data in payload.items():
        archive.writestr(name, data)
with ZipFile(out) as archive:
    if archive.testzip() or any(archive.read(name) != data for name, data in payload.items()):
        raise SystemExit("Archive validation failed")
print(f"Verified {out.name} from {rev} · SHA-256 {sha256(out.read_bytes()).hexdigest()}")
