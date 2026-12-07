import {createAuth} from './services/auth.js';

const login = document.querySelector('#login');
const logout = document.querySelector('#logout');
const disconnect = document.querySelector('#disconnect');
const status = document.querySelector('#status');
const account = document.querySelector('#account');
let auth;
function render(state) {
  const signedIn = state.status === 'signed-in';
  login.hidden = signedIn;
  login.disabled = state.status === 'pending';
  logout.hidden = !signedIn && state.status !== 'pending';
  disconnect.hidden = !signedIn;
  account.textContent = signedIn ? [state.name, state.email].filter(Boolean).join(' · ') : '';
  status.textContent = state.message || ({
    'signed-out': 'Nejsi přihlášen. Vyber pozvaný Google účet.',
    pending: 'Čekám na souhlas Google…',
    'signed-in': 'Google účet ověřen. Ukládání výuky bude doplněno v další etapě.',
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
