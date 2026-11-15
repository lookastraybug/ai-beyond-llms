import {demo,range,btn,result,pixels,svg,rect,note} from '../core.js';
import {shapePatterns,posteriorPatterns,diffusionSequence,nearest} from '../models.js';
import {learningLayout} from './learning.js';
const names=['Ring','Cross','Diagonal','Reverse diagonal','Square','Triangle','Stripes','Disk'];
export {names as patternNames};

export function completePattern(kind,damage,choice=0){
  const patterns=shapePatterns(),source=patterns[kind],mask=source.map((_,i)=>+(Math.abs(i%12-5.5)>damage/2)),observed=source.map((v,i)=>mask[i]?v:.15),weights=posteriorPatterns(observed,patterns,.5,mask),ranked=weights.map((w,i)=>({w,i,mismatches:patterns[i].reduce((n,v,j)=>n+(mask[j]&&v!==source[j]?1:0),0)})).sort((a,b)=>b.w-a.w),plausible=ranked.filter(x=>x.w>.005),picked=plausible[choice%plausible.length];
  return {observed,mask,output:source.map((v,i)=>mask[i]?v:patterns[picked.i][i]),choices:plausible.length,picked:picked.i,ranked,known:mask.reduce((a,b)=>a+b,0)};
}
function damagedPixels(a){return svg(a.observed.map((v,i)=>{const x=i%12,y=Math.floor(i/12);return rect(x,y,1,1,`fill="currentColor" fill-opacity="${a.mask[i]?v:.035}" stroke="none"`)+(!a.mask[i]?`<path d="M${x} ${y+.8}L${x+.8} ${y}" stroke-width=".05" stroke-opacity=".35"/>`:'');}).join(''),`${a.known} visible pixels. Hatched pixels are hidden from the model.`,'0 0 12 12');}
function repairs(a){const patterns=shapePatterns(),plausible=a.ranked.filter(c=>c.w>.005);return `<div class="repair-choices">${plausible.map((c,i)=>`<button class="sample-tile" data-action="candidate" data-value="${i}" data-key="repair-${c.i}" aria-pressed="${c.i===a.picked}" aria-label="Try ${names[c.i]} repair">${pixels(patterns[c.i],12,12,{label:names[c.i]})}<strong>${names[c.i]}</strong></button>`).join('')}</div>`;}
export function restore(root,saved){
  const d=demo(root,{kind:'4',damage:8,choice:0,reveal:false},saved,s=>{
    const a=completePattern(+s.kind,s.damage,s.choice),original=shapePatterns()[+s.kind],wrong=a.output.filter((v,i)=>v!==original[i]).length;
    return learningLayout('repair-instrument',range('damage','Missing strip',s.damage,2,12,2,' pixels')+btn('reveal',s.reveal?'Hide original':'Reveal original',`aria-pressed="${s.reveal}"`),
      `<div class="image-pair ${s.reveal?'image-triple':''}"><figure>${damagedPixels(a)}<figcaption>Visible evidence</figcaption></figure><figure>${pixels(a.output,12)}<figcaption>Repair</figcaption></figure>${s.reveal?`<figure>${pixels(original,12)}<figcaption>Original</figcaption></figure>`:''}</div>`+
      result(s.reveal?wrong?`${wrong} repaired pixels differ`:'This repair matches the original':`${a.choices} possible ${a.choices===1?'repair':'repairs'}`)+repairs(a));
  },{candidate:(d,v)=>d.update({choice:+v}),reveal:d=>d.update({reveal:!d.state.reveal})},note('Conditional image reconstruction','Only the pixels outside the hatched strip enter the model. It compares them with eight stored patterns and offers candidates above 0.5% probability. Choosing a candidate fills the gap while preserving every visible pixel. Reveal original checks the result against information withheld from the model.','The original Square is hidden through its middle. Square, Triangle, and Disk can all fit the remaining evidence. A plausible repair may still be wrong. With every pixel hidden, all eight patterns are equally possible.'));
  d.param=()=>{d.state.choice=0;d.state.reveal=false;};
  return d;
}

