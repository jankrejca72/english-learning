import {createProgress} from './services/progress.js';
import {createStorage} from './services/user-storage.js';
import {createAuth} from './services/auth.js';

const login = document.querySelector('#login');
const logout = document.querySelector('#logout');
const disconnect = document.querySelector('#disconnect');
const status = document.querySelector('#status');
const account = document.querySelector('#account');
let auth, storage, epoch = 0;
const learning = document.querySelector('#learning');
let requested = null, openModule = null, dispose = null;
function closeModule(){if(dispose){dispose();dispose=null;}}
for (const tile of document.querySelectorAll('[data-learning]')) {
  tile.addEventListener('click', () => {
    requested = tile.dataset.learning;
    if (openModule) { openModule(requested); learning.scrollIntoView({block:'start'}); }
    else { document.querySelector('.sign-in').scrollIntoView({block:'start'}); if (!login.hidden && !login.disabled) login.focus(); }
  });
}
function showLearning(progress) {
  learning.hidden=false;
  learning.replaceChildren();
  const h=document.createElement('h2');h.textContent='Výukový přehled';
  const nav=document.createElement('nav'), area=document.createElement('div');
  learning.append(h,nav,area);
  let view=0;
  const modules={
    vocabulary:['Slovní zásoba',()=>import('./modules/vocabulary.js')],
    phrases:['Fráze',()=>import('./modules/phrases.js')],
    grammar:['Gramatika',()=>import('./modules/grammar.js')],
    listening:['Poslech',()=>import('./modules/listening.js')],
    speaking:['Mluvení',()=>import('./modules/speaking.js')],
    topics:['Tematické okruhy',()=>import('./modules/topics.js')],
    exercises:['Testování',()=>import('./modules/exercises.js')],
    review:['Opakování',()=>import('./modules/review.js')]
  };
  const buttons = new Map();
  for(const [id,[label,load]] of Object.entries(modules)){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.onclick=async()=>{closeModule();const current=++view;const section=document.createElement('section');area.replaceChildren(section);try{const m=await load();if(current===view&&learning.contains(section)){if(typeof m.mount==='function'){const cleanup=await m.mount(section,progress);if(typeof cleanup==='function'){if(current===view&&learning.contains(section))dispose=cleanup;else cleanup();}}else section.textContent='Modul je zatím v přípravě.'}}catch{section.textContent='Modul nelze načíst.'}};
    nav.append(b); buttons.set(id,b);
  }
  const b=document.createElement('button');b.type='button';b.textContent='Přehled pokroku';
  b.onclick=async()=>{closeModule();++view;const section=document.createElement('section');area.replaceChildren(section);try{const events=await progress.load();const tests=events.filter(e=>e.type==='test');section.textContent='Dokončené testy: '+tests.length+' · Hodnocení opakování: '+events.filter(e=>e.type==='review').length+(tests.length?' · Poslední test: '+tests.at(-1).score+'/'+tests.at(-1).total:'')}catch{section.textContent='Pokrok nelze načíst. Zkus znovu.'}};
  nav.prepend(b); openModule=id=>buttons.get(id)?.click(); if(requested){openModule(requested);learning.scrollIntoView({block:'start'});}else b.click();
}
const storageStatus = document.querySelector('#storage-status');
const storageLink = document.querySelector('#storage-link');
const retry = document.querySelector('#storage-retry');
async function loadStorage() {
  const current = ++epoch;
  retry.hidden = true;
  storageStatus.textContent = 'Připravuji osobní tabulku…';
  try {
    const result = await storage.ensure();
    if (current !== epoch) return;
    storageLink.href = result.url;
    storageLink.hidden = false;
    storageStatus.textContent = 'Osobní tabulka je připravena.';
    const progress=createProgress(auth.sessionRequest(),result.id);
    await progress.load();
    if(current===epoch)showLearning(progress);
  } catch (error) {
    if (current !== epoch) return;
    storageStatus.textContent = error.message;
    retry.hidden = false;
  }
}
retry.addEventListener('click', loadStorage);
function render(state) {
  const signedIn = state.status === 'signed-in';
  if (signedIn && !storage) {
    storage = createStorage(auth.sessionRequest());
    loadStorage();
  } else if (!signedIn) {
    epoch++;
    storage = null;
    closeModule();openModule=null; learning.hidden=true; learning.replaceChildren();
    storageStatus.textContent = '';
    storageLink.hidden = true;
    storageLink.removeAttribute('href');
    retry.hidden = true;
  }
  login.hidden = signedIn;
  login.disabled = state.status === 'pending';
  logout.hidden = !signedIn && state.status !== 'pending';
  disconnect.hidden = !signedIn;
  account.textContent = signedIn ? [state.name, state.email].filter(Boolean).join(' · ') : '';
  status.textContent = state.message || ({
    'signed-out': 'Nejsi přihlášen. Vyber pozvaný Google účet.',
    pending: 'Čekám na souhlas Google…',
    'signed-in': 'Google účet ověřen.',
    expired: 'Platnost přihlášení vypršela. Přihlas se znovu.'
  })[state.status] || 'Přihlášení se nezdařilo.';
}
function initialize() {
  if (auth || !window.google?.accounts?.oauth2) return;
  auth = createAuth({oauth: window.google.accounts.oauth2, onChange: render});
  login.addEventListener('click', auth.signIn);
  logout.addEventListener('click', auth.signOut);
  disconnect.addEventListener('click', auth.disconnect);
  window.addEventListener('focus', auth.checkExpiry);
  window.addEventListener('pagehide', auth.signOut);
  render({status: 'signed-out'});
}
const script = document.createElement('script');
script.src = 'https://accounts.google.com/gsi/client';
script.async = true;
script.addEventListener('load', initialize);
script.addEventListener('error', () => { status.textContent = 'Google služba se nenačetla. Zkontroluj připojení a obnov stránku.'; });
document.head.append(script);
