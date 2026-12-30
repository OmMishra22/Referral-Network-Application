"""Publish only aggregate verification results, never request or test payloads."""
from pathlib import Path
import hashlib
import os
import xml.etree.ElementTree as ET
from zipfile import ZipFile

jar = Path("target/referral-network-0.1.0-SNAPSHOT.jar")
with ZipFile(jar) as package:
    if any("PracticeAccounts" in entry for entry in package.namelist()):
        raise SystemExit("Local practice seeder in production JAR")
reports = [ET.parse(p).getroot() for p in Path("target/surefire-reports").glob("TEST-*.xml")]
if not reports:
    raise SystemExit("Missing test reports")
summary = ["## Verified application", "", f"Revision `{os.environ.get('GITHUB_SHA','local')}`", ""]
for attr in ("tests", "failures", "errors", "skipped"):
    summary.append(f"- Java {attr} {sum(int(r.attrib[attr]) for r in reports)}")
summary.extend(["- Local account seeder absent from release JAR",
                f"- JAR SHA-256 `{hashlib.file_digest(jar.open('rb'), 'sha256').hexdigest()}`"])
print("\n".join(summary))
if os.getenv("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"],"a",encoding="utf-8") as out:
        print("\n".join(summary), file=out)
