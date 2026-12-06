// Shared read-only content; no personal data or OAuth dependency.
const root = new URL('../../data/', import.meta.url);
async function read(path, fetcher) {
  const response = await fetcher(new URL(path, root));
  if (!response.ok) throw new Error('Nelze načíst výuková data: ' + path);
  return response.json();
}
export async function loadLexicon({level, topicId, fetcher = globalThis.fetch} = {}) {
  const manifest = await read('manifest.json', fetcher);
  if (manifest.schemaVersion !== 1) throw new Error('Nepodporované schéma lexikonu.');
  const levels = manifest.levels.filter(entry => !level || entry.id.toUpperCase() === level.toUpperCase());
  const [topics, ...packs] = await Promise.all([read(manifest.topicsFile, fetcher), ...levels.flatMap(entry => entry.files.map(path => read(path, fetcher)))]);
  const items = packs.flat().filter(item => !topicId || item.topic_ids.includes(topicId));
  return {topics, items, sample: manifest.sample === true, contentVersion: manifest.contentVersion};
}
