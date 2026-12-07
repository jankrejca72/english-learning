const el=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b};
export const prompts=[["A1", "Good morning.", "Dobré ráno."], ["A1", "Where is the station?", "Kde je nádraží?"], ["A1", "I have a blue bag.", "Mám modrou tašku."], ["A1", "She works in a shop.", "Pracuje v obchodě."], ["A2", "The train leaves at seven.", "Vlak odjíždí v sedm."], ["A2", "Could you send me the invoice?", "Mohl byste mi poslat fakturu?"], ["A2", "We are waiting for the delivery.", "Čekáme na dodávku."], ["A2", "I would like to book a room.", "Chtěl bych rezervovat pokoj."]];

export function normalize(value){return value.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/ +/g,' ')}
export function mount(root){
 const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 let active=null,i=0;const area=el('section');root.replaceChildren(el('h2','Mluvení'),el('p','Mikrofon se spustí jen po kliknutí. Prohlížeč může zpracovávat zvuk online. Přepis není odborné hodnocení výslovnosti a neukládá se.'),area);
 function stop(){if(active){const r=active;active=null;r.abort()}}
 function show(){stop();const row=prompts[i],status=el('p');area.replaceChildren(el('h3',row[0]+' · '+row[1]),el('p',row[2]),status);if(Recognition){area.append(button('Spustit mikrofon',()=>{stop();const r=new Recognition();active=r;r.lang='en-GB';r.interimResults=false;r.onresult=e=>{if(active!==r||!root.isConnected)return;const heard=e.results[0][0].transcript;status.textContent='Přepis: '+heard+' · '+(normalize(heard)===normalize(row[1])?'Shoda textu':'Zkus znovu')};r.onerror=()=>{if(active===r)status.textContent='Mikrofon nebo rozpoznávání není dostupné.'};r.onend=()=>{if(active===r)active=null};try{r.start();status.textContent='Poslouchám…'}catch{active=null;status.textContent='Mikrofon nelze spustit.'}}),button('Zastavit mikrofon',()=>{stop();status.textContent='Zastaveno.'}))}else status.textContent='Rozpoznávání řeči není v tomto prohlížeči dostupné. Větu můžeš procvičit nahlas bez mikrofonu.';area.append(button('Další věta',()=>{i=(i+1)%prompts.length;show()}))}
 show();return stop;
}
if(typeof document!=='undefined'){const root=document.querySelector('#module');if(root)mount(root);}
