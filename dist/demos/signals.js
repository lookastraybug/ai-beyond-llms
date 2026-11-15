import {demo,range,select,btn,result,layout,lineChart,svg,esc,note} from '../core.js';
import {random,gaussian,mean,sum,clamp,regression,audioFeatures,dtw,fft,nearest} from '../models.js';

let context = null;
const time = seconds => `${Math.max(0,seconds).toFixed(1)} s`;
const audioState = d => d.playback ?? {status:'idle',track:'',position:0,duration:0};
function listenButton(d,track,label) {
  const p=audioState(d),same=p.track===track;
  const verb=same&&p.status==='playing'?'Pause':same&&p.status==='paused'?'Resume':'Play';
  return btn('listen',`${verb} ${label}`,`data-value="${track}" aria-pressed="${same&&p.status==='playing'}" ${same&&p.status==='loading'?'disabled':''}`);
}
function player(d) {
  const p=audioState(d),duration=p.duration||((d.signal?.length||d.signals?.clean?.length||0)/16000);
  return `<div class="sv-player"><progress class="sv-audio-progress" max="${duration||1}" value="${p.position}" aria-label="Audio playback progress"></progress><span class="sv-audio-time">${time(p.position)} / ${time(duration)}</span></div>`;
}
function paintProgress(d) {
  const p=d.playback;
  if (!p||p.status!=='playing') return;
  p.position=Math.min(p.duration,p.offset+context.currentTime-p.startedAt);
  const progress=d.root.querySelector('.sv-audio-progress'),clock=d.root.querySelector('.sv-audio-time');
  if(progress)progress.value=p.position;
  if(clock)clock.textContent=`${time(p.position)} / ${time(p.duration)}`;
}
function attachPlayer(d,get) {
  d.audioToken=0;
  d.playback={status:'idle',track:'',position:0,duration:0};
  d.stopPlayback=()=>{
    d.audioToken++;
    clearInterval(d.audioTimer);
    if(d.audioSource){d.audioSource.onended=null;try{d.audioSource.stop();}catch{}d.audioSource.disconnect();d.audioSource=null;}
    d.playback={status:'idle',track:'',position:0,duration:0};
  };
  d.actions.stop=()=>{d.stopPlayback();d.render();};
  d.actions.listen=async(d,track)=>{
    const current=audioState(d);
    if(current.track===track&&current.status==='playing') {
      paintProgress(d);const paused={...current,status:'paused'};
      d.stopPlayback();d.playback=paused;d.render();return;
    }
    const offset=current.track===track&&current.status==='paused'?current.position:0;
    d.stopPlayback();const token=d.audioToken;
    d.playback={status:'loading',track,position:offset,duration:0};d.render();
    try {
      const samples=get(d,track);
      if(!samples?.length)throw Error('No audio');
      context??=new(window.AudioContext||window.webkitAudioContext)();
      await context.resume();
      if(!d.alive||token!==d.audioToken)return;
      const buffer=context.createBuffer(1,samples.length,16000);
      buffer.copyToChannel(Float32Array.from(samples,v=>clamp(v,-.95,.95)),0);
      const source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);
      d.audioSource=source;d.playback={status:'playing',track,position:offset,offset,duration:buffer.duration,startedAt:context.currentTime};
      source.onended=()=>{
        source.disconnect();
        if(!d.alive||token!==d.audioToken)return;
        clearInterval(d.audioTimer);d.audioSource=null;
        d.playback={...d.playback,status:'idle',position:buffer.duration};d.render();
      };
      source.start(0,Math.min(offset,Math.max(0,buffer.duration-.001)));
      d.state.error='';d.render();d.audioTimer=setInterval(()=>paintProgress(d),80);
    } catch {
      if(!d.alive||token!==d.audioToken)return;
      d.stopPlayback();d.update({error:'Audio could not play. Select Play to try again.'},{record:false});
    }
  };
  d.param=()=>d.stopPlayback();
  d.cleanups.push(()=>d.stopPlayback());
  return d;
}
function audioReady(d,names) {
  const load=()=>{
    if(d.audioLoading)return;
    d.audioLoading=true;
    d.state.error='';d.render();
    Promise.all(names.map(loadWav)).then(a=>{
      if(!d.alive)return;
      d.audioLoading=false;
      d.audio=Object.fromEntries(names.map((n,i)=>[n,a[i]]));d.render();
    }).catch(()=>{if(d.alive){d.audioLoading=false;d.update({error:'The recording could not load.'},{record:false});}});
  };
  const reset=d.reset.bind(d);
  d.reset=()=>{reset();if(!d.audio)load();};
  d.actions.retry=load;load();return d;
}
function loading(s) {return result(s.error||'Loading recording…')+(s.error?btn('retry','Retry recording'):'');}
function audioError(s){return s.error?result(s.error,'error'):'';}
export function noiseMix(samples,level,seed=4){const rng=random(seed);return Float32Array.from(samples,v=>v+gaussian(rng)*level);}
function waveform(samples,label='Sound waveform',color='#3549d5') {
  // A min/max envelope preserves the audible bursts; sparse point sampling can hide them.
  const width=480,count=160,step=Math.max(1,Math.floor(samples.length/count));
  const bars=Array.from({length:count},(_,i)=>{
    let low=0,high=0;for(let k=i*step;k<Math.min(samples.length,(i+1)*step);k++){low=Math.min(low,samples[k]);high=Math.max(high,samples[k]);}
    const x=20+i*width/(count-1);
    return `<path d="M${x} ${54-clamp(high,-1,1)*43}V${54-clamp(low,-1,1)*43}"/>`;
  }).join('');
  return `<div class="sv-wave">${svg(`<path d="M20 54H500" stroke="#d1d6e8"/><g stroke="${color}" stroke-width="1.5">${bars}</g>`,label,'0 0 520 108')}</div>`;
}
function waveFigure(samples,title,color) {return `<figure class="sv-wave-figure"><figcaption>${esc(title)}</figcaption>${waveform(samples,title,color)}</figure>`;}
const cache=new Map();
async function loadWav(name){if(cache.has(name))return cache.get(name);const promise=(async()=>{const r=await fetch(`./assets/${name}.wav`);if(!r.ok)throw Error('Audio sample unavailable');const buffer=await r.arrayBuffer(),view=new DataView(buffer);let pos=12,rate=16000,data=null;while(pos+8<=buffer.byteLength){const id=String.fromCharCode(...new Uint8Array(buffer,pos,4)),size=view.getUint32(pos+4,true);if(id==='fmt ')rate=view.getUint32(pos+12,true);if(id==='data'){data=new Float32Array(size/2);for(let i=0;i<data.length;i++)data[i]=view.getInt16(pos+8+i*2,true)/32768;break;}pos+=8+size+(size%2);}if(!data)throw Error('Invalid audio sample');return{samples:data,rate};})();cache.set(name,promise);promise.catch(()=>cache.delete(name));return promise;}

