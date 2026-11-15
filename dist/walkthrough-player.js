import { esc } from './core.js';

export function stopWalkthroughMotion(host) {
  host?.querySelectorAll('.walk-stage').forEach(stage=>stage.getAnimations().forEach(a=>a.cancel()));
  host?.querySelectorAll('.walk-stage-ghost').forEach(stage=>stage.remove());
}

export function renderWalkthrough(host, data, index, { animate=false, direction=1 }={}) {
  if(!host.querySelector('.walkthrough'))host.innerHTML=`<section class="walkthrough" aria-label="Visual walkthrough"><div class="walk-scene"><div class="walk-stage"></div></div><nav class="walk-navigation" aria-label="Walkthrough steps"><button type="button" data-walk="previous"><span aria-hidden="true">←</span> Previous</button><div class="walk-progress" role="status" aria-live="off"></div><button type="button" data-walk="next">Next <span aria-hidden="true">→</span></button></nav></section>`;
  const stage=host.querySelector('.walk-stage'),scene=host.querySelector('.walk-scene');
  const oldOpacity=getComputedStyle(stage).opacity,oldTransform=getComputedStyle(stage).transform;
  const ghost=animate&&stage.childElementCount?stage.cloneNode(true):null;
  stopWalkthroughMotion(host);
  const step=data.steps[index];
  stage.innerHTML=`<div class="walk-visual">${step.visual}</div><div class="walk-caption"><h3 id="walk-title">${esc(step.title)}</h3><p>${esc(step.text)}</p></div>`;
  stage.setAttribute('role','group');stage.setAttribute('aria-label',`Step ${index+1} of ${data.steps.length}`);
  const previous=host.querySelector('[data-walk=previous]'),next=host.querySelector('[data-walk=next]');
  previous.setAttribute('aria-disabled',String(index===0));
  previous.setAttribute('aria-label',index?`Previous step: ${data.steps[index-1].title}`:'Previous step');
  next.innerHTML=index===data.steps.length-1?'Start again <span aria-hidden="true">↺</span>':'Next <span aria-hidden="true">→</span>';
  next.setAttribute('aria-label',index===data.steps.length-1?'Restart walkthrough':`Next step: ${data.steps[index+1].title}`);
  host.querySelector('.walk-progress').innerHTML=`<span>${index+1}<span aria-hidden="true"> / </span><span class="sr-only"> of </span>${data.steps.length}</span><span class="walk-progress-marks" aria-hidden="true">${data.steps.map((_,i)=>`<i class="${i===index?'is-current':i<index?'is-complete':''}"></i>`).join('')}</span>`;
  if(ghost) {
    ghost.classList.add('walk-stage-ghost');ghost.setAttribute('aria-hidden','true');ghost.inert=true;
    ghost.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
    scene.append(ghost);
    ghost.animate([{opacity:oldOpacity,transform:oldTransform},{opacity:0,transform:`translateX(${-direction*8}px)`}],{duration:120,easing:'cubic-bezier(0.23,1,0.32,1)'}).finished.then(()=>ghost.remove(),()=>ghost.remove());
    stage.animate([{opacity:.3,transform:`translateX(${direction*8}px)`},{opacity:1,transform:'translateX(0)'}],{duration:180,easing:'cubic-bezier(0.23,1,0.32,1)'});
  }
}
