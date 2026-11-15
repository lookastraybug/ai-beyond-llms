import {learningTrace} from './learning-trace.js';
import {landscape,productArt,leafArt,shotArt,objectArt,recommendation,spamSeedExamples} from '../demos/learning.js';
import {patternNames,downsample} from '../demos/generative.js';
import {digitPatterns,shapePatterns,distance,tokens} from '../models.js';
import {svg,inkPixels,esc} from './shared.js';

const step=(title,text,visual)=>({title,text,visual});
const stage=(body,kind='')=>`<div class="walk-learning ${kind}">${body}</div>`;
const fig=(art,caption='',extra='',selected=false)=>`<figure class="${selected?'walk-learning-selected':''}">${art}${caption?`<figcaption>${esc(caption)}</figcaption>`:''}${extra?`<small>${esc(extra)}</small>`:''}</figure>`;
const gallery=(figures,kind='')=>stage(`<div class="walk-learning-gallery ${kind}">${figures.join('')}</div>`);
const pair=(left,right)=>stage(`<div class="walk-learning-pair">${left}<span aria-hidden="true">→</span>${right}</div>`);
const outcome=(art,answer)=>stage(`<div class="walk-learning-outcome">${art}<strong>${esc(answer)}</strong></div>`);
const meter=v=>`<i class="walk-learning-meter" aria-hidden="true"><b style="width:${Math.max(0,Math.min(1,v))*100}%"></b></i>`;
const qualities=(labels,values)=>`<div class="walk-learning-qualities">${labels.map((name,i)=>`<div><span>${esc(name)}</span>${meter(values[i])}</div>`).join('')}</div>`;
const short=(text,n=64)=>text.length>n?`${text.slice(0,n-1)}…`:text;
function pixel(values,w,h=w,{mask=null,marks=[],ghost=false}={}){
  const size=8,shown=mask?values.map((v,i)=>mask[i]?v:ghost?v*.18:0):values;
  let body=inkPixels(shown,w,h,0,0,size);
  if(mask)body+=mask.map((known,i)=>known?'':`<path d="M${i%w*size} ${Math.floor(i/w)*size+7}l7-7" opacity=".3" stroke-width=".75"/>`).join('');
  body+=marks.map(i=>`<rect x="${i%w*size+.5}" y="${Math.floor(i/w)*size+.5}" width="6.5" height="6.5" stroke="var(--paper)" stroke-width="2.4"/><rect x="${i%w*size+.5}" y="${Math.floor(i/w)*size+.5}" width="6.5" height="6.5" stroke-width=".8" stroke-dasharray="1 1"/>`).join('');
  return svg(body,`${w} by ${h} pixels${marks.length?`; ${marks.length} differing squares outlined`:''}`,`0 0 ${w*size} ${h*size}`);
}
function record(){return svg('<circle cx="55" cy="55" r="43" fill="currentColor" fill-opacity=".04"/><circle cx="55" cy="55" r="34" opacity=".3"/><circle cx="55" cy="55" r="26" opacity=".3"/><circle cx="55" cy="55" r="13" fill="currentColor"/><circle cx="55" cy="55" r="3" fill="var(--paper)" stroke="none"/>','Song record','0 0 110 110');}

