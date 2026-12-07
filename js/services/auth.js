// OAuth access tokens are private to this service and never persisted.
export const CLIENT_ID = '335699976188-6724n1uih3bqugckjkv0fhl5c8b36qfn.apps.googleusercontent.com';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file';

export function createAuth({oauth, fetcher = fetch, now = Date.now,
  schedule = setTimeout, cancel = clearTimeout, onChange = () => {}}) {
  let token = null, timer, generation = 0, expiresAt = 0;
  let state = {status: 'signed-out'};
  function publish(status, extra = {}) {
    state = {status, ...extra};
    onChange({...state});
  }
  function clear() {
    generation++;
    if (timer !== undefined) cancel(timer);
    timer = undefined;
    token = null;
    expiresAt = 0;
  }
  function fail(message) {
    clear();
    publish('error', {message});
  }
  function signIn() {
    if (state.status === 'pending' || state.status === 'signed-in') return;
    clear();
    const attempt = generation;
    publish('pending');
    const active = () => attempt === generation;
    // A timeout also covers an abandoned popup with no callback.
    timer = schedule(() => { if (active()) fail('Přihlášení vypršelo. Zkus to znovu.'); }, 120000);
    try {
      const client = oauth.initTokenClient({
        client_id: CLIENT_ID, scope: SCOPE, include_granted_scopes: false,
        error_callback: () => { if (active()) fail('Přihlašovací okno bylo zavřeno nebo blokováno.'); },
        callback: async response => {
          if (!active() || state.status !== 'pending') return;
          if (response.error || !response.access_token ||
              !oauth.hasGrantedAllScopes(response, SCOPE)) {
            fail('Google neposkytl požadované oprávnění. Ověř pozvánku a souhlas.');
            return;
          }
          const lifetime = Number(response.expires_in) * 1000;
          if (!Number.isFinite(lifetime) || lifetime <= 0) {
            fail('Neplatná platnost přihlášení.'); return;
          }
          token = response.access_token;
          expiresAt = now() + lifetime;
          cancel(timer);
          timer = schedule(() => {
            if (active()) { clear(); publish('expired'); }
          }, lifetime);
          try {
            const result = await fetcher('https://www.googleapis.com/drive/v3/about?fields=user(displayName,emailAddress,permissionId)', {
              headers: {Authorization: 'Bearer ' + token}, cache: 'no-store'
            });
            if (!active()) return;
            if (!result.ok) throw new Error('Drive account unavailable');
            const {user} = await result.json();
            if (!active()) return;
            if (!user?.permissionId || !user.emailAddress) throw new Error('Missing account');
            if (now() >= expiresAt) { clear(); publish('expired'); return; }
            publish('signed-in', {name: user.displayName || '', email: user.emailAddress});
          } catch {
            if (active()) fail('Účet se nepodařilo ověřit přes Google Drive. Zkus to znovu.');
          }
        }
      });
      client.requestAccessToken({prompt: 'select_account'});
    } catch {
      if (active()) fail('Přihlášení nelze spustit. Ověř nastavení Google Cloud.');
    }
  }
  function signOut() {
    clear();
    publish('signed-out');
  }
  function disconnect() {
    const previous = token;
    signOut();
    if (previous) {
      try {
        oauth.revoke(previous, response => {
          if (response?.successful === false && state.status === 'signed-out')
            publish('signed-out', {message: 'Odhlášeno lokálně; odebrání souhlasu ověř v Google účtu.'});
        });
      } catch {
        publish('signed-out', {message: 'Odhlášeno lokálně; odebrání souhlasu ověř v Google účtu.'});
      }
    }
  }
  function checkExpiry() {
    if (token && now() >= expiresAt) { clear(); publish('expired'); }
  }
  async function request(url, options = {}) {
    checkExpiry();
    if (state.status !== 'signed-in' || !token) throw new Error('Přihlášení není aktivní.');
    const target = new URL(url);
    if (!['https://www.googleapis.com','https://sheets.googleapis.com'].includes(target.origin) ||
        !(/^\/drive\/v3\/files(?:\/|$)/.test(target.pathname) && target.hostname === 'www.googleapis.com' ||
          /^\/v4\/spreadsheets(?:\/|$)/.test(target.pathname) && target.hostname === 'sheets.googleapis.com'))
      throw new Error('Nepovolený API endpoint.');
    const attempt = generation;
    const result = await fetcher(target.href, {...options, redirect: 'error', cache: 'no-store',
      headers: {...options.headers, Authorization: 'Bearer ' + token}});
    if (attempt !== generation) throw new Error('Přihlášení bylo ukončeno.');
    if (result.status === 401) { clear(); publish('expired'); throw new Error('Přihlášení vypršelo.'); }
    if (!result.ok) throw new Error('Google API: HTTP ' + result.status);
    const data = await result.json();
    if (attempt !== generation) throw new Error('Přihlášení bylo ukončeno.');
    checkExpiry();
    if (attempt !== generation) throw new Error('Přihlášení vypršelo.');
    return data;
  }
  function sessionRequest() {
    const session = generation;
    return (url, options) => {
      if (session !== generation) return Promise.reject(new Error('Přihlášení bylo ukončeno.'));
      return request(url, options);
    };
  }
  return {signIn, signOut, disconnect, checkExpiry, sessionRequest};
}
