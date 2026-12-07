# Google OAuth pilot – test #19

Google Cloud: External / Testing, pozvané účty, aktivní Drive API a Sheets API,
scope drive.file. Web client: povolené JavaScript origins `https://jankrejca72.github.io`,
`http://localhost:8000` (a localhost dle Google návodu). Bez redirect URI pro popup token model.

Spusť z kořene větve `python3 tools/preview.py`. Otevři localhost:8000.
- Pozvaný účet: přihlásit, povolit drive.file, ověřit zobrazený účet.
- Nepozvaný účet: grant musí Google odmítnout; ověř s účtem bez dřívějšího souhlasu.
- Zavřít popup, zamítnout souhlas, odpojit síť: srozumitelná chyba a možnost opakovat.
- Odhlásit: účet zmizí, token není uložen v prohlížeči. Odhlášení neruší Google session.
- Odpojit oprávnění: odebere Google souhlas, nevymaže soubory.
- Reload / přechod na jinou stránku: session se záměrně ztratí, protože token žije pouze v paměti.
- Zkusit druhý účet, časovou expiraci a Safari na Macu; mobilní Safari až v bezpečném HTTPS náhledu.

Tato větev ověřuje OAuth pouze na úvodu, nepřidává osobní tabulky ani trvalý profil.
Veřejný web není zabezpečenou přístupovou bariérou; Google řídí grant i případné 2FA.
Před napojením dalších modulů navrhnout sdílený in-memory aplikační shell, nikoli ukládání tokenu.
Lokální automatické testy simulují OAuth, skutečný grant vyžaduje ruční ověření.
