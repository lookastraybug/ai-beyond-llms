import {recommendation,photoGroups,photoThreshold,spamPrediction,spamSeedExamples,productMatches,productWeights,visualSearchExamples,leafAssessment,leafLimits,rankShots,recyclingDecision} from '../demos/learning.js';
import {completePattern,patternNames,downsample,reconstruct} from '../demos/generative.js';
import {distance,recognizeDigit,tokens,shapePatterns,posteriorPatterns,diffusionSequence} from '../models.js';
import {traceSvg,label,arrow,inkPixels,number,esc} from './shared.js';

const wrap=body=>`<div class="mech-learning">${body}</div>`;
const caption=text=>`<p class="mech-caption">${esc(text)}</p>`;
const equation=text=>`<p class="mech-equation">${esc(text)}</p>`;
const value=text=>`<p class="mech-value">${esc(text)}</p>`;
const percent=v=>`${number(v*100,1)}%`;
const short=(text,max=76)=>text.length>max?`${text.slice(0,max-1)}…`:text;
const pixel=(values,w,h=w,size=7,mark=null)=>traceSvg(inkPixels(values,w,h,0,0,size)+(mark===null?'':`<rect x="${mark%w*size+.4}" y="${Math.floor(mark/w)*size+.4}" width="${size-1.3}" height="${size-1.3}" stroke="var(--paper)" stroke-width="2"/><rect x="${mark%w*size+.4}" y="${Math.floor(mark/w)*size+.4}" width="${size-1.3}" height="${size-1.3}" stroke-width=".7"/>`),`${w} by ${h} pixel values`,`0 0 ${w*size} ${h*size}`);
const chosen=(items,selection,key)=>items.find(item=>String(item[key])===String(selection))??items[0];
const distanceEquation=(a,b,weights=a.map(()=>1))=>`√(${a.map((v,i)=>`${weights[i]===1?'':`${number(weights[i],2)} × `}(${number(v,2)} − ${number(b[i],2)})²`).join(' + ')})`;
const meter=(v,max=1)=>`<span class="mech-meter" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,v/(max||1)*100))}%"></i></span>`;
function rows(items,selection,key,name,measure,max=1){return `<div class="mech-learning-rows">${items.map(item=>`<button class="mech-learning-row" data-inspect="${esc(item[key])}" aria-pressed="${String(selection)===String(item[key])}"><span>${esc(name(item))}</span>${meter(measure(item),max)}<span>${number(measure(item),2)}</span></button>`).join('')}</div>`;}
function featureBars(names,a,b,aName,bName){return `<div class="mech-feature-key"><span>${esc(aName)}</span><span>${esc(bName)}</span></div><div class="mech-feature-lines">${names.map((name,i)=>`<div><span>${esc(name)}</span><span class="mech-twin-bars">${meter(a[i])}${meter(b[i])}</span><span>${number(a[i],2)} / ${number(b[i],2)}</span></div>`).join('')}</div>`;}
function pointMap(points,query,{links=[],labels=true,xName='Feature 1',yName='Feature 2',threshold=null,queryLabel='Input'}={}){
  const xy=f=>[36+f[0]*210,202-f[1]*170];
  let body='<path d="M36 20V202H258" opacity=".3"/>';
  for(const n of [.25,.5,.75,1])body+=`<path d="M${36+n*210} 20V202M36 ${202-n*170}H246" opacity=".07"/>`;
  body+=label(36,219,'0',{size:10,muted:true})+label(246,219,'1',{size:10,anchor:'end',muted:true})+label(23,35,'1',{size:10,muted:true});
  if(threshold!==null&&query){const [x,y]=xy(query);body+=`<ellipse cx="${x}" cy="${y}" rx="${threshold*210}" ry="${threshold*170}" fill="none" stroke-dasharray="3 4" opacity=".25"/>`;}
  for(const [a,b] of links){const [x,y]=xy(a),[xx,yy]=xy(b);body+=`<path d="M${x} ${y}L${xx} ${yy}" opacity=".27"/>`;}
  points.forEach(p=>{const [x,y]=xy(p.features);body+=`<circle cx="${x}" cy="${y}" r="4" fill="currentColor" fill-opacity="${p.faint ? .25 : 1}" stroke="none"/>`;if(labels)body+=label(p.labelSide==='left'?x-8:x+7,y-7,p.label,{size:11,anchor:p.labelSide==='left'?'end':'start'});});
  if(query){const [x,y]=xy(query);body+=`<circle cx="${x}" cy="${y}" r="7" fill="var(--paper)"/><path d="M${x-3} ${y}h6M${x} ${y-3}v6"/>`+label(x>160?x-10:x+10,y+17,queryLabel,{size:11,anchor:x>160?'end':'start'});}
  return `<figure class="mech-feature-map">${traceSvg(body,'Actual feature positions and the comparisons used by the model','0 0 284 228')}<figcaption class="mech-caption"><span>↑ ${esc(yName)}</span><span>→ ${esc(xName)}</span></figcaption></figure>`;
}

