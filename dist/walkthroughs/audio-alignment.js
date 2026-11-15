import { distance } from '../models.js';
// The same cost as the word matcher, retaining the path so a walkthrough can show the timing alignment.
export function alignFrames(a,b) {
  if(!a?.length||!b?.length)return {path:[],score:Infinity};
  const rows=Array.from({length:a.length+1},()=>new Float64Array(b.length+1).fill(Infinity));rows[0][0]=0;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)rows[i][j]=distance(a[i-1],b[j-1])+Math.min(rows[i-1][j],rows[i][j-1],rows[i-1][j-1]);
  let i=a.length,j=b.length;const path=[];
  while(i&&j){path.push([i-1,j-1]);const options=[rows[i-1][j-1],rows[i-1][j],rows[i][j-1]],best=options.indexOf(Math.min(...options));if(best!==2)i--;if(best!==1)j--;}
  return {path:path.reverse(),score:rows[a.length][b.length]/(a.length+b.length)};
}
