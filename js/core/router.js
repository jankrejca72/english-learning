// Pure route resolver and browser hash navigation; unknown routes fall back to home.
export function resolveRoute(hash, routes) {
  const id = hash.replace(/^#/, '');
  return Object.hasOwn(routes, id) ? id : 'home';
}
export function startRouter(routes, render, browser = window) {
  const update = () => {
    if (browser.location.hash === '#content') return;
    render(resolveRoute(browser.location.hash, routes));
  };
  browser.addEventListener('hashchange', update);
  update();
  return () => browser.removeEventListener('hashchange', update);
}
