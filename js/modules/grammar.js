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
export const lessons=[["A1", "To be", "I am; you are; he/she is.", "She ___ a teacher.", ["is", "are", "am"], 0], ["A1", "Present simple", "U he/she/it přidáváme -s.", "He ___ in a shop.", ["work", "works", "working"], 1], ["A1", "Have", "I/you have; he/she has.", "She ___ a car.", ["have", "has", "having"], 1], ["A1", "Členy", "An před samohláskovou výslovností.", "It is ___ apple.", ["a", "an", "the"], 1], ["A1", "Množné číslo", "Obvykle přidáváme -s.", "Two ___ are here.", ["book", "books", "book's"], 1], ["A1", "Can", "Po can použij základní tvar slovesa.", "I can ___ English.", ["speaks", "speak", "speaking"], 1], ["A2", "Past simple", "Pravidelná slovesa mají -ed.", "Yesterday I ___ at home.", ["work", "worked", "working"], 1], ["A2", "Past simple", "Go má minulý tvar went.", "We ___ to Paris last year.", ["go", "went", "gone"], 1], ["A2", "Budoucnost", "Going to + základní tvar.", "I'm going to ___ a car.", ["buy", "bought", "buying"], 0], ["A2", "Srovnávání", "Krátká přídavná jména: -er than.", "This box is ___ than that one.", ["big", "bigger", "biggest"], 1], ["A2", "Present continuous", "Am/is/are + sloveso -ing.", "They are ___ now.", ["work", "works", "working"], 2], ["A2", "Some/any", "Any často v záporných větách.", "I don't have ___ money.", ["some", "any", "many"], 1]];

export const correct=(row,i)=>row[5]===i;
export function mount(root,progress=null){
 const level=el('select'),area=el('section');for(const l of ['A1','A2'])level.append(Object.assign(el('option',l),{value:l}));
 const label=el('label','Úroveň ');label.append(level);root.replaceChildren(el('h2','Gramatika'),label,area);
 function start(){const rows=lessons.filter(r=>r[0]===level.value);let pos=0,score=0;
 function next(){if(pos===rows.length){finish(area,progress,score,rows.length);return}const r=rows[pos];area.replaceChildren(el('h3',r[1]),el('p',r[2]),el('p',r[3]));const options=r[4].map((v,i)=>button(v,()=>{options.forEach(b=>b.disabled=true);if(correct(r,i))score++;area.append(el('p',correct(r,i)?'Správně':'Správně: '+r[4][r[5]]),button('Další',()=>{pos++;next()}))}));area.append(...options)}next()}
 level.onchange=start;start();
}
if(typeof document!=='undefined'){const root=document.querySelector('#module');if(root)mount(root);}
