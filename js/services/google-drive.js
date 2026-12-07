const ROOT = 'https://www.googleapis.com/drive/v3/files';
const MIME = 'application/vnd.google-apps.spreadsheet';
const MARKER = {englishLearning: 'personal-v1'};
export async function findPersonalFiles(request) {
  const found = [];
  let pageToken;
  do {
    const params = new URLSearchParams({
      q: "trashed = false and 'me' in owners and mimeType = '" + MIME +
        "' and appProperties has { key='englishLearning' and value='personal-v1' }",
      fields: 'nextPageToken,incompleteSearch,files(id,ownedByMe)', pageSize: '100',
      spaces: 'drive'
    });
    if (pageToken) params.set('pageToken', pageToken);
    const result = await request(ROOT + '?' + params);
    if (result.incompleteSearch || !Array.isArray(result.files)) throw new Error('Vyhledávání Disku není úplné.');
    if (result.files.some(f => !f.ownedByMe || !/^[A-Za-z0-9_-]+$/.test(f.id || '')))
      throw new Error('Nepodařilo se ověřit vlastnictví tabulky.');
    found.push(...result.files);
    pageToken = result.nextPageToken;
  } while (pageToken);
  return found;
}
export async function createPersonalFile(request) {
  const file = await request(ROOT + '?fields=id,ownedByMe', {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({name: 'English Learning – osobní data', mimeType: MIME, appProperties: MARKER})
  });
  if (!file.ownedByMe || !/^[A-Za-z0-9_-]+$/.test(file.id || ''))
    throw new Error('Vlastnictví nové tabulky nebylo potvrzeno.');
  return file;
}
