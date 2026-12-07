import {findPersonalFiles, createPersonalFile} from './google-drive.js';
import {ensureSchema} from './google-sheets.js';

// Single flight per authenticated session; no retry of ambiguous create requests.
export function createStorage(request) {
  let pending, ready, uncertain = false;
  async function provision() {
    let files = await findPersonalFiles(request);
    if (files.length > 1) throw new Error('Nalezeno více osobních tabulek. Nic nemažeme; kontaktuj správce.');
    let created = false;
    if (!files.length) {
      if (uncertain) throw new Error('Výsledek předchozího vytvoření není znám. Zkus později, nevytváříme další soubor.');
      uncertain = true;
      const file = await createPersonalFile(request);
      files = [file];
      created = true;
    }
    await ensureSchema(request, files[0].id, created);
    // Detect concurrent devices; do not choose or delete an arbitrary duplicate.
    const matches = await findPersonalFiles(request);
    if (matches.length !== 1 || matches[0].id !== files[0].id)
      throw new Error('Tabulku nelze jednoznačně dohledat. Zkus později nebo kontaktuj správce.');
    return {id: files[0].id, url: 'https://docs.google.com/spreadsheets/d/' + files[0].id + '/edit'};
  }
  return {ensure() {
    if (ready) return Promise.resolve(ready);
    if (!pending) pending = provision().then(value => (ready = value)).finally(() => {pending = null;});
    return pending;
  }};
}