function song(d){
  const a=learningTrace['next-song'](d),all=recommendation([]).ranked,liked=d.state.liked.map(i=>all.find(t=>t.i===i)),next=a.ranked[0],names=['Acoustic','Electronic','Energy'];
  const likesVisual=liked.length?gallery(liked.map(t=>fig(record(),t.name)),'walk-learning-records'):outcome(record(),'No likes yet');
  return {steps:[
    step('Start with your likes',liked.length?'The songs you liked are the examples this recommender learns from.':'With no likes yet, the recommender has no personal examples to learn from.',likesVisual),
    step('Describe the music you like',liked.length?'It averages the acoustic sound, electronic sound, and energy of your liked tracks.':'Without likes, it starts in the middle on all three qualities.',stage(qualities(names,a.taste),'walk-learning-feature-focus')),
    step('Look for similar songs',next?'It compares those qualities with songs you have not liked or skipped.':'Every track has been liked or skipped, so nothing remains to compare.',next?pair(fig(qualities(names,a.taste),'Your likes'),fig(qualities(names,next.features),next.name)):outcome(record(),'No tracks remain')),
    step('Put the closest first',next?`${next.name} is closest on these three qualities, so it goes first.`:'The queue stays empty until a track becomes available again.',next?gallery(a.ranked.slice(0,3).map((t,i)=>fig(record(),t.name,`${i+1} in the queue`,i===0)),'walk-learning-records'):outcome(record(),'The queue is empty'))
  ],caveat:'These fictional songs have three supplied qualities. The example cannot know your memories, favorite lyrics, or every reason you enjoy music.'};
}
function photos(d){
  const a=learningTrace['photo-groups'](d),pairs=[];
  a.points.forEach((p,i)=>a.points.slice(i+1).forEach((q,j)=>pairs.push({a:i,b:i+j+1,gap:distance(p,q)})));
  pairs.sort((p,q)=>p.gap-q.gap);const closest=pairs[0],linked=closest&&closest.gap<=a.threshold;
  const photo=n=>landscape(a.points[n],n);
  const comparison=closest?pair(fig(photo(closest.a),`Photo ${closest.a+1}`),fig(photo(closest.b),`Photo ${closest.b+1}`)):gallery(a.points.map((_,i)=>fig(photo(i))));
  const connection=closest?stage(`<div class="walk-learning-pair">${fig(photo(closest.a),`Photo ${closest.a+1}`)}<span class="walk-learning-connection ${linked?'':'walk-learning-unlinked'}" aria-label="${linked?'Linked':'No link'}"></span>${fig(photo(closest.b),`Photo ${closest.b+1}`)}</div><strong class="walk-learning-verdict">${linked?'Similar enough to link':'Too different to link'}</strong>`):outcome('','No pair to compare');
  return {steps:[
    step('Start with these pictures','These are the same illustrated pictures you are grouping on the front.',gallery(a.points.map((_,i)=>fig(photo(i))),'walk-learning-photo-sheet')),
    step('Compare how they look','Here, sun position, shading, sun size, and mountain height describe each picture.',comparison),
    step('Link similar neighbors',linked?`${a.links.length} pairs are similar enough at your current setting; this is one of them.`:'At this setting, even the closest pair is too different to link.',connection),
    step('Keep connected pictures together',`${a.groups.length} ${a.groups.length===1?'group forms':'groups form'}; pictures can belong together through a chain of similar neighbors.`,stage(`<div class="walk-learning-photo-groups">${a.groups.map(g=>`<div>${g.map(n=>fig(photo(n))).join('')}</div>`).join('')}</div>`))
  ],caveat:'The picture descriptions are supplied by hand. Real photo grouping can learn richer visual patterns, but similar pictures need not share meaning.'};
}
function handwriting(d){
  const a=learningTrace.handwriting(d),other=a.matches[1],different=a.input.map((v,i)=>v!==other.features[i]?i:-1).filter(i=>i>=0),best=a.matches[0],tied=best.distance===a.matches[1].distance;
  return {steps:[
    step('Turn the drawing into squares','Your drawing becomes 35 squares, each either filled or empty.',gallery([fig(pixel(a.input,5,7),'Your drawing')],'walk-learning-single-digit')),
    step('Compare with known digits','The example keeps one drawing for each digit, from zero to nine.',gallery(digitPatterns.map((p,i)=>fig(pixel(p,5,7),String(i))),'walk-learning-digit-library')),
    step('Count squares that differ',`Against the stored ${other.label}, ${different.length} ${different.length===1?'square differs':'squares differ'}; the outlined squares show exactly where.`,pair(fig(pixel(a.input,5,7),'Your drawing'),fig(pixel(other.features,5,7,{marks:different}),`Stored ${other.label}`))),
    step('Choose the fewest differences',a.empty?'There is no ink to read, so this example leaves the answer blank.':tied?`${best.label} and ${a.matches[1].label} tie for the fewest differences; the drawing does not settle the choice.`:`The stored ${best.label} has the fewest differences, so that is the answer.`,a.empty?outcome(pixel(a.input,5,7),'No drawing yet'):gallery(a.matches.map((m,i)=>fig(pixel(m.features,5,7),String(m.label),`${Math.round(m.distance**2)} different squares`,i===0)),'walk-learning-digit-results'))
  ],caveat:'One stored drawing per digit is a tiny library. A nearest match can still misunderstand what someone meant to write.'};
}
function markedWords(text,query){const words=tokens(text);return words.slice(0,8).map(w=>query.includes(w)?`<mark>${esc(short(w,20))}</mark>`:esc(short(w,20))).join(' ')+(words.length>8?' …':'');}
function spam(d){
  const a=learningTrace.spam(d),examples=[...spamSeedExamples,...d.state.extra],seen=examples.map((e,i)=>({...e,i,hits:tokens(e.text).filter(w=>a.unique.includes(w)).length}));
  const known=['Keep','Spam'].map(name=>seen.filter(e=>e.label===name).sort((x,y)=>y.hits-x.hits||y.i-x.i)[0]);
  const entered=Boolean(a.text.trim()),clues=a.unique.slice(0,2),anyClues=a.classes.some(c=>c.terms.some(t=>t.count));
  const message=stage(`<div class="walk-learning-words">${a.words.length?a.words.slice(0,4).map(w=>`<span>${esc(short(w,14))}</span>`).join('')+(a.words.length>4?'<span>…</span>':''):entered?`<span>${esc(short(a.text,70))}</span>`:'<span>No message yet</span>'}</div>`);
  const countVisual=stage(`<div class="walk-learning-word-clues">${clues.map(word=>`<div><strong>${esc(short(word,10))}</strong><div>${a.classes.map(c=>{const count=c.terms.find(t=>t.word===word).count;return `<span><b>${count}</b> in ${c.name==='Keep'?'kept':'spam'} examples</span>`;}).join('')}</div></div>`).join('')||'<strong>No words to compare</strong>'}</div>`);
  return {steps:[
    step('Read the message as words',entered&&!a.words.length?'This toy reader keeps English letter words; none remain in this message.':'It splits your message into words; their order is ignored.',message),
    step('Learn from labeled messages',`${a.exampleCount} labeled messages teach it which words often appear in each group.`,stage(`<div class="walk-learning-example-messages">${known.map(e=>`<figure><figcaption>${e.label==='Keep'?'Kept example':'Spam example'}</figcaption><p>${markedWords(e.text,a.unique)}</p></figure>`).join('')}</div>`)),
    step('Find clues in the words',!a.unique.length?'There are no words to compare yet.':!anyClues?'These words are new, so the earlier examples provide no direct word clues.':a.unique.length>2?'These are two word clues; the model combines every word in your message.':'It checks how often these words appeared in the messages it learned from.',countVisual),
    step('Combine clues and decide',entered&&!a.words.length?'No words match this toy reader, so it falls back on the balance of labeled examples.':a.words.length?`Together, the clues favor ${a.prediction.label.toLowerCase()}; teaching a new label can change future decisions.`:'There are no words to judge yet.',outcome(`<p class="walk-learning-message">${esc(short(d.state.text,90))}</p>`,entered?a.prediction.label:'No message yet'))
  ],caveat:'This counts words. It does not understand meaning, word order, or the sender’s intent; repeated bad labels can teach bad decisions.'};
}
function products(d){
  const a=learningTrace['similar-products'](d),top=a.matches.slice(0,3),best=top[0],names=['Tone','Roundness'];
  const comparison=(f,name)=>fig(productArt(f)+qualities(names,f),name);
  return {steps:[
    step('Describe your chosen bowl','This example describes your bowl using its tone and roundness.',gallery([comparison(a.query,'Your bowl')],'walk-learning-bowl-focus')),
    step('Bring in familiar designs','It has twelve stored designs described using those same two qualities.',gallery(a.samples.map(p=>fig(productArt(p.features),p.label)),'walk-learning-design-library')),
    step('Compare the same qualities','Your bowl and each stored design are compared using the same scales.',pair(comparison(a.query,'Your bowl'),comparison(best.original,best.label))),
    step('Show the closest designs',`${best.label} has the closest combination, with ${top[1].label} and ${top[2].label} next.`,gallery(top.map((p,i)=>fig(productArt(p.original),p.label,`${i+1} in the results`,i===0))))
  ],caveat:'These shapes and descriptions are supplied by hand. Matching appearance does not establish material, price, function, or quality.'};
}
function plant(d){
  const a=learningTrace.plant(d),best=a.matches[0],uncertain=a.refuse&&(a.unfamiliar||a.ambiguous),leaves=[...a.matches].sort((x,y)=>x.index-y.index);
  const answer=uncertain?'Not sure':best.label;
  return {steps:[
    step('Look at this leaf','The example looks at the leaf’s width and how deeply its edge is cut.',gallery([fig(leafArt(...a.query),'Your leaf')],'walk-learning-leaf-focus')),
    step('Compare four labeled examples','It has four familiar leaf shapes, each with a supplied name.',gallery(leaves.map(p=>fig(leafArt(...p.features),p.label)),'walk-learning-leaf-library')),
    step('Check the closest two',`${best.label} is closest, but the example also checks whether ${a.matches[1].label} is almost as close.`,gallery([fig(leafArt(...a.query),'Your leaf'),...a.matches.slice(0,2).map(p=>fig(leafArt(...p.features),p.label))])),
    step(a.refuse?'Answer only when clear':'Return the closest guess',uncertain?(a.unfamiliar?'Even the closest example looks too different, so it says “Not sure”.':'The two closest examples are too hard to separate, so it says “Not sure”.'):!a.refuse&&(a.unfamiliar||a.ambiguous)?'The uncertainty check is off, so it returns the closest label even though the match is unclear.':`One example is close enough and clearly ahead, so the answer is ${best.label}.`,outcome(leafArt(...a.query),answer))
  ],caveat:'This matches four illustrated shapes. A close match is not a reliable identification of a real plant.'};
}
function bestShot(d){
  const a=learningTrace['best-shot'](d),shots=[...a.ranked].sort((x,y)=>x.name.localeCompare(y.name)),leaders=a.ranked.filter(p=>p.score===a.ranked[0].score),names=['Sharpness','Exposure','Expression'];
  return {steps:[
    step('Start with four pictures','Each picture has a supplied rating for sharpness, exposure, and expression.',gallery(shots.map(p=>fig(shotArt(p),`Shot ${p.name}`)),'walk-learning-shots')),
    step('Decide what matters most','Your settings decide how much each quality matters to the final choice.',stage(qualities(names,a.weights.map(n=>n/100)),'walk-learning-feature-focus')),
    step('Give points for those qualities','It gives more points to the qualities you prioritized, then adds each picture’s points.',stage(`<div class="walk-learning-shot-scores">${a.ranked.map(p=>`<div>${shotArt(p)}<span>${p.name}</span><i>${p.parts.map(n=>`<b style="width:${a.total?n/a.total*100:0}%"></b>`).join('')}</i></div>`).join('')}<div class="walk-learning-key">${names.map(n=>`<span>${n}</span>`).join('')}</div></div>`)),
    step('Choose the highest total',!a.total?'With every priority at zero, all four pictures finish level.':leaders.length>1?`Shots ${leaders.map(p=>p.name).join(' and ')} finish level under your priorities.`:`Shot ${leaders[0].name} earns the highest total under your priorities.`,leaders.length===1?outcome(shotArt(leaders[0]),`Shot ${leaders[0].name}`):gallery(leaders.map(p=>fig(shotArt(p),`Shot ${p.name}`)),'walk-learning-shots'))
  ],caveat:'A score follows the priorities you set. It cannot judge every personal reason to prefer a photograph.'};
}
function recycling(d){
  const a=learningTrace.recycling(d),original=objectArt(+d.state.object,d.state.contamination),recognized=objectArt(a.match.index,0),needsCleaning=a.contamination>55;
  const decision=action=>stage(`<div class="walk-learning-decision">${fig(recognized,a.match.material)}<span aria-hidden="true">→</span><div><small>Policy ${esc(a.policy)}</small><strong>${esc(action)}</strong></div></div>`);
  return {steps:[
    step('Start with your object',`You chose a ${a.original.label.toLowerCase()} with ${a.contamination}% contamination.`,gallery([fig(original,a.original.label)],'walk-learning-object-focus')),
    step('Make a material guess','This toy matcher compares two supplied numbers with four labeled material examples.',gallery(a.samples.map((p,i)=>fig(objectArt(i,0),p.material,'',i===a.match.index)),'walk-learning-materials')),
    step('Apply the collection rule',`Policy ${a.policy} sends the guessed material, ${a.match.material.toLowerCase()}, to ${a.collection.toLowerCase()}.`,decision(a.collection)),
    step('Check whether cleaning comes first',needsCleaning?'Above 55% contamination, this example asks for cleaning before any collection decision.':'This object is at or below the cleaning limit, so the collection rule stands.',needsCleaning?pair(fig(original,`${a.contamination}% contamination`),fig(objectArt(+d.state.object,0),'Clean before sorting')):decision(a.action))
  ],caveat:'The materials and collection rules are invented teaching examples, not guidance for disposing of real waste.'};
}
function restore(d){
  const a=learningTrace['restore-photo'](d),candidates=a.ranked.filter(p=>p.w>.005),original=a.patterns[+d.state.kind],wrong=a.output.filter((v,i)=>v!==original[i]).length;
  return {steps:[
    step('Separate known squares from gaps','Hatching marks information the model cannot see; the unhatched squares are all it has.',gallery([fig(pixel(a.observed,12,12,{mask:a.mask}),`${a.known} visible squares`)])),
    step('Compare with familiar patterns','It checks eight stored patterns, comparing only the squares that are still visible.',gallery(a.patterns.map((p,i)=>fig(pixel(p,12,12,{mask:a.mask,ghost:true,marks:p.map((v,k)=>a.mask[k]&&v!==a.observed[k]?k:-1).filter(k=>k>=0)}),patternNames[i])),'walk-learning-pattern-library')),
    step('Keep every plausible repair',candidates.length===1?'Only one stored pattern fits well enough to offer here.':`${candidates.length} patterns still fit well enough, so the missing squares do not have a unique answer.`,gallery(candidates.map(p=>fig(pixel(a.patterns[p.i],12),patternNames[p.i])),candidates.length>4?'walk-learning-pattern-library':'')),
    step('Fill the gap cautiously',d.state.reveal?(wrong?`This ${patternNames[a.picked]} repair disagrees with the revealed original in ${wrong} squares.`:'This repair matches the revealed original; that does not guarantee every repair will be correct.'):`Your selected ${patternNames[a.picked]} fills the missing squares; every visible square stays unchanged.`,d.state.reveal?pair(fig(pixel(a.output,12),'Repair'),fig(pixel(original,12),'Revealed original')):pair(fig(pixel(a.observed,12,12,{mask:a.mask}),'What was visible'),fig(pixel(a.output,12),`${patternNames[a.picked]} repair`)))
  ],caveat:'These are eight stored shapes, not a trained photo model. A convincing repair can invent the wrong missing detail.'};
}
function noise(d){
  const a=learningTrace['image-noise'](d),most=a.weights.indexOf(Math.max(...a.weights));
  return {steps:[
    step('Look before this change',a.preview?'These are your starting pixels; we will walk through the first change.':`Your image is at step ${a.step}; here are the pixels just before that change.`,gallery([fig(pixel(a.before,12),`Step ${a.step-1}`)])),
    step('Compare with familiar shapes','It checks eight familiar shapes; shapes that better fit these pixels get more influence.',gallery(a.patterns.map((p,i)=>fig(pixel(p,12)+meter(a.weights[i]),patternNames[i],'',i===most)),'walk-learning-pattern-library')),
    step('Make a small change','It blends the possibilities, then moves each square a little toward that blend.',pair(fig(pixel(a.before,12),'Before'),fig(pixel(a.target,12),'Blended guide'))),
    step('Add noise and repeat','A little randomness is added; repeating this process gradually favors a familiar shape.',gallery([fig(pixel(a.after,12),`${a.preview?'Next: ':''}step ${a.step}`)]))
  ],caveat:'This uses eight stored shapes. Real diffusion models learn from many examples instead of comparing with a tiny shape library.'};
}
function upscale(d){
  const a=learningTrace.upscale(d),tiny=downsample(a.pattern),name=patternNames[a.kind],differences=a.low.filter((v,i)=>v!==tiny[i]).length,original=shapePatterns()[+d.state.kind],wrong=a.pattern.filter((v,i)=>v!==original[i]).length,revealed=d.state.reveal&&d.state.hasOriginal;
  return {steps:[
    step('Start with the tiny image','Your image contains only 36 squares, so some original detail is already missing.',gallery([fig(pixel(a.low,6),'Your small image') ])),
    step('Make the comparison fair','It shrinks each stored pattern to the same size before comparing it with your image.',pair(fig(pixel(a.pattern,12),`Stored ${name}`),fig(pixel(tiny,6),'Its tiny version'))),
    step('Find the closest tiny match',`Among eight stored patterns, ${name} has the most similar tiny version.`,pair(fig(pixel(a.low,6),'Your image'),fig(pixel(tiny,6),name,differences?`${differences} squares differ in shade`:'All 36 squares match'))),
    step('Borrow the missing detail',revealed?(wrong?`The borrowed ${name} differs from your revealed original in ${wrong} squares.`:'This guess matches the revealed original; a different input could make it borrow the wrong shape.'):`It borrows the larger ${name} example; the new sharp detail is a guess, not recovered evidence.`,revealed?pair(fig(pixel(a.pattern,12),'Borrowed detail'),fig(pixel(original,12),'Revealed original')):pair(fig(pixel(a.low,6),'Your small image'),fig(pixel(a.pattern,12),'Borrowed detail')))
  ],caveat:'More pixels do not guarantee more truth. This example borrows detail from one of eight stored shapes.'};
}

export const walkthroughs={'next-song':song,'photo-groups':photos,handwriting,spam,'similar-products':products,plant,'best-shot':bestShot,recycling,'restore-photo':restore,'image-noise':noise,upscale};
