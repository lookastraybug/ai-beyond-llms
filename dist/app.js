import { catalogue } from './catalogue.js';
import { lessons } from './lessons.js';
import { concepts } from './concepts.js';
import { walkthroughs } from './walkthroughs.js';
import { renderWalkthrough, stopWalkthroughMotion } from './walkthrough-player.js';
import { drawing } from './figures.js';
import { demos } from './registry.js';
import { esc } from './core.js';

const grid = document.querySelector('#exhibits');
const announcer = document.querySelector('#announcer');
const states = new Map(), histories = new Map(), progress = new Map();
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = null, panel = null, instance = null, walkthrough = null, columns = 0;
const flipIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 7a6 6 0 1 0 .3 5M15.5 3.5V7H12"/></svg>';

grid.innerHTML = catalogue.map((item, index) => `
  <button class="exhibit" id="exhibit-${item.id}" data-exhibit="${item.id}" aria-haspopup="dialog" aria-expanded="false">
    ${drawing(item.art, index, item.id)}<span class="exhibit-title">${esc(item.title)}</span>
  </button>`).join('');
const cells = [...grid.querySelectorAll('.exhibit')];

function announce(message) {
  (panel?.querySelector('.card-announcer')??announcer).textContent=message;
}

function cardHeader(title, back = false) {
  return `<header class="panel-header"><h2 id="${back?'mechanism-title':'demo-title'}" tabindex="-1">${esc(title)}</h2><div class="panel-actions"><button class="flip-button" type="button" aria-label="${back?'Return to the example':'See how this example works'}">${flipIcon}<span>${back?'Try it':'How it works'}</span></button><button class="close-button" aria-label="Close example"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div></header>`;
}

function backContent(entry, about) {
  const concept = concepts[entry.id], lesson = lessons[entry.id];
  return `<div class="walkthrough-view" role="group" aria-label="Step-by-step explanation" aria-description="${esc(concept.what)}"></div>
    <p class="model-caveat">${esc(concept.caveat ?? about.limitation)}</p>
    <footer class="references"><span class="reference-label">Sources</span>${lesson.sources.map((source,index) => `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(source.title)}" title="${esc(source.title)} — ${esc(source.description)}"><span class="source-name">${esc(source.title)} ↗</span><span class="source-number">${index+1} ↗</span></a>`).join('')}<a href="https://github.com/lookastraybug/ai-beyond-llms/blob/main/dist/${esc(lesson.implementation)}" target="_blank" rel="noopener noreferrer">Demo source ↗</a></footer>`;
}

function updateWalkthrough({ animate=false, direction=1, announceStep=false }={}) {
  if (!instance || !panel) return;
  const host=panel.querySelector('.walkthrough-view');
  if (!host) return;
  walkthrough ??= walkthroughs[current](instance);
  const index=Math.min(progress.get(current)??0,walkthrough.steps.length-1);
  progress.set(current,index);
  renderWalkthrough(host,walkthrough,index,{animate:animate&&!reduceMotion.matches,direction});
  const caveat=panel.querySelector('.model-caveat'),concept=concepts[current];
  caveat.innerHTML=`<strong>${esc(concept.name)}.</strong> ${esc(walkthrough.caveat??concept.caveat)}`;
  caveat.setAttribute('aria-hidden',String(index!==walkthrough.steps.length-1));
  if(announceStep)announce(`Step ${index+1} of ${walkthrough.steps.length}. ${walkthrough.steps[index].title}. ${walkthrough.steps[index].text}`);
}

function moveStep(action, animate=false) {
  if(!walkthrough||panel?.dataset.side!=='back')return;
  const index=progress.get(current)??0;
  if(action==='previous'&&index===0)return;
  const next=action==='previous'?index-1:(index+1)%walkthrough.steps.length;
  progress.set(current,next);
  updateWalkthrough({animate,direction:next>index?1:-1,announceStep:true});
}

function close({ restore = true, animate = false } = {}) {
  if (!current) return;
  const id = current, closing = panel;
  stopWalkthroughMotion(closing);
  const frame = getComputedStyle(closing);
  const departure = { opacity: frame.opacity, transform: frame.transform };
  closing.getAnimations().forEach(animation => animation.cancel());
  closing.classList.add('closing');
  closing.inert = true;
  instance?.stopPlayback?.();
  states.set(id, structuredClone(instance?.state ?? {}));
  histories.set(id, structuredClone(instance?.history ?? []));
  instance?.destroy();
  instance = null; panel = null; current = null; walkthrough = null;
  cells.forEach(cell => cell.setAttribute('aria-expanded', 'false'));
  const finish = () => {
    closing.close(); closing.remove();
    if (!current) {
      document.documentElement.classList.remove('card-open');
      if (restore) document.getElementById(`exhibit-${id}`)?.focus({ preventScroll: true });
    }
  };
  if (animate && !reduceMotion.matches) {
    closing.animate([departure,{opacity:0,transform:'scale(.97)'}], {duration:160,easing:'cubic-bezier(0.23, 1, 0.32, 1)'}).finished.then(finish,finish);
  } else finish();
  document.title = 'Everyday AI';
}

function flip(animate) {
  const back = panel.dataset.side !== 'back';
  stopWalkthroughMotion(panel);
  instance?.stopPlayback?.(); instance?.render();
  if (back) updateWalkthrough({announceStep:true});
  const frontFace = panel.querySelector('.card-front'), backFace = panel.querySelector('.card-back');
  panel.classList.toggle('instant', !animate || reduceMotion.matches);
  panel.dataset.side = back ? 'back' : 'front';
  frontFace.inert = back; backFace.inert = !back;
  frontFace.setAttribute('aria-hidden', String(back)); backFace.setAttribute('aria-hidden', String(!back));
  panel.setAttribute('aria-labelledby',back?'mechanism-title':'demo-title');
  (back?backFace:frontFace).querySelector('.flip-button').focus({preventScroll:true});
  if(!back)announce('Interactive example');
}

