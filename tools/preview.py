#!/usr/bin/env python3
"""Preview the checked-out English Learning branch on macOS, without changing Git."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
import threading
import webbrowser

LEXICON = """<!doctype html><html lang="cs"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Test lexikonu</title>
<style>body{font:1rem/1.6 system-ui;margin:2rem auto;padding:1rem;max-width:50rem;color:#203047}label{display:block;margin:.7rem 0}select{font:inherit}article{border:1px solid #ccc;padding:1rem;margin:1rem 0;border-radius:.7rem}h2{margin:0}#status{font-weight:600}</style>
<h1>Test výukového lexikonu</h1><p>Lokální náhled datové vrstvy, nikoli hotový výukový modul.</p>
<label>Úroveň <select id="level"><option value="">Vše</option><option>A1</option><option>A2</option></select></label>
<label>Téma <select id="topic"><option value="">Vše</option></select></label>
<p id="status" role="status">Načítání…</p><main id="items"></main>
<script type="module">
const level=document.querySelector('#level'),topic=document.querySelector('#topic'),status=document.querySelector('#status'),items=document.querySelector('#items');
let version=0;
function line(parent,tag,value){const e=document.createElement(tag);e.textContent=value;parent.append(e)}
try{
const {loadLexicon}=await import('/js/services/content.js');
const initial=await loadLexicon();
for(const t of initial.topics){const o=document.createElement('option');o.value=t.id;o.textContent=t.name;topic.append(o)}
async function render(){const request=++version;try{
const data=await loadLexicon({level:level.value,topicId:topic.value});
if(request!==version)return;
items.replaceChildren();status.textContent=data.items.length+' položek · '+data.contentVersion+(data.sample?' · ukázková data':'');
for(const item of data.items){const card=document.createElement('article');line(card,'h2',item.english+' — '+item.czech);line(card,'p',item.level+' · '+item.pronunciation);line(card,'p',item.definition);for(const e of item.examples)line(card,'p',e.english+' — '+e.czech);line(card,'p',item.collocations.join(' · '));items.append(card)}
}catch(error){if(request===version){items.replaceChildren();status.textContent='Chyba: '+error.message}}}
level.addEventListener('change',render);topic.addEventListener('change',render);await render();
}catch(error){status.textContent='Chyba: '+error.message}
</script></html>"""

def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args], text=True).strip()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", default=".", help="Cesta k místnímu repozitáři")
    parser.add_argument("--no-open", action="store_true", help="Neotvírat prohlížeč")
    args = parser.parse_args()
    try:
        root = Path(git(Path(args.repo).resolve(), "rev-parse", "--show-toplevel"))
        branch = git(root, "rev-parse", "--abbrev-ref", "HEAD")
    except (OSError, subprocess.CalledProcessError):
        sys.exit("Spusť skript v místním Git repozitáři nebo zadej --repo.")
    if not (root / "AGENTS.md").is_file() or not (root / "index.html").is_file():
        sys.exit("Nebyl nalezen očekávaný projekt English Learning.")
    print("Aktivní větev:", branch, flush=True)
    if git(root, "status", "--porcelain"):
        print("Pozor: náhled zahrnuje i necommitované místní změny.", flush=True)
    test = root / "tests/check_structure.py"
    if not test.is_file():
        sys.exit("Chybí tests/check_structure.py.")
    try:
        subprocess.run([sys.executable, str(test)], cwd=root, check=True)
    except subprocess.CalledProcessError:
        sys.exit("Kontroly neprošly. Server nebyl spuštěn. Ověř také dostupnost Node.js.")
    path = "/dashboard.html" if branch == "feature/dashboard-navigation" else "/"
    if branch == "feature/lexicon-data":
        path = "/__lexicon_preview"
    class Handler(SimpleHTTPRequestHandler):
        def end_headers(self):
            self.send_header("Cache-Control", "no-store")
            super().end_headers()
        def do_GET(self):
            if self.path == "/__lexicon_preview" and branch == "feature/lexicon-data":
                body = LEXICON.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            else:
                super().do_GET()
    with ThreadingHTTPServer(("127.0.0.1", 8000), partial(Handler, directory=str(root))) as server:
        url = f"http://localhost:{server.server_port}{path}"
        print("Náhled:", url, "\nUkonči Ctrl+C před přepnutím větve.", flush=True)
        if not args.no_open:
            threading.Timer(0.2, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nServer ukončen.")

if __name__ == "__main__":
    main()
