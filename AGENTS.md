# Pravidla pro AI asistenty a vývojáře

Nejdříve čti README.md a schválenou dokumentaci na Google Drive (odkaz v README).
- Používej čisté HTML/CSS a JavaScript ES modules, relativní cesty, bez frameworku a build procesu.
- Odděluj core, services a modules. Moduly nesmějí pracovat přímo s OAuth tokeny.
- Společná data: verzovaný JSON se stabilními ID; osobní data: vlastní Google Sheets každého uživatele.
- Schválený nekomerční pilot: veřejný GitHub Pages a veřejná historie; Google OAuth External/Testing omezuje autorizaci drive.file na pozvané účty, nikoliv stažení webu. Klientský seznam není bezpečnostní hranice. Soukromé údaje chrání oprávnění Google. Pro trvalé vynucení pozvánek je potřeba serverová autorizace.
- Žádná hesla, skutečné tokeny, API klíče ani osobní data v Gitu. Tokeny pouze v paměti; při odhlášení vyčistit stav. Budoucí AI klíče pouze na zabezpečené serverové straně.
- Nepoužívej neověřené HTML z tabulek; používej textContent. Mikrofon jen na výslovnou akci uživatele.
- Výukový obsah A1/A2: plánovaných 600 + 900 položek, kontext, 2–3 věty; neoznačuj prázdná data za hotovou výuku.
- Před úpravou schématu navrhni nedestruktivní migraci a zálohu.
- Vytvářej malé tematické větve, testuj, otevři pull request a vyžádej kontrolu kolegy. Nepřepisuj cizí změny ani historii main.
- Při změně architektury zaznamenej rozhodnutí; nesynchronizuj dokumentaci automaticky bez dohody.
- Ověř mobilní Safari, desktop a chování při chybách. Neoznačuj neověřené funkce za hotové.

Dodržuj také docs/DEVELOPMENT.md, šablonu PR a test `python3 tests/check_structure.py`. Neobcházej neúspěšné kontroly.
