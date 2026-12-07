# Lokální testování větví na Macu

## Jednorázová příprava
Potřebuješ Git, Python 3 a Node.js (kontroly syntaxe JS). V GitHub Desktop otevři repozitář English Learning, klikni Fetch origin a z nabídky Repository otevři terminál (Open in Terminal). Pokud tato volba chybí, otevři Show in Finder a terminál v kořeni repozitáře.

Z kořene repozitáře spusť:

```bash
mkdir -p "$HOME/english-learning-tools"
cp tools/preview.py "$HOME/english-learning-tools/preview.py"
```

Skript je mimo pracovní strom, takže se neztratí při přepnutí větve. Tento příkaz zopakuj při aktualizaci skriptu po Fetch origin.

## Každý test
1. V GitHub Desktop vyber Current Branch a konkrétní větev, případně Pull origin.
2. V terminálu otevřeném v kořeni repozitáře spusť:
   ```bash
   python3 "$HOME/english-learning-tools/preview.py"
   ```
3. Skript ukáže aktivní větev, spustí kontroly, při úspěchu otevře lokální adresu v prohlížeči. Server je jen na 127.0.0.1, port je pevný 8000; otevře se localhost:8000.
4. Po testu stiskni Ctrl+C v terminálu, teprve potom přepni větev.
5. Pokud máš terminál jinde, přidej parametr --repo "/cesta/k/english-learning".

| Větev | Co ověřit |
|---|---|
| feature/welcome-screen | Úvod, neaktivní přihlášení a mobilní rozložení |
| feature/dashboard-navigation | Menu, všechny moduly, návrat na přehled |
| feature/lexicon-data | Lokální testovací náhled: šest položek, A1/A2, téma, příklady |
| main / další větve | Výchozí index.html |

Lexikonový náhled je součást spouštěče, není produkční výukový modul. Pro OAuth test je nutný povolený origin http://localhost:8000 a pozvaný Google účet. Skript neprovádí commit, push, přepnutí ani sloučení. Při necommitovaných změnách upozorní, zobrazí však místní pracovní stav. Pokud testy neprojdou, server nespustí.

Náhled je lokální. Pro iPhone je potřeba samostatný bezpečný způsob testování; tento server z jiného zařízení není dostupný.
