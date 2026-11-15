import { traceSvg, label, arrow, inkPixels, number, esc } from './shared.js';
import { clamp, mean, sum, nearest, distance, digitPatterns } from '../models.js';
import { sound, noiseMix, averagedFeatures, forecastEvidence, purchaseEvidence, leakEvidence } from '../demos/signals.js';
import { trackPositions, segmentation, readReceipt, parkingEvidence, poseEvidence } from '../demos/vision.js';

const flow=(...parts)=>`<div class="mech-flow sv-mechanism">${parts.join('')}</div>`;
const figure=(title,body,after='',className='')=>`<figure class="sv-mechanism-figure ${className}"><figcaption class="mech-caption">${esc(title)}</figcaption>${body}${after}</figure>`;
const value=text=>`<div class="mech-value">${esc(text)}</div>`;
const equation=text=>`<div class="mech-equation">${esc(text)}</div>`;
const pending=d=>`<p class="mech-caption">${esc(d.state?.error||'Loading the recording…')}</p>`;
const circle=(x,y,r=3,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
const line=(values,x,y,w,h,min=0,max=Math.max(...values,1))=>`<path d="${values.map((v,i)=>`${i?'L':'M'}${x+i*w/Math.max(1,values.length-1)} ${y+h-(v-min)*h/Math.max(.00001,max-min)}`).join(' ')}"/>`;
function wave(samples,max=1,cursor=null) {
  const count=96,step=Math.max(1,Math.floor(samples.length/count)),width=284;
  const paths=Array.from({length:count},(_,i)=>{
    let lo=0,hi=0;for(let j=i*step;j<Math.min(samples.length,(i+1)*step);j++){lo=Math.min(lo,samples[j]);hi=Math.max(hi,samples[j]);}
    return `<path d="M${8+i*width/(count-1)} ${42-hi/max*34}V${42-lo/max*34}"/>`;
  }).join('');
  const marker=cursor===null?'':`<path d="M${8+cursor/samples.length*width} 4V80" stroke-dasharray="2 4"/>`;
  return traceSvg(`<path d="M8 42H292" opacity=".15"/>${paths}${marker}`,'Waveform of the current recording','0 0 300 84');
}
function distanceRows(rows,format=2) {
  const max=Math.max(.001,...rows.map(r=>r.distance??r.score));
  return `<div class="sv-trace-ranks">${rows.map((r,i)=>`<div class="sv-trace-rank ${i===0?'is-closest':''}"><span>${esc(r.label)}</span><span class="sv-trace-bar" style="--trace-width:${(r.distance??r.score)/max*100}%"></span><output>${number(r.distance??r.score,format)}</output></div>`).join('')}</div>`;
}
function featureBars(features) {
  const max=Math.max(...features,1),w=26;
  return traceSvg(features.map((v,i)=>`<rect x="${12+i*31}" y="${88-v/max*72}" width="${w}" height="${v/max*72}" fill="currentColor" opacity="${i===8?.9:.5}" stroke="none"/>`).join('')+`<path d="M8 88H292" opacity=".2"/>`,'Measured frequency features, followed by the burst feature','0 0 300 96');
}
function voice(d) {
  if(!d.signals||!d.filter?.gains)return pending(d);
  const {noisy,processed}=d.signals,gains=d.filter.gains.slice(0,129);
  let amplitude=1;for(const sample of noisy)amplitude=Math.max(amplitude,Math.abs(sample));
  const spectrum=traceSvg(`<path d="M12 16V126H288" opacity=".2"/>${line(gains,12,16,276,110,0,1)}`,'Actual filter gain at frequencies from zero to eight kilohertz','0 0 300 140');
  return flow(
    figure('Same sound, before → after',wave(noisy,amplitude)+wave(processed,amplitude),equation(`${number(d.state.noise,0)}% added noise`)),
    figure('Gain from the clean reference',spectrum,`<div class="sv-trace-endpoints"><span>0 Hz</span><span>8 kHz</span></div>`+value(`${number(gains[16]*100,0)}% kept at 1 kHz`)+equation('gain = signal power ÷ (signal + noise power)'))
  );
}
let soundReferences;
function soundAlert(d) {
  soundReferences??=['bell','knock','wind'].map(label=>({label,features:averagedFeatures(sound(label))}));
  const s=d.state,samples=d.signal??noiseMix(sound(s.sound),s.noise/600),features=d.soundFeatures??averagedFeatures(samples);
  const names={bell:'Doorbell',knock:'Knock',wind:'Wind'},ranked=(d.ranked??nearest(features,soundReferences,3)).map(r=>({...r,label:names[r.label]}));
  return flow(figure('Recording → measured features',wave(samples)+featureBars(features),equation('8 frequency bands + burst strength')),
    figure('Distance to stored sounds',distanceRows(ranked),value(ranked[0].label)+equation('Smallest distance supplies the alert.')));
}
function anomaly(d) {
  const s=d.state,a=purchaseEvidence(s.amount,s.hour,+s.threshold),x=p=>12+p[0]*276,y=p=>188-p[1]*168;
  const plot=a.samples.map(p=>circle(x(p),y(p),2.5,'fill="currentColor" opacity=".25" stroke="none"')).join('')+
    a.neighbors.map(n=>`<path d="M${x(a.q)} ${y(a.q)}L${x(n.features)} ${y(n.features)}" opacity=".5" stroke-dasharray="2 3"/>`+circle(x(n.features),y(n.features),5)).join('')+
    circle(x(a.q),y(a.q),6,'fill="currentColor"')+`<path d="M12 16V188H288" opacity=".3"/>`;
  const rows=a.neighbors.map((n,i)=>({...n,label:`Neighbor ${i+1}`}));
  return flow(figure('This purchase and its five neighbors',traceSvg(plot,'Current purchase connected to its five closest past examples','0 0 300 204'),equation(`${s.amount} units · ${s.hour}:00`)),
    figure('Average the five distances',distanceRows(rows,3),equation(`${number(a.score,3)} ${a.flagged?'>':'≤'} ${number(+s.threshold,2)}`)+value(a.flagged?'Outside the usual pattern':'Within the usual pattern')));
}
function forecast(kind,d) {
  const s=d.state,a=forecastEvidence(kind,s);
  const names=kind==='arrival'?['Starting value',`${s.distance} km`,`${s.traffic}% traffic`,`${s.hour}:00 departure`]:kind==='electricity'?['Starting value',`${s.recent} kWh recent`,`${s.temperature}°C`,String(s.weekend)==='true'?'Weekend':'Weekday']:['Starting value',`${s.hour}:00 visit`,s.day==='weekend'?'Weekend':'Weekday',`${s.weather}% rain`];
  const rows=`<div class="sv-weight-rows">${a.contributions.map(([,v],i)=>`<div><span>${esc(names[i])}</span><span>${number(a.features[i],2)} × ${number(a.weights[i],2)}</span><strong>${number(v,1)}</strong></div>`).join('')}</div>`;
  const totals=[0];a.contributions.forEach(([,v])=>totals.push(totals.at(-1)+v));
  const top=Math.max(1,...totals),scale=v=>184-v/top*152;
  const bars=a.contributions.map(([,v],i)=>{
    const x=16+i*68,y=scale(Math.max(totals[i],totals[i+1])),h=Math.abs(v)/top*152;
    return `<rect x="${x}" y="${y}" width="38" height="${h}" fill="currentColor" fill-opacity="${v<0?.25:.65}" stroke="none"/><path d="M${x+38} ${scale(totals[i+1])}h30" opacity=".35" stroke-dasharray="3 3"/>`+label(x+19,Math.max(18,y-8),`${v<0?'−':'+'}${number(Math.abs(v),1)}`,{size:15,anchor:'middle'});
  }).join('');
  return flow(figure('Scaled input × fitted weight',rows,equation('Weights fitted to 90 generated examples.')),
    figure('Add the contributions',traceSvg(bars+`<path d="M12 184H292" opacity=".2"/>`,'Waterfall of the four actual prediction contributions','0 0 300 204'),value(`${number(a.chosen,kind==='electricity'?1:0)} ${a.unit}`)));
}
function leak(d) {
  const a=leakEvidence(d.state.flow,d.state.duration),index=a.first<0?Math.min(47,29+d.state.duration):a.first;
  const maximum=Math.max(...a.values,.65),scoreMax=Math.max(...a.scores,1.9),previous=index?a.scores[index-1]:0,capped=Math.min(a.values[index],.65);
  const input=traceSvg(`<path d="M8 ${126-.26/maximum*110}H292" opacity=".3" stroke-dasharray="3 4"/>${line(a.values,8,16,284,110,0,maximum)}`,'Actual flow with the detector baseline','0 0 300 140');
  const score=traceSvg(`<path d="M8 ${126-1.6/scoreMax*110}H292" opacity=".5" stroke-dasharray="3 4"/>${line(a.scores,8,16,284,110,0,scoreMax)}${circle(8+index/47*284,126-a.scores[index]/scoreMax*110,4,'fill="currentColor"')}`,'Running evidence with the alert boundary and inspected sample','0 0 300 140');
  return flow(figure(`Flow at sample ${index+1}`,input,equation(`min(${number(a.values[index],2)}, 0.65) = ${number(capped,2)}`)),
    figure('Accumulate evidence',score,equation(`max(0, ${number(previous,2)} + ${number(capped,2)} − 0.26) = ${number(a.scores[index],2)}`)+value(a.flagged?'Crossed 1.6 · change detected':'Below 1.6 · no alert')));
}

// Reconstruct the same minimum-cost alignment used by dtw; this adds a visible path, not a new model.
export function alignFrames(a,b) {
  if(!a?.length||!b?.length)return {path:[],score:Infinity};
  const rows=Array.from({length:a.length+1},()=>new Float64Array(b.length+1).fill(Infinity));rows[0][0]=0;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)rows[i][j]=distance(a[i-1],b[j-1])+Math.min(rows[i-1][j],rows[i][j-1],rows[i-1][j-1]);
  let i=a.length,j=b.length;const path=[];
  while(i&&j){path.push([i-1,j-1]);const previous=[rows[i-1][j-1],rows[i-1][j],rows[i][j-1]],best=previous.indexOf(Math.min(...previous));if(best!==2)i--;if(best!==1)j--;}
  return {path:path.reverse(),score:rows[a.length][b.length]/(a.length+b.length)};
}
function captions(d) {
  if(!d.wordFeatures?.length||!d.ranked?.length||!d.templates)return pending(d);
  const query=d.wordFeatures,best=d.ranked[0],reference=d.templates.find(t=>t.label===best.label)?.features;
  if(!reference?.length)return pending(d);
  const aligned=alignFrames(query,reference),cols=48,max=Math.max(...query.flat(),...reference.flat(),1);
  const heat=frames=>Array.from({length:8*cols},(_,n)=>frames[Math.round((n%cols)/(cols-1)*(frames.length-1))][Math.floor(n/cols)]/max);
  const joins=aligned.path.filter((_,i)=>i%Math.max(1,Math.floor(aligned.path.length/13))===0).map(([i,j])=>`<path d="M${30+i/Math.max(1,query.length-1)*240} 60L${30+j/Math.max(1,reference.length-1)*240} 108" opacity=".2"/>`).join('');
  const plot=inkPixels(heat(query),cols,8,30,20,5)+joins+inkPixels(heat(reference),cols,8,30,108,5);
  return flow(figure(`Align recording → “${best.label}”`,traceSvg(plot,'Measured frequency bands connected by the actual dynamic-time-warping alignment','0 0 300 168'),equation(`${query.length} windows ↔ ${reference.length} windows`)),
    figure('Aligned distance to each word',distanceRows(d.ranked,3),value(`“${best.label}”`)));
}
function separate(d) {
  if(!d.stems||!d.signal)return pending(d);
  const keys=['bass','lead','drums'],sample=9120,parts=keys.map(k=>d.state[k]?d.stems[k][sample]:0);
  const stems=keys.map(k=>`<div class="sv-stem-trace ${d.state[k]?'':'is-muted'}"><span>${esc(k)}</span>${wave(d.stems[k],.6,sample)}</div>`).join('');
  return flow(figure('Known tracks × on/off switches',stems),figure('Add samples at the same instant',wave(d.signal,.6,sample),equation(`${parts.map(v=>number(v,3)).join(' + ')} = ${number(d.signal[sample],3)}`)+value(d.state.bass||d.state.lead||d.state.drums?'Mixed waveform':'Silence')));
}

