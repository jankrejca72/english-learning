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
export const phrases=[["A1", "Pozdravy", "Good morning.", "Dobré ráno."], ["A1", "Pozdravy", "Nice to meet you.", "Rád vás poznávám."], ["A1", "Cestování", "Where is the station?", "Kde je nádraží?"], ["A1", "Cestování", "How much is a ticket?", "Kolik stojí jízdenka?"], ["A1", "Jídlo", "Can I have some water, please?", "Mohu dostat trochu vody, prosím?"], ["A1", "Jídlo", "The bill, please.", "Účet, prosím."], ["A1", "Běžný život", "I don't understand.", "Nerozumím."], ["A1", "Běžný život", "Could you repeat that?", "Mohl byste to zopakovat?"], ["A2", "Práce", "Could you send me the details?", "Mohl byste mi poslat podrobnosti?"], ["A2", "Práce", "When will the order be ready?", "Kdy bude objednávka připravena?"], ["A2", "Práce", "I'll get back to you tomorrow.", "Ozvu se vám zítra."], ["A2", "Cestování", "Is breakfast included?", "Je snídaně zahrnuta?"], ["A2", "Cestování", "I'd like to change my reservation.", "Chtěl bych změnit rezervaci."], ["A2", "Běžný život", "What do you think about it?", "Co si o tom myslíte?"], ["A2", "Běžný život", "I'm looking forward to it.", "Těším se na to."], ["A2", "Práce", "Thank you for your help.", "Děkuji za vaši pomoc."]];

export function choose(level){return phrases.filter(p=>p[0]===level)}
export function mount(root,progress=null){
 const level=el('select'),area=el('section');for(const v of ['A1','A2'])level.append(Object.assign(el('option',v),{value:v}));
 const label=el('label','Úroveň ');label.append(level);root.replaceChildren(el('h2','Fráze'),label,area);
 function start(){let index=0,score=0;const rows=choose(level.value);function next(){if(index===rows.length){finish(area,progress,score,rows.length);return}const [l,t,en,cz]=rows[index];area.replaceChildren(el('p',t+' · '+(index+1)+'/'+rows.length),el('h3',cz));let revealed=false;area.append(button('Zobrazit anglicky',()=>{if(revealed)return;revealed=true;area.append(el('p',en),button('Umím',()=>{score++;index++;next()}),button('Neumím',()=>{index++;next()}))}));}next()}
 level.onchange=start;start();
}
if(typeof document!=='undefined'){const root=document.querySelector('#module');if(root)mount(root);}
