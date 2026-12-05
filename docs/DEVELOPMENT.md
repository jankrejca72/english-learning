# Společný vývoj

1. V GitHub Desktop stáhni aktuální main (Fetch/Pull).
2. Vytvoř větev feature/nazev nebo fix/nazev z main.
3. Pracuj v malých změnách, lokálně testuj, commitni a pushni vlastní větev.
4. Otevři pull request do main; kolega zkontroluje změny a testy.
5. Po sloučení stáhni aktuální main. Žádný force push do main.

Lokální spuštění: v kořeni projektu spusť `python3 -m http.server 8000` a otevři http://localhost:8000. Ukončení Ctrl+C.

Schválen přechod stávajícího repozitáře na Public se zachováním historie a odkazů. Stav viditelnosti a ochrany ověřit v Settings; pozvánky zatím nenastaveny. Pravidla jsou zatím dohoda, nikoli vynucená ochrana větve.

## Role a pravidla
- Jan je správce repozitáře a schvaluje změny architektury, přístupů a vydání. Kolegové pracují v samostatných větvích; pozvání až později.
- Pro nové funkce a chyby nejprve vytvoř issue s akceptačními kritérii. Větve feature/..., fix/..., chore/...; jedna logická změna na PR.
- Po push GitHub Actions spustí CI při pull requestu do main. Test lokálně: `python3 tests/check_structure.py` (Python 3 a Node.js).
- Dokud není druhý vývojář pozván, správce může schválit vlastní bootstrap po kontrole výsledků CI. Po pozvání vyžadujeme nezávislou kontrolu kolegy.
- Preferujeme squash merge pro běžné PR; nikdy force push do main.
- Doporučená ochrana main: vyžadovat PR, 1 schválení po pozvání, Static checks, aktuální větev, zakázat force push a mazání. Aktivaci a dostupnost podle tarifu ověřit v Settings; samotná dokumentace ochranu nevynucuje.
- GitHub Pages publikuje veřejnou kostru; osobní funkce aktivovat až po ověření OAuth autorizace, izolace účtů a odmítnutí nepozvaného účtu. CI není deployment.

## Schválené publikování – nekomerční pilot
- Stávající repozitář Public včetně historie a odkazů na soukromý Drive; sdílení Drive se nemění.
- Settings > Pages > Deploy from a branch > main > / (root), HTTPS. Celý statický web veřejný.
- Google Cloud: samostatný testovací projekt, Drive API a Sheets API, OAuth External/Testing, pouze pozvané účty. Web client, autorizovaný JavaScript origin https://jankrejca72.github.io (bez cesty). GIS token model, drive.file, žádné client secret ani tokeny v repozitáři.
- Testovací seznam omezuje grant drive.file, ne stažení webu. Grant může vypršet po 7 dnech. Osobní funkce aktivovat až po ověření povoleného/nepovoleného účtu, izolace dvou účtů, expirace, odhlášení a přístupu z druhého zařízení.
- Trvalé vynucení pozvánek do celého webu vyžaduje serverovou autorizaci; pilot ji nenahrazuje.
- Viditelnost, Pages, ochrana main a OAuth zatím neověřeny.