export const learningTrace={
  'next-song':(d,selection)=>{const s=d.state,a=recommendation(s.liked,s.skipped);return {...a,selected:chosen(a.ranked.slice(0,5),selection,'i'),likes:s.liked.length};},
  'photo-groups':d=>{const s=d.state,threshold=photoThreshold(s.similarity),links=[];s.points.forEach((p,i)=>s.points.slice(i+1).forEach((q,j)=>{const gap=distance(p,q);if(gap<=threshold)links.push({a:i,b:i+j+1,distance:gap});}));return {points:s.points,threshold,links,groups:photoGroups(s.points,s.similarity)};},
  handwriting:(d,selection)=>{const matches=recognizeDigit(d.state.pixels),selected=chosen(matches,selection,'label');return {input:d.state.pixels,matches,selected,mismatches:d.state.pixels.map((v,i)=>v!==selected.features[i]?i:-1).filter(i=>i>=0),empty:!d.state.pixels.some(Boolean)};},
  spam:d=>{const s=d.state,examples=[...spamSeedExamples,...s.extra],vocab=new Set(examples.flatMap(e=>tokens(e.text))),words=tokens(s.text),unique=[...new Set(words)];const classes=['Keep','Spam'].map((name,index)=>{const examplesInClass=examples.filter(e=>e.label===name),allWords=examplesInClass.flatMap(e=>tokens(e.text)),denominator=allWords.length+vocab.size+1,prior=(examplesInClass.length+1)/(examples.length+2),terms=unique.map(word=>({word,count:allWords.filter(w=>w===word).length,repeats:words.filter(w=>w===word).length}));return{name,index,prior,denominator,terms,logScore:Math.log(prior)+terms.reduce((sum,t)=>sum+t.repeats*Math.log((t.count+1)/denominator),0)};});return {prediction:spamPrediction(s.text,s.extra),text:s.text,words,unique,classes,exampleCount:examples.length,vocabularySize:vocab.size};},
  'similar-products':(d,selection)=>{const s=d.state,matches=productMatches(s.tone,s.roundness,s.priority);return{query:[s.tone/100,s.roundness/100],matches,selected:chosen(matches.slice(0,3),selection,'index'),weights:productWeights(s.priority),samples:visualSearchExamples};},
  plant:d=>({...leafAssessment(d.state.roundness,d.state.lobes),query:[d.state.roundness/100,d.state.lobes/100],refuse:d.state.refuse}),
  'best-shot':(d,selection)=>{const s=d.state,ranked=rankShots(s.sharpness,s.light,s.expression);return{ranked,selected:chosen(ranked,selection,'name'),weights:[s.sharpness,s.light,s.expression],total:s.sharpness+s.light+s.expression};},
  recycling:d=>{const s=d.state;return{...recyclingDecision(s.object,s.policy,s.contamination),contamination:s.contamination,policy:s.policy,samples:[0,1,2,3].map(i=>recyclingDecision(i,s.policy,0).original)};},
  'restore-photo':d=>({...completePattern(+d.state.kind,d.state.damage,d.state.choice),patterns:shapePatterns()}),
  'image-noise':d=>{const frames=d.frames&&d.seed===d.state.seed?d.frames:diffusionSequence(d.state.seed),step=Math.max(1,d.state.step),before=frames[step-1],after=frames[step],sigma=.9*Math.pow(.06/.9,(step-1)/35),patterns=shapePatterns(),weights=posteriorPatterns(before,patterns,sigma),target=before.map((_,i)=>weights.reduce((sum,w,k)=>sum+w*patterns[k][i],0)),pixelIndex=65,moved=before[pixelIndex]+.22*(target[pixelIndex]-before[pixelIndex]);return{step,preview:d.state.step===0,before,after,weights,target,patterns,sigma,pixelIndex,noise:after[pixelIndex]-moved};},
  upscale:d=>({...reconstruct(d.state.low),low:d.state.low,patterns:shapePatterns()})
};

