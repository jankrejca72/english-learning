import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read = n => readFile(new URL('../js/services/' + n, import.meta.url), 'utf8');
const data = s => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const drive = data(await read('google-drive.js'));
const sheets = data(await read('google-sheets.js'));
const {SCHEMA} = await import(sheets);
const {createStorage} = await import(data((await read('user-storage.js')).replace('./google-drive.js',drive).replace('./google-sheets.js',sheets)));
let files = [], initialized = false, creates = 0, batches = 0, failCreate = false;
const names = Object.keys(SCHEMA);
async function request(url, options = {}) {
  if (url.includes('/drive/v3/files')) {
    if (options.method === 'POST') {
      creates++;
      const body = JSON.parse(options.body);
      assert.equal(body.appProperties.englishLearning,'personal-v1');
      if (failCreate) throw Error('network');
      const file = {id:'abc123',ownedByMe:true};
      files.push(file); return file;
    }
    assert.match(new URL(url).searchParams.get('q'), /'me' in owners/);
    return {files};
  }
  if (url.endsWith(':batchUpdate')) {
    batches++;
    const requests = JSON.parse(options.body).requests;
    assert.equal(requests.filter(r=>r.updateCells).length, 8);
    initialized = true; return {};
  }
  if (url.includes('/values:batchGet')) return {valueRanges:names.map(name=>({values:[SCHEMA[name].split(' '),...(name==='settings'?[['schema_version','1']]:[])]}))};
  return {sheets: initialized ? names.map((title,sheetId)=>({properties:{title,sheetId}})) : [{properties:{title:'Sheet1',sheetId:0}}]};
}
const storage = createStorage(request);
const [a,b] = await Promise.all([storage.ensure(),storage.ensure()]);
assert.deepEqual(a,b); assert.equal(creates,1); assert.equal(batches,1);
assert.equal((await createStorage(request).ensure()).id,'abc123'); assert.equal(creates,1); assert.equal(batches,1);
files.push({id:'second',ownedByMe:true});
await assert.rejects(createStorage(request).ensure(),/více/); assert.equal(creates,1);
files = [{id:'abc123',ownedByMe:true}]; initialized = false;
await assert.rejects(createStorage(request).ensure(),/očekávané listy/); assert.equal(batches,1);
files = []; failCreate = true;
const uncertain = createStorage(request);
await assert.rejects(uncertain.ensure(),/network/);
await assert.rejects(uncertain.ensure(),/není znám/); assert.equal(creates,2);
console.log('Personal storage: create, reuse, single-flight, duplicates, invalid schema, ambiguous failure: OK');
