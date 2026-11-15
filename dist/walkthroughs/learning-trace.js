import {recommendation,photoGroups,photoThreshold,spamPrediction,spamSeedExamples,productMatches,productWeights,visualSearchExamples,leafAssessment,rankShots,recyclingDecision} from '../demos/learning.js';
import {completePattern,downsample,reconstruct} from '../demos/generative.js';
import {distance,recognizeDigit,tokens,shapePatterns,posteriorPatterns,diffusionSequence} from '../models.js';

const chosen=(items,selection,key)=>items.find(item=>String(item[key])===String(selection))??items[0];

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