function tracking(d) {
  const s=d.state,frame=clamp(Math.round(s.frame),0,40),frames=trackPositions(s.noise,s.hidden).slice(0,frame+1),a=frames.at(-1);
  const values=frames.flatMap(f=>[f.x,f.predicted,...(f.observed===null?[]:[f.observed])]),min=Math.min(...values)-10,max=Math.max(...values)+10;
  const observation=frames.map((f,i)=>f.observed===null?'':circle(12+i/Math.max(1,frame)*276,178-(f.observed-min)/(max-min)*150,3,'fill="var(--paper)"')).join('');
  const plot=`<g opacity=".35" stroke-dasharray="3 3">${line(frames.map(f=>f.predicted),12,28,276,150,min,max)}</g>${line(frames.map(f=>f.x),12,28,276,150,min,max)}${observation}`;
  const gain=a.observed===null?0:a.gain;
  return flow(figure(`Position through frame ${frame}`,traceSvg(plot,'Estimated positions, dashed predictions, and observed position circles','0 0 300 198'),equation('○ observation · dashed prediction · solid estimate')),
    figure(a.observed===null?'No observation behind the wall':'Correct this prediction',`<dl class="sv-trace-values"><div><dt>Predicted</dt><dd>${number(a.predicted,1)}</dd></div><div><dt>Observed</dt><dd>${a.observed===null?'—':number(a.observed,1)}</dd></div></dl>`+equation(a.observed===null?'Prediction continues without a correction.':`${number(a.predicted,1)} + ${number(gain,2)} × (${number(a.observed,1)} − ${number(a.predicted,1)})`),value(`Estimate ${number(a.x,1)}`)+equation(`${number(gain*100,0)}% observation weight · uncertainty ${number(a.uncertainty,1)}`)));
}
function background(d) {
  const s=d.state,a=segmentation(s.tolerance,s.contrast),mistake=a.mask.findIndex((v,i)=>v!==a.truth[i]),selected=mistake<0?180:mistake;
  const pixel=a.values[selected],diff=Math.abs(pixel-a.center),size=4.75,px=selected%24,py=Math.floor(selected/24);
  const pictures=inkPixels(a.values,24,24,10,28,size)+inkPixels(a.mask,24,24,176,28,size)+arrow(137,86,163,86)+
    [10,176].map(x=>`<rect x="${x+px*size-.7}" y="${28+py*size-.7}" width="${size+1.4}" height="${size+1.4}" stroke="var(--error)" stroke-width="1.8"/>`).join('')+
    label(10,166,'Image',{size:15})+label(176,166,'Mask',{size:15});
  const x=v=>12+276*clamp(v),lower=clamp(a.center-s.tolerance),upper=clamp(a.center+s.tolerance);
  const interval=`<path d="M12 65H288" opacity=".15" stroke-width="8"/><path d="M${x(lower)} 65H${x(upper)}" stroke-width="8" opacity=".45"/><path d="M${x(a.center)} 46V84" stroke-dasharray="2 3"/>${circle(x(pixel),65,7,'fill="var(--paper)" stroke-width="2"')}`;
  return flow(figure('Compare every pixel with the head',traceSvg(pictures,'Actual image and computed mask; the inspected pixel is outlined','0 0 300 180'),equation(`${a.missed} subject pixels lost · ${a.extra} background pixels kept`)),
    figure('The outlined pixel’s decision',traceSvg(interval,'Allowed intensity range with the inspected pixel on the same scale','0 0 300 104'),equation(`Pixel ${number(pixel,3)} · head ${number(a.center,3)}`)+equation(`Difference ${number(diff,3)} ${a.mask[selected]?'<':'≥'} tolerance ${number(s.tolerance,2)}`)+value(a.mask[selected]?'Keep this pixel':'Remove this pixel')));
}
function receipt(d,selection) {
  const s=d.state,printed=[s.amount.slice(0,-2)+'.'+s.amount.slice(-2),'7.20'],rows=readReceipt(printed,s.damage/100);
  const mismatch=rows.flatMap((row,r)=>row.digits.map((digit,c)=>({r,c,wrong:+digit!==row.matches[c][0].label}))).find(x=>x.wrong);
  let [r,c]=typeof selection==='string'&&/^\d:\d$/.test(selection)?selection.split(':').map(Number):[mismatch?.r??0,mismatch?.c??0];
  if(!rows[r]?.images[c]){r=0;c=0;}
  const crop=rows[r].images[c],matches=rows[r].matches[c],total=sum(rows.map(row=>Number(row.text))),original=sum(printed.map(Number));
  const strip=`<div class="sv-receipt-strip">${rows.map((row,ri)=>`<div>${row.images.map((pixels,ci)=>`${ci===row.images.length-2?'<span class="sv-receipt-dot">.</span>':''}<button type="button" data-inspect="${ri}:${ci}" aria-pressed="${ri===r&&ci===c}" aria-label="Inspect item ${ri+1}, digit ${ci+1}, printed ${row.digits[ci]}">${traceSvg(inkPixels(pixels,5,7,0,0,8),'Current damaged digit','0 0 40 56')}</button>`).join('')}</div>`).join('')}</div>`;
  const comparison=inkPixels(crop,5,7,2,14,8)+arrow(56,40,92,40)+label(22,94,'Input',{size:14,anchor:'middle'})+matches.map((m,i)=>{
    const x=112+i*63,wrong=crop.reduce((n,v,j)=>n+(v!==m.features[j]?1:0),0);
    return inkPixels(m.features,5,7,x,21,6)+(i===0?`<path d="M${x-3} 69H${x+33}" stroke-width="2"/>`:'')+label(x+15,91,String(m.label),{size:19,anchor:'middle'})+label(x+15,114,String(wrong),{size:15,anchor:'middle'});
  }).join('');
  const read=rows.map((row,ri)=>`<span class="sv-read-amount">${row.read.split('').map((digit,ci)=>`${ci===row.read.length-2?'.':''}<span${ri===r&&ci===c?' class="sv-inspected-read"':''}>${digit}</span>`).join('')}</span>`).join('<span aria-hidden="true">+</span>');
  return flow(figure('The current receipt · select a digit',strip,equation(`${s.damage}% damaged pixels`)),
    figure('Compare with the nearest stored digits',traceSvg(comparison,'Selected damaged digit and its three closest templates; numbers below are exact pixel disagreements','0 0 300 126'),`<div class="mech-caption sv-comparison-key">Different pixels out of 35 · smallest wins</div>`))+
    `<div class="sv-receipt-equation mech-equation">${read}<span aria-hidden="true"> → </span><strong>${total.toFixed(2)}</strong></div>`+
    (total!==original?equation(`Printed total ${original.toFixed(2)} · recognized total ${total.toFixed(2)}`):'');
}
function parking(d) {
  const s=d.state,a=parkingEvidence(s.occupied,s.shadow);
  const samples=a.samples.map((p,i)=>{const x=20+(i%3)*96,y=14+Math.floor(i/3)*89;return inkPixels(p,8,6,x,y,7)+label(x+28,y+60,`Space ${i+1}`,{size:14,anchor:'middle'});}).join('');
  const boundary=.435,x=v=>42+246*v;
  const chart=`<path d="M${x(boundary)} 18V180" stroke-dasharray="3 4" opacity=".65"/>`+
    a.intensities.map((v,i)=>label(12,40+i*26,String(i+1),{size:14})+`<path d="M42 ${35+i*26}H288" opacity=".12"/>`+circle(x(v),35+i*26,5,`fill="${a.detected[i]!==s.occupied[i]?'var(--error)':'currentColor'}" stroke="none"`)).join('');
  const reported=a.detected.filter(v=>!v).length,actual=s.occupied.filter(v=>!v).length;
  return flow(figure('The generated bay pixels',traceSvg(samples,'The actual six pixel arrays used by the occupancy classifier','0 0 300 178'),equation(`Shadow intensity ${number(s.shadow,2)}`)),
    figure('Average intensity → occupancy',traceSvg(chart,'Each bay average compared with the occupancy boundary','0 0 300 188'),`<div class="sv-trace-endpoints"><span>Empty .15</span><span>Boundary .435</span><span>Occupied .72</span></div>`+value(`${reported} reported free · ${actual} actually free`)));
}
function skeleton(points,description) {
  const edges=[[0,1],[1,2],[1,3],[2,4],[3,5],[1,6],[6,7],[6,8]],body=edges.map(([a,b])=>`<path d="M${points[a]}L${points[b]}"/>`).join('')+points.map(([x,y])=>circle(x,y,4,'fill="currentColor"')).join('');
  return traceSvg(body,description,'0 0 200 230');
}
function movement(d) {
  const s=d.state,a=poseEvidence(s.height,s.noise,s.seed),names=['Down','Halfway','Raised'];
  const candidates=`<div class="sv-pose-matches">${a.ranked.map((r,i)=>`<div class="${i===0?'is-closest':''}">${skeleton(Array.from({length:9},(_,j)=>r.features.slice(j*2,j*2+2)),`${names[r.label]} stored pose`)}<span>${names[r.label]}</span><output>${number(r.distance,1)}</output></div>`).join('')}</div>`;
  return flow(figure('The observed joint positions',skeleton(a.observed,'Actual noisy body landmarks used for the pose decision'),equation(`Arm ${s.height}% · observation noise ${s.noise}`),'sv-observed-pose'),
    figure('Distance to three stored poses',candidates,value(`${names[a.label]} → ${a.label===2?'high':a.label===1?'middle':'low'} paddle`)+equation(`Paddle center: ${a.paddle}`)));
}

export const mechanisms = {
  'voice-isolation':voice,'sound-alerts':soundAlert,'odd-purchase':anomaly,
  arrival:d=>forecast('arrival',d),electricity:d=>forecast('electricity',d),crowds:d=>forecast('crowds',d),
  'water-leak':leak,'follow-subject':tracking,'remove-background':background,receipt,parking,captions,
  'separate-music':separate,movement
};