function song(d,selection){
  const a=learningTrace['next-song'](d,selection);
  if(!a.selected)return wrap(value('No unplayed tracks remain.'));
  return wrap(`<div class="mech-flow"><figure>${caption(a.likes?`Average of ${a.likes} liked ${a.likes===1?'track':'tracks'}`:'No likes: start at 0.5 for every feature')}${featureBars(['Acoustic','Electronic','Energy'],a.taste,a.selected.features,'Your taste',a.selected.name)}</figure><section>${caption('Distance from your taste · lower comes first')}${rows(a.ranked.slice(0,5),a.selected.i,'i',p=>p.name,p=>p.distance,Math.sqrt(3))}${equation(`${distanceEquation(a.taste,a.selected.features)} = ${number(a.selected.distance,3)}`)}</section></div>`);
}
function photos(d){
  const a=learningTrace['photo-groups'](d),pts=a.points.map((features,i)=>({features,label:i+1}));
  return wrap(`<div class="mech-flow">${pointMap(pts,null,{links:a.links.map(e=>[a.points[e.a],a.points[e.b]]),xName:'Sun position / shade',yName:'Sun size / mountain height'})}<section>${value(`${a.groups.length} connected ${a.groups.length===1?'group':'groups'}`)}${equation(`Join pairs at distance ≤ ${number(a.threshold,3)}`)}<div class="mech-group-list">${a.groups.map((g,i)=>`<div><span>${i+1}</span><span>${g.map(n=>`<i>${n+1}</i>`).join('')}</span></div>`).join('')}</div>${caption(`${a.links.length} pairwise links; a chain is enough to join a group`)}</section></div>`);
}
function handwriting(d,selection){
  const a=learningTrace.handwriting(d,selection),size=17;
  let body=inkPixels(a.input,5,7,8,30,size)+arrow(110,88,140,88)+inkPixels(a.selected.features,5,7,158,30,size);
  body+=a.mismatches.map(i=>`<rect x="${158+i%5*size}" y="${30+Math.floor(i/5)*size}" width="${size-1}" height="${size-1}" fill="none" stroke-dasharray="2 2"/>`).join('');
  body+=label(50,16,'Your drawing',{anchor:'middle'})+label(200,16,`Stored ${a.selected.label}`,{anchor:'middle'});
  return wrap(`<div class="mech-flow"><figure>${traceSvg(body,'Drawing beside the selected stored digit; outlined pixels disagree','0 0 254 160')}${caption(`${a.mismatches.length} of 35 pixels disagree`)}</figure><section>${value(a.empty?'Blank drawing':`${a.matches[0].label}${a.matches[0].distance===a.matches[1].distance?` and ${a.matches[1].label} tie`:' is closest'}`)}${rows(a.matches,a.selected.label,'label',m=>`Digit ${m.label}`,m=>Math.round(m.distance**2),35)}${caption('10 templates compared. Each differing pixel adds 1; smallest total wins.')}</section></div>`);
}
function spam(d){
  const a=learningTrace.spam(d),displayed=a.unique.slice(0,4),max=Math.max(1,...a.classes.flatMap(c=>c.terms.map(t=>t.count))),winner=a.classes.find(c=>c.name===a.prediction.label);
  const terms=winner.terms.slice(0,3).map(t=>`${t.count+1}/${winner.denominator}${t.repeats>1?` (${t.repeats} times)`:''}`);
  return wrap(`<p class="mech-message">“${esc(short(a.text))}”</p><div class="mech-flow"><section><table class="mech-counts"><thead><tr><th>Word</th><th>Keep</th><th>Spam</th></tr></thead><tbody>${displayed.map(word=>`<tr><th>${esc(word)}</th>${a.classes.map(c=>{const t=c.terms.find(t=>t.word===word);return `<td>${meter(t.count,max)}<span>${t.count}</span></td>`;}).join('')}</tr>`).join('')}</tbody></table>${caption(`${a.exampleCount} labeled messages · ${a.vocabularySize} known words${a.unique.length>4?` · ${a.unique.length-4} more query words also counted`:''}`)}</section><section>${value(a.text.trim()?a.prediction.label:'No message entered')}<div class="mech-class-scores">${a.classes.map(c=>`<div><span>${c.name}</span>${meter(a.prediction.probabilities[c.index])}<span>${percent(a.prediction.probabilities[c.index])}</span></div>`).join('')}</div>${caption('Relative model weight after combining the words')}${equation(`${winner.name}: ${number(winner.prior,3)} × ${terms.join(' × ')}${winner.terms.length>3?' × …':''}`)}${caption('Adding 1 keeps unseen words possible; repeated words count again.')}</section></div>`);
}
function products(d,selection){
  const a=learningTrace['similar-products'](d,selection),shown=a.matches.slice(0,3);
  return wrap(`<div class="mech-flow">${pointMap(a.samples.map(p=>({...p,label:p.label===a.selected.label?p.label:'',labelSide:'left'})),a.query,{labels:true,links:shown.map(p=>[a.query,p.original]),xName:'Tone',yName:'Roundness'})}<section>${caption(`Your design: tone ${number(a.query[0],2)}, roundness ${number(a.query[1],2)}`)}${rows(shown,a.selected.index,'index',p=>p.label,p=>p.distance,Math.sqrt(2))}${equation(`${distanceEquation(a.query,a.selected.original,a.weights)} = ${number(a.selected.distance,3)}`)}${caption(`Selected comparison: ${a.selected.label}. Smaller distance means more similar features.`)}</section></div>`);
}
function plant(d){
  const a=learningTrace.plant(d),gap=a.matches[1].distance-a.matches[0].distance,uncertain=a.refuse&&(a.unfamiliar||a.ambiguous);
  return wrap(`<div class="mech-flow">${pointMap(a.matches.map(p=>({...p,label:p.label.replace('-like','')})),a.query,{links:a.matches.slice(0,2).map(p=>[a.query,p.features]),xName:'Leaf width',yName:'Lobed edge'})}<section>${value(uncertain?'Not sure':a.matches[0].label)}<div class="mech-distance-list">${a.matches.slice(0,2).map(p=>`<div><span>${esc(p.label)}</span>${meter(p.distance,Math.sqrt(2))}<span>${number(p.distance,3)}</span></div>`).join('')}</div><div class="mech-rule-lines"><p><span>Nearest distance</span><strong>${number(a.matches[0].distance,3)} ${a.unfamiliar?'>':'≤'} ${leafLimits.distance}</strong></p><p><span>Lead over runner-up</span><strong>${number(gap,3)} ${a.ambiguous?'<':'≥'} ${leafLimits.gap}</strong></p></div>${caption(a.unfamiliar?'Even the closest example is too far away.':a.ambiguous?'The top two examples are too close to distinguish.':'Both authored uncertainty checks pass.')}</section></div>`);
}
function bestShot(d,selection){
  const a=learningTrace['best-shot'](d,selection),names=['Sharp','Light','Expression'];
  return wrap(`<div class="mech-flow"><section><table class="mech-quality-table"><thead><tr><th>Shot</th>${names.map(n=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${a.ranked.map(p=>`<tr><th>${p.name}</th>${[p.sharp,p.light,p.eyes].map(v=>`<td>${meter(v)}<span>${number(v,2)}</span></td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th>Weight</th>${a.weights.map(n=>`<td>${n}</td>`).join('')}</tr></tfoot></table></section><section><div class="mech-weighted-rows">${a.ranked.map(p=>`<button data-inspect="${p.name}" aria-pressed="${p.name===a.selected.name}"><span>${p.name}</span><span class="mech-weighted-bar">${p.parts.map(n=>`<i style="width:${a.total?n/a.total*100:0}%"></i>`).join('')}</span><span>${number(p.score)}</span></button>`).join('')}</div>${equation(`${[a.selected.sharp,a.selected.light,a.selected.eyes].map((v,i)=>`${number(v,2)} × ${a.weights[i]}`).join(' + ')} = ${number(a.selected.score)} points`)}${caption(a.total?`Shot ${a.selected.name}: each quality × its priority, then add.`:'All four shots tie at 0 points.')}</section></div>`);
}
function recycling(d){
  const a=learningTrace.recycling(d);
  return wrap(`<div class="mech-flow">${pointMap(a.samples.map(p=>({...p,label:p.material})),a.features,{links:[[a.features,a.match.features]],xName:'Authored number 1',yName:'Authored number 2'})}<section>${caption(`${a.original.label} · ${a.contamination}% contamination`)}${equation(`[${a.original.features.map(n=>number(n,2)).join(', ')}] → [${a.features.map(n=>number(n,2)).join(', ')}]`)}${value(a.match.material)}${caption(`Nearest material example · distance ${number(a.match.distance,3)}`)}<div class="mech-policy">${esc(`Policy ${a.policy}: ${a.match.material} → ${a.collection}`)}</div>${equation(`Contamination ${a.contamination}% ${a.contamination>55?'>':'≤'} 55%`)}${value(a.action)}</section></div>`);
}
function restore(d){
  const a=learningTrace['restore-photo'](d),candidates=a.ranked.filter(c=>c.w>.005);
  const masked=a.observed.map((v,i)=>a.mask[i]?v:0);
  const known=inkPixels(masked,12,12,0,0,8)+a.mask.map((v,i)=>v?'':`<path d="M${i%12*8} ${Math.floor(i/12)*8+7}l7-7" opacity=".25" stroke-width=".8"/>`).join('');
  return wrap(`<div class="mech-flow"><figure class="mech-known-pixels">${traceSvg(known,'Only unhatched pixels enter the comparison','0 0 96 96')}${caption(`${a.known} visible pixels`)}${caption('Hidden pixels contribute nothing to the comparison.')}</figure><section><div class="mech-repair-inference ${candidates.length>4?'mech-many-patterns':''}"><div class="mech-pattern-rows">${candidates.map(c=>`<div class="${c.i===a.picked?'mech-current':''}">${pixel(a.patterns[c.i],12)}<span>${esc(patternNames[c.i])}<small>${c.mismatches} mismatches</small></span><strong>${percent(c.w)}</strong></div>`).join('')}</div><figure>${pixel(a.output,12)}${caption(`${patternNames[a.picked]} repair`)}</figure></div>${caption('Compare the visible pixels with 8 patterns. Weights above 0.5% are offered.')}</section></div>`);
}
function noise(d){
  const a=learningTrace['image-noise'](d),top=a.weights.map((weight,i)=>({weight,i})).sort((x,y)=>y.weight-x.weight).slice(0,3),i=a.pixelIndex,oldValue=number(a.before[i],3),subtrahend=a.before[i]<0?`(${oldValue})`:oldValue;
  return wrap(`<div class="mech-flow"><section><div class="mech-noise-evidence"><figure>${pixel(a.before,12,12,7,a.pixelIndex)}${caption(`Step ${a.step-1}`)}</figure><div class="mech-pattern-rows">${top.map(p=>`<div>${pixel(a.patterns[p.i],12)}<span>${esc(patternNames[p.i])}</span><strong>${percent(p.weight)}</strong></div>`).join('')}</div></div>${caption('Compare these pixels with 8 patterns; three leading weights shown.')}</section><figure><div class="mech-pixel-pair"><figure>${pixel(a.target,12,12,7,a.pixelIndex)}${caption('Weighted average')}</figure><span class="mech-arrow" aria-hidden="true">→</span><figure>${pixel(a.after,12,12,7,a.pixelIndex)}${caption(`${a.preview?'Next: ':''}step ${a.step}`)}</figure></div>${caption('Move 22% toward this average, then add a little noise.')}</figure></div>${equation(`Raw pixel row 6, column 6: ${oldValue} + 0.22 × (${number(a.target[i],3)} − ${subtrahend}) ${a.noise<0?'−':'+'} ${number(Math.abs(a.noise),3)} = ${number(a.after[i],3)}`)}`);
}
function upscale(d){
  const a=learningTrace.upscale(d),lowTemplate=downsample(a.pattern);
  return wrap(`<div class="mech-flow"><figure><div class="mech-pixel-pair"><figure>${pixel(a.low,6)}${caption('Your 6 × 6 input')}</figure><span class="mech-arrow" aria-hidden="true">≈</span><figure>${pixel(lowTemplate,6)}${caption(`${patternNames[a.kind]}, reduced`)}</figure></div><div class="mech-distance-list">${a.matches.map(m=>`<div><span>${esc(patternNames[m.label])}</span>${meter(m.distance,6)}<span>${number(m.distance,3)}</span></div>`).join('')}</div>${caption('Compare the 36 low-resolution pixels; smallest distance wins.')}</figure><figure class="mech-high-resolution">${pixel(a.pattern,12)}${caption(`Borrow the stored 12 × 12 ${patternNames[a.kind]}`)}</figure></div>`);
}

export const mechanisms={'next-song':song,'photo-groups':photos,handwriting,spam,'similar-products':products,plant,'best-shot':bestShot,recycling,'restore-photo':restore,'image-noise':noise,upscale};
