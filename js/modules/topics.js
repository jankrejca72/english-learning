import {loadLexicon} from '../services/content.js';
const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
const button=(text,fn)=>{const b=el('button',text);b.type='button';b.addEventListener('click',fn);return b};
function select(label,options){const l=el('label',label+' '),s=el('select');for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}l.append(s);return [l,s]}
const root=typeof document==='undefined'?null:document.querySelector('#module');
async function boot(root,render){try{const data=await loadLexicon();root.replaceChildren(el('p',data.items.length+' položek · '+(data.sample?'Ukázková data':'Společný obsah')));await render(data)}catch(e){root.replaceChildren(el('p','Načtení selhalo: '+e.message),button('Zkusit znovu',()=>boot(root,render)))}}
export const levels=['A1','A2','B1','B2','C1','C2'];
export function filter(items,level,topic){return items.filter(i=>(!level||i.level===level)&&(!topic||i.topic_ids.includes(topic)))}
export function mount(root, progress = null){return boot(root,({items,topics})=>{const [ll,l]=select('Úroveň',[['','Vše'],...levels.map(x=>[x,x])]);const [tl,t]=select('Téma',[['','Vše'],...topics.map(x=>[x.id,x.name])]);const status=el('p'),list=el('ul');status.setAttribute('role','status');root.append(ll,tl,status,list);function render(){const rows=filter(items,l.value,t.value);status.textContent=rows.length?rows.length+' položek':'Pro tuto kombinaci zatím není obsah.';list.replaceChildren(...rows.map(i=>el('li',i.english+' — '+i.czech+' ('+i.level+')')))}l.addEventListener('change',render);t.addEventListener('change',render);root.append(button('Zrušit filtry',()=>{l.value=t.value='';render()}));render()});}
if(root)mount(root);
