import { catalogue } from './catalogue.js';
import { lessons } from './lessons.js';
import { drawing } from './figures.js';
import { demos } from './registry.js';
import { esc } from './core.js';

const grid = document.querySelector('#exhibits');
const announcer = document.querySelector('#announcer');
const states = new Map();
const disclosures = new Map();
let current = null, panel = null, instance = null, columns = 0;

// The overview stays a single grid; the active example occupies its own row.
grid.innerHTML = catalogue.map((item, index) => `
  <button class="exhibit" id="exhibit-${item.id}" data-exhibit="${item.id}" aria-expanded="false" aria-controls="demo-panel">
    ${drawing(item.art, index, item.id)}
    <span class="exhibit-title">${esc(item.title)}</span>
  </button>`).join('');
const cells = [...grid.querySelectorAll('.exhibit')];

function placePanel() {
  if (!panel) return;
  const count = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const index = catalogue.findIndex(entry => entry.id === current);
  const last = Math.min(cells.length - 1, Math.floor(index / count) * count + count - 1);
  if (panel.previousElementSibling !== cells[last]) cells[last].after(panel);
  columns = count;
}

function close(restore = true) {
  if (!current) return;
  const id = current;
  states.set(id, structuredClone(instance?.state ?? {}));
  disclosures.set(id, [...panel.querySelectorAll('details[open]')].map(detail => detail.dataset.section));
  instance?.destroy();
  instance = null;
  panel.remove();
  panel = null;
  current = null;
  cells.forEach(cell => cell.setAttribute('aria-expanded', 'false'));
  if (restore) document.getElementById(`exhibit-${id}`)?.focus({ preventScroll: false });
  document.title = 'Everyday AI';
}

function explain(entry, about) {
  const lesson = lessons[entry.id];
  const comparison = catalogue.find(item => item.id === lesson.compare.id);
  return `
    <details class="explain-section" data-section="example">
      <summary>Walk through the example<span aria-hidden="true">+</span></summary>
      <div class="explain-content">
        <ol class="walkthrough">${lesson.steps.map(step => `
          <li><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></li>`).join('')}
        </ol>
        <p class="takeaway">${esc(lesson.takeaway)}</p>
      </div>
    </details>
    <details class="explain-section" data-section="method">
      <summary>How it works<span aria-hidden="true">+</span></summary>
      <div class="explain-content method-content">
        <div><h3>${esc(about.method)}</h3><p>${esc(about.text)}</p></div>
        <div><h3>Where this example stops</h3><p>${esc(about.limitation)}</p></div>
      </div>
    </details>
    <details class="explain-section" data-section="sources">
      <summary>Sources<span aria-hidden="true">+</span></summary>
      <div class="explain-content">
        <ol class="source-list">${lesson.sources.map(source => `
          <li><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}<span aria-hidden="true">↗</span></a>
          <p>${esc(source.publisher)}. ${esc(source.description)}</p></li>`).join('')}
        </ol>
        ${lesson.implementation ? `<a class="implementation-link" href="https://github.com/lookastraybug/ai-beyond-llms/blob/main/dist/${esc(lesson.implementation)}" target="_blank" rel="noopener noreferrer">View demo source <span aria-hidden="true">↗</span></a>` : ''}
      </div>
    </details>
    ${comparison ? `<a class="comparison" href="#${comparison.id}" data-compare="${comparison.id}"><span>${esc(lesson.compare.text)}</span><span aria-hidden="true">→</span></a>` : ''}`;
}

function open(id, focus = true) {
  const entry = catalogue.find(item => item.id === id);
  if (!entry) { close(false); return; }
  close(false);
  current = id;
  document.getElementById(`exhibit-${id}`).setAttribute('aria-expanded', 'true');
  panel = document.createElement('section');
  panel.id = 'demo-panel';
  panel.className = 'demo-panel';
  panel.setAttribute('aria-labelledby', 'demo-title');
  panel.innerHTML = `
    <header class="panel-header"><div><h2 id="demo-title" tabindex="-1">${esc(entry.title)}</h2>
      <p class="premise">${esc(lessons[id].premise)}</p></div>
      <button class="close-button" aria-label="Close demo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    </header><div class="demo-body"></div><div class="explanation"></div>`;
  placePanel();
  panel.querySelector('.close-button').addEventListener('click', () => navigate(null));
  try {
    instance = demos[id](panel.querySelector('.demo-body'), states.get(id));
    instance.onChange = state => states.set(id, structuredClone(state));
    panel.querySelector('.explanation').innerHTML = explain(entry, instance.about);
    for (const name of disclosures.get(id) ?? []) {
      panel.querySelector(`[data-section="${name}"]`)?.setAttribute('open', '');
    }
  } catch (error) {
    panel.querySelector('.demo-body').innerHTML = '<p role="alert" class="error">This example could not open. Please reload and try again.</p>';
    console.error(error);
  }
  document.title = `${entry.title} · Everyday AI`;
  announcer.textContent = `Opened ${entry.title}`;
  if (focus) {
    panel.querySelector('h2').focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}

function navigate(id) {
  if (id === current) id = null;
  history.pushState(null, '', id ? `#${id}` : location.pathname + location.search);
  id ? open(id) : close();
}

grid.addEventListener('click', event => {
  const cell = event.target.closest('[data-exhibit]');
  if (cell) navigate(cell.dataset.exhibit);
  const comparison = event.target.closest('[data-compare]');
  if (comparison && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    navigate(comparison.dataset.compare);
  }
});
document.querySelector('.site-header a').addEventListener('click', event => {
  event.preventDefault();
  if (current) navigate(null);
  window.scrollTo({ top: 0, behavior: 'instant' });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && current) { event.preventDefault(); navigate(null); }
});
window.addEventListener('popstate', () => {
  const id = location.hash.slice(1);
  id ? open(id) : close();
});
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (id !== current) id ? open(id) : close();
});
new ResizeObserver(() => {
  const count = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  if (count !== columns) placePanel();
}).observe(grid);
window.addEventListener('pagehide', () => instance?.destroy());
window.addEventListener('pageshow', event => {
  if (event.persisted && current) open(current, false);
});
if (location.hash) open(location.hash.slice(1), false);
