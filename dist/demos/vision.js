import {demo,range,select,btn,result,layout,svg,rect,circle,pixels,note} from '../core.js';
import {random,gaussian,clamp,mean,nearest,digitPatterns,recognizeDigit} from '../models.js';

const trackingWall={left:185,right:242};
export function trackPositions(noise=8,hidden=true) {
  const rng=random(13);let x=45,v=7,p=20;
  return Array.from({length:41},(_,t)=>{
    const truth=45+t*9+22*Math.sin(t/5),observed=hidden&&truth>=trackingWall.left&&truth<=trackingWall.right?null:truth+gaussian(rng)*noise;
    const predicted=x+v;p+=6;const gain=p/(p+noise**2+1);
    if(observed!==null){const delta=observed-predicted;x=predicted+gain*delta;v+=.12*delta;p*=1-gain;}else x=predicted;
    return {truth,observed,predicted,x,uncertainty:Math.sqrt(p),gain};
  });
}
export function tracking(root,saved) {
  const d=demo(root,{frame:12,noise:8,hidden:true,reveal:false},saved,(s,d)=>{
    const frames=trackPositions(s.noise,s.hidden),a=frames[s.frame],path=frames.slice(0,s.frame+1).map((p,i)=>`${i?'L':'M'}${p.x} ${145-15*Math.sin(i/5)}`).join(' ');
    const scene=`<path d="M20 184H500" stroke="#b9c2e7"/><path d="${path}" stroke-dasharray="3 5" opacity=".45"/>${circle(a.truth,65,12)}<path d="M${a.truth} 77v59m0-38-18 22m18-22 18 22m-18 16-18 38m18-38 18 38"/>`+
      (s.hidden?rect(trackingWall.left,36,trackingWall.right-trackingWall.left,148,'fill="#cbd2e7" stroke="none"'):'')+
      rect(a.x-23,42,46,137,'stroke-width="2"')+rect(a.x-23-a.uncertainty,36,46+2*a.uncertainty,149,'stroke-dasharray="3 5" opacity=".4"');
    return layout(
      `<div class="buttons">${btn('play',d.playing?'Pause':'Play',`aria-pressed="${!!d.playing}"`)}${btn('step','Next frame',s.frame>=40?'disabled':'')}</div>`+
      range('frame','Frame',s.frame,0,40)+range('noise','Detection noise',s.noise,1,35),
      result(a.observed===null?'Predicting while out of sight':'Following the subject')+svg(scene,'A person passing behind a wall while a predicted frame follows'));
  },{
    play:d=>{
      if(d.playing){d.stopPlayback();d.render();return;}
      if(d.state.frame>=40)d.update({frame:0},{record:false});
      d.playing=true;d.render();
      d.timer=setInterval(()=>{if(!d.alive)return d.stopPlayback();if(d.state.frame>=40){d.stopPlayback();d.render();return;}d.update({frame:d.state.frame+1},{record:false});},160);
    },
    step:d=>{d.stopPlayback();d.update({frame:Math.min(40,d.state.frame+1)});}
  },note('Predict-and-correct tracking','A constant-velocity estimate predicts the next horizontal position. A noisy observation corrects it, weighted by estimated uncertainty. Without observations, prediction continues and uncertainty grows.','The person and observations are generated. This demonstrates tracking over time, not detecting a person from camera pixels.'));
  d.stopPlayback=()=>{clearInterval(d.timer);d.playing=false;};d.param=()=>d.stopPlayback();d.cleanups.push(()=>d.stopPlayback());
  return d;
}

export function segmentation(tolerance=.25,contrast=.8) {
  const size=24,rng=random(7),truth=[],values=[];
  for(let i=0;i<size*size;i++){
    const x=i%size,y=Math.floor(i/size),fg=(Math.hypot(x-12,y-7)<4||(y>=10&&y<22&&Math.abs(x-12)<6));
    truth.push(+fg);values.push(clamp((fg?.8:.8-contrast)+gaussian(rng)*.065));
  }
  const center=mean(values.filter((_,i)=>Math.hypot(i%size-12,Math.floor(i/size)-7)<2)),mask=values.map(v=>+(Math.abs(v-center)<tolerance));
  const missed=mask.filter((v,i)=>!v&&truth[i]).length,extra=mask.filter((v,i)=>v&&!truth[i]).length;
  return {values,mask,truth,center,missed,extra,cutout:values.map((v,i)=>mask[i]?v:0),agreement:mean(mask.map((v,i)=>+(v===truth[i])))};
}
export function background(root,saved) {
  const d=demo(root,{tolerance:.2,contrast:.65,view:'mask',pixel:180},saved,s=>{
    const a=segmentation(s.tolerance,s.contrast);
    const errors=[a.missed?`${a.missed} subject pixels lost`:'',a.extra?`${a.extra} background pixels kept`:''].filter(Boolean).join(' · ');
    return layout(range('tolerance','Selection tolerance',s.tolerance,.03,.6,.01)+range('contrast','Subject contrast',s.contrast,.05,.75,.05),
      `<div class="image-pair"><figure>${pixels(a.values,24)}<figcaption>Original</figcaption></figure><figure>${pixels(a.cutout,24)}<figcaption>Cutout</figcaption></figure></div>`+result(errors));
  },{},note('Pixel classification from an example region','The head supplies an average foreground intensity. Every pixel is kept when its intensity differs by less than the selected tolerance. Increasing tolerance can retain more of the subject, but can also keep similar-looking background.','This is a one-feature rule on a synthetic silhouette. It does not understand people, edges, hair, or semantic object boundaries. The known original shape lets us count the mistakes.'));
  return d;
}