export function wiener(clean,noisy,noiseLevel,details=null){const N=256,hop=128,prior=new Float64Array(N),window=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(N-1)));let count=0;for(let off=0;off+N<=clean.length;off+=hop){const re=Float64Array.from({length:N},(_,i)=>clean[off+i]*window[i]),im=new Float64Array(N);fft(re,im);for(let k=0;k<N;k++)prior[k]+=re[k]**2+im[k]**2;count++;}for(let k=0;k<N;k++)prior[k]/=Math.max(1,count);const power=noiseLevel**2*sum([...window].map(x=>x*x)),out=new Float64Array(noisy.length+N),norm=new Float64Array(out.length);if(details)Object.assign(details,{windowSamples:N,hopSamples:hop,noisePower:power,gains:Array.from(prior,v=>v/(v+power+1e-8))});for(let off=-hop;off<noisy.length;off+=hop){const re=Float64Array.from({length:N},(_,i)=>(noisy[off+i]||0)*window[i]),im=new Float64Array(N);fft(re,im);for(let k=0;k<N;k++){const gain=prior[k]/(prior[k]+power+1e-8);re[k]*=gain;im[k]*=gain;}fft(re,im,true);for(let i=0;i<N;i++){const n=off+i;if(n>=0&&n<out.length){out[n]+=re[i]*window[i];norm[n]+=window[i]**2;}}}return Float32Array.from({length:noisy.length},(_,i)=>out[i]/Math.max(.001,norm[i]));}

