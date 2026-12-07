import {createStorage} from './services/user-storage.js';
import {createAuth} from './services/auth.js';

const login = document.querySelector('#login');
const logout = document.querySelector('#logout');
const disconnect = document.querySelector('#disconnect');
const status = document.querySelector('#status');
const account = document.querySelector('#account');
let auth, storage, epoch = 0;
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
