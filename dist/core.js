import{clamp}from'./models.js';
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const range=(key,label,value,min,max,step=1,unit='')=>`<label class="control"><span>${esc(label)}<output>${esc(value)}${esc(unit)}</output></span><input data-param="${key}" data-key="${key}" aria-label="${esc(label)}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
export const select=(key,label,options,value)=>`<label class="control"><span>${esc(label)}</span><select data-param="${key}" data-key="${key}" aria-label="${esc(label)}">${options.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(l)}</option>`;}).join('')}</select></label>`;
export const check=(key,label,value)=>`<label class="check"><input type="checkbox" data-param="${key}" data-key="${key}" ${value?'checked':''}>${esc(label)}</label>`;
export const btn=(action,label,extra='')=>`<button type="button" class="btn" data-action="${esc(action)}" data-key="${esc(action)}-${esc(extra.match(/data-value="([^"]*)"/)?.[1]??'')}" ${extra}>${esc(label)}</button>`;
export const result=(text,cls='')=>`<output class="result ${cls}" aria-live="polite">${esc(text)}</output>`;
export const layout=(controls,visual)=>`<div class="demo-layout"><div class="controls">${controls}</div><div class="visual">${visual}</div></div>`;
export const svg=(body,label='Interactive diagram',view='0 0 520 240')=>`<svg class="chart" viewBox="${view}" role="img" aria-label="${esc(label)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const circle=(x,y,r,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
export const rect=(x,y,w,h,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
export function lineChart(series,{min=0,max=null,labels=['Start','End'],label='Values over time'}={}){max=max??Math.max(...series.flatMap(s=>s.values))*1.1;const path=s=>s.values.map((v,i)=>`${i?'L':'M'}${20+i*480/Math.max(1,s.values.length-1)} ${180-(v-min)/(max-min||1)*150}`).join(' ');return svg(`<path d="M20 16V180H500" stroke="#b9c2e7"/>${series.map((s,i)=>`<path d="${path(s)}" stroke="${s.color||(i?'#8995bc':'#3549d5')}" ${s.dash?'stroke-dasharray="5 5"':''} stroke-width="2"/>`).join('')}`,label,'0 0 520 196')+`<div class="axis-labels"><span>${esc(labels[0])}</span><span>${esc(labels[1])}</span></div>`+(series.some(s=>s.name)?`<div class="legend">${series.map((s,i)=>`<span class="${i?'secondary':''} ${s.dash?'dashed':''}"><i></i>${esc(s.name||'')}</span>`).join('')}</div>`:'');}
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
export class Demo{
 constructor(root,defaults,saved,view,actions={},about={}){this.root=root;this.state={...structuredClone(defaults),...saved};this.view=view;this.actions=actions;this.about=about;this.cleanups=[];this.alive=true;this.listener=e=>{const control=e.target.closest('[data-param]');if(control&&(e.type==='input'||(e.type==='change'&&control.tagName==='SELECT'))){if(e.type==='input'&&control.tagName==='SELECT')return;const value=control.type==='checkbox'?control.checked:control.type==='range'||control.type==='number'?Number(control.value):control.value;this.state[control.dataset.param]=value;this.param?.(control.dataset.param,value);this.render();this.onChange?.(this.state);}if(e.type==='click'){const b=e.target.closest('[data-action]');if(b&&!b.disabled){this.actions[b.dataset.action]?.(this,b.dataset.value,b);this.onChange?.(this.state);}}};['click','input','change'].forEach(type=>root.addEventListener(type,this.listener));}
 render(){if(!this.alive)return;const active=this.root.contains(document.activeElement)?document.activeElement:null,key=active?.dataset.key,start=active?.selectionStart,end=active?.selectionEnd;try{const template=document.createElement('template');template.innerHTML=this.view(this.state,this);reconcile(this.root,template.content);if(key){const el=[...this.root.querySelectorAll('[data-key]')].find(e=>e.dataset.key===key);el?.focus({preventScroll:true});if(el&&start!=null&&typeof el.setSelectionRange==='function'){try{el.setSelectionRange(start,end);}catch{}}}}catch(error){this.root.innerHTML=`<p class="error" role="alert">This demo couldn't update. Close and reopen it to try again.</p>`;console.error(error);}}
 update(patch){Object.assign(this.state,patch);this.render();this.onChange?.(this.state);}
 start(){this.render();return this;}
 destroy(){this.alive=false;['click','input','change'].forEach(type=>this.root.removeEventListener(type,this.listener));this.cleanups.forEach(fn=>fn());}
}
export function demo(root,defaults,saved,view,actions,about){return new Demo(root,defaults,saved,view,actions,about).start();}
export const note=(method,text,limitation)=>({method,text,limitation});