function open(id, { animate = false } = {}) {
  const entry = catalogue.find(item => item.id === id);
  if (!entry) { close({restore:false}); return; }
  close({restore:false});
  current = id;
  const trigger = document.getElementById(`exhibit-${id}`);
  trigger.setAttribute('aria-expanded', 'true');
  panel = document.createElement('dialog');
  panel.id = 'demo-panel'; panel.className = 'demo-panel'; panel.dataset.side = 'front';
  panel.classList.toggle('instant', !animate || reduceMotion.matches);
  panel.setAttribute('aria-labelledby', 'demo-title');
  panel.innerHTML = `<p class="card-announcer sr-only" aria-live="polite" aria-atomic="true"></p><div class="card-scene"><div class="card-turn"><section class="card-face card-front" aria-label="Interactive example">${cardHeader(entry.title)}<div class="card-content"><div class="demo-body"></div><footer class="demo-footer"><button class="reset-button" type="button" data-tool="reset">Reset</button></footer></div></section><section class="card-face card-back" id="card-back" aria-label="How it works" aria-hidden="true" inert>${cardHeader(entry.title,true)}<div class="card-content"></div></section></div></div>`;
  document.body.append(panel);
  try {
    instance = demos[id](panel.querySelector('.demo-body'), states.get(id));
    instance.history = structuredClone(histories.get(id) ?? []);
    states.set(id,structuredClone(instance.state));
    instance.onChange = state => {
      if(panel?.dataset.side==='front'&&JSON.stringify(states.get(id))!==JSON.stringify(state))progress.set(id,0);
      states.set(id,structuredClone(state));
    };
    panel.querySelector('.card-back .card-content').innerHTML = backContent(entry, instance.about);
    instance.onRender=()=>{walkthrough=null;if(panel?.dataset.side==='back')updateWalkthrough();};
  } catch (error) {
    panel.querySelector('.demo-body').innerHTML = '<p role="alert" class="error">This example could not open. Please reload and try again.</p>';
    console.error(error);
  }
  const card = panel;
  let pressedBackdrop = false;
  const outside = event => { const r=panel?.getBoundingClientRect(); return r && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom); };
  panel.addEventListener('pointerdown', event => { pressedBackdrop=event.target===panel && outside(event); });
  panel.addEventListener('click', event => {
    if (card !== panel) return;
    if (event.target.closest('.close-button') || pressedBackdrop && event.target===panel && outside(event)) { navigate(null,event.detail>0); return; }
    if (event.target.closest('.flip-button')) { flip(event.detail>0); return; }
    if (event.target.closest('[data-tool="reset"]')) { progress.delete(current); instance?.reset(); return; }
    const step=event.target.closest('[data-walk]');
    if(step)moveStep(step.dataset.walk,event.detail>0);
  });
  panel.addEventListener('keydown',event=>{
    if(event.target.closest('.walkthrough')&&['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();moveStep(event.key==='ArrowLeft'?'previous':'next');
    }
  });
  panel.addEventListener('cancel', event => { event.preventDefault(); if (card === panel) navigate(null); });
  document.documentElement.classList.add('card-open');
  panel.showModal();
  panel.querySelector('#demo-title').focus({preventScroll:true});
  document.title = `${entry.title} · Everyday AI`;
  announce(`Opened ${entry.title}`);
  if (animate && !reduceMotion.matches) {
    panel.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:220,easing:'cubic-bezier(0.23, 1, 0.32, 1)'});
  }
}

function navigate(id, animate = false) {
  if (id === current) id = null;
  history.pushState(null, '', id ? `#${id}` : location.pathname + location.search);
  id ? open(id, {animate}) : close({animate});
}

grid.addEventListener('click', event => {
  const cell = event.target.closest('[data-exhibit]');
  if (cell) navigate(cell.dataset.exhibit,event.detail>0);
});
grid.addEventListener('keydown', event => {
  const cell = event.target.closest('[data-exhibit]');
  if (!cell || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
  const index = cells.indexOf(cell);
  const target = event.key==='Home'?0:event.key==='End'?cells.length-1:index+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns})[event.key];
  if(cells[target]) { event.preventDefault(); cells[target].focus(); }
});
document.querySelector('.site-header a').addEventListener('click', event => {event.preventDefault();window.scrollTo({top:0,behavior:'instant'});});
document.addEventListener('pointerdown',()=>{document.documentElement.dataset.input='pointer';},{capture:true});
document.addEventListener('keydown', event => {
  document.documentElement.dataset.input='keyboard';
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='z'&&!event.shiftKey&&current&&panel.dataset.side==='front'&&!event.target.closest('textarea,[contenteditable],input:not([type=range]):not([type=checkbox]):not([type=radio])')) {event.preventDefault();instance?.undo();}
});
window.addEventListener('popstate', () => {const id=location.hash.slice(1);id?open(id):close();});
window.addEventListener('hashchange', () => {const id=location.hash.slice(1);if(id!==current)id?open(id):close();});
new ResizeObserver(() => {columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;}).observe(grid);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && instance) { instance.stopPlayback?.(); instance.render(); }
});
window.addEventListener('pagehide',()=>instance?.destroy());
window.addEventListener('pageshow',event=>{if(event.persisted&&current)open(current);});
if(location.hash)open(location.hash.slice(1));
