import {demo,range,select,btn,result,layout,pixels,svg,rect,note} from '../core.js';
import {shapePatterns,posteriorPatterns,diffusionSequence,nearest} from '../models.js';
const names=['Ring','Cross','Diagonal','Reverse diagonal','Square','Triangle','Stripes','Disk'];

export function completePattern(kind,damage,choice=0){
  const patterns=shapePatterns(),source=patterns[kind],mask=source.map((_,i)=>+(Math.abs(i%12-5.5)>damage/2)),observed=source.map((v,i)=>mask[i]?v:.15),weights=posteriorPatterns(observed,patterns,.5,mask),ranked=weights.map((w,i)=>({w,i})).sort((a,b)=>b.w-a.w),plausible=ranked.filter(x=>x.w>.005),picked=plausible[choice%plausible.length];
  return {observed,mask,output:source.map((v,i)=>mask[i]?v:patterns[picked.i][i]),choices:plausible.length,picked:picked.i,ranked,known:mask.reduce((a,b)=>a+b,0)};
}
function damagedPixels(a){
  return svg(a.observed.map((v,i)=>{
    const x=i%12,y=Math.floor(i/12);
    return rect(x,y,1,1,`fill="currentColor" fill-opacity="${a.mask[i]?v:.035}" stroke="none"`)+(!a.mask[i]?`<path d="M${x} ${y+.8}L${x+.8} ${y}" stroke-width=".05" stroke-opacity=".35"/>`:'');
  }).join(''),`${a.known} visible pixels. The hatched strip contains missing pixels.`,'0 0 12 12');
}
function repairs(a){
  const patterns=shapePatterns();
  return `<div class="candidate-grid">${a.ranked.filter(candidate=>candidate.w>.005).map(c=>`<figure class="candidate ${c.i===a.picked?'selected':''}">${pixels(patterns[c.i],12,12,{label:names[c.i]})}<figcaption>${names[c.i]}<span>${c.w<.001?'<0.1':(c.w*100).toFixed(1)}%</span></figcaption></figure>`).join('')}</div>`;
}
export function restore(root,saved){return demo(root,{kind:'0',damage:4,choice:0},saved,s=>{
  const a=completePattern(+s.kind,s.damage,s.choice);
  return layout(select('kind','Original pattern',names.map((n,i)=>[i,n]),s.kind)+range('damage','Missing strip',s.damage,2,12,2,' pixels')+btn('variation','Another plausible repair',a.choices===1?'disabled':'')+`<p class="evidence-note">${a.known} of 144 pixels remain. The missing strip is never shown to the model.</p>`,
    `<div class="image-pair"><figure>${damagedPixels(a)}<figcaption>Missing pixels hatched</figcaption></figure><figure>${pixels(a.output,12)}<figcaption>Repaired with ${names[a.picked].toLowerCase()}</figcaption></figure></div>`+result(`${a.choices} plausible ${a.choices===1?'repair':'repairs'}`)+repairs(a));
},{variation:d=>d.update({choice:d.state.choice+1})},note('Conditional reconstruction','Eight stored patterns form a tiny model of plausible images. Visible pixels change the probability of each pattern; missing pixels come from a plausible candidate. The four leading candidates and their probabilities are shown. A candidate counts as plausible above 0.5%, and “Another plausible repair” cycles through those candidates.','These probabilities are relative to eight stored patterns, not confidence that a repair is historically correct. The demo uses binary patterns instead of photographs. With all pixels missing, every candidate has the same 12.5% probability.'));
}
export function noise(root,saved){return demo(root,{seed:6,step:0},saved,(s,d)=>{
  if(d.seed!==s.seed){d.seed=s.seed;d.frames=diffusionSequence(s.seed);}
  const closest=nearest(d.frames[s.step],shapePatterns().map((features,label)=>({features,label})),1)[0];
  return layout(range('step','Denoising step',s.step,0,36)+`<div class="buttons">${btn('next','Next step',s.step>=36?'disabled':'')}${btn('finish','Run to the end',s.step>=36?'disabled':'')}${btn('new','New noise')}</div>`,
    pixels(d.frames[s.step],12)+result(s.step===0?'Start with random noise':s.step===36?`${names[closest.label]} emerges`:`Step ${s.step} of 36`)+`<div class="generation-steps">${[0,12,24,36].map(step=>`<button class="sample-tile" data-action="stage" data-value="${step}" data-key="stage-${step}" aria-pressed="${step===s.step}" aria-label="Show denoising step ${step}">${pixels(d.frames[step],12)}<span>${step===0?'Noise':`Step ${step}`}</span></button>`).join('')}</div>`);
},{next:d=>d.update({step:Math.min(36,d.state.step+1)}),finish:d=>d.update({step:36}),new:d=>d.update({seed:d.state.seed+1,step:0}),stage:(d,v)=>d.update({step:+v})},note('A tiny iterative generative model','The model knows eight binary patterns. At each noise level, it computes which patterns could explain the current pixels, moves toward their weighted estimate, and adds a little randomness. The four snapshots show the same run at different stages. New noise changes the starting pixels and random choices.','This is an explicit probability model and iterative denoising illustration, not a trained diffusion neural network. It can only settle around patterns in its small library. There are no words, prompts, or LLM calls.'));
}
export function downsample(p,size=12){const out=[];for(let y=0;y<size;y+=2)for(let x=0;x<size;x+=2)out.push((p[y*size+x]+p[y*size+x+1]+p[(y+1)*size+x]+p[(y+1)*size+x+1])/4);return out;}
export function reconstruct(low){
  const patterns=shapePatterns(),matches=nearest(low,patterns.map((p,i)=>({label:i,features:downsample(p)})),3),candidate=matches[0];
  return {pattern:patterns[candidate.label],kind:candidate.label,matches};
}
export function upscale(root,saved){const initial=downsample(shapePatterns()[0]);const d=demo(root,{kind:'0',low:initial},saved,s=>{
  const a=reconstruct(s.low),resized=Array.from({length:144},(_,i)=>s.low[Math.floor(Math.floor(i/12)/2)*6+Math.floor(i%12/2)]);
  return layout(select('kind','Small image',names.map((n,i)=>[i,n]),s.kind)+`<div class="grid-board low-image" style="grid-template-columns:repeat(6,1fr)">${s.low.map((v,i)=>`<button class="cell" style="background:rgba(53,73,213,${v})" data-action="pixel" data-value="${i}" data-key="pixel-${i}" aria-label="Pixel ${i+1}, brightness ${v}; toggle"></button>`).join('')}</div>`+btn('reset','Restore small image'),
    `<div class="image-pair"><figure>${pixels(resized,12)}<figcaption>Pixels made larger</figcaption></figure><figure>${pixels(a.pattern,12)}<figcaption>Detail from an example</figcaption></figure></div>`+result(`Closest example: ${names[a.kind].toLowerCase()}`)+`<div class="rows">${a.matches.map((m,i)=>`<div class="rank-row"><span>${i+1}</span><strong>${names[m.label]}</strong><span class="score">${m.distance.toFixed(2)} away</span></div>`).join('')}</div>`);
},{pixel:(d,v)=>d.update({low:d.state.low.map((x,i)=>i===+v?(x>.5?0:1):x)}),reset:d=>d.update({low:downsample(shapePatterns()[+d.state.kind])})},note('Example-based super-resolution','Each stored high-resolution pattern has a low-resolution counterpart. The small input is matched to those counterparts and the closest high-resolution example is returned. Distance measures the difference across all 36 small pixels; zero means an exact match. Click pixels to alter the input.','This tiny model can invent detail and only knows eight patterns. The left image makes existing pixels bigger. The right uses a familiar example to guess detail that the input cannot establish on its own.'));d.param=key=>{if(key==='kind')d.state.low=downsample(shapePatterns()[+d.state.kind]);};return d;}
