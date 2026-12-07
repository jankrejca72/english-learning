# Synchronizace pokroku – #23
Přihlášená výuka běží v jednom dokumentu, token zůstává v paměti. Navigace
mountuje stávající slovní zásobu, témata, test a opakování. Samostatné původní
HTML stránky zůstávají veřejné ukázky bez osobních zápisů.

Nedestruktivní rozšíření schématu v1: nový list progress_events (event_id, type,
timestamp, item_id, correct, score, total). Osm původních listů se nemění,
nepřepisuje ani nemaže; před prvním testem lze osobní tabulku zkopírovat přes
Soubor > Vytvořit kopii jako zálohu. Inicializace nového listu a hlavičky je
jedna dávka. Neznámá hlavička zastaví zápisy. Review se rekonstruuje z událostí,
historický původní list review zůstává beze změny (v pilotu dosud prázdný).
Výsledky testů jsou souhrny dokončených testů; hodnocení opakování jednotlivé.
Časy UTC ISO, ID náhodné, opakování 1/3/7/14/30 dní, chyba 1 minuta.

Zápis pouze append, RAW; při nepotvrzeném zápisu lze zopakovat stejnou událost,
nejprve se kontroluje ID. Současné zápisy napříč zařízeními mohou vytvořit
fyzicky duplicitní řádek při nejednoznačném výpadku; čtení deduplikuje ID.
Není offline trvalá fronta: při výpadku zůstává možnost opakování v aktuálním
modulu; nepřepínat modul ani neobnovovat stránku před potvrzením uložení.
Odhlášení odstraní osobní UI, již odeslaný zápis může doběhnout.

## Ruční akceptace
- Záloha pilotní tabulky dle potřeby. Spustit python3 tools/preview.py ve větvi.
- Přihlásit se, ověřit 9. list a zachování osmi původních.
- Otevřít slovní zásobu a témata, spustit test, dokončit, ověřit uložený řádek.
- Opakování: Umím/Neumím, ověřit řádky; odhlásit/přihlásit, ověřit historii a termíny.
- Druhé zařízení: stejné výsledky po přihlášení; druhý účet: oddělená historie.
- Výpadek sítě při zápisu: obnovit síť a opakovat uložení, ověřit stejnou událost.
- Odhlášení/expirace: osobní moduly zmizí, další zápis není možný.
- Safari desktop/mobilní HTTPS náhled. Skutečné Google API vyžaduje ruční test.
