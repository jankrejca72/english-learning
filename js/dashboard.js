import { startRouter } from './core/router.js';
import { modules } from './modules/dashboard-preview.js';
const view = document.getElementById('view');
function element(tag, content, cls) {
  const node = document.createElement(tag);
  node.textContent = content;
  if (cls) node.className = cls;
  return node;
}
function render(id) {
  const module = modules[id];
  const title = element('h1', module.title);
  title.id = 'view-title';
  view.replaceChildren(title, element('p', module.description));
  document.title = module.title + ' | English Learning';
  for (const link of document.querySelectorAll('nav a')) {
    if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (id === 'home') {
    const cards = element('div', '', 'cards');
    for (const [key, item] of Object.entries(modules)) {
      if (key === 'home') continue;
      const card = element('article', '', 'card');
      const link = element('a', 'Otevřít: ' + item.title);
      link.href = '#' + key;
      card.append(element('h2', item.title), element('p', item.description), link);
      cards.append(card);
    }
    view.append(cards);
  } else {
    const example = element('article', '', 'example');
    example.append(element('h2', 'Ukázka budoucího modulu'), element('p', module.example), element('p', 'Výukové funkce zatím nejsou aktivní.'));
    view.append(example);
  }
}
startRouter(modules, render);
