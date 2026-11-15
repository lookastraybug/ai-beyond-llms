import {demo,range,select,btn,result,layout,svg,rect,circle,esc,pixels,note} from '../core.js';
import {clusters,nearest,naiveBayes,recognizeDigit,digitPatterns,clamp,mean,distance} from '../models.js';

export const learningLayout=(kind,controls,visual)=>layout(controls,visual).replace('class="demo-layout"',`class="demo-layout learning-instrument ${kind}"`);

function featureComparison(labels,input,match,inputName,matchName){
  return `<div class="feature-comparison"><div class="legend"><span><i></i>${esc(inputName)}</span><span class="secondary"><i></i>${esc(matchName)}</span></div>${labels.map((label,i)=>`<div class="feature-measure"><span>${esc(label)}</span><div class="feature-bars" role="img" aria-label="${esc(label)}: ${esc(inputName)} ${Math.round(input[i]*100)}, ${esc(matchName)} ${Math.round(match[i]*100)} out of 100"><i style="width:${input[i]*100}%"></i><i style="width:${match[i]*100}%"></i></div><span>${Math.round(input[i]*100)} / ${Math.round(match[i]*100)}</span></div>`).join('')}</div>`;
}

const tracks=[['Paper Lantern',[.95,.1,.25],'Acoustic, quiet'],['Night Circuit',[.1,.95,.85],'Electronic, energetic'],['Quiet Window',[.9,.2,.1],'Acoustic, very quiet'],['Soft Signal',[.25,.85,.35],'Electronic, gentle'],['Halfway Home',[.7,.4,.65],'Acoustic, lively'],['Morning Tide',[.8,.2,.8],'Acoustic, energetic'],['After Hours',[.1,.8,.15],'Electronic, quiet'],['Open Road',[.55,.55,.9],'Mixed, energetic']];
export function recommendation(liked,skipped=[]){
  const taste=[0,1,2].map(k=>liked.length?mean(liked.map(i=>tracks[i][1][k])):.5);
  const ranked=tracks.map(([name,features],i)=>({i,name,features,distance:distance(features,taste)})).filter(t=>!skipped.includes(t.i)&&!liked.includes(t.i)).sort((a,b)=>a.distance-b.distance);
  return {taste,ranked};
}
export function recommend(root,saved){
  return demo(root,{liked:[0],skipped:[],inspect:null},saved,s=>{
    const {taste,ranked}=recommendation(s.liked,s.skipped),next=ranked[0];
    return learningLayout('song-instrument',`<div class="track-choices">${tracks.slice(0,4).map(([name,,description],i)=>`<button class="track-like" data-action="like" data-value="${i}" data-key="like-${i}" aria-pressed="${s.liked.includes(i)}"><span class="track-disc" aria-hidden="true"><i></i></span><span><strong>${esc(name)}</strong><span>${description}</span></span><span>${s.liked.includes(i)?'Liked':'Like'}</span></button>`).join('')}</div>`,
      result(next?`Next: ${next.name}`:'No tracks left in the queue')+
      (next?featureComparison(['Acoustic','Electronic','Energy'],taste,next.features,'Your taste',next.name):'')+
      `<ol class="song-queue">${ranked.slice(0,3).map(t=>`<li><span>${esc(t.name)}</span>${btn('skip','Skip',`data-value="${t.i}" aria-label="Skip ${esc(t.name)}"`)}</li>`).join('')}</ol>`);
  },{like:(d,v)=>{const i=+v;d.update({liked:d.state.liked.includes(i)?d.state.liked.filter(x=>x!==i):[...d.state.liked,i],skipped:d.state.skipped.filter(x=>x!==i)});},skip:(d,v)=>d.update({skipped:[...d.state.skipped,+v]})},note('Content-based recommendation','Likes average three authored song features into a taste profile. Unplayed tracks are ranked by distance from it. The bars compare your taste with the next song, and the next three recommendations are listed. Skipping removes a track without changing the taste profile.','The songs and their features are fictional. This model matches three properties rather than understanding music. With no likes, every feature starts at 50.'));
}

