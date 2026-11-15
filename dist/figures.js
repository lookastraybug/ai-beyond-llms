// Original blue-ink miniatures. Geometry is shared; every exhibit has its own scene.
const wash='fill="currentColor" fill-opacity=".07"';
const shade='fill="currentColor" fill-opacity=".16"';
const solid='fill="currentColor"';
const paper='fill="var(--paper, #fcfcfb)"';
const faint='opacity=".28"';
const dash='stroke-dasharray="2 4" opacity=".45"';
const line=(x1,y1,x2,y2,a='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${a}/>`;
const rect=(x,y,w,h,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${a}/>`;
const circle=(x,y,r,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`;
const path=(d,a='')=>`<path d="${d}" ${a}/>`;
const group=(s,transform='',a='')=>`<g ${transform?`transform="${transform}"`:''} ${a}>${s}</g>`;
const ellipse=(x,y,rx,ry,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${a}/>`;
const arrow=(x,y,l=20)=>path(`M${x} ${y}h${l}m-4-4 4 4-4 4`,'opacity=".55"');
const corners=(x,y,w,h)=>path(`M${x} ${y+9}v-9h9M${x+w-9} ${y}h9v9M${x+w} ${y+h-9}v9h-9M${x+9} ${y+h}h-9v-9`,'stroke-width="1.7"');
const ticks=(x,y,n=5,step=5)=>Array.from({length:n},(_,i)=>line(x+i*step,y,x+i*step+5,y-5,faint)).join('');
const dots=(x,y,cols,rows,step=5)=>Array.from({length:cols*rows},(_,i)=>circle(x+(i%cols)*step,y+Math.floor(i/cols)*step,.65,'fill="currentColor" stroke="none" opacity=".28"')).join('');
const check=(x,y)=>path(`M${x} ${y}l4 4 8-10`,'stroke-width="1.7"');
const wave=(x,y,width,height,phase=0)=>Array.from({length:Math.floor(width/4)},(_,i)=>{const h=(.15+Math.abs(Math.sin(i*.86+phase)*Math.sin(i*.24+.4)))*height;return line(x+i*4,y-h/2,x+i*4,y+h/2,'stroke-width="1.6"');}).join('');
const photo=(x,y,w=48,h=40,a='')=>group(rect(0,0,w,h,`${paper} rx="1"`)+rect(4,4,w-8,h-12,wash)+circle(w*.69,h*.25,3,'opacity=".5"')+path(`M5 ${h-10}l${w*.25}-${h*.3} ${w*.18} ${h*.16} ${w*.2}-${h*.24} ${w*.27} ${h*.38}`,'opacity=".65"'),`translate(${x} ${y})`,a);
const portrait=(x,y,w=48,h=56,variant='sharp')=>{
  const cx=w/2,cy=h*.34,face=circle(cx,cy,w*.16,shade)+path(`M${w*.2} ${h-11}q${w*.3}-${h*.48} ${w*.6} 0`,wash);
  const eyes=variant==='closed'?path(`M${cx-7} ${cy-1}q2.5 3 5 0M${cx+2} ${cy-1}q2.5 3 5 0`):circle(cx-4,cy-1,.9,solid)+circle(cx+4,cy-1,.9,solid);
  const detail=eyes+path(`M${cx-3} ${cy+5}q3 2 6 0`,'opacity=".7"');
  const subject=variant==='soft'?group(face,'translate(-1.5 .8)','opacity=".25"')+group(face,'translate(1.5 -.8)','opacity=".25"')+group(face+detail,'','opacity=".35"'):face+detail;
  return group(rect(0,0,w,h,`${paper} rx="1"`)+rect(4,4,w-8,h-12,wash)+subject+line(8,h-5,w-8,h-5,faint),`translate(${x} ${y})`);
};
const person=(x,y,scale=1,a='')=>group(circle(0,0,5,shade)+path('M0 7v19M-12 17l12-7 12 7M0 26l-10 18M0 26l10 18'),`translate(${x} ${y}) scale(${scale})`,a);
const house=(x,y,w=28)=>group(path(`M0 16L${w/2} 4 ${w} 16M4 13v23h${w-8}V13`,paper)+rect(w/2-3,23,6,13,wash)+rect(7,18,4,5,wash),`translate(${x} ${y})`);
const car=(x,y,a='')=>group(rect(0,0,17,31,`${wash} rx="5"`)+rect(3,6,11,15,'rx="3"')+path('M3 9h11M3 19h11M-1 5v4M18 5v4M-1 22v4M18 22v4'),`translate(${x} ${y})`,a);
const leaf=(x,y,scale=1,a='')=>group(path('M0 39C-35 24-32-4 0-28C32-4 35 24 0 39Z',wash)+path('M0 49V-21M0 25l-18-14M0 10l-20-16M0-4l-11-12M0 28l18-14M0 12l20-16M0-3l11-12','opacity=".8"'),`translate(${x} ${y}) scale(${scale})`,a);
const chair=(x,y,scale=1,a='',variant='slatted')=>{
  const back=variant==='round'?path('M4 39V20a18.5 18.5 0 0 1 37 0v19',shade)+path('M12 37V20M22 37V9M32 37V20',faint):variant==='stool'?'':path('M4 39V8q0-7 8-7h21q8 0 8 7v31',wash)+path('M10 8h25M10 14h25M10 20h25M10 26h25',faint);
  const seat=variant==='stool'?ellipse(22,41,22,6,wash)+path('M7 45l-4 29M37 45l5 29M22 47v22M5 62h35'):path('M1 40h43l-5 9H6ZM7 49l-3 25M37 49l5 25M12 48l1 19M32 48l-1 19');
  return group(back+seat,`translate(${x} ${y}) scale(${scale})`,a);
};
const scenes={
  'next-song':()=>{
    let s=rect(20,31,91,83,`${wash} rx="3"`)+rect(24,35,83,65,`${paper} rx="2"`);
    [28,23,18,12].forEach(r=>s+=circle(60,67,r,r===12?shade:'opacity=".65"'));
    s+=circle(60,67,2,solid)+path('M93 45V70L81 83M93 45l4-3M78 82l6 4','stroke-width="1.8"')+circle(93,44,3,paper)+rect(29,105,18,3,shade)+circle(98,107,2,solid);
    s+=path('M116 71h9q7 0 7-7V42q0-7 7-7h9M132 64v26q0 7 7 7h9',dash);
    [30,58,86].forEach((y,i)=>{s+=rect(148,y,47,21,`${i===0?shade:paper} rx="2"`)+circle(160,y+10.5,6)+circle(160,y+10.5,1.5,solid)+line(171,y+8,188-i*3,y+8,'opacity=".6"')+line(171,y+13,183,y+13,faint);});
    return s;
  },
  'photo-groups':()=>path('M16 31Q67 4 107 35Q129 72 95 100Q50 126 16 89Z',dash)+path('M132 56Q160 31 201 61Q217 86 192 118Q148 137 124 104Z',dash)+photo(25,35,45,37,'transform-origin="47px 53px"')+photo(63,63,47,38)+photo(133,65,40,34)+photo(163,88,37,31)+circle(74,34,3,solid)+line(76,37,91,58,dash)+line(153,101,167,108,dash)+dots(28,92,4,2),
  'faster-route':()=>{
    let s='';const blocks=[[24,26,28,23],[66,26,34,23],[114,26,28,23],[157,26,37,23],[24,64,28,18],[66,64,34,18],[114,64,28,18],[157,64,37,18],[24,97,28,25],[66,97,34,25],[114,97,28,25],[157,97,37,25]];
    blocks.forEach(([x,y,w,h],i)=>s+=rect(x,y,w,h,wash)+(i%3===0?ticks(x+4,y+h-4,Math.floor((w-10)/5)):''));
    s+=path('M18 56H108V90H150V56H202','stroke-width="3"')+circle(18,56,4,`${paper} stroke-width="2"`)+circle(202,56,4,solid)+path('M108 56h42',dash)+line(125,51,135,61,'stroke-width="2"')+line(125,61,135,51,'stroke-width="2"')+path('M180 86v-17m-4 4 4-4 4 4',faint);return s;
  },
  'handwriting':()=>{
    let s=rect(25,22,80,99,`${paper} rx="2"`);for(let y=38;y<115;y+=16)s+=line(29,y,100,y,faint);s+=line(39,26,39,116,faint)+path('M49 52C48 33 90 30 87 52C85 68 50 78 49 98L88 96','stroke-width="3.5"');s+=arrow(113,72,18)+rect(144,43,49,59,`${wash} rx="3"`)+path('M155 60C154 48 183 48 181 61C179 72 155 81 155 90H182','stroke-width="2"')+dots(149,107,9,2);return s;
  },
  'spam':()=>{
    const envelope=(x,y,a='')=>group(rect(0,0,39,25,`${paper} rx="2"`)+path('M1 2l18.5 14L38 2M1 24l13-11M38 24L25 13'),`translate(${x} ${y})`,a);
    return envelope(24,30,'opacity=".4"')+envelope(31,40,'opacity=".6"')+envelope(38,50)+path('M84 63h24V36h31M108 63v38h31','opacity=".65"')+circle(108,63,4,shade)+envelope(149,24)+check(162,61)+rect(155,87,29,28,`${wash} rx="1"`)+path('M151 86h37M163 80h13M163 94v14M169 94v14M175 94v14')+dots(24,89,8,3);
  },
  'voice-isolation':()=>{
    let s=rect(25,34,24,47,`${shade} rx="12"`)+path('M19 65v4a18 18 0 0 0 36 0v-4M37 87v20M25 108h24');for(let y=42;y<72;y+=6)s+=line(32,y,42,y,'opacity=".6"');
    s+=wave(68,55,60,32,2)+wave(68,89,60,13,5)+path('M138 31v78',dash)+wave(152,71,49,35)+path('M143 116h54',faint);return s;
  },
  'sound-alerts':()=>rect(29,29,51,84,`${wash} rx="7"`)+rect(35,35,39,32,`${paper} rx="3"`)+circle(54.5,89,12)+circle(54.5,89,7,shade)+path('M87 54q18 17 0 34M94 45q27 25 0 51','opacity=".45"')+rect(133,31,56,84,`${paper} rx="7"`)+line(151,38,171,38,faint)+path('M150 78V66a11 11 0 0 1 22 0v12l5 7h-32ZM157 89a4 4 0 0 0 8 0',shade)+path('M143 59l-4-4M178 59l4-4M161 47v-5')+circle(161,106,2,faint),
  'odd-purchase':()=>{
    let s=path('M24 111H197M30 28V111',faint)+path('M43 92Q65 50 103 75Q127 112 76 112Q45 112 43 92Z',wash);
    [[55,91],[65,82],[73,100],[84,88],[96,96],[79,76],[62,103],[91,80],[101,104]].forEach(([x,y])=>s+=circle(x,y,2.2,solid));
    s+=circle(158,43,5,solid)+circle(158,43,12,'stroke-dasharray="2 3"')+path('M109 83L147 52',dash)+rect(149,75,44,28,`${paper} rx="3"`)+line(150,83,192,83,'stroke-width="4" opacity=".15"')+line(155,94,167,94)+rect(176,91,9,5,shade);return s;
  },
  'similar-products':()=>chair(34,32,1)+corners(26,24,62,90)+path('M98 69h18M116 45v54M116 45h18M116 99h18',dash)+chair(147,21,.55)+chair(142,79,.48,'opacity=".65"','round')+chair(177,79,.48,'opacity=".65"','stool')+circle(190,43,8,wash)+check(185,43),
  'plant':()=>leaf(102,63,1.1)+path('M102 117q12-4 23-2M102 104q-9-4-16-2','opacity=".5"')+corners(61,22,82,101)+line(142,48,168,37,dash)+circle(181,32,15,wash)+leaf(181,31,.32)+line(146,88,173,93,dash)+path('M164 104q10-22 26-23M170 101l2-9M178 92l9-2','opacity=".5"')+dots(28,41,4,11),
  'follow-subject':()=>rect(19,26,182,92,'rx="3" opacity=".4"')+path('M23 95Q89 101 191 63',dash)+person(48,55,.85,'opacity=".35"')+person(101,48,.9,'opacity=".6"')+person(157,43,1)+corners(133,29,48,69)+circle(157,64,2,solid)+path('M84 34h12M145 109h26',faint),
  'remove-background':()=>{
    let s=photo(20,33,73,82)+leaf(56,67,.62);for(let r=0;r<7;r++)for(let c=0;c<6;c++)if((r+c)%2===0)s+=rect(138+c*9,37+r*10,9,10,'fill="currentColor" fill-opacity=".075" stroke="none"');
    s+=rect(134,33,62,82,'opacity=".45"')+arrow(105,73,17)+leaf(165,67,.62)+path('M164 44C139 62 143 88 164 96C187 83 190 62 164 44Z','stroke-dasharray="2 3" stroke-width="2.2" opacity=".45"');return s;
  },
  'restore-photo':()=>photo(23,29,76,90)+path('M66 29l-7 12 9 10-12 14 9 10-10 16 8 10-5 18','stroke="var(--paper, #fcfcfb)" stroke-width="7"')+path('M66 29l-7 12 9 10-12 14 9 10-10 16 8 10-5 18','stroke-dasharray="2 4" opacity=".4"')+arrow(106,73,17)+photo(134,29,65,90)+corners(147,52,37,45)+line(141,108,191,108,faint),
  'best-shot':()=>group(portrait(28,37,61,74,'closed'),'rotate(-12 58 74)','opacity=".65"')+group(portrait(132,37,61,74,'soft'),'rotate(12 162 74)','opacity=".65"')+portrait(77,22,68,91)+corners(71,16,80,103)+circle(137,108,10,`${paper} stroke-width="1.4"`)+check(131,108),
  'receipt':()=>{
    let s=path('M27 22H94V121L88 117 82 121 76 117 70 121 64 117 58 121 52 117 46 121 40 117 34 121 27 117Z',paper)+rect(36,32,49,9,shade);[53,67,81].forEach((y,i)=>{s+=line(36,y,57+i*5,y,'opacity=".7"')+line(74,y,85,y,'stroke-width="2"')+rect(32,y-5,57,10,'stroke-dasharray="2 3" opacity=".4"');});s+=line(36,94,85,94,faint)+line(66,103,85,103,'stroke-width="2"')+arrow(103,71,19)+rect(134,37,65,73,`${wash} rx="2"`);[52,72,92].forEach((y,i)=>{s+=rect(143,y-4,7,7,paper)+line(156,y,177+i*4,y)+line(156,y+5,186,y+5,faint);});return s;
  },
  'parking':()=>{
    let s=path('M20 67H200M20 79H200','opacity=".3"');for(let c=0;c<5;c++){s+=path(`M${22+c*36} 24v36h31V24M${22+c*36} 121V86h31v35`,faint);if(c!==2)s+=car(29+c*36,26);if(c!==1&&c!==4)s+=car(29+c*36,88);}
    s+=corners(94,23,31,38)+check(103,43)+path('M66 73h83m-5-3 5 3-5 3',dash);return s;
  },
  'arrival':()=>{
    let s=path('M21 111H112M28 101h26V63H25M65 101V43H89V101M99 101V75h25',faint)+rect(33,70,13,5,wash)+rect(72,50,10,7,wash)+rect(72,62,10,7,wash)+path('M36 118Q92 132 131 95',dash)+circle(155,67,36,`${paper} stroke-width="1.5"`)+circle(155,67,29,'opacity=".35"');for(let i=0;i<12;i++){const a=i/6*Math.PI;s+=line(155+Math.sin(a)*25,67-Math.cos(a)*25,155+Math.sin(a)*28,67-Math.cos(a)*28,'opacity=".4"');}s+=path('M155 48v19l15 8','stroke-width="2"')+circle(155,67,2,solid)+path('M143 26h24M155 26v5');return s;
  },
  'electricity':()=>path('M21 66L57 35 93 66M29 60v52h55V60',wash)+rect(39,73,15,15,paper)+rect(64,73,12,39,paper)+path('M64 30l-11 18h10l-8 15 19-22H63l7-11',shade)+path('M106 112h96M111 36v76',faint)+path('M114 92l12-5 12 9 12-29 12 13 12-23','stroke-width="1.7"')+path('M174 57l12-9 14 13','stroke-dasharray="3 4" stroke-width="1.7"')+path('M174 57l12-22 14 10v31l-14-14Z',`${wash} stroke="none"`)+circle(174,57,3,solid),
  'water-leak':()=>{
    let s=path('M25 36H100v24h25v20h-13V72H87V49H25',wash)+path('M90 28h18M99 28v8')+path('M118 87q-12 15 0 18q12-3 0-18Z',shade)+ellipse(118,114,25,4,faint)+path('M147 111h53M151 49v62',faint)+path('M153 98h8V79h5v19h8V64h5v34h17','opacity=".45"')+path('M153 91h45','stroke-width="1.7"')+ticks(26,56,8);return s;
  },
  'temperature':()=>circle(79,73,43,`${wash} stroke-width="1.5"`)+circle(79,73,36,paper)+circle(79,73,29,'stroke-dasharray="1 5" opacity=".4"')+`<text x="79" y="82" text-anchor="middle" fill="currentColor" stroke="none" font-family="Georgia, serif" font-size="27">21°</text>`+path('M65 97h28','stroke-width="2" opacity=".4"')+path('M131 110h66M136 44v66',faint)+path('M140 91h12V71h15V58h14V78h15','stroke-width="1.7"')+circle(166,32,8,wash)+path('M166 17v-4M181 32h4M147 32h4M177 21l3-3M155 21l-3-3','opacity=".6"'),
  'deliveries':()=>{
    let s=path('M52 103H24V51H109V105H183V51H145V30H70','stroke-dasharray="3 4" opacity=".55"')+house(24,14,30)+house(91,62,30)+house(162,15,30)+house(168,83,30);[ [25,51],[109,105],[183,51] ].forEach(([x,y])=>s+=circle(x,y,3,solid));s+=group(path('M0 6h41v29H0ZM41 15h17l11 12v8H41Z',paper)+path('M47 19h9l7 9H47Z',wash)+circle(14,36,7,paper)+circle(55,36,7,paper)+circle(14,36,2,shade)+circle(55,36,2,shade)+rect(9,13,23,14,wash),'translate(49 87)');return s;
  },
  'laundry':()=>{
    let s='';[27,91].forEach((x,i)=>{s+=rect(x,35,57,77,`${i?paper:wash} rx="3"`)+line(x,53,x+57,53,faint)+circle(x+44,44,3,shade)+line(x+8,44,x+23,44)+circle(x+28.5,81,21)+circle(x+28.5,81,16,shade)+path(`M${x+15} 84q12 11 27 0M${x+18} 72q10-6 22 1`,'opacity=".6"');});s+=path('M160 33v78M173 33v78M186 33v78M199 33v78',faint)+rect(161,42,37,12,shade)+rect(161,63,24,12,wash)+rect(174,84,24,12,shade)+line(24,118,151,118,faint);return s;
  },
  'small-room':()=>{
    let s=path('M34 119V25H187V119H102M68 119H34','stroke-width="2"')+path('M68 119V86a33 33 0 0 1 33 33','opacity=".5"')+rect(45,37,56,28,wash)+rect(49,41,22,20,paper)+rect(75,41,22,20,paper)+rect(139,37,36,62,wash)+rect(144,42,26,14,paper)+rect(144,61,26,31,'opacity=".35"')+rect(48,81,19,20,shade)+circle(116,78,13,wash)+path('M84 119V73H119V34',dash)+path('M27 25v94M23 25h8M23 119h8',faint);return s;
  },
  'suitcase':()=>rect(31,39,158,82,`${wash} rx="10"`)+rect(37,45,146,70,`${paper} rx="6"`)+path('M87 38V28q0-5 5-5h36q5 0 5 5v10M93 37v-8h34v8')+path('M47 55l14-7 12 7-6 10-5-3v28H48V62l-5 3-5-10Z',wash)+rect(77,51,43,25,`${shade} rx="5"`)+path('M80 57h37M80 62h37M80 67h37',faint)+rect(77,82,43,25,`${wash} rx="5"`)+path('M139 53h21v47q-1 10-14 7l-16-6q-5-7 9-9Z',wash)+path('M151 53v38M139 96l16 6',faint)+rect(36,73,5,14,shade)+rect(179,73,5,14,shade),
  'pantry':()=>{
    let s=ellipse(45,56,14,19,wash)+path('M40 41q-7-10 5-13M48 40q9-12 14-7')+path('M82 37l10 7-26 34Z',shade)+path('M86 39l5-12M89 41l13-8')+ellipse(40,99,17,9,wash)+path('M24 99q16 16 32 0M38 89v21',faint)+arrow(101,74,19)+ellipse(161,75,32,12,paper)+path('M129 75l8 24q24 15 48 0l8-24',wash)+path('M192 77h16M132 77h-8')+path('M148 59q-7-9 0-17M161 54q-7-9 0-17M174 59q-7-9 0-17',faint)+path('M143 108h36',faint);return s;
  },
  'recycling':()=>{
    let s='';[33,90,147].forEach((x,i)=>{s+=rect(x,68,41,49,`${i===0?shade:wash} rx="2"`)+path(`M${x-3} 66h47M${x+13} 60h15`)+line(x+9,80,x+9,104,faint)+line(x+32,80,x+32,104,faint);});s+=path('M48 21h9v12l5 8v13H43V41l5-8Z',paper)+path('M47 43h11M49 26h7',faint)+rect(100,32,20,24,`${paper} rx="4"`)+ellipse(110,34,10,3)+path('M157 30l22-5 9 23-22 6Z',wash)+path('M161 34l12-3M164 40l12-3M167 46l12-3',faint)+path('M53 57v7M110 59v5M174 57v7',dash);return s;
  },
  'vacuum':()=>path('M25 119V25H194V119H25Z','opacity=".3"')+rect(38,36,42,26,wash)+rect(147,36,34,58,wash)+rect(38,92,26,15,wash)+path('M88 34V106H132V74H96V52H136','stroke-dasharray="3 4" opacity=".6"')+circle(111,93,20,`${paper} stroke-width="1.6"`)+circle(111,93,14,shade)+rect(103,86,16,7,`${paper} rx="3"`)+circle(111,99,2,solid)+path('M88 93h-5M93 110l-4 4M132 93h5',faint)+dots(112,36,4,3),
  'board-game':()=>{
    let s=rect(24,28,84,84,`${wash} rx="2"`)+path('M52 28v84M80 28v84M24 56h84M24 84h84','opacity=".5"');[[38,42],[94,70]].forEach(([x,y])=>s+=path(`M${x-7} ${y-7}l14 14m0-14-14 14`,'stroke-width="2"'));s+=circle(66,70,8,'stroke-width="2"')+circle(94,98,8,'stroke-width="2"')+path('M116 70h17V42h19M133 70v28h19','opacity=".6"')+rect(155,29,32,27,wash)+rect(155,86,32,27,paper)+circle(171,42,6)+path('M166 94l10 10m0-10-10 10',faint)+circle(133,70,3,solid);return s;
  },
  'puzzle':()=>{
    let s=rect(47,21,104,104,paper);for(let i=1;i<4;i++)s+=line(47+i*26,21,47+i*26,125,`stroke-width="${i===2?1.8:1}" opacity="${i===2?.8:.3}"`)+line(47,21+i*26,151,21+i*26,`stroke-width="${i===2?1.8:1}" opacity="${i===2?.8:.3}"`);s+=rect(100,48,24,24,shade);[[0,0,1],[3,0,4],[1,1,4],[0,2,2],[3,2,3],[1,3,3],[2,3,2]].forEach(([x,y,n])=>s+=`<text x="${60+x*26}" y="${40+y*26}" fill="currentColor" stroke="none" font-size="15" text-anchor="middle">${n}</text>`);s+=`<text x="112" y="66" fill="currentColor" stroke="none" font-size="15" text-anchor="middle">1</text>`+path('M160 60h24m-4-4 4 4-4 4',dash)+check(169,91)+dots(26,42,2,10);return s;
  },
  'game-character':()=>{
    let s=path('M20 113H200',faint)+rect(23,101,44,12,wash)+rect(87,77,40,36,wash)+rect(153,49,44,64,wash)+path('M58 91Q76 46 101 68M119 66Q141 19 171 40',dash)+rect(37,69,18,23,`${shade} rx="4"`)+circle(43,77,1.3,solid)+circle(50,77,1.3,solid)+path('M38 92v8M53 92v8M34 78l-5 7M58 78l6-7')+path('M174 22l4 6 7 1-5 5 1 7-7-3-6 3 1-7-5-5 7-1Z',shade)+path('M73 108l6-8 6 8M134 108l6-8 6 8',faint);return s;
  },
  'image-noise':()=>{
    let s='';for(let g=0;g<3;g++){const x=20+g*67;for(let r=0;r<10;r++)for(let c=0;c<10;c++){const ring=Math.abs(Math.hypot(c-4.5,r-4.5)-3)<.8,random=((r*37+c*23+g*7)%17)/17;const opacity=g===0?.08+random*.65:g===1?(ring?.45+random*.4:random*.23):(ring?.85:.03);s+=rect(x+c*4.6,49+r*4.6,4,4,`fill="currentColor" fill-opacity="${opacity}" stroke="none"`);}if(g<2)s+=arrow(x+51,72,10);s+=path(`M${x} 104h44`,faint);}return s;
  },
  'upscale':()=>{
    let s='';const shape=(c,r)=>Math.abs(c-r)<1.3||(c>3&&c<7&&r>2&&r<8);for(let r=0;r<6;r++)for(let c=0;c<6;c++)s+=rect(27+c*5,57+r*5,5,5,`fill="currentColor" fill-opacity="${shape(c*1.7,r*1.7)?.6:.07}" stroke="none"`);s+=rect(26,56,32,32,'opacity=".4"')+path('M63 56L113 31M63 88l50 27',dash)+rect(116,28,88,88,'opacity=".4"');for(let r=0;r<10;r++)for(let c=0;c<10;c++)s+=rect(120+c*8,32+r*8,7,7,`fill="currentColor" fill-opacity="${shape(c,r)?.73:.04}" stroke="none"`);s+=circle(79,73,13,paper)+path('M74 73h10M79 68v10M89 83l9 9','stroke-width="1.7"');return s;
  },
  'captions':()=>rect(22,30,176,86,`${wash} rx="3"`)+wave(40,57,140,28)+rect(43,83,135,20,`${paper} rx="2"`)+path('M53 92h23M83 92h36M126 92h19M152 92h17','stroke-width="2"')+path('M31 21v-4h19M170 17h19v4',faint)+line(103,72,103,79,dash)+path('M29 108h11M180 108h11',faint),
  'separate-music':()=>{
    let s=circle(52,72,32,wash)+circle(52,72,26,'opacity=".5"')+circle(52,72,19,'opacity=".5"')+circle(52,72,10,shade)+circle(52,72,2,solid)+path('M91 72h20V35h18M111 72h18M111 72v37h18',dash);[35,72,109].forEach((y,i)=>s+=wave(138,y,60,22,i*2));return s;
  },
  'movement':()=>{
    const pts=[[83,29],[83,43],[61,54],[43,40],[105,54],[122,32],[83,74],[66,105],[106,105]];
    let s=path('M23 116H144M30 20h15M30 20v15M140 20h-15M140 20v15','opacity=".3"');[[1,2],[2,3],[1,4],[4,5],[1,6],[6,7],[6,8]].forEach(([a,b])=>s+=line(...pts[a],...pts[b],'stroke-width="2"'));pts.forEach(([x,y],i)=>s+=circle(x,y,i===0?8:3,`${i===0?wash:paper} stroke-width="1.5"`));s+=path('M131 32Q170 24 174 58',dash)+circle(174,68,10,shade)+rect(151,110,46,7,`${wash} rx="2"`)+path('M174 85v16m-4-4 4 4 4-4',faint);return s;
  },
  'crowds':()=>{
    let s=path('M22 62l9-21h75l9 21Z',wash)+path('M26 62v47h86V62')+rect(34,73,28,25,paper)+rect(76,73,24,36,paper)+path('M43 43l-4 19M61 43l-1 19M79 43l2 19M97 43l5 19','opacity=".5"')+line(20,114,117,114,faint)+path('M132 115h69M136 34v81',faint);[18,30,49,62,37,21].forEach((h,i)=>s+=rect(142+i*9,109-h,5,h,i===0?shade:'fill="currentColor" fill-opacity=".1" stroke="none"'));s+=person(46,93,.44,'opacity=".65"')+person(62,96,.38,'opacity=".3"')+circle(144,76,6,paper)+path('M144 73v3l2 1');return s;
  }
};
const order=Object.keys(scenes);
export function drawing(type,index=0,id=order[index]){
  const scene=scenes[id]||scenes[order[index%order.length]];
  return `<svg class="eg-art" viewBox="0 0 220 144" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${scene()}</g></svg>`;
}
