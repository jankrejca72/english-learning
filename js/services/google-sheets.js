export const SCHEMA = {
  vocabulary: 'id english czech definition pronunciation level topic_ids examples_json collocations_json updated_at',
  phrases: 'id english czech context level topic_ids updated_at',
  grammar: 'id title explanation_cs examples_json common_errors_json level topic_ids updated_at',
  texts: 'id title english czech level topic_ids updated_at',
  exercises: 'id type prompt accepted_answers_json explanation_cs related_id level topic_ids updated_at',
  topics: 'id name description updated_at',
  settings: 'key value',
  review: 'item_id item_type last_review_at next_review_at interval_days success_streak'
};
const base = id => 'https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(id);
const headers = name => SCHEMA[name].split(' ');
const cells = values => ({values: values.map(stringValue => ({userEnteredValue: {stringValue}}))});
export async function ensureSchema(request, id, newlyCreated = false) {
  const url = base(id);
  const meta = await request(url + '?fields=sheets(properties(sheetId,title,gridProperties))');
  const sheets = meta.sheets.map(s => s.properties);
  const names = Object.keys(SCHEMA);
  if (newlyCreated && sheets.length === 1 && !names.includes(sheets[0].title)) {
    // Only initialize a file created by this operation. Never overwrite an existing unknown sheet.
    const requests = [];
    const first = sheets[0].sheetId;
    const used = new Set([first]);
    names.forEach((name, i) => {
      let sheetId = first;
      if (i === 0) requests.push({updateSheetProperties:{properties:{sheetId,title:name},fields:'title'}});
      else {
        sheetId = 1000 + i;
        while (used.has(sheetId)) sheetId++;
        used.add(sheetId);
        requests.push({addSheet:{properties:{sheetId,title:name}}});
      }
      const rows = [cells(headers(name))];
      if (name === 'settings') rows.push(cells(['schema_version','1']));
      requests.push({updateCells:{start:{sheetId,rowIndex:0,columnIndex:0},rows,fields:'userEnteredValue'}});
    });
    await request(url + ':batchUpdate', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requests})});
  } else if (!names.every(name => sheets.some(s => s.title === name))) {
    throw new Error('Tabulka nemá očekávané listy. Data nebyla změněna; kontaktuj správce.');
  }
  const params = new URLSearchParams();
  for (const name of names) params.append('ranges', name === 'settings' ? 'settings!A1:B2' : name + '!1:1');
  const result = await request(url + '/values:batchGet?' + params);
  if (result.valueRanges?.length !== names.length) throw new Error('Neúplné ověření schématu.');
  names.forEach((name,i) => {
    const rows = result.valueRanges[i].values || [];
    if (!headers(name).every((value,j) => rows[0]?.[j] === value) ||
        (name === 'settings' && (rows[1]?.[0] !== 'schema_version' || String(rows[1]?.[1]) !== '1')))
      throw new Error('Nekompatibilní schéma tabulky. Data nebyla přepsána.');
  });
}