export function readReceipt(amounts,damage=0) {
  const rng=random(9);
  return amounts.map(amount=>{
    const digits=amount.replace('.','').split(''),images=digits.map(n=>digitPatterns[+n].map(v=>rng()<damage?1-v:v));
    const matches=images.map(p=>recognizeDigit(p)),read=matches.map(m=>m[0].label).join('');
    return {images,digits,matches,read,text:read.slice(0,-2)+'.'+read.slice(-2)};
  });
}
export function receipt(root,saved) {
  const d=demo(root,{amount:'1250',damage:0,selected:'0:0'},saved,s=>{
    const prices=[s.amount.slice(0,-2)+'.'+s.amount.slice(-2),'7.20'],a=readReceipt(prices,s.damage/100),total=a.reduce((n,v)=>n+Number(v.text),0),expected=prices.reduce((n,v)=>n+Number(v),0);
    const wrong=a.flatMap(r=>r.digits.map((n,i)=>+n!==r.matches[i][0].label)).filter(Boolean).length;
    const printed=`<div class="sv-receipt-digits">${a.map(r=>`<div>${r.images.map((p,i)=>`${i===r.images.length-2?'<b>.</b>':''}<span class="sv-digit">${pixels(p,5,7)}</span>`).join('')}</div>`).join('')}</div>`;
    const recognized=`<div class="sv-read-receipt">${a.map((r,ri)=>`<div><span>Item ${ri+1}</span><strong>${r.read.split('').map((n,i)=>`${i===r.read.length-2?'.':''}<span class="${n!==r.digits[i]?'sv-wrong-digit':''}">${n}</span>`).join('')}</strong></div>`).join('')}<div class="sv-receipt-total"><span>Total</span><strong>${total.toFixed(2)}</strong></div></div>`;
    return layout(select('amount','First amount',[['1250','12.50'],['1890','18.90'],['4200','42.00']],s.amount)+range('damage','Damaged pixels',s.damage,0,45,1,'%'),
      `<div class="image-pair"><figure>${printed}<figcaption>Printed</figcaption></figure><figure>${recognized}<figcaption>Read</figcaption></figure></div>`+
      result(wrong?`${wrong} ${wrong===1?'digit':'digits'} misread · original total ${expected.toFixed(2)}`:''));
  },{},note('Optical character recognition with templates','Each damaged digit is compared with ten stored patterns. The closest pattern supplies its number; those recognized numbers are then added. Underlined digits were misread, so correct addition can still produce the wrong total.','The example supplies character boundaries and decimal positions. It does not find arbitrary text regions or parse a general receipt.'));
  return d;
}

