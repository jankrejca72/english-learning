import {eventFor} from '../services/progress.js';
const el=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b};
async function finish(root,progress,score,total){
 root.replaceChildren(el('h3',`Výsledek: ${score}/${total}`));
 if(!progress)return;
 const event=eventFor('test',{score,total});
 const status=el('p');root.append(status);
 async function attempt(){status.textContent='Ukládám…';try{await progress.save(event);status.textContent='Výsledek uložen.'}catch{status.textContent='Uložení nepotvrzeno.';const retry=button('Zkusit znovu',()=>{retry.remove();attempt()});root.append(retry)}}
 await attempt();
}
export const sentences=[["A1", "Good morning.", "Dobré ráno."], ["A1", "Where is the station?", "Kde je nádraží?"], ["A1", "I have a blue bag.", "Mám modrou tašku."], ["A1", "She works in a shop.", "Pracuje v obchodě."], ["A2", "The train leaves at seven.", "Vlak odjíždí v sedm."], ["A2", "Could you send me the invoice?", "Mohl byste mi poslat fakturu?"], ["A2", "We are waiting for the delivery.", "Čekáme na dodávku."], ["A2", "I would like to book a room.", "Chtěl bych rezervovat pokoj."]];

export function normalize(value){return value.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/ +/g,' ')}
export function mount(root,progress=null){
 const synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance;
 root.replaceChildren(el('h2','Poslech a diktát'));
 if(!synth||!Utterance){root.append(el('p','Hlasová syntéza zde není dostupná. Zkus jiný prohlížeč.'));return}
 const area=el('section'),level=el('select');for(const l of ['A1','A2'])level.append(Object.assign(el('option',l),{value:l}));const label=el('label','Úroveň ');label.append(level);root.append(label,area);
 function start(){synth.cancel();let i=0,score=0;const rows=sentences.filter(r=>r[0]===level.value);
 function next(){if(i===rows.length){finish(area,progress,score,rows.length);return}const r=rows[i],field=el('input'),status=el('p');field.placeholder='Napiš, co slyšíš';field.setAttribute('aria-label','Přepis věty');const play=button('Přehrát',()=>{synth.cancel();const u=new Utterance(r[1]);u.lang='en-GB';u.rate=.85;u.onerror=()=>status.textContent='Zvuk nelze přehrát.';synth.speak(u)});const check=button('Zkontrolovat',()=>{check.disabled=true;if(normalize(field.value)===normalize(r[1]))score++;status.textContent=r[1]+' — '+r[2];area.append(button('Další',()=>{synth.cancel();i++;next()}))});area.replaceChildren(el('p',(i+1)+'/'+rows.length),play,field,check,status)}next()}
 level.onchange=start;start();return ()=>synth.cancel();
}
if(typeof document!=='undefined'){const root=document.querySelector('#module');if(root)mount(root);}