const photoFeatures=[[.1,.18],[.16,.21],[.23,.15],[.2,.3],[.68,.17],[.76,.21],[.82,.13],[.73,.31],[.4,.75],[.5,.83],[.57,.74],[.44,.65]];
export const photoThreshold=similarity=>(100-similarity)/100*.8+.03;
export function photoGroups(points,similarity){return clusters(points,photoThreshold(similarity));}
export function landscape(feature,i){const [a,b]=feature,y=56-b*20;return svg(`<rect x="8" y="8" width="144" height="84" stroke="#b9c2e7"/><circle cx="${30+a*90}" cy="24" r="${5+b*8}" fill="currentColor" fill-opacity=".2"/><path d="M9 89L43 ${y}L65 72L105 ${y-18}L151 89Z" fill="currentColor" fill-opacity="${.12+a*.3}"/><path d="M9 89L43 ${y}L51 ${y+13}L58 ${y+6}" stroke-opacity=".4"/>`,`Photo ${i+1}`,'0 0 160 100');}
export function photos(root,saved){
  return demo(root,{similarity:72,points:photoFeatures,selected:3,horizontal:20,vertical:30},saved,s=>{
    const groups=photoGroups(s.points,s.similarity);
    return learningLayout('photo-instrument',range('similarity','Similarity needed to group',s.similarity,0,100,1,'%'),result(`${groups.length} ${groups.length===1?'group':'groups'}`)+`<div class="photo-groups">${groups.map(g=>`<div class="photo-group">${g.map(n=>`<figure>${landscape(s.points[n],n)}</figure>`).join('')}</div>`).join('')}</div>`);
  },{},note('Clustering by feature distance','Each illustrated photo has two authored features controlling sun position, shading, sun size, and mountain height. Photos closer than the chosen threshold are connected. Connected photos form a group, without anyone supplying category names.','The features are supplied directly rather than learned from real images. A chain of similar neighbors can group pictures that do not directly resemble one another.'));
}

function digitCandidate(match,input,best){const picture=svg(match.features.map((v,i)=>rect(i%5+.1,Math.floor(i/5)+.1,.8,.8,`fill="currentColor" fill-opacity="${v?1:.07}" stroke="none"`)+(v!==input[i]?rect(i%5+.02,Math.floor(i/5)+.02,.96,.96,'stroke-width=".08" stroke-dasharray=".12 .12"'):'')).join(''),`Stored digit ${match.label}; ${Math.round(match.distance**2)} pixels differ`,'0 0 5 7');return `<figure class="candidate ${best?'nearest':''}">${picture}<figcaption>${match.label}<span>${Math.round(match.distance**2)} pixels differ</span></figcaption></figure>`;}
export function handwriting(root,saved){
  return demo(root,{pixels:[...digitPatterns[2]],ink:1},saved,s=>{
    const matches=recognizeDigit(s.pixels),empty=!s.pixels.some(Boolean),tie=Math.round(matches[0].distance**2)===Math.round(matches[1].distance**2);
    return learningLayout('digit-instrument',`<div class="buttons">${btn('tool','Draw',`data-value="1" aria-pressed="${s.ink===1}"`)}${btn('tool','Erase',`data-value="0" aria-pressed="${s.ink===0}"`)}${btn('clear','Clear')}</div><div class="grid-board pixel-board paint-board" style="grid-template-columns:repeat(5,1fr)" data-paint="pixel" role="group" aria-label="Paint a digit. Choose Draw or Erase.">${s.pixels.map((v,i)=>`<button class="cell ${v?'on':''}" data-paint="pixel" data-action="pixel" data-value="${i}" data-key="pixel-${i}" aria-label="Pixel row ${Math.floor(i/5)+1}, column ${i%5+1}" aria-pressed="${!!v}"></button>`).join('')}</div>`,result(empty?'Draw a number':tie?`${matches[0].label} and ${matches[1].label} tie`:`Closest: ${matches[0].label}`)+(empty?'':`<div class="candidate-grid">${matches.map(m=>digitCandidate(m,s.pixels,m.distance===matches[0].distance)).join('')}</div>`));
  },{pixel:(d,v)=>d.update({pixels:d.state.pixels.map((p,i)=>i===+v?d.state.ink:p)}),tool:(d,v)=>d.update({ink:+v}),clear:d=>d.update({pixels:Array(35).fill(0)})},note('Nearest-neighbor classification','The drawing is compared with ten stored digit templates. Each differing pixel adds one disagreement. The three closest templates are shown; dotted outlines mark the pixels that disagree. Fewer differences means a closer match.','This model knows only one authored shape for each digit. A drawing unlike every template can still receive a familiar label. A close match does not establish what the writer intended.'));
}

