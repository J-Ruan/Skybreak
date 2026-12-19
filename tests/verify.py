"""Verify published bytes and the exact contents of the offline archive."""
from pathlib import Path
import hashlib
from zipfile import ZipFile

dist = Path(__file__).resolve().parents[1] / "dist"
files = {"Skybreak.html", "Skybreak.zip"}
manifest = (dist / "SHA256SUMS").read_text().splitlines()
expected = {name: digest for digest, name in (line.split() for line in manifest)}
if len(manifest) != len(files) or set(expected) != files:
    raise SystemExit("Unexpected release manifest")
for name, digest in expected.items():
    if hashlib.sha256((dist / name).read_bytes()).hexdigest() != digest:
        raise SystemExit(f"Digest mismatch: {name}")
with ZipFile(dist / "Skybreak.zip") as archive:
    if archive.namelist() != ["Skybreak.html"]:
        raise SystemExit("ZIP must contain only Skybreak.html")
    if archive.read("Skybreak.html") != (dist / "Skybreak.html").read_bytes():
        raise SystemExit("The two HTML files differ")
print("PASS release hashes and offline archive")