export function sound(kind){const rate=16000,N=24000,rng=random(8);return Float32Array.from({length:N},(_,i)=>{const t=i/rate;if(kind==='bell')return .33*(Math.sin(2*Math.PI*660*t)+.5*Math.sin(2*Math.PI*990*t))*Math.exp(-t*3);if(kind==='knock'){const phase=t%.4;return phase<.045?gaussian(rng)*.6*Math.exp(-phase*85):0;}return gaussian(rng)*.13*(.4+.3*Math.sin(t*5));});}
const sounds=['bell','knock','wind'];
export function averagedFeatures(samples){const frame=256,power=Array(8).fill(0),energies=[];for(let start=0;start+frame<=samples.length;start+=128){const re=Float64Array.from(samples.slice(start,start+frame),(v,i)=>v*(.5-.5*Math.cos(2*Math.PI*i/(frame-1)))),im=new Float64Array(frame);energies.push(mean([...re].map(v=>v*v)));fft(re,im);for(let k=1;k<frame/2;k++)power[Math.min(7,Math.floor(Math.log2(k)))]+=re[k]**2+im[k]**2;}const total=sum(power)+1e-8,peak=Math.max(...energies),avg=mean(energies);return[...power.map(v=>Math.log(1+v/total*100)),Math.log(1+peak/(avg+1e-8))*2];}

function synthStems(){const rng=random(11),N=48000;return{bass:Float32Array.from({length:N},(_,i)=>.2*Math.sin(2*Math.PI*(i<24000?110:146.83)*i/16000)),lead:Float32Array.from({length:N},(_,i)=>.14*Math.sin(2*Math.PI*([440,554.37,659.25,554.37][Math.floor(i/6000)%4])*i/16000)*(.5+.5*Math.sin(i/16000*Math.PI*4))),drums:Float32Array.from({length:N},(_,i)=>{const p=(i%8000)/16000;return p<.12?gaussian(rng)*.3*Math.exp(-p*35):0;})};}

export function forecastModel(kind){const rng=random(15),rows=[],targets=[];for(let i=0;i<90;i++){const a=rng(),b=rng(),c=rng();rows.push([1,a,b,c]);const y=kind==='arrival'?8+35*a+19*b+9*c:kind==='electricity'?3+13*a+9*b+4*c:10+50*a+20*b-12*c;targets.push(y+gaussian(rng)*(kind==='arrival'?2:kind==='electricity'?1:4));}return regression(rows,targets);}

export function voice(root,saved) {
  const d=demo(root,{noise:25,error:''},saved,(s,d)=>{
    if(!d.audio)return loading(s);
    const clean=d.audio['voice-phrase'].samples,level=s.noise/220;
    if(d.computedNoise!==s.noise){const noisy=noiseMix(clean,level);d.computedNoise=s.noise;d.filter={};d.signals={clean,noisy,processed:wiener(clean,noisy,level,d.filter)};}
    const {noisy,processed}=d.signals;
    return layout(
      range('noise','Room noise',s.noise,0,70,1,'%')+`<div class="buttons">${listenButton(d,'noisy','noisy voice')}${listenButton(d,'processed','filtered voice')}${listenButton(d,'clean','original')}</div>`+player(d),
      `<div class="sv-wave-stack">${waveFigure(noisy,'Noisy','#8995bc')}${waveFigure(processed,'Filtered')}</div>`+audioError(s)
    );
  },{},note('Reference-assisted spectral denoising','The noisy clip is split into frequency bands. A Wiener-style filter turns down bands where known noise power is high relative to the clean clip’s average signal power.','This is a signal-processing illustration with a clean reference, not a neural model that can clean an unknown recording.'));
  attachPlayer(d,(d,v)=>d.signals[v]);audioReady(d,['voice-phrase']);
  return d;
}