export function parkingFeatures(occupied,shadow) {
  const rng=random(12);return occupied.map(on=>Array.from({length:48},()=>clamp((on?.72:.15)+shadow*.38+gaussian(rng)*.08)));
}
export function parkingEvidence(occupied,shadow) {
  const samples=parkingFeatures(occupied,shadow),intensities=samples.map(p=>mean(p));
  const detected=intensities.map(v=>nearest([v],[{label:false,features:[.15]},{label:true,features:[.72]}],1)[0].label);
  return {samples,intensities,detected,falseOccupied:detected.filter((v,i)=>v&&!occupied[i]).length,falseEmpty:detected.filter((v,i)=>!v&&occupied[i]).length};
}
function carIcon(present,shadow=0) {
  return `<svg viewBox="0 0 60 80" class="sv-car" aria-hidden="true"><path d="M7 5v68h46V5" fill="none" stroke="#aeb9de"/>${present?'<rect x="18" y="15" width="24" height="47" rx="7" fill="#dbe1f7" stroke="#3549d5"/><path d="M22 27h16l-2 9H24zm2 22h12l2 7H22z" fill="#8294d6"/><path d="M16 26v8m28-8v8m-28 13v8m28-8v8" stroke="#3549d5" stroke-width="3"/>':'<path d="M23 37h14m-7-7v14" stroke="#aeb9de"/>'}<path d="M7 15L53 40V73H7Z" fill="#3549d5" fill-opacity="${shadow*.3}"/></svg>`;
}
export function parking(root,saved) {
  const d=demo(root,{occupied:[true,false,true,true,false,false],shadow:0,selected:'1'},saved,s=>{
    const a=parkingEvidence(s.occupied,s.shadow),actualFree=s.occupied.filter(v=>!v).length,detectedFree=a.detected.filter(v=>!v).length;
    return layout(range('shadow','Shadow intensity',s.shadow,0,1,.05)+btn('clear','Empty the car park'),
      `<div class="parking-grid sv-parking-grid">${s.occupied.map((on,i)=>`<button class="parking-space ${on!==a.detected[i]?'is-mistake':''}" data-action="space" data-value="${i}" data-key="space-${i}" aria-pressed="${on}" aria-label="Space ${i+1}, actually ${on?'occupied':'empty'}, read as ${a.detected[i]?'occupied':'free'}; toggle car">${carIcon(on,s.shadow)}<span>${a.detected[i]?'Occupied':'Free'}</span></button>`).join('')}</div>`+
      result(`${detectedFree} spaces reported free${detectedFree!==actualFree?` · ${actualFree} actually free`:''}`));
  },{
    space:(d,v)=>d.update({occupied:d.state.occupied.map((x,i)=>i===+v?!x:x),selected:v}),
    clear:d=>d.update({occupied:Array(6).fill(false)})
  },note('Classifying occupancy from visual features','Each generated bay image is reduced to its average intensity and compared with empty and occupied examples. The halfway boundary is 0.435. A synthetic shadow shifts the feature without moving any car.','The car drawings show the known scene. Classification uses generated pixels summarized by one intensity value, not the drawings themselves. This deliberately weak model does not learn robust shape or lighting features.'));
  return d;
}

function pose(height){return[[100,40],[100,85],[65,95],[135,95],[45,130],[165,135-height*.9],[100,155],[70,210],[130,210]];}
const poseNames=['Arms down','Arm halfway','Arm raised'];
export function poseEvidence(height,noise,seed) {
  const joints=pose(height),rng=random(seed),observed=joints.map(p=>p.map(v=>v+gaussian(rng)*noise));
  const examples=[0,50,100].map((h,i)=>({label:i,features:pose(h).flat()})),ranked=nearest(observed.flat(),examples,3),match=ranked[0],paddle=180-match.label*65;
  return {joints,observed,ranked,label:match.label,paddle,hit:Math.abs(paddle-50)<26};
}
export function movement(root,saved) {
  const d=demo(root,{height:50,noise:2,seed:1},saved,(s,d)=>{
    const a=poseEvidence(s.height,s.noise,s.seed),edges=[[0,1],[1,2],[1,3],[2,4],[3,5],[1,6],[6,7],[6,8]],ballX=265+(d.shotProgress||0)*180;
    const bones=points=>edges.map(([from,to])=>`<path d="M${points[from]}L${points[to]}"/>`).join('');
    const scene=`<g stroke="#aab2cb" stroke-dasharray="3 4">${bones(a.joints)}</g><g>${bones(a.observed)}${a.observed.map(([x,y])=>circle(x,y,4,'fill="currentColor"')).join('')}</g>`+
      `<path d="M235 20V220" stroke="#cbd2ed"/>${rect(445,a.paddle-25,10,50,'fill="currentColor"')}${circle(ballX,50,8,'fill="currentColor"')}<path d="M265 50H435" stroke-dasharray="3 6" opacity=".3"/>`;
    return layout(range('height','Raise your right arm',s.height,0,100,1,'%')+range('noise','Tracking noise',s.noise,0,28)+`<div class="buttons">${btn('sample','Read again')}${btn('shoot',d.shooting?'Ball in motion':'Send the ball',d.shooting?'disabled':'')}</div>`,
      svg(scene,'The observed pose controls the game paddle')+
      result(d.shotProgress===1?(a.hit?'Caught':'Missed'):`${poseNames[a.label]} → ${a.label===2?'high':a.label===1?'middle':'low'} paddle`));
  },{
    sample:d=>{d.stopPlayback();d.update({seed:d.state.seed+1});},
    shoot:d=>{
      d.stopPlayback();d.shooting=true;d.shotProgress=0;const start=Date.now();
      d.timer=setInterval(()=>{if(!d.alive)return d.stopPlayback();d.shotProgress=Math.min(1,(Date.now()-start)/650);if(d.shotProgress===1){clearInterval(d.timer);d.shooting=false;}d.render();},40);d.render();
    }
  },note('Pose classification from body landmarks','The generated joint coordinates are perturbed by noise, then compared with three stored pose examples. Their coordinate distances select a pose label; that label chooses one of three paddle heights.','The demo starts with generated landmarks. It does not detect a body from a camera or simulate a full game. The moving ball tests the consequence of the classified pose.'));
  d.stopPlayback=()=>{clearInterval(d.timer);d.shooting=false;d.shotProgress=0;};d.param=()=>d.stopPlayback();d.cleanups.push(()=>d.stopPlayback());
  return d;
}
