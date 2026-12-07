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

# Validate shared vocabulary and topic references.
topics = json.loads((ROOT / "data" / manifest["topicsFile"]).read_text(encoding="utf-8"))
topic_ids = {topic["id"] for topic in topics}
assert len(topic_ids) == len(topics)
assert all(isinstance(topic["name"], str) and topic["name"].strip() for topic in topics)
seen = set()
for level in manifest["levels"]:
    for file in level["files"]:
        items = json.loads((ROOT / "data" / file).read_text(encoding="utf-8"))
        assert isinstance(items, list)
        for item in items:
            assert item["id"].startswith("shared-" + level["id"] + "-")
            assert item["id"] not in seen
            seen.add(item["id"])
            assert item["level"] == level["id"].upper()
            for field in ("english", "czech", "definition", "pronunciation"):
                assert isinstance(item[field], str) and item[field].strip()
            assert item["topic_ids"] and set(item["topic_ids"]) <= topic_ids
            assert 2 <= len(item["examples"]) <= 3
            assert all(all(isinstance(example[k], str) and example[k].strip() for k in ("english", "czech")) for example in item["examples"])
            assert item["collocations"] and all(isinstance(c, str) and c.strip() for c in item["collocations"])
print("Lexicon schema and references: OK")

subprocess.run(["node", str(ROOT / "tests/auth.test.mjs")], check=True)
subprocess.run(["node", str(ROOT / "tests/storage.test.mjs")], check=True)
subprocess.run(["node", str(ROOT / "tests/progress.test.mjs")], check=True)
