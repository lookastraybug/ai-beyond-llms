import { svg, label, arrow, inkPixels, number, esc, focusRing } from './shared.js';
import { random, gaussian, mean, sum, nearest, clamp } from '../models.js';
import { sound, noiseMix, averagedFeatures, forecastModel, forecastEvidence, purchaseEvidence, leakEvidence } from '../demos/signals.js';
import { trackPositions, segmentation, parkingEvidence, poseEvidence } from '../demos/vision.js';
import { alignFrames } from './audio-alignment.js';

const step=(title,text,visual)=>({title,text,visual});
const wrap=content=>`<div class="walk-sv">${content}</div>`;
const note=text=>`<div class="walk-sv-note">${esc(text)}</div>`;
const result=text=>`<div class="walk-sv-result">${esc(text)}</div>`;
const dot=(x,y,r=4,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
const plot=(values,x,y,w,h,min=0,max=Math.max(1,...values))=>`<path d="${values.map((v,i)=>`${i?'L':'M'}${x+i*w/Math.max(1,values.length-1)} ${y+h-(v-min)*h/Math.max(.001,max-min)}`).join(' ')}"/>`;
const picture=(body,description,viewBox='0 0 400 220')=>svg(body,description,viewBox);
function wave(samples,x=16,y=110,w=368,h=70,amplitude=1) {
  const count=110,stride=Math.max(1,Math.floor(samples.length/count));
  return `<path d="M${x} ${y}h${w}" opacity=".15"/>`+Array.from({length:count},(_,i)=>{
    let low=0,high=0;for(let k=i*stride;k<Math.min(samples.length,(i+1)*stride);k++){low=Math.min(low,samples[k]);high=Math.max(high,samples[k]);}
    return `<path d="M${x+i*w/(count-1)} ${y-high/amplitude*h}V${y-low/amplitude*h}"/>`;
  }).join('');
}
const loading=d=>wrap(`<div class="walk-sv-loading">${esc(d.state?.error||'Loading the recording…')}</div>`);
const patterns=(values,x,y,w,h,opacity=1,ceiling=null)=>{
  const max=ceiling??Math.max(1,...values),gap=4,bw=(w-gap*(values.length-1))/values.length;
  return `<g opacity="${opacity}">${values.map((v,i)=>`<rect x="${x+i*(bw+gap)}" y="${y+h-v/max*h}" width="${bw}" height="${Math.max(.7,v/max*h)}" fill="currentColor" stroke="none"/>`).join('')}</g>`;
};
function voice(d) {
  const s=d.state,ready=!!d.signals?.clean&&!!d.filter?.gains,blank=loading(d);
  let noisy,reference,kept,comparison;
  if(ready){
    const {clean,noisy:input,processed}=d.signals;let amplitude=1;for(const v of input)amplitude=Math.max(amplitude,Math.abs(v));
    noisy=wrap(picture(wave(input,16,110,368,75,amplitude),'The actual noisy voice recording')+note(`${s.noise}% added noise`));
    const noise=Float32Array.from(input,(v,i)=>v-clean[i]);
    reference=wrap(picture(label(16,28,'Known voice',{size:18})+wave(clean,16,74,368,32,amplitude)+label(16,136,'Added noise',{size:18})+wave(noise,16,180,368,32,amplitude),'The clean reference and the actual added noise'));
    const gains=d.filter?.gains??[],groups=Array.from({length:16},(_,i)=>mean(gains.slice(i*8,(i+1)*8)));
    kept=wrap(picture(patterns(groups,22,35,356,145)+label(22,24,'Keep more ↑',{size:18})+label(22,210,'Lower sounds',{size:18})+label(378,210,'Higher sounds',{size:18,anchor:'end'}),'Actual amounts kept, from lower sounds on the left to higher sounds on the right'));
    comparison=wrap(picture(label(16,28,'Before',{size:18})+wave(input,16,76,368,33,amplitude)+label(16,137,'After',{size:18})+wave(processed,16,182,368,33,amplitude),'The same noisy voice before and after filtering'));
  }
  return {steps:[
    step('Start with the noisy voice',`This is the selected voice with ${s.noise}% added noise; the useful voice and unwanted sound overlap.`,noisy??blank),
    step('Use a clean reference','This example already knows the clean voice and added noise, giving it clues that ordinary recordings would not provide.',reference??blank),
    step('Turn down unwanted sound','The filter keeps more of voice-like parts and reduces noisier parts; taller bars show where more sound survives.',kept??blank),
    step('Compare the changed recording','The result has less noise, but some quiet speech can disappear too; compare both versions on the front.',comparison??blank)
  ],caveat:'This is a filter using a clean reference, not a neural model cleaning an unknown recording.'};
}
let soundRefs;
function soundAlert(d) {
  soundRefs??=['bell','knock','wind'].map(label=>({label,features:averagedFeatures(sound(label))}));
  const names={bell:'Doorbell',knock:'Knock',wind:'Wind'},s=d.state,samples=d.signal??noiseMix(sound(s.sound),s.noise/600),features=d.soundFeatures??averagedFeatures(samples),ranked=d.ranked??nearest(features,soundRefs,3),best=names[ranked[0].label];
  const commonScale=Math.max(1,...features,...soundRefs.flatMap(r=>r.features));
  const comparison=label(10,24,'Your sound',{size:18})+patterns(features,138,2,250,26,1,commonScale)+soundRefs.map((r,i)=>label(10,81+i*60,names[r.label],{size:18,muted:true})+patterns(r.features,138,57+i*60,250,26,.4,commonScale)).join('');
  const max=Math.max(...ranked.map(r=>r.distance),.01),bars=ranked.map((r,i)=>label(10,42+i*65,names[r.label],{size:19})+`<path d="M135 ${35+i*65}H385" opacity=".1" stroke-width="10"/><path d="M135 ${35+i*65}h${Math.max(2,r.distance/max*250)}" opacity="${i?.3:1}" stroke-width="10"/>`).join('');
  return {steps:[
    step('Start with this sound',`The input is the ${names[s.sound].toLowerCase()} recording with ${s.noise}% added noise, exactly as on the front.`,wrap(picture(wave(samples),'The current sound recording'))),
    step('Compare familiar sound patterns','It summarizes the sound into a pattern, then compares it with stored doorbell, knock, and wind examples.',wrap(picture(comparison,'Measured sound patterns for the current recording and the three known sounds'))),
    step('Choose the closest stored sound',`The shortest comparison bar marks the closest stored sound; ${best.toLowerCase()} becomes the alert.`,wrap(picture(bars,'Actual distances from the recording to the stored examples')+result(best)))
  ],caveat:'Only these three sounds are known. Unfamiliar or noisy recordings still receive one of these labels.'};
}
function anomaly(d) {
  const s=d.state,a=purchaseEvidence(s.amount,s.hour,s.threshold??.22),x=p=>24+p[0]*352,y=p=>190-p[1]*155;
  const field=a.samples.map(p=>dot(x(p),y(p),3,'fill="currentColor" opacity=".25" stroke="none"')).join('')+dot(x(a.q),y(a.q),7,'fill="currentColor"')+label(24,216,'Smaller purchases',{size:18})+label(376,216,'Larger purchases',{size:18,anchor:'end'});
  const links=a.neighbors.map(n=>`<path d="M${x(a.q)} ${y(a.q)}L${x(n.features)} ${y(n.features)}" opacity=".5"/>`+dot(x(n.features),y(n.features),6)).join('');
  const max=Math.max(a.score*1.15,(s.threshold??.22)*1.8),boundary=24+(s.threshold??.22)/max*352,position=24+a.score/max*352;
  const gauge=`<path d="M24 105H376" opacity=".18" stroke-width="12"/><path d="M${boundary} 72V138" stroke-dasharray="3 4"/>${dot(position,105,10,'fill="currentColor"')}`+label(24,165,'Familiar',{size:19})+label(376,165,'Unusual',{size:19,anchor:'end'});
  return {steps:[
    step('Place this purchase in context',`The blue point is your ${s.amount}-unit purchase at ${s.hour}:00; the faded points are earlier example purchases.`,wrap(picture(field,'Current purchase among the synthetic purchase history'))),
    step('Find five nearby purchases','The model compares this purchase with the five past purchases closest in amount and time.',wrap(picture(field+links,'The five actual nearest purchases connected to the current purchase'))),
    step('Check how different it looks',a.flagged?'It sits far enough from its neighbors to flag as unusual; that does not prove anything dishonest happened.':'It sits close enough to familiar purchases to avoid a flag; resemblance alone does not prove a purchase is safe.',wrap(picture(gauge,'The actual average distance compared with the anomaly boundary')+result(a.flagged?'Unusual pattern':'Fits the usual pattern')))
  ],caveat:'The history is synthetic. This detects difference, not fraud or intent.'};
}
// Reproduce the exact generated observations used by forecastModel, so the training picture shows real examples.
export function forecastTraining(kind) {
  const rng=random(15),rows=[],targets=[];
  for(let i=0;i<90;i++){const a=rng(),b=rng(),c=rng();rows.push([1,a,b,c]);const target=kind==='arrival'?8+35*a+19*b+9*c:kind==='electricity'?3+13*a+9*b+4*c:10+50*a+20*b-12*c;targets.push(target+gaussian(rng)*(kind==='arrival'?2:kind==='electricity'?1:4));}
  return {rows,targets};
}
function forecast(kind,d) {
  const s=d.state,model=forecastModel(kind),a=forecastEvidence(kind,s,model),training=forecastTraining(kind);
  const inputs=kind==='arrival'?[[`${s.distance} km`,'Journey'],[`${s.traffic}%`,'Traffic'],[`${s.hour}:00`,'Departure']]:kind==='electricity'?[[`${s.recent} kWh`,'Recent use'],[`${s.temperature}°C`,'Temperature'],[String(s.weekend)==='true'?'Weekend':'Weekday','Day']]:[[`${s.hour}:00`,'Visit'],[s.day==='weekend'?'Weekend':'Weekday','Day'],[`${s.weather}%`,'Rain chance']];
  const inputVisual=wrap(`<div class="walk-sv-inputs">${inputs.map(([v,l])=>`<div><strong>${esc(v)}</strong><span>${esc(l)}</span></div>`).join('')}</div>`);
  const range=Math.max(...training.targets)*1.08,points=training.rows.map((r,i)=>dot(30+r[1]*340,190-training.targets[i]/range*160,3,'fill="currentColor" opacity=".35" stroke="none"')).join('');
  const b=mean(training.rows.map(r=>r[2])),c=mean(training.rows.map(r=>r[3])),lineValues=Array.from({length:30},(_,i)=>model.predict([1,i/29,b,c]));
  const edge=kind==='arrival'?['Shorter trips','Longer trips']:kind==='electricity'?['Less recent use','More recent use']:['Quieter times','Busier times'];
  const learned=points+`<g stroke-width="2.5">${plot(lineValues,30,30,340,160,0,range)}</g>`+label(30,216,edge[0],{size:18})+label(370,216,edge[1],{size:18,anchor:'end'});
  const max=Math.max(...a.values,1),chosen=clamp(a.selected,0,a.values.length-1),cx=24+chosen/Math.max(1,a.values.length-1)*352,cy=165-a.values[chosen]/max*125;
  const prediction=plot(a.values,24,40,352,125,0,max)+`<path d="M${cx} ${cy}V175" opacity=".4" stroke-dasharray="3 4"/>`+dot(cx,cy,6,'fill="currentColor"')+label(24,207,a.labels[0],{size:18})+label(376,207,a.labels[1],{size:18,anchor:'end'});
  const output=kind==='arrival'?`${Math.round(a.chosen)} minutes`:kind==='electricity'?`${number(a.chosen,1)} kWh tomorrow`:`About ${Math.round(a.chosen)} visitors`;
  const trainingText=kind==='arrival'?'It learned from 90 generated journeys; the line shows how longer trips tend to take more time.':kind==='electricity'?'It learned from 90 generated days; the line shows how higher recent use relates to higher future use.':'It learned from 90 generated visits; the line shows how busier times tend to attract more visitors.';
  return {steps:[
    step('Read the current conditions','These are the same three settings from the front; only this information is available for the prediction.',inputVisual),
    step('Learn from earlier examples',trainingText,wrap(picture(learned,'The actual ninety training examples and the fitted relationship at average other conditions'))),
    step('Apply the learned pattern',`It combines all three conditions using the learned relationship and returns ${output.toLowerCase()}.`,wrap(picture(prediction,'The same forecast curve and selected prediction shown in the example')+result(output)))
  ],caveat:'These examples and relationships are generated. Unexpected events absent from the inputs cannot change the estimate.'};
}
function leak(d) {
  const a=leakEvidence(d.state.flow,d.state.duration),max=Math.max(...a.values,.8),scoreMax=Math.max(...a.scores,1.9),capped=a.values.map(v=>Math.min(v,.65));
  const reading=plot(a.values,24,30,352,155,0,max),limited=`<g opacity=".22">${reading}</g>`+plot(capped,24,30,352,155,0,max);
  const boundaryY=185-1.6/scoreMax*155,score=plot(a.scores,24,30,352,155,0,scoreMax)+`<path d="M24 ${boundaryY}H376" stroke-dasharray="3 4" opacity=".4"/>`+label(376,Math.max(20,boundaryY-10),'Alert level',{size:18,anchor:'end'});
  const chosen=a.first<0?a.scores.length-1:a.first,final=score+dot(24+chosen/47*352,185-a.scores[chosen]/scoreMax*155,7,'fill="currentColor"');
  return {steps:[
    step('Watch the water readings',`The same trace includes ${number(d.state.flow,2)} liters per minute of extra flow for ${d.state.duration} hours.`,wrap(picture(reading,'The current water-flow trace')+note('Earlier → now'))),
    step('Limit each burst’s influence','Each reading has a maximum influence, so one short burst cannot overwhelm the detector.',wrap(picture(limited,'The original readings faded behind their capped contributions')+note('Faded: measured flow · Blue: amount considered'))),
    step('Let small changes add up','Extra flow adds evidence hour after hour; lower readings reduce it, without letting the running amount fall below zero.',wrap(picture(score,'Actual accumulated evidence with the detector alert level'))),
    step('Decide whether to alert',a.flagged?'The accumulated change crosses the alert level, so the detector reports a persistent change.':'The accumulated change stays below the alert level, so this detector does not raise an alert.',wrap(picture(final,'The actual alert crossing or last evidence value')+result(a.flagged?'Persistent change':'No alert')))
  ],caveat:'The readings and rules are synthetic. A persistent change is not proof that a pipe is leaking.'};
}

function captions(d) {
  const ready=!!d.wordFeatures?.length&&!!d.ranked?.length&&!!d.templates,blank=loading(d),s=d.state;
  let input,pattern,alignment,answer,guess='a familiar word';
  if(ready){
    guess=d.ranked[0].label;
    const query=d.wordFeatures,reference=d.templates.find(t=>t.label===guess).features,cols=48,max=Math.max(...query.flat(),...reference.flat(),1);
    const heat=frames=>Array.from({length:cols*8},(_,i)=>frames[Math.round(i%cols/(cols-1)*(frames.length-1))][Math.floor(i/cols)]/max);
    const path=alignFrames(query,reference).path,joins=path.filter((_,i)=>i%Math.max(1,Math.floor(path.length/11))===0).map(([a,b])=>`<path d="M${56+a/Math.max(1,query.length-1)*288} 84L${56+b/Math.max(1,reference.length-1)*288} 150" opacity=".3"/>`).join('');
    input=wrap(picture(wave(d.signal),'The current changed word recording')+note(`${s.noise}% added noise · ${s.speed}× speed`));
    pattern=wrap(picture(inkPixels(heat(query),cols,8,56,86,6)+arrow(56,166,344,166)+label(200,205,'Sound changes over time',{size:19,anchor:'middle'}),'The actual short-window sound pattern used by the word matcher'));
    alignment=wrap(picture(label(56,25,'Your recording',{size:18})+inkPixels(heat(query),cols,8,56,36,6)+joins+inkPixels(heat(reference),cols,8,56,150,6)+label(56,224,`Stored “${guess}”`,{size:18}),'The actual best alignment between the current recording and the closest stored word','0 0 400 235'));
    answer=wrap(result(`“${guess}”`)+`<div class="walk-sv-vocabulary">${['hello','open','stop','yes'].map(word=>`<span class="${word===guess?'is-chosen':''}">${word}</span>`).join('')}</div>`);
  }
  return {steps:[
    step('Start with this spoken word','The selected recording is changed by your noise and speed settings; the matcher only receives that resulting sound.',input??blank),
    step('Turn sound into a pattern','It summarizes short moments of sound, making a changing pattern that can be compared with the stored recordings.',pattern??blank),
    step('Line up similar sounds','It stretches the timing to line up similar sounds, so a faster or slower recording can still match.',alignment??blank),
    step('Choose a word it knows',`The closest stored match is “${guess}”; it must choose one of these four words, even when the sound is unclear.`,answer??blank)
  ],caveat:'These four synthetic recordings share one voice. This matcher cannot transcribe new sentences or identify an unknown word.'};
}
function separate(d) {
  const ready=!!d.stems&&!!d.signal,blank=loading(d),keys=['bass','lead','drums'],active=keys.filter(k=>d.state[k]);
  let mixture,parts,combined;
  if(ready){
    mixture=wrap(picture(wave(d.signal,16,110,368,75,.65),'The exact mix of currently enabled music tracks')+note(active.length?active.join(' + '):'All tracks muted'));
    parts=wrap(picture(keys.map((k,i)=>`<g opacity="${d.state[k]?1:.25}">${label(16,23+i*74,k[0].toUpperCase()+k.slice(1),{size:18})}${wave(d.stems[k],94,38+i*74,290,24,.65)}</g>`).join(''),'The three generated tracks already known to this player'));
    const top=keys.map((k,i)=>`<g opacity="${d.state[k]?1:.15}">${wave(d.stems[k],16+i*130,52,108,32,.65)}</g>`).join('');
    combined=wrap(picture(top+arrow(200,96,200,125)+wave(d.signal,16,177,368,37,.65),'Enabled tracks add together into the exact current mixed waveform')+note(active.length?`${active.length} enabled ${active.length===1?'track':'tracks'}`:'No enabled tracks → silence'));
  }
  return {steps:[
    step('Start with the current mix',active.length?'The enabled sounds add together into one recording; their contributions overlap instead of occupying separate sections.':'All three tracks are muted, so the current mix is silence.',mixture??blank),
    step('Reveal the already-known parts','This example already has the separate bass, lead, and drum tracks; it does not discover them from the mix.',parts??blank),
    step('Combine only the enabled tracks','Only enabled tracks enter the mix. Real models must first estimate the separate parts of an unfamiliar recording.',combined??blank)
  ],caveat:'This illustrates source separation with known generated tracks. It does not run a trained model on an unknown song.'};
}
function person(x,y,opacity=1){return `<g opacity="${opacity}">${dot(x,y,10)}<path d="M${x} ${y+10}v44m0-30-15 19m15-19 15 19m-15 11-15 29m15-29 15 29"/></g>`;}
function tracking(d) {
  const s=d.state,frame=clamp(Math.round(s.frame),0,40),frames=trackPositions(s.noise,s.hidden),a=frames[frame],previous=frame?frames[frame-1].x:45;
  const x=v=>16+v/500*368,wall=s.hidden?`<rect x="${x(185)}" y="45" width="${x(242)-x(185)}" height="140" fill="currentColor" fill-opacity=".13" stroke="none"/>`:'';
  const floor='<path d="M16 190H384" opacity=".2"/>';
  const predict=person(x(previous),78,.25)+`<rect x="${x(a.predicted)-19}" y="58" width="38" height="126" stroke-dasharray="4 4"/>`+arrow(x(previous),37,x(a.predicted),37)+floor+label(200,220,'Faded: previous · dashed: next guess',{size:18,anchor:'middle'});
  const observation=floor+`<rect x="${x(a.predicted)-19}" y="58" width="38" height="126" stroke-dasharray="4 4" opacity=".4"/>`+(a.observed===null?wall+label(200,216,'No new sighting',{size:20,anchor:'middle'}):person(x(a.observed),78)+label(200,216,'New sighting beside the guess',{size:19,anchor:'middle'}));
  const uncertainty=a.uncertainty*368/500;
  const final=(a.observed===null?'':person(x(a.truth),78,.35))+wall+floor+`<rect x="${x(a.x)-19}" y="58" width="38" height="126" stroke-width="2.5"/><rect x="${x(a.x)-19-uncertainty}" y="52" width="${38+2*uncertainty}" height="138" stroke-dasharray="3 5" opacity=".35"/>`;
  return {steps:[
    step('Guess the next position','The tracker uses its last position and estimated motion to guess where the person will appear in this frame.',wrap(picture(predict,'Previous position and the actual predicted next tracking frame','0 0 400 235'))),
    step('Check the latest sighting',a.observed===null?'The person is behind the wall, so there is no new sighting to correct the guess.':'The new sighting may be noisy; the tracker gives it less influence when detection noise is high.',wrap(picture(observation,'The actual current sighting, or its absence behind the wall','0 0 400 235'))),
    step('Place the tracking frame',a.observed===null?'With no sighting, the frame follows the prediction and uncertainty grows until the person becomes visible again.':'The sighting pulls the frame toward a corrected position; the outer dotted frame shows the tracker’s remaining uncertainty.',wrap(picture(final,'The exact updated tracking position and internal uncertainty')+note(`Frame ${frame}`)))
  ],caveat:'Sightings and movement are generated. This tracker predicts position; it does not detect people from camera pixels.'};
}
function background(d) {
  const a=segmentation(d.state.tolerance,d.state.contrast),size=6,x=128,y=25;
  const reference=inkPixels(a.values,24,24,x,y,size)+focusRing(x+11*size-.5,y+6*size-.5,3*size+1,3*size+1);
  const selected=`<g>${a.values.map((v,i)=>`<rect x="${x+i%24*size}" y="${y+Math.floor(i/24)*size}" width="5.5" height="5.5" fill="currentColor" fill-opacity="${a.mask[i]?.25+.75*v:.045}" stroke="none"/>`).join('')}</g>`;
  const kept=sum(a.mask);
  return {steps:[
    step('Start with a subject clue','This example starts near the head, using those pixels’ average shade as its clue for the subject.',wrap(picture(reference,'Actual image pixels with the known head reference region outlined')+note('The head supplies the reference'))),
    step('Look for similar shades','Tolerance decides how different a pixel may look while still being kept; similar background shades can slip through.',wrap(picture(selected,'The actual pixels selected by the shade comparison, with rejected pixels faded')+note(`${kept} of 576 pixels kept`))),
    step('Keep the selected pixels',`The cutout loses ${a.missed} subject pixels and keeps ${a.extra} background pixels; changing tolerance can trade one mistake for the other.`,wrap(picture(inkPixels(a.cutout,24,24,x,y,size),'The exact cutout produced by the current mask')))
  ],caveat:'This generated image uses a shade rule. It does not understand people, hair, or object boundaries.'};
}
function parkingBays(occupied,shadow,detected=null) {
  return occupied.map((on,i)=>{const x=30+i%3*125,y=12+Math.floor(i/3)*108,wrong=detected&&detected[i]!==on;
    return `<g transform="translate(${x} ${y})"><path d="M0 0v69h84V0" opacity=".4"/>${on?'<rect x="27" y="8" width="30" height="53" rx="8" fill="currentColor" fill-opacity=".15"/><path d="M32 21h20l-3 9H35zm3 22h14l3 8H32z" fill="currentColor" fill-opacity=".5" stroke="none"/>':''}<path d="M0 15L84 45V69H0Z" fill="currentColor" fill-opacity="${shadow*.25}" stroke="none"/>${label(42,94,detected?(detected[i]?'Occupied':'Free'):`Space ${i+1}`,{size:18,anchor:'middle'})}${wrong?'<path d="M8 101H76" stroke="var(--error)" stroke-width="2.5"/>':''}</g>`;
  }).join('');
}
function parking(d) {
  const s=d.state,a=parkingEvidence(s.occupied,s.shadow),mistake=a.detected.findIndex((v,i)=>v!==s.occupied[i]),selected=mistake<0?Math.max(0,s.occupied.indexOf(false)):mistake;
  const meanShade=a.intensities[selected],guessed=a.detected[selected],reported=a.detected.filter(v=>!v).length,actual=s.occupied.filter(v=>!v).length;
  const averaged=inkPixels(a.samples[selected],8,6,48,66,13)+arrow(170,106,245,106)+`<rect x="270" y="72" width="68" height="68" fill="currentColor" fill-opacity="${.06+.94*meanShade}" stroke="none"/>`+label(100,182,`Space ${selected+1} pixels`,{size:18,anchor:'middle'})+label(304,182,'Average shade',{size:18,anchor:'middle'});
  const swatches=[.15,meanShade,.72].map((v,i)=>`<rect x="${38+i*135}" y="60" width="54" height="70" fill="currentColor" fill-opacity="${.06+.94*v}" stroke="none"/>`+label(65+i*135,165,['Empty','This bay','Occupied'][i],{size:18,anchor:'middle'})).join('')+arrow(200,38,guessed?335:65,38)+focusRing(guessed?303:33,55,64,80);
  return {steps:[
    step('Read each parking space','The drawings show the current cars; behind the scenes, each bay is represented by a generated patch of pixels.',wrap(picture(parkingBays(s.occupied,s.shadow),'Current cars and shadow setting in all six parking spaces','0 0 400 230'))),
    step('Reduce a patch to shade',`For space ${selected+1}, it averages the pixels into one shade, losing the car’s shape and becoming sensitive to shadows.`,wrap(picture(averaged,'Actual selected bay pixels reduced to their actual average intensity'))),
    step('Compare empty and occupied examples','It compares that shade with stored empty and occupied examples, then chooses whichever is closer.',wrap(picture(swatches,'The actual current average shade compared with the two stored category shades')+result(guessed?'Looks occupied':'Looks empty'))),
    step('Count the spaces marked free','The final count comes from these labels, so a mistake can change the total without moving any car.',wrap(picture(parkingBays(s.occupied,s.shadow,a.detected),'Actual occupancy decisions, with incorrect labels underlined','0 0 400 230')+note(`${reported} reported free · ${actual} actually free`)))
  ],caveat:'The classifier sees generated pixel patches, not these car drawings. A shadow can make an empty bay look occupied.'};
}
const poseEdges=[[0,1],[1,2],[1,3],[2,4],[3,5],[1,6],[6,7],[6,8]];
const body=points=>poseEdges.map(([a,b])=>`<path d="M${points[a]}L${points[b]}"/>`).join('')+points.map(([x,y])=>dot(x,y,3,'fill="currentColor"')).join('');
function movement(d) {
  const s=d.state,a=poseEvidence(s.height,s.noise,s.seed),names=['Arm down','Arm halfway','Arm raised'],height=['low','middle','high'][a.label];
  const observation=`<g transform="translate(110 0)"><g opacity=".2" stroke-dasharray="3 5">${body(a.joints)}</g>${body(a.observed)}</g>`;
  const examples=a.ranked.map((r,i)=>{const points=Array.from({length:9},(_,j)=>r.features.slice(j*2,j*2+2));return `<g transform="translate(${i*133+17} 25) scale(.5)" opacity="${i?.3:1}">${body(points)}</g>`+label(i*133+67,182,names[r.label],{size:18,anchor:'middle'})+(i?'':`<path d="M20 196H114" stroke-width="2.5"/>`);}).join('');
  const control=`<g transform="translate(0 5) scale(.75)">${body(a.observed)}</g>${arrow(170,105,250,105)}<path d="M285 27V201" opacity=".25"/><rect x="321" y="${20+a.paddle*.8-20}" width="12" height="40" fill="currentColor"/><path d="M269 60H370" opacity=".25" stroke-dasharray="3 5"/>${dot(269,60,6,'fill="currentColor"')}`;
  return {steps:[
    step('Read the body landmarks','The input is a set of joint positions; this demo creates them directly and adds the selected tracking noise.',wrap(picture(observation,'Actual observed joints over the intended joint positions','0 0 400 230')+note('Faded: intended · blue: observed'))),
    step('Match a familiar body pose',`It compares those joints with three stored poses and chooses “${names[a.label].toLowerCase()},” the closest arrangement.`,wrap(picture(examples,'The three actual stored poses, with the closest pose highlighted'))),
    step('Move the game paddle',`The recognized pose sets the paddle ${height}; a misread pose changes the game action even if your intended movement stays unchanged.`,wrap(picture(control,'The same recognized pose controlling the actual paddle height')+result(`${height[0].toUpperCase()+height.slice(1)} paddle`)))
  ],caveat:'No camera model runs here. Generated joints let you test how observation errors affect recognition and game control.'};
}

export const walkthroughs={
  'voice-isolation':voice,'sound-alerts':soundAlert,'odd-purchase':anomaly,
  arrival:d=>forecast('arrival',d),electricity:d=>forecast('electricity',d),crowds:d=>forecast('crowds',d),
  'water-leak':leak,captions,'separate-music':separate,'follow-subject':tracking,
  'remove-background':background,parking,movement
};