export function noise(root,saved){
  const d=demo(root,{seed:6,step:0},saved,(s,d)=>{
    if(d.seed!==s.seed){d.seed=s.seed;d.frames=diffusionSequence(s.seed);}
    const closest=nearest(d.frames[s.step],shapePatterns().map((features,label)=>({features,label})),1)[0];
    return learningLayout('noise-instrument',range('step','Denoising step',s.step,0,36)+`<div class="buttons">${btn('play',d.playing?'Pause':'Play')}${btn('new','New noise')}</div>`,`<div class="generation-canvas">${pixels(d.frames[s.step],12)}</div><output class="generation-result" aria-live="polite">${s.step===36?names[closest.label]:''}</output>`);
  },{play:d=>{if(d.playing){d.stopPlayback();return;}if(d.state.step===36)d.update({step:0});d.playing=true;d.render();d.timer=setInterval(()=>{if(!d.alive){d.stopPlayback();return;}d.update({step:Math.min(36,d.state.step+1)},{record:false});if(d.state.step===36)d.stopPlayback();},180);},new:d=>{d.stopPlayback();d.update({seed:d.state.seed+1,step:0});}},note('Iterative probabilistic generation','The model knows eight patterns. Each step estimates which patterns could explain the current pixels, moves 22% toward their weighted average, and adds a little randomness. The amount of noise shrinks over 36 steps. Move the slider to inspect a step or play the process.','This uses an explicit pattern library, not a trained diffusion network. New noise changes the starting sample and can lead to another familiar pattern. No words or language model are involved.'));
  d.stopPlayback=()=>{clearInterval(d.timer);d.playing=false;if(d.alive)d.render();};d.cleanups.push(d.stopPlayback);d.param=()=>d.stopPlayback();
  return d;
}

export function downsample(p,size=12){const out=[];for(let y=0;y<size;y+=2)for(let x=0;x<size;x+=2)out.push((p[y*size+x]+p[y*size+x+1]+p[(y+1)*size+x]+p[(y+1)*size+x+1])/4);return out;}
export function reconstruct(low){const patterns=shapePatterns(),matches=nearest(low,patterns.map((p,i)=>({label:i,features:downsample(p)})),3),candidate=matches[0];return{pattern:patterns[candidate.label],kind:candidate.label,matches};}
export function upscale(root,saved){
  const d=demo(root,{kind:'0',low:downsample(shapePatterns()[0]),ink:1,reveal:false,hasOriginal:true},saved,s=>{
    const a=reconstruct(s.low),resized=Array.from({length:144},(_,i)=>s.low[Math.floor(Math.floor(i/12)/2)*6+Math.floor(i%12/2)]),original=shapePatterns()[+s.kind],wrong=a.pattern.filter((v,i)=>v!==original[i]).length;
    return learningLayout('upscale-instrument',`<div class="buttons">${btn('tool','Draw',`data-value="1" aria-pressed="${s.ink===1}"`)}${btn('tool','Erase',`data-value="0" aria-pressed="${s.ink===0}"`)}</div><div class="grid-board low-image paint-board" data-paint="pixel" style="grid-template-columns:repeat(6,1fr)" role="group" aria-label="Paint changes into the small image">${s.low.map((v,i)=>`<button class="cell" style="background:rgba(53,73,213,${v})" data-paint="pixel" data-action="pixel" data-value="${i}" data-key="pixel-${i}" aria-label="Pixel ${i+1}, darkness ${Math.round(v*100)} percent"></button>`).join('')}</div>`+(s.hasOriginal?btn('reveal',s.reveal?'Hide original':'Reveal original',`aria-pressed="${s.reveal}"`):''),
      `<div class="image-pair ${s.reveal&&s.hasOriginal?'image-triple':''}"><figure>${pixels(resized,12)}<figcaption>Enlarged pixels</figcaption></figure><figure>${pixels(a.pattern,12)}<figcaption>Added detail</figcaption></figure>${s.reveal&&s.hasOriginal?`<figure>${pixels(original,12)}<figcaption>Original</figcaption></figure>`:''}</div>`+(s.reveal&&s.hasOriginal?result(wrong?`${wrong} guessed pixels differ`:'The guess matches the original'):''));
  },{pixel:(d,v)=>d.update({low:d.state.low.map((x,i)=>i===+v?d.state.ink:x)}),tool:(d,v)=>d.update({ink:+v}),reveal:d=>d.update({reveal:!d.state.reveal})},note('Example-based super-resolution','The small image is matched to 6×6 versions of eight stored patterns. The closest match supplies a 12×12 result. Enlarged pixels simply repeat your input; Added detail borrows the high-resolution example. Painting changes the evidence and can change which example is chosen.','The starting image is a small Ring. Reveal original compares the guess with that source before your edits. A sharp reconstruction can invent detail and can be wrong. The model only knows eight patterns.'));
  return d;
}
