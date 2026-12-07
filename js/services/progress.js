const HEADER = ['event_id','type','timestamp','item_id','correct','score','total'];
const SHEET = 'progress_events';
export function decode(rows) {
  if (!HEADER.every((x,i)=>rows[0]?.[i]===x)) throw Error('Neplatná struktura historie.');
  const seen = new Map();
  for (const [id,type,at,item,correct,score,total] of rows.slice(1)) {
    if (!id || !['review','test'].includes(type) || !Number.isFinite(Date.parse(at))) continue;
    if (type==='review' && (!item || !['true','false'].includes(String(correct)))) continue;
    if (type==='test' && (!Number.isInteger(Number(score)) || !Number.isInteger(Number(total)) || +score<0 || +total<=0 || +score>+total)) continue;
    if (!seen.has(id)) seen.set(id,{id,type,at,item,correct:String(correct)==='true',score:Number(score),total:Number(total)});
  }
  return [...seen.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id));
}
export function createProgress(request,id) {
  const base='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(id);
  const range=base+'/values/'+encodeURIComponent(SHEET+'!A:G');
  let init;
  async function initialize(){
    const meta=await request(base+'?fields=sheets(properties(sheetId,title))');
    if (!meta.sheets.some(s=>s.properties.title===SHEET)) {
      const used=new Set(meta.sheets.map(s=>s.properties.sheetId));
      let sheetId=27000; while(used.has(sheetId)) sheetId++;
      try {
        await request(base+':batchUpdate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requests:[
          {addSheet:{properties:{sheetId,title:SHEET}}},
          {updateCells:{start:{sheetId,rowIndex:0,columnIndex:0},rows:[{values:HEADER.map(stringValue=>({userEnteredValue:{stringValue}}))}],fields:'userEnteredValue'}}
        ]})});
      } catch(error) {
        const check=await request(base+'?fields=sheets(properties(title))');
        if(!check.sheets.some(s=>s.properties.title===SHEET)) throw error;
      }
    }
  }
  async function load(){
    if(!init) init=initialize().catch(e=>{init=null;throw e});
    await init;
    return decode((await request(range)).values || []);
  }
  let queue=Promise.resolve();
  function save(event){
    const task=queue.then(async()=>{
      const events=await load();
      if(events.some(e=>e.id===event.id)) return events;
      const values=[event.id,event.type,event.at,event.item||'',event.type==='review'?String(event.correct):'',event.score??'',event.total??''];
      await request(range+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({values:[values]})});
      return load();
    });
    queue=task.catch(()=>{});
    return task;
  }
  return {load,save};
}
export function eventFor(type,fields) {
  return {id:crypto.randomUUID(),type,at:new Date().toISOString(),...fields};
}
