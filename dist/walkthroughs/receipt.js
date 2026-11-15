import { readReceipt } from '../demos/vision.js';
import { svg, label, arrow, inkPixels, esc } from './shared.js';

export function receiptEvidence(demo) {
  const s=demo.state,amount=String(s.amount),printed=[`${amount.slice(0,-2)}.${amount.slice(-2)}`,'7.20'];
  const rows=readReceipt(printed,s.damage/100);
  const digits=rows.flatMap((row,r)=>row.digits.map((digit,c)=>({r,c,printed:Number(digit),read:row.matches[c][0].label,pixels:row.images[c],matches:row.matches[c]})));
  const selected=digits.find(d=>d.printed!==d.read)??digits[0];
  return {printed,rows,selected,errors:digits.filter(d=>d.printed!==d.read).length,total:rows.reduce((sum,row)=>sum+Number(row.text),0),original:printed.reduce((sum,row)=>sum+Number(row),0)};
}

function receipt(a,{highlight=false,decoded=false}={}) {
  const rows=a.rows.map((row,r)=>`<div class="walk-receipt-row">${row.images.map((pixels,c)=>`${c===row.images.length-2?'<span class="walk-receipt-dot">.</span>':''}<span class="walk-receipt-digit ${highlight&&a.selected.r===r&&a.selected.c===c?'is-highlighted':''} ${decoded&&+row.digits[c]!==row.matches[c][0].label?'is-misread':''}">${decoded?`<span>${row.matches[c][0].label}</span>`:svg(inkPixels(pixels,5,7,0,0,8),`Item ${r+1}, digit ${c+1}, damaged picture`,'0 0 40 56')}</span>`).join('')}</div>`).join('');
  return `<div class="walk-receipt-amounts ${decoded?'is-decoded':''}">${rows}</div>`;
}
function digit(pixels,description){return svg(inkPixels(pixels,5,7,0,0,8),description,'0 0 40 56');}
function compare(a,winnerOnly=false) {
  const selected=a.selected;
  const matches=selected.matches.map((m,i)=>`<figure class="walk-digit-match ${winnerOnly?(i?'is-quiet':'is-chosen'):''}">${digit(m.features,`Stored shape for ${m.label}`)}<figcaption>${m.label}</figcaption>${winnerOnly?`<span>${Math.round(m.distance*m.distance)} different</span>`:''}</figure>`).join('');
  return `<div class="walk-receipt-compare"><figure class="walk-digit-input">${digit(selected.pixels,'The same highlighted digit from your receipt')}<figcaption>Your picture</figcaption></figure><span class="walk-receipt-arrow" aria-hidden="true">→</span><div class="walk-digit-examples">${matches}</div></div>`;
}
export function receiptWalkthrough(d) {
  const a=receiptEvidence(d),chosen=a.selected,wrong=chosen.printed!==chosen.read;
  return {
    caveat:'The digit positions are already marked in this demo. A full receipt reader must find the text too.',
    steps:[
      {title:'Start with your picture',text:'The model sees light and dark squares. It has to turn these shapes into numbers.',visual:`<div class="walk-receipt">${receipt(a)}<p class="walk-visual-note">${d.state.damage}% damaged pixels</p></div>`},
      {title:'Look at one digit',text:'It takes one shape at a time. We’ll follow the highlighted digit through the model.',visual:`<div class="walk-receipt-crop"><div>${receipt(a,{highlight:true})}</div><span class="walk-receipt-arrow" aria-hidden="true">→</span><figure>${digit(chosen.pixels,'Enlarged picture of the highlighted receipt digit')}<figcaption>One digit</figcaption></figure></div>`},
      {title:'Compare with familiar shapes',text:`It compares the picture with ten stored digit shapes. These are the three closest matches.`,visual:compare(a)},
      {title:`Read it as ${chosen.read}`,text:wrong?`The shape for ${chosen.read} has the fewest different squares. Damage made the printed ${chosen.printed} look more like a ${chosen.read}.`:`The shape for ${chosen.read} has the fewest different squares, so the model chooses that number.`,visual:compare(a,true)},
      {title:'Add the numbers it read',text:a.errors?`${a.errors===1?'One digit was':`${a.errors} digits were`} misread. The total becomes ${a.total.toFixed(2)}, instead of the printed ${a.original.toFixed(2)}.`:'It reads the remaining digits the same way, then adds the two amounts to get the total.',visual:`<div class="walk-receipt-sum">${receipt(a,{decoded:true})}<div class="walk-receipt-total"><span>Total</span><strong>${a.total.toFixed(2)}</strong></div></div>`}
    ]
  };
}
export const walkthroughs={receipt:receiptWalkthrough};
