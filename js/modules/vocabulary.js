import {loadLexicon} from '../services/content.js';
const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
const button=(text,fn)=>{const b=el('button',text);b.type='button';b.addEventListener('click',fn);return b};
function select(label,options){const l=el('label',label+' '),s=el('select');for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}l.append(s);return [l,s]}
const root=typeof document==='undefined'?null:document.querySelector('#module');
async function boot(root,render){try{const data=await loadLexicon();root.replaceChildren(el('p',data.items.length+' položek · '+(data.sample?'Ukázková data':'Společný obsah')));await render(data)}catch(e){root.replaceChildren(el('p','Načtení selhalo: '+e.message),button('Zkusit znovu',()=>boot(root,render)))}}
export const normalize=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export function searchItems(items,q){const term=normalize(q);return items.filter(i=>normalize([i.english,i.czech,i.definition,...i.collocations,...i.examples.flatMap(e=>[e.english,e.czech])].join(' ')).includes(term))}
export function mount(root, progress = null){return boot(root,({items})=>{const input=el('input');input.type='search';input.placeholder='Slovo, překlad nebo věta';const label=el('label','Hledat ');label.append(input);const status=el('p'),list=el('div');status.setAttribute('role','status');root.append(label,status,list);function render(){const found=searchItems(items,input.value);status.textContent=found.length+' výsledků';list.replaceChildren();for(const i of found){const d=el('details'),s=el('summary',i.english+' — '+i.czech+' ('+i.level+')');d.append(s,el('p',i.pronunciation+' · '+i.definition));for(const e of i.examples)d.append(el('p',e.english+' — '+e.czech));d.append(el('p','Spojení: '+i.collocations.join(', ')));list.append(d)}}input.addEventListener('input',render);render()});}
if(root)mount(root);