const training=[{text:'project meeting tomorrow at lunch',label:'Keep'},{text:'your receipt for the order',label:'Keep'},{text:'hello can we meet on friday',label:'Keep'},{text:'claim your free cash prize now',label:'Spam'},{text:'win cash free offer click now',label:'Spam'},{text:'urgent prize offer claim today',label:'Spam'}];
export function spamPrediction(text,extra=[]){return naiveBayes([...training,...extra],text);}
export function spam(root,saved){
  return demo(root,{text:'free lunch',trainingText:'free lunch with the project team',extra:[]},saved,s=>{
    const model=spamPrediction(s.text,s.extra),words=[...new Map(model.words.map(w=>[w.word,w])).values()].slice(0,6),max=Math.max(1,...words.flatMap(w=>[w.keep,w.spam]));
    return learningLayout('spam-instrument',`<label class="control"><span>Message</span><textarea data-param="text" data-key="message" spellcheck="false">${esc(s.text)}</textarea></label><div class="buttons">${btn('label','Teach: keep',`data-value="Keep" ${s.text.trim()?'':'disabled'}`)}${btn('label','Teach: spam',`data-value="Spam" ${s.text.trim()?'':'disabled'}`)}</div>`,result(s.text.trim()?`Prediction: ${model.label}`:'Enter a message')+`<div class="word-evidence"><div class="legend"><span><i></i>Kept examples</span><span class="secondary"><i></i>Spam examples</span></div>${words.map(w=>`<div class="feature-measure"><strong>${esc(w.word)}</strong><div class="feature-bars" role="img" aria-label="${esc(w.word)} occurs ${w.keep} times in kept examples and ${w.spam} times in spam examples"><i style="width:${w.keep/max*100}%"></i><i style="width:${w.spam/max*100}%"></i></div><span>${w.keep} / ${w.spam}</span></div>`).join('')}</div>`);
  },{label:(d,v)=>d.update({extra:[...d.state.extra,{text:d.state.text,label:v}].slice(-40),trainingText:d.state.text})},note('Multinomial Naive Bayes','Six seed messages supply word counts for Keep and Spam. Teaching adds the current message with the label you choose. The model combines the words’ statistical evidence to predict a category. Edit the message afterward to see whether the learned word patterns transfer.','The dataset is tiny and word order is ignored. Wrong or repeated labels can overpower the initial examples. A word-count classifier does not understand the sender’s intent. Text stays on this page.'));
}

const productSamples=Array.from({length:12},(_,i)=>({label:['Pebble','Arc','Loop','Fold','Wave','Oval','Cube','Bowl','Ring','Shell','Plate','Curve'][i],features:[(i*7%13)/12,(i*5%11)/10]}));
export function productArt(f){const [tone,round]=f,bottom=55+round*24;return svg(`<path d="M20 30Q80 12 140 30L${126-round*17} ${bottom}Q80 ${bottom+20*round} ${34+round*17} ${bottom}Z" fill="currentColor" fill-opacity="${.06+tone*.5}"/><ellipse cx="80" cy="30" rx="60" ry="13" fill="var(--paper)"/><path d="M28 30Q80 10 132 30" stroke-opacity=".35"/><path d="M${60-round*10} ${bottom+6}H${100+round*10}" stroke-width="2"/>`,'Bowl design with adjustable tone and roundness','0 0 160 110');}
export const productWeights=priority=>priority==='tone'?[1,.08]:priority==='shape'?[.08,1]:[1,1];
export function productMatches(tone,roundness,priority='both'){
  const weights=productWeights(priority),scale=f=>f.map((v,i)=>v*Math.sqrt(weights[i]));
  return nearest(scale([tone/100,roundness/100]),productSamples.map(p=>({...p,original:p.features,features:scale(p.features)})),4);
}
export function products(root,saved){
  return demo(root,{tone:50,roundness:70,priority:'both'},saved,s=>{
    const matches=productMatches(s.tone,s.roundness,s.priority);
    return learningLayout('product-instrument',productArt([s.tone/100,s.roundness/100])+range('tone','Tone',Number(s.tone.toFixed(1)),0,100,.1)+range('roundness','Roundness',Number(s.roundness.toFixed(1)),0,100,.1),result(`Closest: ${matches[0].label}`)+`<div class="product-matches">${matches.slice(0,3).map((p,i)=>`<button class="sample-tile ${i===0?'nearest':''}" data-action="query" data-value="${p.index}" data-key="query-${p.index}" aria-label="Search from ${p.label}">${productArt(p.original)}<strong>${p.label}</strong><span>${p.distance.toFixed(2)} away</span></button>`).join('')}</div>`);
  },{query:(d,v)=>{const f=productSamples[+v].features;d.update({tone:f[0]*100,roundness:f[1]*100});}},note('Nearest-neighbor visual search','The bowl and stored designs share two authored features: tone and roundness. Distance combines the differences. The three closest designs are shown; selecting a result uses it as the next query. Zero distance means an exact feature match.','These are illustrated bowls, not photos processed by a learned vision model. Visual similarity does not establish similar material, price, function, or quality.'));
}

