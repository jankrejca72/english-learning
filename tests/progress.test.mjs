import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../js/services/progress.js',import.meta.url),'utf8');
const {createProgress,decode}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
let exists=false, rows=[['event_id','type','timestamp','item_id','correct','score','total']], writes=0, fail=false;
const request=async(url,opts={})=>{
 if(url.includes('?fields='))return {sheets:exists?[{properties:{title:'progress_events',sheetId:27000}}]:[]};
 if(url.endsWith(':batchUpdate')){exists=true;return {}}
 if(url.includes(':append')){writes++;rows.push(...JSON.parse(opts.body).values);if(fail)throw Error('network');return {}}
 return {values:rows};
};
const p=createProgress(request,'test');
assert.deepEqual(await p.load(),[]);
const e={id:'e1',type:'test',at:'2026-01-01T00:00:00Z',score:2,total:3};
fail=true;await assert.rejects(p.save(e),/network/);fail=false;
assert.equal((await p.save(e)).length,1);assert.equal(writes,1);
const r={id:'e2',type:'review',at:'2026-01-02T00:00:00Z',item:'shared-a1-1',correct:true};
await Promise.all([p.save(r),p.save(r)]);assert.equal(writes,2);
assert.equal((await createProgress(request,'test').load()).length,2);
assert.equal(decode([...rows,rows[1]]).length,2);
assert.throws(()=>decode([['wrong']]),/struktura/);
const reviewSource=await readFile(new URL('../js/modules/review.js',import.meta.url),'utf8');
const isolated=reviewSource.replace(/^import .*;$/gm,'');
const {reviewState,DAY}=await import('data:text/javascript;base64,'+Buffer.from(isolated).toString('base64'));
const result=reviewState([{type:'review',item:'word',correct:true,at:'2026-01-01T00:00:00Z'},{type:'review',item:'word',correct:true,at:'2026-01-02T00:00:00Z'}]);
assert.equal(result.word.streak,2);assert.equal(result.word.due,Date.parse('2026-01-02T00:00:00Z')+3*DAY);
console.log('Progress: initialize, save, retry, dedupe, reload, invalid schema: OK');
