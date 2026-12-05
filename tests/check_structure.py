"""Offline checks for static files and initial shared content."""
import json
from html.parser import HTMLParser
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and "src" in attrs:
            self.paths.append(attrs["src"])
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.paths.append(attrs["href"])

parser = Links()
parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
assert parser.paths, "No entry assets"
for name in parser.paths:
    if name.startswith("./"):
        assert (ROOT / name).is_file(), name

for path in sorted((ROOT / "data").rglob("*.json")):
    json.loads(path.read_text(encoding="utf-8"))
manifest = json.loads((ROOT / "data/manifest.json").read_text(encoding="utf-8"))
assert isinstance(manifest["schemaVersion"], int)
ids = [level["id"] for level in manifest["levels"]]
assert len(ids) == len(set(ids))
for path in sorted((ROOT / "js").rglob("*.js")):
    subprocess.run(["node", "--input-type=module", "--check"], input=path.read_bytes(), check=True)
print("Static structure, JSON and JS syntax: OK")