const leaves=[{label:'Basil-like',features:[.75,.05]},{label:'Fern-like',features:[.2,.9]},{label:'Oak-like',features:[.65,.7]},{label:'Willow-like',features:[.12,.1]}];
export function leafArt(round,lobes){const width=20+round*43,points=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,wave=1+Math.sin(a*12)*lobes*.22;points.push([80+Math.sin(a)*width*wave,46-Math.cos(a)*38]);}return svg(`<path d="M${points.map(p=>p.join(' ')).join('L')}Z" fill="currentColor" fill-opacity=".12"/><path d="M80 90V14"/>${[-1,1].map(dir=>[25,40,55].map(y=>`<path d="M80 ${y+8}L${80+dir*width*.65} ${y}" stroke-opacity=".5"/>`).join('')).join('')}`,'Illustrated leaf shape','0 0 160 100');}
export const leafLimits={distance:.38,gap:.025};
export function leafAssessment(roundness,lobes){const matches=nearest([roundness/100,lobes/100],leaves,4);return{matches,unfamiliar:matches[0].distance>leafLimits.distance,ambiguous:matches[1].distance-matches[0].distance<leafLimits.gap};}
export function plant(root,saved){
  return demo(root,{roundness:75,lobes:5,refuse:true},saved,s=>{
    const {matches,unfamiliar,ambiguous}=leafAssessment(s.roundness,s.lobes);
    return learningLayout('leaf-instrument',leafArt(s.roundness/100,s.lobes/100)+range('roundness','Leaf width',s.roundness,0,100,.5)+range('lobes','Lobed edge',s.lobes,0,100,.5),result(s.refuse&&(unfamiliar||ambiguous)?'Not sure':matches[0].label)+`<div class="leaf-examples">${matches.slice(0,2).map((m,i)=>`<button class="sample-tile ${i===0&&!unfamiliar&&!ambiguous?'nearest':''}" data-action="sample" data-value="${m.index}" data-key="leaf-${m.index}" aria-label="Use ${m.label} example">${leafArt(...m.features)}<strong>${m.label}</strong><span>${m.distance.toFixed(2)} away</span></button>`).join('')}</div>`);
  },{sample:(d,v)=>d.update({roundness:leaves[+v].features[0]*100,lobes:leaves[+v].features[1]*100})},note('Classification with an uncertainty rule','Width and edge shape are compared with four labeled examples. The nearest two are shown. The model says “not sure” if the nearest distance exceeds 0.38 or the best two distances are within 0.025. These thresholds are authored teaching rules.','The drawings illustrate shape matching, not botanical identification. A nearest familiar label need not be a good answer. These distances are not calibrated confidence probabilities.'));
}

