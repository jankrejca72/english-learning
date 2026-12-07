import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source = await readFile(new URL('../js/services/auth.js', import.meta.url), 'utf8');
const {createAuth, SCOPE} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
let options, state, revoked, clock = 0;
const timers = new Map();
let next = 0;
const oauth = {
  initTokenClient(o) { options = o; return {requestAccessToken() {}}; },
  hasGrantedAllScopes(r, scope) { return r.scope === scope; },
  revoke(t, cb) { revoked = t; cb({successful: true}); }
};
const auth = createAuth({oauth, now: () => clock,
  schedule(fn) { timers.set(++next, fn); return next; },
  cancel(id) { timers.delete(id); },
  onChange(s) { state = s; },
  fetcher: async (url, opts) => {
    assert.equal(opts.headers.Authorization, 'Bearer mock');
    return {ok: true, json: async () => ({user: {permissionId: 'test', emailAddress: 'test@example.invalid'}})};
  }
});
const grant = {access_token: 'mock', scope: SCOPE, expires_in: 60};
auth.signIn(); assert.equal(state.status, 'pending');
await options.callback(grant); assert.equal(state.status, 'signed-in');
assert.equal(state.email, 'test@example.invalid'); assert.equal(state.token, undefined);
const oldRequest = auth.sessionRequest();
auth.signOut(); assert.deepEqual(state, {status:'signed-out'});
await assert.rejects(oldRequest('https://www.googleapis.com/drive/v3/files'), /ukončeno/);
auth.signIn(); await options.callback({error:'access_denied'}); assert.equal(state.status,'error');
auth.signIn(); await options.callback({...grant, scope:''}); assert.equal(state.status,'error');
auth.signIn(); options.error_callback(); assert.equal(state.status,'error');
auth.signIn(); const stale = options.callback; auth.signOut(); await stale(grant); assert.equal(state.status,'signed-out');
auth.signIn(); await options.callback(grant); clock = 60001; auth.checkExpiry(); assert.equal(state.status,'expired');
auth.signIn(); await options.callback(grant); auth.disconnect(); assert.equal(revoked,'mock'); assert.equal(state.status,'signed-out');
console.log('OAuth mocked lifecycle: OK');