export function soundAlert(root,saved) {
  const names={bell:'Doorbell',knock:'Knock',wind:'Wind'};
  const refs=sounds.map(label=>({label,features:averagedFeatures(sound(label))}));
  const d=demo(root,{sound:'bell',noise:10,error:''},saved,(s,d)=>{
    const key=`${s.sound}:${s.noise}`;
    if(d.signalKey!==key){d.signalKey=key;d.signal=noiseMix(sound(s.sound),s.noise/600);d.soundFeatures=averagedFeatures(d.signal);d.ranked=nearest(d.soundFeatures,refs,3);}
    const best=d.ranked[0];
    return layout(select('sound','Recording',[['bell','Doorbell'],['knock','Knock'],['wind','Wind']],s.sound)+range('noise','Added noise',s.noise,0,100,1,'%')+listenButton(d,'recording','recording')+player(d),
      result(names[best.label])+waveform(d.signal)+audioError(s));
  },{},note('Nearest-template audio classification','Each sound becomes a pattern of frequency-band energy plus a measure of how burst-like it is. The recording is compared with the three stored examples and the nearest supplies the alert.','The recordings are synthesized. There is no microphone and no “unknown” class; an unfamiliar sound would still receive one of these labels.'));
  attachPlayer(d,d=>d.signal);
  return d;
}

export function separate(root,saved) {
  const d=demo(root,{bass:true,lead:true,drums:true,error:''},saved,(s,d)=>{
    d.stems??=synthStems();
    const key=['bass','lead','drums'].map(k=>+s[k]).join('');
    const audible=s.bass||s.lead||s.drums;
    if(d.mixKey!==key){d.mixKey=key;d.signal=Float32Array.from({length:48000},(_,i)=>sum(['bass','lead','drums'].map(k=>s[k]?d.stems[k][i]:0)));}
    return layout((audible?listenButton(d,'mix','mix'):btn('listen','All tracks muted','disabled'))+player(d),
      `<div class="sv-stem-list">${['bass','lead','drums'].map(k=>`<div class="sv-stem ${s[k]?'':'is-muted'}">${btn('toggle',k[0].toUpperCase()+k.slice(1),`data-value="${k}" aria-pressed="${s[k]}"`)}${waveform(d.stems[k],k)}</div>`).join('')}</div>`+
      waveFigure(d.signal,audible?'Mix':'Silence')+audioError(s));
  },{
    toggle:(d,k)=>{d.stopPlayback();d.update({[k]:!d.state[k]});}
  },note('An audible source-separation illustration','Three generated stems are added sample by sample. Switching stems on and off makes their individual contributions audible and visible.','This illustrates the inputs and desired outputs of source separation. It does not infer stems from an unknown song.'));
  attachPlayer(d,d=>d.signal);
  return d;
}

export function captions(root,saved) {
  const names=['hello','open','stop','yes'];
  const d=demo(root,{word:'hello',noise:5,speed:1,error:''},saved,(s,d)=>{
    if(!d.audio)return loading(s);
    d.templates??=names.map(label=>({label,features:audioFeatures(d.audio[label].samples)}));
    const key=`${s.word}:${s.noise}:${s.speed}`;
    if(d.queryKey!==key){
      d.queryKey=key;const base=d.audio[s.word].samples,N=Math.round(base.length/s.speed);
      const resampled=Float32Array.from({length:N},(_,i)=>{const p=i*s.speed,a=Math.floor(p),f=p-a;return(base[a]||0)*(1-f)+(base[a+1]||0)*f;});
      d.signal=noiseMix(resampled,s.noise/500);const features=audioFeatures(d.signal);d.wordFeatures=features;
      d.ranked=d.templates.map(t=>({label:t.label,score:dtw(features,t.features)})).sort((a,b)=>a.score-b.score);
    }
    const guess=d.ranked[0].label;
    return layout(select('word','Spoken word',names,s.word)+range('noise','Added noise',s.noise,0,100,1,'%')+range('speed','Playback speed',s.speed,.7,1.4,.1,'×')+
      `<div class="buttons">${listenButton(d,'query','word')}${listenButton(d,'reference','original')}</div>`+player(d),
      result(`“${guess}”`)+waveFigure(d.signal,'Changed recording')+waveFigure(d.audio[s.word].samples,'Original')+audioError(s));
  },{},note('Small-vocabulary acoustic matching','Recordings become sequences of frequency-band features. Dynamic time warping aligns those sequences even when their timing differs, then the smallest distance selects a word.','This recognizes four supplied synthetic recordings from one voice. It has no language model, sentence understanding, or unknown-word option.'));
  attachPlayer(d,(d,v)=>v==='reference'?d.audio[d.state.word].samples:d.signal);audioReady(d,names);
  return d;
}