const shots=[{name:'A',sharp:1,light:.4,eyes:.2},{name:'B',sharp:.55,light:.9,eyes:1},{name:'C',sharp:.8,light:.7,eyes:.8},{name:'D',sharp:.4,light:1,eyes:.5}];
export function shotArt(p){return svg(`<rect x="10" y="8" width="140" height="84" fill="currentColor" fill-opacity="${.06+(1-p.light)*.2}"/><g opacity="${.35+p.sharp*.65}" stroke-width="${1+(1-p.sharp)*2}"><circle cx="80" cy="40" r="20"/><path d="M48 82Q80 48 112 82"/><path d="M69 37h5M86 37h5M73 50Q80 ${50+p.eyes*5} 87 50"/>${p.eyes>.6?'<circle cx="72" cy="37" r="2"/><circle cx="88" cy="37" r="2"/>':''}</g>`,'Illustrated photo with authored sharpness, exposure, and expression','0 0 160 100');}
export function rankShots(sharpness,light,expression){return shots.map(p=>{const parts=[p.sharp*sharpness,p.light*light,p.eyes*expression];return{...p,parts,score:parts.reduce((a,b)=>a+b,0)};}).sort((a,b)=>b.score-a.score);}
export function bestShot(root,saved){
  return demo(root,{sharpness:60,light:40,expression:50,favorite:null},saved,s=>{
    const list=rankShots(s.sharpness,s.light,s.expression),total=s.sharpness+s.light+s.expression,tied=list[0].score===list[1].score;
    return learningLayout('shot-instrument',range('sharpness','Sharpness',s.sharpness,0,100)+range('light','Exposure',s.light,0,100)+range('expression','Expression',s.expression,0,100),result(!total?'Every shot is tied':tied?`Shots ${list[0].name} and ${list[1].name} tie`:`Best shot: ${list[0].name}`)+`<div class="shot-ranking">${list.map(p=>`<figure class="shot-row ${total&&p.score===list[0].score?'nearest':''}">${shotArt(p)}<figcaption><strong>Shot ${p.name}</strong><div class="shot-score" role="img" aria-label="${p.parts.map((n,i)=>`${['Sharpness','Exposure','Expression'][i]} contributes ${n.toFixed(1)} points`).join(', ')}">${p.parts.map(n=>`<i style="width:${total?n/total*100:0}%"></i>`).join('')}</div></figcaption><span>${p.score.toFixed(1)}</span></figure>`).join('')}</div><div class="score-key"><span>Sharpness</span><span>Exposure</span><span>Expression</span></div>`);
  },{},note('Weighted quality ranking','The sliders set how much sharpness, exposure, and expression matter. Each illustrated shot has an authored value for those three qualities. The model multiplies each quality by its weight, adds the contributions, and ranks the totals. Each bar shows those three contributions on the same scale.','The same pictures can produce a different winner when priorities change. These scores do not measure every reason someone might prefer a photograph, and the features are authored rather than learned from photos.'));
}

const objects=[{label:'Glass bottle',features:[.9,.1],material:'Glass'},{label:'Plastic tub',features:[.5,.25],material:'Plastic'},{label:'Paper box',features:[.1,.9],material:'Paper'},{label:'Coated cup',features:[.25,.65],material:'Mixed'}];
const policies={A:{Glass:'Glass collection',Plastic:'Mixed recycling',Paper:'Paper collection',Mixed:'General waste'},B:{Glass:'Drop-off collection',Plastic:'General waste',Paper:'Paper collection',Mixed:'General waste'}};
export function objectArt(index,contamination){const outlines=['M62 8H98V23L108 39V91Q80 100 52 91V39L62 23Z','M35 29H125L117 87Q80 97 43 87ZM30 23H130V31H30Z','M24 31L80 12L136 31V83L80 102L24 83ZM80 50V102M24 31L80 50L136 31','M45 24H115L104 91Q80 98 56 91ZM40 20H120V27H40Z'];return svg(`<path d="${outlines[index]}" fill="currentColor" fill-opacity=".1"/>${Array.from({length:Math.floor(contamination/6)},(_,i)=>circle(60+(i*17%43),42+(i*13%40),2+(i%3),'fill="currentColor" fill-opacity=".35" stroke="none"')).join('')}`,objects[index].label,index===0?'42 0 76 110':'16 0 128 110');}
export function recyclingDecision(object,policy,contamination){const original=objects[+object],features=[clamp(original.features[0]+contamination*.003),clamp(original.features[1]-contamination*.003)],match=nearest(features,objects,1)[0],collection=policies[policy][match.material],action=contamination>55?'Clean before sorting':collection;return{original,features,match,collection,action};}
export function recycling(root,saved){
  return demo(root,{object:'0',policy:'A',contamination:0},saved,s=>{
    const {match,action}=recyclingDecision(s.object,s.policy,s.contamination);
    return learningLayout('sorting-instrument',select('object','Object',objects.map((o,i)=>[i,o.label]),s.object)+range('contamination','Contamination',s.contamination,0,100,1,'%')+select('policy','Collection policy',[['A','Policy A'],['B','Policy B']],s.policy),`<div class="sorting-result">${objectArt(+s.object,s.contamination)}<div class="decision-flow"><div><span>Recognized material</span><strong>${match.material}</strong></div><span aria-hidden="true">↓</span><div><span>Action</span><strong>${action}</strong></div></div></div>`);
  },{},note('Recognition followed by rules','A classifier matches two synthetic features to a material example. A separate policy maps that estimated material to an action. Contamination shifts the features; above 55%, a cleaning rule overrides the normal collection action. Changing only the policy leaves recognition unchanged.','The materials, features, and policies are teaching examples, not local recycling guidance. A wrong recognition can lead to a wrong action even when the policy is applied correctly.'));
}

export {training as spamSeedExamples,productSamples as visualSearchExamples};
