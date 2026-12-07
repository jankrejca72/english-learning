import json
from pathlib import Path
root = Path(__file__).resolve().parents[1] / 'data'
manifest = json.loads((root / 'manifest.json').read_text())
ids, words = set(), set()
for level in manifest['levels']:
    entries = [item for file in level['files'] for item in json.loads((root / file).read_text())]
    assert len(entries) == {'a1':600,'a2':900}[level['id']]
    for item in entries:
        assert item['id'] not in ids
        word = item['english'].strip().casefold()
        assert word not in words
        ids.add(item['id']); words.add(word)
        assert len(item['examples']) >= 2
        assert all(e['english'].strip() and e['czech'].strip() for e in item['examples'])
assert len(ids) == 1500
print('Lexicon: 1500 unique entries, 600 A1 + 900 A2')