export function forecastEvidence(kind,s,model=forecastModel(kind)) {
  let values,features,names,labels,selected,unit,word;
  if(kind==='arrival') {
    const rush=h=>Math.exp(-(((h-8)/2)**2))+Math.exp(-(((h-17)/2)**2));
    features=[1,s.distance/30,s.traffic/100,rush(s.hour)/1.3];
    values=Array.from({length:17},(_,i)=>model.predict([1,s.distance/30,s.traffic/100,rush(i+6)/1.3]));
    names=['Starting estimate','Journey distance','Traffic','Rush hour'];labels=['06:00','22:00'];selected=s.hour-6;unit='min';word='travel time';
  } else if(kind==='electricity') {
    features=[1,s.recent/25,Math.abs(s.temperature-20)/18,String(s.weekend)==='true'?.9:.2];
    values=Array.from({length:7},(_,i)=>model.predict([1,(s.recent+i*.15)/25,features[2],features[3]]));
    names=['Starting estimate','Recent use','Heating or cooling','Day type'];labels=['Tomorrow','7 days later'];selected=0;unit='kWh';word='electricity use';
  } else {
    const busy=h=>Math.exp(-(((h-14)/3)**2));
    features=[1,busy(s.hour),s.day==='weekend'?1:.1,s.weather/100];
    values=Array.from({length:13},(_,i)=>Math.max(0,model.predict([1,busy(i+8),features[2],features[3]])));
    names=['Starting estimate','Time of day','Day type','Rain'];labels=['08:00','20:00'];selected=s.hour-8;unit='people';word='crowd size';
  }
  const contributions=features.map((v,i)=>[names[i],v*model.weights[i]]),raw=sum(contributions.map(x=>x[1])),chosen=Math.max(0,raw),actual=Math.max(0,chosen+(s.surprise||0));
  return {values,features,weights:model.weights,contributions,chosen,actual,labels,selected,unit,word,rmse:model.rmse};
}
export function forecast(root,saved,kind='arrival') {
  const defaults=kind==='arrival'?{distance:12,traffic:40,hour:17,surprise:0}:kind==='electricity'?{recent:12,temperature:26,weekend:true,surprise:0}:{day:'weekend',weather:20,hour:13,surprise:0};
  const model=forecastModel(kind);
  const d=demo(root,defaults,saved,s=>{
    const a=forecastEvidence(kind,s,model);let controls;
    if(kind==='arrival')controls=range('distance','Journey distance',s.distance,2,30,1,' km')+range('traffic','Traffic',s.traffic,0,100,1,'%')+range('hour','Departure hour',s.hour,6,22,1,':00');
    else if(kind==='electricity')controls=range('recent','Recent daily use',s.recent,3,25,1,' kWh')+range('temperature','Tomorrow’s temperature',s.temperature,10,38,1,'°C')+select('weekend','Day',[['true','Weekend'],['false','Weekday']],String(s.weekend));
    else controls=select('day','Day',[['weekday','Weekday'],['weekend','Weekend']],s.day)+range('weather','Chance of rain',s.weather,0,100,1,'%')+range('hour','Visit hour',s.hour,8,20,1,':00');
    const text=kind==='arrival'?`${Math.round(a.chosen)} minutes`:kind==='electricity'?`${a.chosen.toFixed(1)} kWh tomorrow`:`About ${Math.round(a.chosen)} visitors`;
    return layout(controls,result(text)+lineChart([{values:a.values}],{min:0,labels:a.labels,label:`Predicted ${a.word}`,selectedIndex:a.selected}));
  },{},note('Regression fitted to synthetic examples','The model fits a baseline and three feature weights to 90 generated observations. Each input is multiplied by its fitted weight and the contributions are added to form the prediction. It cannot account for events absent from those inputs.','The examples and relationships are synthetic. These are teaching predictions, not live forecasts for a real journey, household, or venue.'));
  return d;
}

