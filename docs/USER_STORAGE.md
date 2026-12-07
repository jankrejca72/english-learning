# Osobní úložiště – test #21

Po přihlášení aplikace hledá vlastní soukromý soubor označený appProperties
englishLearning=personal-v1. Při prvním přihlášení vytvoří Google Sheets
„English Learning – osobní data“ v kořeni Disku a inicializuje osm listů
vocabulary, phrases, grammar, texts, exercises, topics, settings, review.
settings obsahuje schema_version=1. Ostatní listy mají pouze hlavičky.
Žádná osobní data se nepřenášejí do GitHubu; oprávnění drive.file zůstává.

Opakovaný login používá existující soubor; kontroluje vlastnictví, hlavičky a verzi.
Neznámé schéma se nemigruje ani nepřepisuje. Neúspěšné vytvoření se automaticky
neopakuje v rámci relace. Pokud vytvoření uspěje, ale inicializace selže, existující
neúplný soubor vyžaduje kontrolu správcem. Aplikace jej nesmaže ani nepřepíše.
Souběžné přihlášení z různých zařízení může založit duplicitu: bez serverového
zámku tuto situaci nelze stoprocentně vyloučit. Aplikace duplicity odhaluje,
nevybírá je náhodně ani nemaže. Testuj první přihlášení postupně, ne současně.
Odhlášení odstraní odkaz a stav; již odeslaný zápis Google může doběhnout.

## Ruční akceptace
1. V GitHub Desktop vyber feature/user-storage a spusť python3 tools/preview.py.
2. Přihlas pozvaný účet A, počkej na potvrzení, otevři odkaz na tabulku.
3. Ověř osm listů, hlavičky, settings schema_version=1 a soukromé sdílení.
4. Odhlásit a znovu přihlásit A: stejné ID tabulky, žádná další tabulka.
5. Přihlas A v jiném prohlížeči nebo na druhém zařízení (HTTPS náhled):
   stejné ID; testuj postupně.
6. Přihlas jiný pozvaný účet B: jiné ID a odmítnutí přístupu k tabulce A.
7. Nepozvaný účet: Google odmítne autorizaci, tabulka nevznikne.
8. Odhlásit: odkaz zmizí; ověř chybu při výpadku sítě a opakování.
9. Safari a desktop; nepoužívat skutečná citlivá data při pilotním testu.

Automatické testy jsou mocky; skutečné Google API a oddělení účtů
vyžadují ruční akceptaci. Integrace výukových výsledků je další etapa.
