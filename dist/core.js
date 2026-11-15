import{clamp}from'./models.js';
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const range=(key,label,value,min,max,step=1,unit='')=>{
 const display=unit===':00'?String(value).padStart(2,'0')+unit:String(Number(Number(value).toFixed(3)))+unit;
 const progress=clamp((value-min)/(max-min))*100;
 return `<label class="control"><span>${esc(label)}<output>${esc(display)}</output></span><input data-param="${key}" data-key="${key}" aria-label="${esc(label)}" aria-valuetext="${esc(display)}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" style="--range-progress:${progress}%"></label>`;
};
export const select=(key,label,options,value)=>`<label class="control"><span>${esc(label)}</span><select data-param="${key}" data-key="${key}" aria-label="${esc(label)}">${options.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(l)}</option>`;}).join('')}</select></label>`;
export const check=(key,label,value)=>`<label class="check"><input type="checkbox" data-param="${key}" data-key="${key}" ${value?'checked':''}>${esc(label)}</label>`;
export const btn=(action,label,extra='')=>`<button type="button" class="btn" data-action="${esc(action)}" data-key="${esc(action)}-${esc(extra.match(/data-value="([^"]*)"/)?.[1]??'')}" ${extra}>${esc(label)}</button>`;
export const result=(text,cls='')=>`<output class="result ${cls}" aria-live="polite">${esc(text)}</output>`;
export const layout=(controls,visual)=>`<div class="demo-layout"><div class="controls">${controls}</div><div class="visual">${visual}</div></div>`;
export const svg=(body,label='Interactive diagram',view='0 0 520 240')=>`<svg class="chart" viewBox="${view}" role="img" aria-label="${esc(label)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const circle=(x,y,r,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
export const rect=(x,y,w,h,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
export function lineChart(series,{min=0,max=null,labels=['Start','End'],label='Values over time',selectedIndex=null}={}) {
  max=max??Math.max(...series.flatMap(item=>item.values))*1.1;
  const x=index=>48+index*448/Math.max(1,series[0].values.length-1);
  const y=value=>172-(value-min)/(max-min||1)*150;
  const number=value=>Math.abs(value)>=100?Math.round(value):Number(value.toFixed(1));
  const ticks=[min,(min+max)/2,max].map(value=>`<path d="M48 ${y(value)}H496" stroke="#dfe3ef"/><text x="38" y="${y(value)+4}" text-anchor="end" fill="#5c6374" stroke="none" font-size="12">${number(value)}</text>`).join('');
  const colors=series.map((item,index)=>item.color||(index?'#8995bc':'#3549d5'));
  const paths=series.map((item,index)=>`<path d="${item.values.map((value,i)=>`${i?'L':'M'}${48+i*448/Math.max(1,item.values.length-1)} ${y(value)}`).join(' ')}" stroke="${colors[index]}" ${item.dash?'stroke-dasharray="5 5"':''} stroke-width="2"/>`).join('');
  const selected=selectedIndex===null?null:series[0].values[selectedIndex];
  const marker=selected==null?'':`<path d="M${x(selectedIndex)} 16V172" stroke="#8995bc" stroke-dasharray="2 4"/><circle cx="${x(selectedIndex)}" cy="${y(selected)}" r="4.5" fill="#3549d5" stroke="#fcfcfb" stroke-width="2"/>`;
  return svg(ticks+paths+marker,label,'0 0 520 190')+`<div class="axis-labels"><span>${esc(labels[0])}</span><span>${esc(labels[1])}</span></div>`+(series.some(item=>item.name)?`<div class="legend">${series.map((item,index)=>`<span><i style="background:${item.dash?`repeating-linear-gradient(to right,${colors[index]} 0 3px,transparent 3px 5px)`:colors[index]}"></i>${esc(item.name||'')}</span>`).join('')}</div>`:'');
}
export function pixels(values,width,height=width,{label='Pixel image',blue=true}={}){return`<svg class="pixel-art" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges">${values.map((v,i)=>{const a=clamp(v),c=blue?`rgb(${Math.round(252-199*a)},${Math.round(252-179*a)},${Math.round(251-38*a)})`:`rgb(${Math.round(255*(1-a))},${Math.round(255*(1-a))},${Math.round(255*(1-a))})`;return`<rect x="${i%width}" y="${Math.floor(i/width)}" width="1" height="1" fill="${c}"/>`;}).join('')}</svg>`;}
export function board(width,height,{walls=[],path=[],start=null,goal=null,hazards=[],labels={},action='cell',fixed=[],className=''}={}){return`<div class="grid-board ${className}" style="grid-template-columns:repeat(${width},1fr)" role="group" aria-label="Editable grid">${Array.from({length:width*height},(_,i)=>{const cls=[walls.includes(i)?'wall':'',path.includes(i)?'path':'',hazards.includes(i)?'hazard':'',i===start?'start':'',i===goal?'goal':'',fixed.includes(i)?'fixed':''].join(' ');return`<button class="cell ${cls}" data-action="${action}" data-value="${i}" data-key="${action}-${i}" aria-label="Row ${Math.floor(i/width)+1}, column ${i%width+1}${walls.includes(i)?', blocked':''}${i===start?', start':''}${i===goal?', goal':''}" ${i===start||i===goal?'disabled':''}>${labels[i]??(i===start?'S':i===goal?'F':walls.includes(i)?'■':path.includes(i)?'·':'')}</button>`;}).join('')}</div>`;}
// Preserve live controls while updating their output, including pointer drags.
function reconcile(parent,source){
 const old=[...parent.childNodes],next=[...source.childNodes];
 for(let i=0;i<Math.max(old.length,next.length);i++){
  const a=old[i],b=next[i];if(!b){a.remove();continue;}if(!a){parent.append(b.cloneNode(true));continue;}
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b.cloneNode(true));continue;}
  if(a.nodeType===3){if(a.textContent!==b.textContent)a.textContent=b.textContent;continue;}
  if(a.nodeType!==1)continue;
  for(const at of [...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
  for(const at of [...b.attributes])if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
  reconcile(a,b);
  if(a instanceof HTMLInputElement){if(a.value!==b.value)a.value=b.value;a.checked=b.checked;}
  if(a instanceof HTMLSelectElement&&a.value!==b.value)a.value=b.value;
  if(a instanceof HTMLTextAreaElement&&a.value!==b.value)a.value=b.value;
 }
}
export class Demo {
  constructor(root, defaults, saved, view, actions = {}, about = {}) {
    this.root = root;
    this.defaults = structuredClone(defaults);
    this.state = { ...structuredClone(defaults), ...saved };
    this.view = view;
    this.actions = actions;
    this.about = about;
    this.cleanups = [];
    this.history = [];
    this.alive = true;
    this._inputKey = null;
    this._inAction = false;
    this._gesture = null;
    this.listener = event => this.handleEvent(event);
    this.events = ['click', 'input', 'change', 'focusout', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'];
    this.events.forEach(type => root.addEventListener(type, this.listener));
  }

  get canUndo() { return this.history.length > 0; }
  get dirty() { return JSON.stringify(this.state) !== JSON.stringify(this.defaults); }

  remember(previous) {
    if (JSON.stringify(previous) === JSON.stringify(this.state)) return;
    if (JSON.stringify(this.history.at(-1)) !== JSON.stringify(previous)) this.history.push(previous);
    if (this.history.length > 40) this.history.shift();
  }

  notify() {
    if (this._batching) { this._notifyPending = true; return; }
    this.onChange?.(this.state);
  }

  batch(action) {
    this._batching = true;
    try { action(); }
    finally {
      this._batching = false;
      const render = this._renderPending, notify = this._notifyPending;
      this._renderPending = this._notifyPending = false;
      if (render) this.render();
      if (notify) this.notify();
    }
  }

  runAction(button) {
    const previous = this._gesture ? null : structuredClone(this.state);
    this._inAction = true;
    try {
      const pending = this.actions[button.dataset.action]?.(this, button.dataset.value, button);
      if (pending?.catch) pending.catch(error => { console.error(error); });
    } finally {
      this._inAction = false;
      if (previous) this.remember(previous);
      this.notify();
    }
  }

  paintAt(x, y) {
    const button = document.elementFromPoint(x, y)?.closest('[data-action]');
    if (!button || !this.root.contains(button) || button.disabled || !button.closest('[data-paint]')) return;
    const key = `${button.dataset.action}:${button.dataset.value}`;
    if (this._gesture.visited.has(key)) return;
    this._gesture.visited.add(key);
    this.runAction(button);
  }

  endGesture() {
    if (!this._gesture) return;
    const { before, pointerId } = this._gesture;
    this._gesture = null;
    this.paintValue = undefined;
    if (this.root.hasPointerCapture(pointerId)) this.root.releasePointerCapture(pointerId);
    this.remember(before);
    this.notify();
  }

  handleEvent(event) {
    const control = event.target.closest('[data-param]');
    const button = event.target.closest('[data-action]');
    if (event.type === 'pointerdown') {
      this._inputKey = null;
      if (event.button !== 0 || !event.isPrimary || this._gesture || !button || button.disabled || !button.closest('[data-paint]')) return;
      event.preventDefault();
      this.stopPlayback?.();
      button.focus({ preventScroll: true });
      this._gesture = { before: structuredClone(this.state), visited: new Set(), pointerId: event.pointerId, x: event.clientX, y: event.clientY };
      this.paintValue = !button.classList.contains('wall');
      this.root.setPointerCapture(event.pointerId);
      this.paintAt(event.clientX, event.clientY);
      return;
    }
    if (event.type === 'pointermove' && this._gesture?.pointerId === event.pointerId) {
      const { x, y } = this._gesture;
      const steps = Math.max(1, Math.ceil(Math.hypot(event.clientX - x, event.clientY - y) / 8));
      this.batch(() => {
        for (let i = 1; i <= steps; i++) this.paintAt(x + (event.clientX - x) * i / steps, y + (event.clientY - y) * i / steps);
      });
      this._gesture.x = event.clientX;
      this._gesture.y = event.clientY;
      return;
    }
    if (['pointerup', 'pointercancel', 'lostpointercapture'].includes(event.type)) {
      if (this._gesture?.pointerId === event.pointerId) this.endGesture();
      return;
    }
    if (event.type === 'focusout') { this._inputKey = null; return; }
    if (control && (event.type === 'input' || (event.type === 'change' && control.tagName === 'SELECT'))) {
      if (event.type === 'input' && control.tagName === 'SELECT') return;
      const key = control.dataset.param;
      const value = control.type === 'checkbox' ? control.checked : ['range', 'number'].includes(control.type) ? Number(control.value) : control.value;
      // Stopping playback may render the old state back into this control.
      this.stopPlayback?.();
      const previous = structuredClone(this.state);
      this.state[key] = value;
      this.param?.(key, value);
      if (this._inputKey !== key) this.remember(previous);
      this._inputKey = key;
      this.render();
      this.notify();
    }
    if (event.type === 'change') this._inputKey = null;
    if (event.type === 'click' && button && !button.disabled) {
      // A pointer stroke already applied the edit. A keyboard click still works.
      if (event.detail !== 0 && button.closest('[data-paint]')) return;
      this._inputKey = null;
      this.runAction(button);
    }
  }

  render() {
    if (!this.alive) return;
    if (this._batching) { this._renderPending = true; return; }
    const active = this.root.contains(document.activeElement) ? document.activeElement : null;
    const key = active?.dataset.key;
    const start = active?.selectionStart, end = active?.selectionEnd;
    try {
      const template = document.createElement('template');
      template.innerHTML = this.view(this.state, this);
      reconcile(this.root, template.content);
      this.onRender?.();
      if (key) {
        const element = [...this.root.querySelectorAll('[data-key]')].find(node => node.dataset.key === key);
        element?.focus({ preventScroll: true });
        if (element && start != null && typeof element.setSelectionRange === 'function') {
          try { element.setSelectionRange(start, end); } catch {}
        }
      }
    } catch (error) {
      this.root.innerHTML = `<p class="error" role="alert">This example couldn't update. Reset it to try again.</p>`;
      console.error(error);
    }
  }

  update(patch, { record = true } = {}) {
    if (!this.alive) return;
    const previous = record && !this._inAction && !this._gesture ? structuredClone(this.state) : null;
    Object.assign(this.state, patch);
    if (previous) this.remember(previous);
    this.render();
    this.notify();
  }

  replace(state) {
    this.stopPlayback?.();
    this.endGesture();
    const previous = structuredClone(this.state);
    this.state = structuredClone(state);
    this._inputKey = null;
    this.remember(previous);
    this.render();
    this.notify();
  }

  reset() { this.replace(this.defaults); }
  undo() {
    this.stopPlayback?.();
    this.endGesture();
    const previous = this.history.pop();
    if (!previous) return;
    this.state = previous;
    this._inputKey = null;
    this.render();
    this.notify();
  }
  start() { this.render(); return this; }
  destroy() {
    this.stopPlayback?.();
    this.endGesture();
    this.alive = false;
    this.events.forEach(type => this.root.removeEventListener(type, this.listener));
    this.cleanups.forEach(cleanup => cleanup());
  }
}
export function demo(root,defaults,saved,view,actions,about){return new Demo(root,defaults,saved,view,actions,about).start();}
export const note=(method,text,limitation)=>({method,text,limitation});