export function purchaseEvidence(amount,hour,threshold=.22) {
  const rng=random(21),samples=Array.from({length:45},()=>[clamp(.35+gaussian(rng)*.09),clamp(.55+gaussian(rng)*.16)]),q=[amount/250,hour/24];
  const neighbors=nearest(q,samples.map(features=>({features})),5),score=mean(neighbors.map(n=>n.distance));
  return {samples,q,neighbors,score,flagged:score>threshold};
}
export function anomaly(root,saved) {
  const d=demo(root,{amount:70,hour:13,threshold:.22},saved,s=>{
    const a=purchaseEvidence(s.amount,s.hour,+s.threshold),px=p=>20+p[0]*460,py=p=>195-p[1]*170;
    const body=a.samples.map(p=>`<circle cx="${px(p)}" cy="${py(p)}" r="3" fill="#8995bc" stroke="none"/>`).join('')+
      a.neighbors.map(n=>`<path d="M${px(a.q)} ${py(a.q)}L${px(n.features)} ${py(n.features)}" stroke-dasharray="3 3" opacity=".5"/>`).join('')+
      `<circle cx="${px(a.q)}" cy="${py(a.q)}" r="7" fill="currentColor"/><path d="M20 15V195H490" stroke="#b9c2e7"/><text x="20" y="220" stroke="none" fill="currentColor" font-size="12">0 units</text><text x="490" y="220" stroke="none" fill="currentColor" text-anchor="end" font-size="12">250 units</text><text x="20" y="10" stroke="none" fill="currentColor" font-size="11">Later in the day ↑</text>`;
    return layout(range('amount','Purchase amount',s.amount,0,250,5,' units')+range('hour','Purchase hour',s.hour,0,24,1,':00'),
      result(a.flagged?'Outside the usual pattern':'Close to familiar purchases')+svg(body,'Past purchases and the five nearest to the selected purchase'));
  },{},note('Nearest-neighbor anomaly detection','The amount and hour are scaled to comparable ranges. The score is the mean distance to the five closest synthetic past purchases, and a distance boundary determines whether to flag it.','Anomalous means different, not fraudulent. The two features, history, and boundaries are illustrative; time is treated as a line, not a circular clock.'));
  return d;
}

export function leakEvidence(flow,duration) {
  const rng=random(2),base=Array.from({length:48},(_,i)=>.15+Math.abs(gaussian(rng))*.06+([7,8,17,18,30].includes(i)?1.2:0));
  const values=base.map((v,i)=>v+(i>=30&&i<30+duration?flow:0));let cumulative=0;
  const scores=values.map(v=>{cumulative=Math.max(0,cumulative+Math.min(v,.65)-.26);return cumulative;});
  const first=scores.findIndex(v=>v>1.6);return {base,values,scores,max:Math.max(...scores),first,flagged:first!==-1};
}
export function leak(root,saved) {
  const d=demo(root,{flow:.25,duration:12},saved,s=>{
    const a=leakEvidence(s.flow,s.duration);
    return layout(range('flow','Extra continuous flow',s.flow,0,.8,.05,' L/min')+range('duration','Duration',s.duration,1,18,1,' hours'),
      result(a.flagged?'Persistent change detected':'No persistent change detected')+
      lineChart([{name:'Observed',values:a.values},{name:'Usual',values:a.base,dash:true}],{labels:['48 hours ago','Now'],label:'Water flow in liters per minute'}));
  },{},note('Cumulative change detection','At each hourly reading, the detector adds flow above a baseline, subtracts flow below it, and never lets evidence fall below zero. Each reading is capped so one burst cannot dominate. Crossing 1.6 triggers the example alert.','The trace, cap, baseline, and threshold are synthetic. This flags a persistent change, not a proven leak or a real household diagnosis.'));
  return d;
}
