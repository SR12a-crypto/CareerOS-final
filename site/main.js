import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mob=innerWidth<760||matchMedia('(pointer:coarse)').matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',2400)};
function rnd(seed){let s=2166136261;for(const c of String(seed))s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}

/* ================= careers ================= */
const C=[
['swe','Software engineer','Technology',[.8,.5,.3,.6,.1,.7,.5,.5],['computers','math'],['tech','money'],'Strong long-term demand, but entry level roles are more competitive as AI writes routine code.','BTech or BSc in Computer Science, or a strong self-taught portfolio',['Programming in Python or JavaScript','Data structures and algorithms','Building and shipping small projects'],['Junior developer','Senior engineer','Staff engineer or engineering lead'],'Fast change. Skills go stale in 3 to 5 years if you stop learning.'],
['ml','AI and machine learning engineer','Technology',[.9,.4,.2,.5,.1,.9,.5,.8],['math','computers','science'],['tech','health'],'One of the fastest growing fields globally, concentrated in a few hubs.','Degree in CS, maths or statistics, often a master\'s',['Linear algebra and statistics','Python and PyTorch','Reading research papers'],['ML engineer','Senior ML engineer','Head of AI or research lead'],'Heavy maths. Hype cycles make hiring swing up and down.'],
['ds','Data scientist','Data',[.9,.3,.3,.3,.1,1,.3,.6],['math','computers','business'],['money','health','tech'],'Steady demand across every industry; simple reporting work is being automated.','Degree in statistics, maths, economics or CS',['Statistics','SQL and Python','Explaining numbers to non-experts'],['Data analyst','Data scientist','Analytics director'],'Much of the job is cleaning messy data, not modelling.'],
['sec','Cybersecurity analyst','Technology',[.8,.3,.2,.5,.1,.7,.4,.5],['computers','math'],['tech','inequality'],'Persistent global shortage of skilled people, expected to last.','Degree in CS or IT, plus certifications',['Networking basics','Linux and scripting','Capture-the-flag practice'],['Security analyst','Security engineer','Chief information security officer'],'On-call stress. Attackers do not keep office hours.'],
['doc','Doctor','Health',[.8,.1,.9,.5,.2,.4,.2,1],['bio','science'],['health'],'Shortages in most countries as populations age; very hard entry.','MBBS or MD, 5 to 6 years plus residency',['Biology and chemistry','Clear communication','Staying calm under pressure'],['Junior doctor','Specialist','Senior consultant or department head'],'Longest training of any path here. High stress, long shifts.'],
['nur','Nurse practitioner','Health',[.5,.1,1,.6,.2,.2,.1,.5],['bio','science'],['health','inequality'],'Very high demand worldwide and among the most mobile careers across borders.','BSc Nursing, later an advanced practice qualification',['Biology','Empathy and patience','Working in teams'],['Registered nurse','Specialist nurse','Nurse practitioner or nursing director'],'Physically demanding. Pay varies hugely between countries.'],
['bio','Biomedical researcher','Science',[1,.4,.2,.5,.2,.6,.4,1],['bio','science','math'],['health'],'Growing with biotech and gene therapy; academic jobs are scarce, industry jobs better paid.','BSc then PhD in biology, biotech or biochemistry',['Lab technique','Statistics','Scientific writing'],['Research assistant','Scientist','Principal investigator or R&D head'],'Low pay during a long PhD. Experiments fail often.'],
['ren','Renewable energy engineer','Climate',[.8,.4,.3,.8,.5,.5,.4,.6],['math','science'],['climate'],'Strong growth as countries build solar, wind, storage and grids.','BTech or BEng in electrical, mechanical or energy engineering',['Physics','Electrical systems','CAD and simulation tools'],['Graduate engineer','Project engineer','Chief engineer or energy developer'],'Tied to government policy, which can change.'],
['env','Climate scientist','Climate',[.9,.3,.3,.4,.9,.7,.3,.8],['science','bio','math'],['climate'],'Rising demand in government, insurance and corporate climate risk.','BSc in environmental science, geography or earth science, often an MSc',['Field work','GIS mapping','Data analysis'],['Field scientist','Climate risk analyst','Programme director'],'Funding depends on grants and politics.'],
['arc','Architect','Design',[.6,.9,.4,.8,.3,.3,.4,.8],['art','math'],['climate','culture'],'Steady; growing interest in sustainable and adaptive buildings.','BArch, 5 years, plus licensing',['Drawing and 3D modelling','Physics of structures','Presenting ideas'],['Junior architect','Project architect','Partner or own practice'],'Long training. Early salaries are modest.'],
['ux','Product designer','Design',[.6,.9,.7,.4,.1,.4,.4,.4],['art','computers'],['tech','culture'],'Good demand, but competitive; AI handles more routine layout work.','Degree in design, HCI or psychology, or a strong portfolio',['Sketching and Figma','User research','Visual communication'],['Junior designer','Senior product designer','Design director'],'Your portfolio matters more than your degree, so you must keep making things.'],
['game','Game developer','Creative tech',[.7,.9,.3,.6,.1,.5,.7,.5],['computers','art','math'],['culture','tech'],'Large global industry with frequent layoffs; indie routes are open but risky.','Degree in CS or game design, or a portfolio of shipped games',['C# or C++','Game engines like Unity or Godot','Finishing small games'],['Junior developer','Lead developer','Studio founder or creative director'],'Crunch periods and unstable studios are common.'],
['anim','Film and animation artist','Creative',[.3,1,.4,.6,.2,.2,.7,.4],['art','lang'],['culture'],'Growing streaming and game demand; AI tools are changing entry level work fast.','Degree or diploma in animation, film or fine arts',['Drawing every day','Storytelling','Blender or Maya'],['Junior artist','Senior artist','Director or art director'],'Income can be irregular. Freelance is common.'],
['rob','Robotics engineer','Engineering',[.8,.6,.2,1,.3,.6,.5,.7],['math','science','computers'],['tech','health'],'Growing with automation in factories, logistics and healthcare.','BTech in mechanical, electronics or mechatronics, often an MS',['Physics and maths','Electronics and Arduino','Programming robots'],['Robotics engineer','Senior engineer','Head of robotics'],'Hardware is slow and expensive; projects take years.'],
['tch','Teacher and learning designer','Education',[.5,.6,1,.3,.2,.3,.1,.5],['lang','history','science'],['inequality','culture'],'Constant need everywhere; edtech adds new roles in learning design.','Degree in your subject plus a teaching qualification',['Explaining clearly','Patience','Planning lessons'],['Teacher','Head of department','Principal or curriculum designer'],'Pay is lower than many paths here, workload is high.'],
['psy','Psychologist','Health',[.7,.3,1,.1,.1,.4,.2,.9],['bio','lang','history'],['health','inequality'],'Demand rising quickly as mental health care expands.','BA or BSc Psychology, then a master\'s or doctorate and licensing',['Listening','Biology and statistics','Writing'],['Trainee counsellor','Licensed psychologist','Clinical lead or private practice'],'Emotionally heavy. Long route to licence.'],
['law','Technology lawyer','Law',[.8,.4,.8,.1,.1,.4,.4,.7],['lang','history','business'],['inequality','tech'],'Steady; routine document work is being automated, judgement work is not.','LLB or JD, then bar exams',['Reading closely','Arguing in writing','Public speaking'],['Associate','Senior associate','Partner or general counsel'],'Long hours early on. Junior research work is shrinking.'],
['fnd','Startup founder','Business',[.6,.7,.8,.5,.2,.5,1,.3],['business','computers'],['money','tech','climate'],'No job market to enter: you create one. Most startups fail; the skills carry over.','Any degree, or none; often a few years working first',['Selling an idea','Budgeting','Building a first product'],['First startup or early employee','Founder of a growing company','Serial founder or investor'],'Highest risk on this list. Income can be zero for years.'],
['fin','Financial analyst','Finance',[.9,.2,.5,.1,.1,.9,.6,.5],['math','business'],['money'],'Steady; modelling is increasingly automated, judgement and client trust are not.','Degree in finance, economics or commerce, plus CFA or similar',['Spreadsheets','Accounting basics','Reading company reports'],['Analyst','Portfolio manager','Director or fund manager'],'Long hours in banking. Pay depends heavily on market cycles.'],
['jrn','Journalist and writer','Media',[.6,.8,.8,.2,.3,.3,.6,.4],['lang','history'],['inequality','culture'],'Traditional newsrooms are shrinking; independent and specialist writing is growing.','Degree in journalism, English or a subject you will cover',['Writing every week','Interviewing','Checking facts'],['Reporter','Senior writer or editor','Editor in chief or independent publisher'],'Unstable income for many. You need a niche.'],
['pol','Civil services and policy','Government',[.7,.3,.8,.2,.2,.5,.2,.6],['history','lang','business'],['inequality','climate','health'],'Stable jobs; entry through tough competitive exams in many countries.','Any degree, plus civil service exams or a policy master\'s',['Current affairs','Economics','Writing briefs'],['Officer or policy analyst','Senior officer','Secretary or director level'],'Exams can take years of attempts. Change is slow.'],
['agr','Agri-tech scientist','Food',[.7,.4,.3,.7,.8,.5,.4,.6],['bio','science'],['climate','health','inequality'],'Growing with food security, climate-resilient crops and food processing.','BSc in agriculture, food technology or biotech',['Biology and chemistry','Field trials','Data from sensors'],['Field or lab scientist','Product lead','R&D head or agri founder'],'Rural postings and seasonal work.'],
['scm','Supply chain manager','Business',[.7,.2,.7,.5,.3,.7,.4,.4],['math','business'],['money','climate'],'Strong demand after recent global shortages; analytics skills are prized.','Degree in business, engineering or operations',['Spreadsheets and data','Negotiation','Problem solving'],['Analyst or planner','Supply chain manager','Head of operations'],'Crisis driven. When things break, it is your problem.'],
['ev','EV and solar technician','Skilled trades',[.5,.3,.4,1,.7,.2,.3,.2],['science','sport'],['climate'],'Fast growth and a shortage of trained people; hard to automate.','Diploma or apprenticeship, 1 to 3 years',['Electrical basics','Safety practice','Working with your hands'],['Apprentice technician','Licensed electrician','Contractor running your own crew'],'Physical work, outdoors in all weather.']
].map((a,i)=>({id:a[0],t:a[1],f:a[2],w:a[3],sub:a[4],pr:a[5],out:a[6],deg:a[7],sk:a[8],roles:a[9],down:a[10],tone:i%8,motif:(i*5+3)%8}));

/* ================= painter: illustrated career scenes ================= */
const TONES=[
['#1b2433','#c9774a','#f6cc8f','#3d4250','#272b36','#121419'],
['#23465a','#e3b98f','#fde6bd','#4b6774','#314c59','#18262e'],
['#5f84a3','#ecd3a4','#fff3d6','#b48558','#8d613d','#4e321f'],
['#36524b','#c3c9a3','#f6eecb','#5c7757','#3c573d','#1d2f21'],
['#060a14','#1c2a47','#ebe6d4','#1a233b','#0f1629','#070b15'],
['#2a1611','#bd4b2c','#f8b46c','#5c2b1f','#3c1d16','#1a0d0a'],
['#7f888f','#d6d2c8','#f8f3e6','#9fa39f','#7a7f79','#4c514b'],
['#45515d','#dca85b','#ffe3a8','#776a4d','#584b36','#2a2419']];
function ridge(x,W,base,amp,r){const f=[r()*3+1.5,r()*7+4,r()*17+11],p=[r()*9,r()*9,r()*9];x.beginPath();x.moveTo(0,base+amp*2);for(let i=0;i<=W;i+=W/90){const u=i/W;const y=base-amp*(.55+.3*Math.sin(u*f[0]+p[0])+.12*Math.sin(u*f[1]+p[1])+.05*Math.sin(u*f[2]+p[2]));x.lineTo(i,y)}x.lineTo(W,base+amp*2);x.closePath();x.fill()}
function paintArt(x,W,H,c,salt=''){
  const r=rnd(c.id+salt),T=TONES[(c.tone+(salt?salt.length:0))%8];
  let g=x.createLinearGradient(0,0,0,H*.72);g.addColorStop(0,T[0]);g.addColorStop(1,T[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  const sx=W*(.22+r()*.56),sy=H*(.26+r()*.2),sr=H*(.06+r()*.05);
  g=x.createRadialGradient(sx,sy,0,sx,sy,sr*6);g.addColorStop(0,T[2]+'aa');g.addColorStop(1,T[2]+'00');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle=T[2];x.beginPath();x.arc(sx,sy,sr,0,7);x.fill();
  if(T===TONES[4]){for(let i=0;i<120;i++){x.fillStyle=`rgba(235,230,212,${r()*.8})`;x.fillRect(r()*W,r()*H*.6,1.2,1.2)}}
  x.fillStyle=T[3];ridge(x,W,H*.6,H*.2,r);
  const water=c.motif===7||r()<.25;
  x.fillStyle=T[4];ridge(x,W,H*.7,H*.12,r);
  motif(x,W,H,c.motif,T,r);
  if(water){g=x.createLinearGradient(0,H*.76,0,H);g.addColorStop(0,T[4]);g.addColorStop(1,T[5]);x.fillStyle=g;x.fillRect(0,H*.76,W,H*.24);x.fillStyle=T[2]+'88';for(let i=0;i<14;i++){const w=sr*(2.2-i*.12)*(.6+r()*.6);x.fillRect(sx-w/2+(r()-.5)*8,H*.78+i*H*.015,w,1.6)}}
  else{x.fillStyle=T[5];ridge(x,W,H*.86,H*.1,r)}
  const id=x.getImageData(0,0,W,H),d=id.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*14;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(id,0,0);
}
function motif(x,W,H,m,T,r){
  const by=H*.72;x.fillStyle=T[5];x.strokeStyle=T[5];
  if(m===0){for(let i=0;i<16;i++){const w=W*.035+r()*W*.03,h=H*.06+r()*H*.2,px=W*.15+i*W*.045;x.fillStyle=T[5];x.fillRect(px,by-h,w,h);x.fillStyle=T[2];for(let k=0;k<h/9;k++)if(r()<.35)x.fillRect(px+3+r()*(w-6),by-h+4+k*9,2.5,3)}}
  else if(m===1){for(let i=0;i<5;i++){const px=W*(.2+i*.15),h=H*(.25+r()*.1)*(1-i*.08);x.lineWidth=Math.max(1.5,W*.004);x.beginPath();x.moveTo(px,by);x.lineTo(px,by-h);x.stroke();const a=r()*6;for(let b=0;b<3;b++){const t=a+b*2.094;x.beginPath();x.moveTo(px,by-h);x.lineTo(px+Math.cos(t)*h*.42,by-h+Math.sin(t)*h*.42);x.stroke()}}}
  else if(m===2){const px=W*(.3+r()*.4),rr=H*.1;x.beginPath();x.arc(px,by-H*.06,rr,Math.PI,0);x.fill();x.fillRect(px-rr,by-H*.06,rr*2,H*.06);x.fillStyle=T[2];x.fillRect(px-2,by-H*.06-rr,4,rr*.5)}
  else if(m===3){const px=W*(.25+r()*.5);x.fillRect(px-3,by-H*.18,6,H*.18);for(let i=0;i<7;i++){x.beginPath();x.arc(px+(r()-.5)*H*.16,by-H*.2-r()*H*.12,H*.05+r()*H*.04,0,7);x.fill()}}
  else if(m===4){const px=W*.3,w=W*.4;x.fillRect(px-8,by-H*.03,w+16,H*.03);for(let i=0;i<6;i++)x.fillRect(px+i*w/5.4,by-H*.2,W*.022,H*.17);x.beginPath();x.moveTo(px-12,by-H*.2);x.lineTo(px+w/2,by-H*.29);x.lineTo(px+w+12,by-H*.2);x.fill()}
  else if(m===5){const px=W*(.3+r()*.4),h=H*.42;x.lineWidth=2;x.beginPath();x.moveTo(px-W*.04,by);x.lineTo(px,by-h);x.lineTo(px+W*.04,by);x.stroke();for(let i=1;i<9;i++){const y=by-h*i/9,w=W*.04*(1-i/9);x.beginPath();x.moveTo(px-w,y);x.lineTo(px+w,y);x.stroke()}x.fillStyle='#e8573a';x.beginPath();x.arc(px,by-h,3,0,7);x.fill()}
  else if(m===6){for(let i=0;i<4;i++){const px=W*(.22+i*.17),rr=H*(.05+r()*.03);x.fillStyle=T[5];x.beginPath();x.arc(px,by,rr,Math.PI,0);x.fill();x.fillStyle=T[2]+'cc';x.fillRect(px-rr*.7,by-rr*.35,rr*1.4,2)}}
  else{const px=W*(.3+r()*.4),s=H*.12;x.beginPath();x.moveTo(px,by-s*1.6);x.lineTo(px,by-s*.1);x.lineTo(px+s*.8,by-s*.1);x.closePath();x.fill();x.beginPath();x.moveTo(px-s*.7,by-s*.05);x.lineTo(px+s,by-s*.05);x.lineTo(px+s*.7,by+s*.12);x.lineTo(px-s*.5,by+s*.12);x.fill()}
}
function canvas(w,h){const k=document.createElement('canvas');k.width=w;k.height=h;return k}
const IMG={},GLOW=[];
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function preload(){await Promise.all(C.flatMap(c=>['a','b'].map(async s=>{const i=await loadImg(`img/${c.id}_${s}.jpg`);if(i)IMG[c.id+'_'+s]=i})))}
function drawCover(x,img,dx,dy,dw,dh,shift=0){const r=Math.max(dw/img.width,dh/img.height)*(1+shift*.25),w=img.width*r,h=img.height*r;x.drawImage(img,dx+(dw-w)/2-shift*dw*.12,dy+(dh-h)/2,w,h)}
function paintScene(x,W,H,c,salt,which='a',shift=0){const im=IMG[c.id+'_'+which];if(im){drawCover(x,im,0,0,W,H,shift);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,W,H)}else paintArt(x,W,H,c,salt)}
function computeGlow(){C.forEach((c,i)=>{const im=IMG[c.id+'_a'],col=new THREE.Color();if(!im){col.set(TONES[c.tone][1]);GLOW[i]=col;return}
  const k=canvas(48,28),x=k.getContext('2d');x.drawImage(im,0,0,48,28);const d=x.getImageData(0,0,48,28).data;let sx=0,sy=0,w=0;
  for(let j=0;j<d.length;j+=4){const r=d[j]/255,g=d[j+1]/255,b=d[j+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx-mn;if(sat<.08)continue;let h;if(mx===r)h=((g-b)/sat)%6;else if(mx===g)h=(b-r)/sat+2;else h=(r-g)/sat+4;h=h/6*Math.PI*2;sx+=Math.cos(h)*sat*mx;sy+=Math.sin(h)*sat*mx;w+=sat*mx}
  let hue=w?((Math.atan2(sy,sx)/(Math.PI*2))+1)%1:.05;const PAL=[[0,'#d8473f'],[.07,'#e0823a'],[.13,'#d9ae4f'],[.5,'#3fa3b3'],[.6,'#5a86d6'],[.75,'#8f6fd8'],[.88,'#d46c9f']];let best=PAL[0],bd=9;PAL.forEach(p=>{const d=Math.min(Math.abs(p[0]-hue),1-Math.abs(p[0]-hue));if(d<bd){bd=d;best=p}});if(hue>.2&&hue<.45)best=i%2?PAL[3]:PAL[1];col.set(best[1]);GLOW[i]=col})}
function featTexture(c){const k=canvas(1024,614),x=k.getContext('2d');paintScene(x,1024,614,c,'ft','a');const g=x.createLinearGradient(0,0,0,614);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.25,'rgba(0,0,0,0)');g.addColorStop(.65,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,0,1024,614);
  x.fillStyle='rgba(244,239,230,.92)';x.beginPath();x.arc(36,34,7,0,7);x.fill();x.font=`600 17px ${SANS}`;x.fillText(c.t.split(' ')[0].toLowerCase(),52,40);x.font=`500 14px ${SANS}`;['Work','Path','Contact'].forEach((t,j)=>x.fillText(t,770+j*76,40));
  x.font=`500 12px ${MONO}`;x.fillStyle='rgba(244,239,230,.75)';x.fillText(c.f.toUpperCase()+' / CAREER OS',72,494);x.fillStyle='#f6f1e7';fitText(x,QUOTE[c.id].replace(/[.,]$/,''),860,46,'italic '+SERIF);x.font=`italic ${fitText(x,QUOTE[c.id],860,46,SERIF)}px ${SERIF}`;x.fillText(QUOTE[c.id].replace(/[.,]$/,''),72,548);
  x.fillStyle='rgba(244,239,230,.35)';x.fillRect(72,572,320,1);
  const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const QUOTE={swe:'Ship small. Ship often.',ml:'Teach machines, and never stop learning yourself.',ds:'Every number has a story.',sec:'Think like the attacker.',doc:'Steady hands, calm mind.',nur:'Care is a skill you practise.',bio:'Ninety failed tries, one result.',ren:'Power from wind and light.',env:'Measure the planet, then defend it.',arc:'Draw the rooms people will live in.',ux:'Make the hard thing feel easy.',game:'Fun is engineered.',anim:'Make still things breathe.',rob:'Give code a body.',tch:'One class, many futures.',psy:'Listen first.',law:'Words that hold weight.',fnd:'Build what does not exist yet.',fin:'Follow the money, carefully.',jrn:'Ask the next question.',pol:'Change at the scale of a country.',agr:'Feed more, waste less.',scm:'Move the world on time.',ev:'Wire the clean future.'};
const SERIF='"Instrument Serif",Georgia,serif',SANS='"Hanken Grotesk",system-ui,sans-serif',MONO='"IBM Plex Mono",monospace';
function fitText(x,t,max,size,font){let s=size;do{x.font=`${s}px ${font}`;s-=2}while(x.measureText(t).width>max&&s>10);return s+2}
function paintCover(c,rank,S=1024,muted=false){
  const k=canvas(S,S),x=k.getContext('2d');paintScene(x,S,S,c,'cv','a');{const g2=x.createLinearGradient(0,S*.7,0,S);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g2;x.fillRect(0,S*.7,S,S*.3)}
  let g=x.createLinearGradient(0,0,0,S*.35);g.addColorStop(0,'rgba(0,0,0,.38)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,S,S*.35);
  x.fillStyle='rgba(244,239,230,.85)';x.font=`500 ${S*.026}px ${SANS}`;x.fillText(c.f,S*.06,S*.075);
  x.textAlign='right';x.font=`500 ${S*.022}px ${MONO}`;x.fillText('COS-'+(rank?String(rank).padStart(3,'0'):c.id.toUpperCase()),S*.94,S*.075);x.textAlign='left';
  x.fillStyle='#f6f1e7';const fs=fitText(x,c.t,S*.86,S*.085,SERIF);x.fillText(c.t,S*.06,S*.075+fs*1.15);
  x.fillStyle='rgba(244,239,230,.9)';x.beginPath();x.arc(S*.075,S*.94,S*.012,0,7);x.fill();x.font=`600 ${S*.022}px ${SANS}`;x.fillText('CAREER OS',S*.1,S*.948);
  if(rank){x.textAlign='right';x.font=`${S*.06}px ${SERIF}`;x.fillText('No. '+rank,S*.94,S*.955);x.textAlign='left'}
  if(muted){const id=x.getImageData(0,0,S,S),d=id.data;for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;d[i]=lerp(d[i],l,.7);d[i+1]=lerp(d[i+1],l,.7);d[i+2]=lerp(d[i+2],l,.7)}x.putImageData(id,0,0)}
  return k;
}
function paintSpine(c,rank,muted){
  const k=canvas(128,1024),x=k.getContext('2d'),T=TONES[c.tone];
  x.fillStyle=muted?'#8d877d':T[3];x.fillRect(0,0,128,1024);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,0,128,6);
  x.save();x.translate(64,40);x.rotate(Math.PI/2);x.fillStyle='#f4efe6';x.font=`600 ${fitText(x,c.t,760,52,SANS)}px ${SANS}`;x.textBaseline='middle';x.fillText(c.t,0,0);x.restore();
  x.fillStyle='#f4efe6';x.font=`500 22px ${MONO}`;x.textAlign='center';x.fillText(rank?'NO. '+rank:'ALSO',64,930);x.beginPath();x.arc(64,975,11,0,7);x.fill();
  return k;
}
function paintPage(x,c){
  const W=512,P=640,dark=c.tone%3!==0;
  for(let k=0;k<2;k++){x.save();x.translate(0,k*P);
    x.fillStyle=dark?'#0f0e0c':'#bdb6a9';x.fillRect(0,0,W,P);
    x.save();x.beginPath();x.rect(0,0,W,330);x.clip();paintScene(x,W,330,c,'pg','a');x.restore();
    x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,0,W,44);
    x.fillStyle='#f4efe6';x.beginPath();x.arc(22,22,6,0,7);x.fill();x.font=`600 15px ${SANS}`;x.fillText(c.t.split(' ')[0],36,27);
    for(let i=0;i<3;i++)x.fillRect(W-150+i*46,20,30,3);
    x.font=`500 12px ${MONO}`;x.fillStyle='rgba(244,239,230,.8)';x.fillText(c.f.toUpperCase()+' / 0'+(c.tone+1),24,248);
    x.fillStyle='#f6f1e7';x.font=`46px ${SERIF}`;x.fillText(c.t.length>18?c.t.split(' ').slice(0,2).join(' '):c.t,22,298);
    const ink=dark?'rgba(236,230,218,':'rgba(21,18,14,';
    x.fillStyle=ink+'.55)';x.font=`500 11px ${MONO}`;x.fillText('01 / THE ROLE',24,366);
    for(let i=0;i<4;i++){x.fillStyle=ink+(.25-i*.03)+')';x.fillRect(24,384+i*14,(i%2?380:440)-i*20,6)}
    for(let i=0;i<3;i++){const kk=canvas(150,96),xx=kk.getContext('2d');paintScene(xx,150,96,c,'t'+i,i===1?'a':'b',i);x.drawImage(kk,24+i*160,450)}
    x.fillStyle='#d9572b';x.fillRect(24,566,150,40);x.fillStyle='#fff';x.font=`600 14px ${SANS}`;x.fillText('Explore this path',38,591);
    x.fillStyle=ink+'.2)';x.fillRect(200,584,240,5);
    x.restore()}
}

/* ================= renderer stage ================= */
const GrainShader={uniforms:{tDiffuse:{value:null},uTime:{value:0},uAmt:{value:.06},uVig:{value:.9}},
vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform sampler2D tDiffuse;uniform float uTime,uAmt,uVig;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);float n=h(vUv*vec2(1731.,977.)+fract(uTime*7.)*61.)-.5;c.rgb+=n*uAmt;float d=distance(vUv,vec2(.5));c.rgb*=mix(1.,smoothstep(.85,.2,d),uVig);gl_FragColor=c;}'};
const stages=[];
function makeStage(cv,{bloom=[.6,.5,.8],exposure=1,fov=50}={}){
  const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mob?1.25:1.6));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=exposure;renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(fov,1,.1,5000);
  const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
  const bp=new UnrealBloomPass(new THREE.Vector2(512,512),...bloom);composer.addPass(bp);composer.addPass(new OutputPass());
  const grain=new ShaderPass(GrainShader);composer.addPass(grain);
  const st={renderer,scene,camera,composer,bp,grain,active:false,cv};
  st.resize=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()};
  st.resize();addEventListener('resize',st.resize);
  const io=new IntersectionObserver(e=>{st.active=e[0].isIntersecting});io.observe(cv);
  stages.push(st);return st;
}
function dotTex(){const k=canvas(64,64),x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(k)}
function radialTex(stops){const k=canvas(256,256),x=k.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);stops.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return t}

/* ================= scroll state ================= */
const S={well:0,wellS:0,vel:0,moon:0,moonS:0};
const prog=el=>{const b=el.getBoundingClientRect();return clamp(-b.top/(b.height-innerHeight))};

/* ================= 1. THE WELL (rotunda) ================= */
let WELL=null;
function floorTex(){const k=canvas(1024,1024),x=k.getContext('2d');x.fillStyle='#070504';x.fillRect(0,0,1024,1024);
  let g=x.createRadialGradient(512,900,0,512,900,620);g.addColorStop(0,'rgba(196,150,100,.95)');g.addColorStop(.35,'rgba(120,84,50,.75)');g.addColorStop(.7,'rgba(40,26,16,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,1024,1024);
  const r=rnd('floor'),id=x.getImageData(0,0,1024,1024),d=id.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*10;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(id,0,0);
  g=x.createRadialGradient(512,512,380,512,512,512);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.9)');x.fillStyle=g;x.fillRect(0,0,1024,1024);
  const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return t}
function haloTex(){const k=canvas(512,320),x=k.getContext('2d');x.filter='blur(34px)';x.fillStyle='#fff';x.fillRect(120,90,272,140);x.filter='blur(70px)';x.globalAlpha=.6;x.fillRect(80,60,352,200);const t=new THREE.CanvasTexture(k);return t}
function buildWell(){
  const st=makeStage($('#wc'),{bloom:[.7,.6,.68],exposure:1.0,fov:54});
  const {scene,camera}=st;scene.background=new THREE.Color(0x030202);scene.fog=new THREE.FogExp2(0x030202,.02);
  const COLS=mob?12:16,ROWS=mob?7:9,RAD=10.5,GAP=2.18,pw=2*Math.PI*RAD/COLS*.93,ph=pw*.6;
  const FLOOR=-(ROWS-1)*GAP-1.7,EYE=FLOOR+1.6,FZ=2.1,CAMZ=-4.4;
  const texs=C.map(c=>{const k=canvas(512,1280);paintPage(k.getContext('2d'),c);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,.25);t.offset.y=.75;t.anisotropy=8;t.userData={sp:.6+((c.tone*7)%5)*.18};return t});
  const ring=new THREE.Group();scene.add(ring);
  const sg=new THREE.PlaneGeometry(pw,ph),fg=new RoundedBoxGeometry(pw*1.035,ph*1.06,.08,2,.05),fm=new THREE.MeshStandardMaterial({color:0x0a0908,roughness:.5,metalness:.4});
  const meshes=[];
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const idx=(r*7+c*5)%C.length,a=c/COLS*Math.PI*2,y=-r*GAP,b=.72+.28*(((r*13+c*7)%6)/5);
    const g=new THREE.Group();g.position.set(Math.sin(a)*RAD,y,Math.cos(a)*RAD);g.lookAt(0,lerp(y,EYE+1.5,.3),0);
    const m=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:texs[idx],color:new THREE.Color(b,b,b)}));m.position.z=.05;m.userData={idx,b};
    g.add(new THREE.Mesh(fg,fm),m);ring.add(g);meshes.push(m);
  }
  const fl=new THREE.Mesh(new THREE.CircleGeometry(RAD-.15,96),new THREE.MeshBasicMaterial({map:floorTex()}));fl.rotation.x=-Math.PI/2;fl.position.y=FLOOR;scene.add(fl);
  /* featured screen pulled off the wall */
  const fw=mob?3.4:4.9,fh=fw*.6,feat=new THREE.Group();scene.add(feat);
  const glowCol=new THREE.Color(1,.35,.3),rimMat=new THREE.MeshBasicMaterial({color:glowCol.clone().multiplyScalar(2.4),transparent:true});
  const FT=C.map(()=>null),ft=i=>FT[i]||(FT[i]=featTexture(C[i]));
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(fw*1.75,fh*1.95),new THREE.MeshBasicMaterial({map:haloTex(),color:glowCol.clone(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9}));halo.position.z=-.08;
  const rim=new THREE.Mesh(new RoundedBoxGeometry(fw+.09,fh+.09,.03,2,.05),rimMat);rim.position.z=-.03;
  const fbase=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh),new THREE.MeshBasicMaterial({map:ft(0),transparent:true}));
  const ftop=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh),new THREE.MeshBasicMaterial({map:ft(0),transparent:true,opacity:0}));ftop.position.z=.004;
  feat.add(halo,rim,fbase,ftop);
  const FEAT_END=new THREE.Vector3(0,EYE+(mob?1.3:1.62),FZ+3.6),FEAT_START=new THREE.Vector3(0,EYE+2.3,RAD-.4);
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(7,4),new THREE.MeshBasicMaterial({map:radialTex([[0,'rgba(255,255,255,.55)'],[.5,'rgba(255,255,255,.12)'],[1,'rgba(0,0,0,0)']]),color:glowCol.clone(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pool.rotation.x=-Math.PI/2;pool.position.set(0,FLOOR+.01,FZ+2.2);scene.add(pool);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.9),new THREE.MeshBasicMaterial({map:radialTex([[0,'rgba(0,0,0,.85)'],[.6,'rgba(0,0,0,.35)'],[1,'rgba(0,0,0,0)']]),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,FLOOR+.012,FZ);scene.add(shadow);
  /* lone figure in a long coat */
  const fig=new THREE.Group(),bm=new THREE.MeshBasicMaterial({color:0x040302});
  fig.add(new THREE.Mesh(new THREE.LatheGeometry([[0,.52],[.37,.52],[.34,.72],[.3,1.02],[.28,1.28],[.27,1.4],[.2,1.49],[.09,1.53],[0,1.54]].map(p=>new THREE.Vector2(p[0],p[1])),40),bm));
  const head=new THREE.Mesh(new THREE.SphereGeometry(.112,24,16),bm);head.position.y=1.665;head.scale.set(1,1.08,1);fig.add(head);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.05,.065,.13,12),bm);neck.position.y=1.56;fig.add(neck);
  [-.1,.1].forEach(x=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.068,.055,.56,12),bm);l.position.set(x,.28,0);fig.add(l)});
  [-1,1].forEach(sg2=>{const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.06,.62,4,10),bm);arm.position.set(sg2*.3,1.05,0);arm.rotation.z=sg2*.06;fig.add(arm)});
  fig.position.set(0,FLOOR,FZ);fig.scale.setScalar(1.06);scene.add(fig);
  scene.add(new THREE.AmbientLight(0x30251a,.6));
  /* dust motes */
  const N=mob?600:1400,dp=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*6.28,rr=Math.sqrt(Math.random())*8.5;dp[i*3]=Math.cos(a)*rr;dp[i*3+1]=FLOOR+Math.random()*22;dp[i*3+2]=Math.sin(a)*rr}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.04,map:dotTex(),color:0xffd2a0,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(dust);
  let phase=0,landK=0,cur=-1,fadeT=1,next=null,dimK=1;const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),tgtCol=glowCol.clone();
  const look=new THREE.Vector3();
  st.feature=i=>{if(i===cur)return;cur=i;next=ft(i);ft((i+1)%C.length);ftop.material.map=next;ftop.material.needsUpdate=true;fadeT=0;tgtCol.copy(GLOW[i])};
  st.tick=(dt,T)=>{
    S.wellS+=(S.well-S.wellS)*Math.min(1,dt*5);const p=S.wellS;
    const e=ease(clamp(p/.86)),land=clamp((p-.6)/.4),le=ease(land);landK=le;
    const cy=lerp(5,EYE,e),cz=lerp(0,CAMZ,le),pitch=lerp(-1.12,.13,ease(clamp(land*1.15)));const fov=lerp(78,54,le);if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.position.set(Math.sin(T*.27)*.06*le,cy+Math.sin(T*.5)*.025,cz);look.set(0,cy+Math.sin(pitch)*10,cz+Math.cos(pitch)*10);camera.lookAt(look);camera.rotateZ((1-le)*Math.sin(p*7)*.16);
    S.vel*=.92;const sp=RM?0:(.0012+Math.min(.02,Math.abs(S.vel)*.0006));ring.rotation.y+=sp*(1-le*.88)*60*dt;
    phase+=(RM?0:.00045+Math.min(.01,Math.abs(S.vel)*.0009))*60*dt;for(const t of texs)t.offset.y=(((.75-phase*t.userData.sp)%1)+1)%1;
    const a=dust.geometry.attributes.position;for(let i=0;i<N;i++){let y=a.getY(i)+dt*.1*(1+(i%5)*.2);if(y>FLOOR+22)y=FLOOR;a.setY(i,y)}a.needsUpdate=true;
    const fk=ease(clamp((land-.55)/.45));feat.visible=fk>.01;feat.position.lerpVectors(FEAT_START,FEAT_END,fk);feat.scale.setScalar(lerp(.42,1,fk));feat.lookAt(0,EYE+.4,CAMZ);
    feat.position.y+=Math.sin(T*.8)*.02*fk;
    if(fadeT<1){fadeT=Math.min(1,fadeT+dt*1.8);ftop.material.opacity=ease(fadeT)*fk;if(fadeT>=1){fbase.material.map=next;fbase.material.needsUpdate=true;ftop.material.opacity=0}}
    fbase.material.opacity=fk;rimMat.opacity=fk;
    glowCol.lerp(tgtCol,Math.min(1,dt*2.4));rimMat.color.copy(glowCol).multiplyScalar(2.3);halo.material.color.copy(glowCol);halo.material.opacity=.85*fk*(.88+.12*Math.sin(T*1.6));pool.material.color.copy(glowCol);pool.material.opacity=.45*fk;
    [fbase.material.map,ftop.material.map].forEach(m=>{if(m){m.repeat.set(.94,.94);m.offset.set(.03+Math.sin(T*.12)*.025,.03+Math.cos(T*.1)*.015)}})
    const want=1-fk*.32;if(Math.abs(want-dimK)>.005){dimK=want;meshes.forEach(m=>m.material.color.setScalar(m.userData.b*dimK))}
  };
  st.hitFeature=ev=>{if(landK<.9)return false;const b=st.cv.getBoundingClientRect();v2.set((ev.clientX-b.left)/b.width*2-1,-(ev.clientY-b.top)/b.height*2+1);ray.setFromCamera(v2,camera);return ray.intersectObject(fbase).length>0};
  st.pickScreen=ev=>{if(landK<.9)return null;const b=st.cv.getBoundingClientRect();v2.set((ev.clientX-b.left)/b.width*2-1,-(ev.clientY-b.top)/b.height*2+1);ray.setFromCamera(v2,camera);const h=ray.intersectObjects(meshes)[0];return h?h.object.userData.idx:null};
  st.release=()=>{};
  return st;
}

/* ================= 2. THE MOON ================= */
const perm=new Uint8Array(512);{const r=rnd('selene');const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)perm[i]=p[i&255]}
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=(a,b)=>perm[(perm[a&255]+b)&255]/255,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)*2-1}
function fbm(x,y,o=5){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f);f*=2.03;a*=.5}return s}
const CR=[];{const r=rnd('craters');for(let i=0;i<140;i++){const rad=Math.pow(r(),2.2)*16+1.2,cx=(r()-.5)*360,cz=-r()*520+20;if(Math.abs(cx)<9&&cz>-14)continue;CR.push([cx,cz,rad,.22+r()*.18])}}
function moonH(x,z){let h=fbm(x*.012,z*.012)*4.5+fbm(x*.07,z*.07)*.7+fbm(x*.35,z*.35)*.09;
  for(const[cx,cz,r,d]of CR){const dx=x-cx,dz=z-cz,q=(dx*dx+dz*dz)/(r*r);if(q<2.8){const s=Math.sqrt(q);if(s<1)h+=(q-1)*r*d;h+=Math.exp(-(((s-1)/.3)**2))*r*d*.38}}
  if(z<-140)h+=Math.pow(clamp((-z-140)/420),1.5)*46*(fbm(x*.007+9,z*.007)*.55+.75);return h}
const SNOISE=`vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}vec4 pm(vec4 x){return m289(((x*34.)+1.)*x);}vec4 ti(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=m289(i);vec4 p=pm(pm(pm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 nr=ti(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=nr.x;p1*=nr.y;p2*=nr.z;p3*=nr.w;vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*snoise(p);p*=2.03;a*=.5;}return s;}`;
const VS_SPH='varying vec3 vP;varying vec3 vN;varying vec3 vW;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
let MOON=null;
function buildMoon(){
  const st=makeStage($('#mc3'),{bloom:[.6,.7,.8],exposure:1.1,fov:40});
  const {scene,camera,renderer}=st;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene.background=new THREE.Color(0);scene.fog=new THREE.FogExp2(0x6a6258,.12);
  const fogA=new THREE.Color(0x6a6258),fogB=new THREE.Color(0x000000);
  /* terrain: dense near the camera, sparse far away */
  const SEG=mob?200:340,g=new THREE.PlaneGeometry(1,1,SEG,SEG);g.rotateX(-Math.PI/2);
  const pos=g.attributes.position,col=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){const u=pos.getX(i),vv=.5-pos.getZ(i),z=28-820*Math.pow(vv,2.1),x=u*(120+2400*Math.pow(vv,1.3));const h=moonH(x,z);pos.setXYZ(i,x,h,z);const m=.62+.2*fbm(x*.005+4,z*.005)+.06*fbm(x*.25,z*.25);col[i*3]=m;col[i*3+1]=m*.985;col[i*3+2]=m*.955}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const terr=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,color:0xb3aea6,roughness:1,metalness:0}));terr.receiveShadow=true;scene.add(terr);
  const H0=moonH(0,0);
  const sunDir=new THREE.Vector3(-.75,.32,.58).normalize();
  const sun=new THREE.DirectionalLight(0xfff2de,3.4);sun.position.copy(sunDir).multiplyScalar(80);sun.target.position.set(0,H0,0);scene.add(sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:200});sun.shadow.bias=-.0006;
  scene.add(new THREE.HemisphereLight(0x8aa0c0,0x000000,.18));
  /* rocks */
  const rockMat=new THREE.MeshStandardMaterial({color:0x6d6963,roughness:1,flatShading:false});
  function rock(s,sx,sy,sz,x,z,seed){let gg=new THREE.IcosahedronGeometry(1,5);gg.deleteAttribute('normal');gg.deleteAttribute('uv');gg=mergeVertices(gg);const p=gg.attributes.position,r=rnd(seed),o=r()*50;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);const n=1+fbm(v.x*1.6+o,v.y*1.6+v.z*1.3)*.45+fbm(v.x*5+o,v.z*5)*.06;v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z)}gg.computeVertexNormals();const m=new THREE.Mesh(gg,rockMat);m.scale.set(sx*s,sy*s,sz*s);m.position.set(x,moonH(x,z)+sy*s*.35,z);m.rotation.y=r()*6;m.castShadow=m.receiveShadow=true;scene.add(m);return m}
  rock(1,2.4,1.15,2,0,0,'main');
  [[.5,-6,-8],[.8,7,-14],[.35,-3,-4],[1.4,-16,-34],[.6,12,-6],[2.2,24,-60],[.45,4,-20]].forEach((a,i)=>rock(a[0],1.3,.8,1.1,a[1],a[2],'r'+i));
  /* astronaut, seen from behind, facing Earth */
  const suit=new THREE.MeshStandardMaterial({color:0xe9e6df,roughness:.75}),dark=new THREE.MeshStandardMaterial({color:0x2b2a28,roughness:.6}),gold=new THREE.MeshPhysicalMaterial({color:0xc9932f,metalness:1,roughness:.18,clearcoat:1});
  const as=new THREE.Group();const add=(geo,mat,x,y,z,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.z=rz;m.castShadow=true;as.add(m);return m};
  [-.13,.13].forEach(x=>{add(new THREE.CapsuleGeometry(.1,.42,6,12),suit,x,.33,0);add(new THREE.BoxGeometry(.18,.1,.28),dark,x,.05,-.04)});
  add(new THREE.CapsuleGeometry(.25,.32,8,16),suit,0,.95,0);
  [-1,1].forEach(s=>add(new THREE.CapsuleGeometry(.085,.42,6,12),suit,s*.34,.96,0,s*.18));
  add(new RoundedBoxGeometry(.5,.6,.26,4,.07),suit,0,1.02,.23);add(new RoundedBoxGeometry(.3,.14,.05,3,.02),new THREE.MeshStandardMaterial({color:0xb9b5ad,roughness:.6}),0,1.16,.37);const ring=add(new THREE.TorusGeometry(.17,.035,10,32),suit,0,1.33,0);ring.rotation.x=Math.PI/2;add(new THREE.CylinderGeometry(.03,.03,.5,8),dark,.24,1.05,.2);
  add(new THREE.SphereGeometry(.21,32,24),suit,0,1.5,0);const visor=add(new THREE.SphereGeometry(.17,32,24,0,Math.PI*2,0,Math.PI*.55),gold,0,1.5,-.07);visor.rotation.x=-Math.PI/2;
  as.position.set(.15,H0+1.05,-.2);scene.add(as);
  /* small base for the reel */
  const base=new THREE.Group(),white=new THREE.MeshStandardMaterial({color:0xdedbd4,roughness:.5}),glow=new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.9,.9)});
  [[0,0,2.2],[4,1,1.6],[-3.5,1.5,1.4]].forEach(([x,z,r])=>{const d=new THREE.Mesh(new THREE.SphereGeometry(r,40,20,0,Math.PI*2,0,Math.PI/2),white);d.position.set(x,0,z);d.castShadow=d.receiveShadow=true;base.add(d);const w=new THREE.Mesh(new THREE.TorusGeometry(r*.98,.05,8,48),glow);w.rotation.x=Math.PI/2;w.position.set(x,r*.35,z);base.add(w)});
  for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(2.4,.05,1.2),new THREE.MeshStandardMaterial({color:0x1d2a3d,metalness:.6,roughness:.3}));p.position.set(-8+i*2.7,1.2,-4);p.rotation.x=-.6;base.add(p)}
  base.position.set(-26,moonH(-26,-46)+.1,-46);base.rotation.y=.5;scene.add(base);
  /* Earth */
  const ER=150,EP=new THREE.Vector3(240,-140,-1150),EYF=165;
  const earth=new THREE.Group();earth.position.copy(EP);scene.add(earth);
  const eU={uSun:{value:new THREE.Vector3(-.85,.22,.3).normalize()},uTime:{value:0},uVis:{value:0}};
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(ER,128,96),new THREE.ShaderMaterial({uniforms:eU,fog:false,vertexShader:VS_SPH,fragmentShader:SNOISE+`uniform vec3 uSun;uniform float uVis;varying vec3 vP;varying vec3 vN;varying vec3 vW;
    void main(){vec3 p=normalize(vP);float n=fbm(p*1.7+vec3(3.1,1.2,.4));float land=smoothstep(.03,.08,n);float lat=abs(p.y);float d2=fbm(p*5.+7.);
    vec3 ocean=mix(vec3(.004,.018,.06),vec3(.012,.07,.16),smoothstep(-.35,.05,n));vec3 lc=mix(vec3(.05,.09,.03),vec3(.2,.15,.07),smoothstep(-.1,.3,d2));lc=mix(lc,vec3(.42,.33,.18),smoothstep(.2,.5,d2)*(1.-smoothstep(.45,.7,lat)));
    vec3 c=mix(ocean,lc,land);float ice=smoothstep(.8,.88,lat+d2*.06);c=mix(c,vec3(.75,.8,.85),ice);
    vec3 N=normalize(vN),L=normalize(uSun),V=normalize(cameraPosition-vW);float dl=dot(N,L);float day=smoothstep(-.1,.3,dl);
    float spec=pow(max(dot(N,normalize(L+V)),0.),60.)*(1.-land)*(1.-ice);vec3 col=c*(day*1.35+.004)+vec3(1.,.9,.75)*spec*day*1.6;
    float city=step(.55,fbm(p*30.))*land*(1.-ice)*(1.-smoothstep(-.2,.05,dl));col+=vec3(1.,.62,.3)*city*.35;
    float fr=pow(1.-max(dot(N,V),0.),2.5);col=mix(col,vec3(.25,.5,1.)*day*.9,fr*.5);gl_FragColor=vec4(col*uVis,1.);}`})));
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(ER*1.012,96,64),new THREE.ShaderMaterial({uniforms:eU,transparent:true,depthWrite:false,fog:false,vertexShader:VS_SPH,fragmentShader:SNOISE+`uniform vec3 uSun;uniform float uTime,uVis;varying vec3 vP;varying vec3 vN;varying vec3 vW;void main(){vec3 p=normalize(vP);float cl=fbm(p*3.2+vec3(uTime*.006,0.,0.))+.35*fbm(p*9.);float a=smoothstep(.15,.6,cl)*.7;float day=smoothstep(-.1,.3,dot(normalize(vN),normalize(uSun)));gl_FragColor=vec4(vec3(1.)*(day*.95+.01)*uVis,a*uVis);}`})));
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(ER*1.045,96,64),new THREE.ShaderMaterial({uniforms:eU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,vertexShader:VS_SPH,fragmentShader:`uniform vec3 uSun;uniform float uVis;varying vec3 vN;varying vec3 vW;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(N,V)),3.2);float day=smoothstep(-.3,.4,dot(N,normalize(uSun)));vec3 c=vec3(.3,.6,1.2)*f*(day*1.0+.03);gl_FragColor=vec4(c*uVis,1.);}`})));
  /* stars */
  const mkStars=(n,size,seed)=>{const r=rnd(seed),a=new Float32Array(n*3),cl=new Float32Array(n*3);for(let i=0;i<n;i++){const u=r()*2-1,t=r()*6.283,s=Math.sqrt(1-u*u);a[i*3]=s*Math.cos(t)*2400;a[i*3+1]=Math.abs(u)*2400*.9+40;a[i*3+2]=s*Math.sin(t)*2400;const w=.7+r()*.3;cl[i*3]=w;cl[i*3+1]=w*.97;cl[i*3+2]=w*(.9+r()*.2)}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(a,3));gg.setAttribute('color',new THREE.BufferAttribute(cl,3));const m=new THREE.Points(gg,new THREE.PointsMaterial({size,sizeAttenuation:false,vertexColors:true,transparent:true,fog:false,depthWrite:false}));scene.add(m);return m};
  const stars=[mkStars(5000,1.1,'s1'),mkStars(600,2.2,'s2')];
  /* drifting dust */
  const DN=mob?1200:2600,dp=new Float32Array(DN*3);for(let i=0;i<DN;i++){dp[i*3]=(Math.random()-.5)*40;dp[i*3+1]=H0+Math.random()*9;dp[i*3+2]=-Math.random()*45+10}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.07,map:dotTex(),color:0xc9bfae,transparent:true,opacity:1,depthWrite:false,fog:false}));scene.add(dust);
  /* trajectory */
  const EF=new THREE.Vector3(EP.x,EYF,EP.z),P0=new THREE.Vector3(1.2,H0+2.6,-5),PE=EF.clone().add(new THREE.Vector3(-.55,-.15,.82).normalize().multiplyScalar(ER*1.03));
  const curve=new THREE.CatmullRomCurve3([P0,new THREE.Vector3(5,H0+12,-45),new THREE.Vector3(30,48,-260),new THREE.Vector3(110,120,-640),PE]);
  const TS=700,tube=new THREE.Mesh(new THREE.TubeGeometry(curve,TS,.55,8,false),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.75,.32),fog:false}));tube.geometry.setDrawRange(0,0);scene.add(tube);
  const ghostG=new THREE.BufferGeometry().setFromPoints(curve.getPoints(400)),ghost=new THREE.Line(ghostG,new THREE.LineDashedMaterial({color:0x8a8070,dashSize:2,gapSize:3,transparent:true,opacity:.0,fog:false}));ghost.computeLineDistances();scene.add(ghost);
  const head=new THREE.Mesh(new THREE.SphereGeometry(1.6,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.6,.7),fog:false}));scene.add(head);
  const MS=[[0,'Age 14 / now'],[.22,'Age 18 / subjects'],[.45,'Age 22 / degree'],[.7,'Year 5'],[1,'Year 20 / you lead']];
  const mk=MS.map(([f])=>{const m=new THREE.Mesh(new THREE.RingGeometry(2.4,3.2,32),new THREE.MeshBasicMaterial({color:new THREE.Color(2,2,2),side:THREE.DoubleSide,transparent:true,opacity:0,fog:false}));m.position.copy(curve.getPointAt(f));scene.add(m);return m});
  $('#mlabels').innerHTML=MS.map(m=>`<span style="opacity:0">${esc(m[1])}</span>`).join('');const labs=[...$('#mlabels').children];
  const setTube=t=>{tube.geometry.setDrawRange(0,Math.floor(TS*t)*48);head.position.copy(curve.getPointAt(clamp(t,0,1)));head.visible=t>0.002&&t<.999};
  const camA=[new THREE.Vector3(-1.4,H0+2.2,5.2),new THREE.Vector3(3,H0+5,-100)],camB=[new THREE.Vector3(-1.6,H0+2.4,6.4),new THREE.Vector3(10,H0+9.5,-100)],camC=[new THREE.Vector3(-150,H0+205,210),new THREE.Vector3(85,55,-520)];
  const tmp=new THREE.Vector3(),tl=new THREE.Vector3();
  const setState=(q,T)=>{
    const dustK=clamp(1-q/.3);
    scene.fog.color.copy(fogA).lerp(fogB,1-dustK);scene.background.copy(scene.fog.color);scene.fog.density=lerp(.0005,.13,dustK**1.6);
    dust.material.opacity=.15+dustK*.85;eU.uVis.value=1-dustK*.92;stars.forEach(s=>s.material.opacity=1-dustK);
    earth.position.y=lerp(-140,EYF,ease(clamp(q/.46)));earth.rotation.y=T*.004+.8;
    const c=ease(clamp((q-.46)/.36)),a=ease(clamp(q/.4));
    tmp.copy(camA[0]).lerp(camB[0],a).lerp(camC[0],c);tl.copy(camA[1]).lerp(camB[1],a).lerp(camC[1],c);
    camera.position.copy(tmp);camera.position.y+=Math.sin(T*.4)*.02;camera.lookAt(tl);
    const tt=clamp((q-.5)/.42);setTube(tt);ghost.material.opacity=c*.5;
    mk.forEach((m,i)=>{m.material.opacity=tt>=MS[i][0]-.001&&c>.3?1:0;m.lookAt(camera.position)});
    return tt;
  };
  const proj=new THREE.Vector3();
  st.tick=(dt,T)=>{
    S.moonS+=(S.moon-S.moonS)*Math.min(1,dt*4);const q=S.moonS,tt=setState(q,T);eU.uTime.value=T;
    const a=dust.geometry.attributes.position;for(let i=0;i<DN;i++){let x=a.getX(i)+dt*(.35+(i%7)*.06);if(x>20)x=-20;a.setX(i,x)}a.needsUpdate=true;
    const W=st.cv.clientWidth,H=st.cv.clientHeight,c=clamp((q-.46)/.36);
    labs.forEach((l,i)=>{proj.copy(curve.getPointAt(MS[i][0])).project(camera);const vis=tt>=MS[i][0]-.001&&c>.5&&proj.z<1;l.style.opacity=vis?1:0;l.style.left=((proj.x*.5+.5)*W)+'px';l.style.top=((-proj.y*.5+.5)*H)+'px'});
    $('#km').textContent=Math.round(384400*tt).toLocaleString('en-US');$('#yrs').textContent=Math.round(tt*30);$('#age').textContent=14+Math.round(tt*30);
    $('#mt').style.opacity=q>.06&&q<.42?1:0;$('#mcount').style.opacity=q>.5?1:0;$('#mcue').textContent=q<.95?'SCROLL':'CONTINUE';
  };
  st.snapshots=()=>{
    const W=540,H=720,cv=canvas(W,H),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});
    r.setPixelRatio(1);r.setSize(W,H,false);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.outputColorSpace=THREE.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
    const cam=new THREE.PerspectiveCamera(38,W/H,.1,5000),comp=new EffectComposer(r);comp.addPass(new RenderPass(scene,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(W,H),.55,.6,.8));comp.addPass(new OutputPass());const gp=new ShaderPass(GrainShader);gp.uniforms.uAmt.value=.07;comp.addPass(gp);
    setState(.46,3);const E=earth.position.clone(),lbV=labs.map(()=>0);
    const shots=[[[-2.6,H0+1.7,4.6],[3,H0+3.6,-50],0],[E.clone().add(new THREE.Vector3(-260,70,520)),E.clone().add(new THREE.Vector3(-40,0,0)),0],[[34,H0+32,-58],[8,H0,-150],0],[[-12,moonH(-12,-28)+3.2,-27],[-27,moonH(-27,-47)+1,-47],0],[[-3.4,H0+2.3,1.4],[.2,H0+2.1,-.4],0],[[-150,H0+205,210],[85,55,-520],1]];
    const out=shots.map(([p,l,t])=>{cam.position.set(...(p.x!==undefined?[p.x,p.y,p.z]:p));const L=l.x!==undefined?l:new THREE.Vector3(...l);cam.lookAt(L);setTube(t);ghost.material.opacity=t?.5:0;comp.render();return cv.toDataURL('image/jpeg',.86)});
    setTube(0);r.dispose();r.forceContextLoss();return out;
  };
  setState(0,0);
  return st;
}

/* ================= 3. THE SHELF ================= */
let SHELF=null;
function buildShelf(){
  const st=makeStage($('#sc'),{bloom:[.12,.4,.97],exposure:1.0,fov:28});
  st.renderer.toneMapping=THREE.NoToneMapping;st.grain.uniforms.uAmt.value=.025;st.grain.uniforms.uVig.value=0;
  const {scene,camera,renderer}=st;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene.background=new THREE.Color(0xd8d3c9);scene.fog=new THREE.Fog(0xd8d3c9,16,40);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.6;
  const key=new THREE.DirectionalLight(0xfff5e8,1.5);key.position.set(5,10,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-10,right:10,top:8,bottom:-6,near:1,far:40});key.shadow.bias=-.0004;key.shadow.radius=5;scene.add(key);
  const R=15;
  const ringTex=(()=>{const k=canvas(1024,1024),x=k.getContext('2d');x.fillStyle='#bdb7ab';x.fillRect(0,0,1024,1024);for(let r=8;r<512;r+=2){x.strokeStyle=`rgba(${r%6?255:0},${r%6?255:0},${r%6?255:0},${.03+Math.random()*.05})`;x.beginPath();x.arc(512,512,r,0,7);x.stroke()}const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return t})();
  const platter=new THREE.Mesh(new THREE.CylinderGeometry(R+.7,R+.7,.24,180),[new THREE.MeshStandardMaterial({color:0x9a958c,metalness:.7,roughness:.3}),new THREE.MeshStandardMaterial({map:ringTex,metalness:.55,roughness:.34}),new THREE.MeshStandardMaterial({color:0x9a958c})]);
  platter.position.set(0,-.12,-R);platter.receiveShadow=true;scene.add(platter);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(R+.7,.06,10,240),new THREE.MeshStandardMaterial({color:0x8b867d,metalness:.9,roughness:.25}));lip.rotation.x=Math.PI/2;lip.position.set(0,.0,-R);scene.add(lip);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({opacity:.16}));fl.rotation.x=-Math.PI/2;fl.position.y=-.24;fl.receiveShadow=true;scene.add(fl);
  camera.position.set(0,2.15,12.5);const look=new THREE.Vector3(0,1.05,0),lookCur=look.clone();
  const BOX=new THREE.BoxGeometry(2.2,2.2,.32);let cases=[],cur=0,curS=0;
  const disc=(()=>{const k=canvas(1024,1024),x=k.getContext('2d');const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;const cap=new THREE.MeshPhysicalMaterial({map:t,transparent:true,alphaTest:.5,roughness:.32,clearcoat:.8,clearcoatRoughness:.2});const side=new THREE.MeshStandardMaterial({color:0x111010,roughness:.4});const m=new THREE.Mesh(new THREE.CylinderGeometry(1.03,1.03,.025,128),[side,cap,cap]);m.rotation.x=Math.PI/2;m.castShadow=true;m.visible=false;scene.add(m);m.userData={x,t};return m})();
  function paintDisc(colr){const {x,t}=disc.userData;x.clearRect(0,0,1024,1024);x.fillStyle='#121110';x.beginPath();x.arc(512,512,512,0,7);x.fill();for(let r=170;r<505;r+=3){x.strokeStyle=`rgba(255,255,255,${.025+((r*7)%11)/400})`;x.beginPath();x.arc(512,512,r,0,7);x.stroke()}const g=x.createLinearGradient(0,0,1024,1024);g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(.65,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(512,512,505,0,7);x.fill();x.fillStyle=colr;x.beginPath();x.arc(512,512,165,0,7);x.fill();x.fillStyle='rgba(0,0,0,.25)';x.font=`600 30px ${SANS}`;x.textAlign='center';x.fillText('CAREER OS',512,450);x.globalCompositeOperation='destination-out';x.beginPath();x.arc(512,512,26,0,7);x.fill();x.globalCompositeOperation='source-over';t.needsUpdate=true}
  st.setCases=list=>{
    cases.forEach(c=>{scene.remove(c);c.children[0].material.forEach(m=>{m.map&&m.map.dispose();m.dispose()})});
    cases=list.map(o=>{const c=o.cc,muted=!o.r;const cov=new THREE.CanvasTexture(paintCover(c,o.r,1024,muted)),sp=new THREE.CanvasTexture(paintSpine(c,o.r,muted));[cov,sp].forEach(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8});
      const edge=new THREE.MeshPhysicalMaterial({color:muted?0x8d877d:TONES[c.tone][3],roughness:.4,clearcoat:1});
      const spm=new THREE.MeshPhysicalMaterial({map:sp,roughness:.42,clearcoat:1,clearcoatRoughness:.2});
      const m=new THREE.Mesh(BOX,[spm,spm,edge,edge,new THREE.MeshPhysicalMaterial({map:cov,roughness:.38,clearcoat:1,clearcoatRoughness:.12}),edge]);m.position.y=1.1;m.castShadow=true;m.receiveShadow=true;
      const g=new THREE.Group();g.add(m);scene.add(g);g.userData={o};return g});
  };
  const ray=new THREE.Raycaster(),v2=new THREE.Vector2();
  st.pick=ev=>{const b=st.cv.getBoundingClientRect();v2.set((ev.clientX-b.left)/b.width*2-1,-(ev.clientY-b.top)/b.height*2+1);ray.setFromCamera(v2,camera);const h=ray.intersectObjects(cases.map(c=>c.children[0]))[0];return h?cases.findIndex(c=>c.children[0]===h.object):-1};
  st.select=i=>{cur=i};
  let diving=false;
  st.tick=(dt,T)=>{
    curS+=(cur-curS)*Math.min(1,dt*(RM?60:4.2));const gapA=1.62/R,stepA=.36/R;
    cases.forEach((g,i)=>{const d=i-curS,ad=Math.abs(d),s=clamp(1-ad),a=Math.sign(d)*(ad>=1?gapA+(ad-1)*stepA:ad*gapA);
      g.position.set(R*Math.sin(a),0,-R+R*Math.cos(a)+s*1.1);g.rotation.y=a+(d<0?Math.PI/2:-Math.PI/2)*(1-ease(s));g.position.y=s*.06+Math.sin(T*1.2)*.015*s;g.visible=ad<26});
    platter.rotation.y=-curS*stepA;
    if(!diving){camera.position.x=Math.sin(T*.25)*.15;lookCur.lerp(look,.1)}
    camera.lookAt(lookCur);
  };
  st.open=(i,colr,done)=>{
    const g=cases[i];if(!g||!window.gsap||RM){done();return}
    diving=true;paintDisc(colr);disc.visible=true;disc.position.set(g.position.x,1.1+g.position.y,g.position.z-.02);disc.rotation.set(Math.PI/2,0,0);
    const tl=gsap.timeline({onComplete:()=>{diving=false;disc.visible=false;camera.position.set(0,2.15,12.5);lookCur.copy(look);done()}});
    tl.to(disc.position,{x:g.position.x+1.55,duration:.9,ease:'power2.inOut'}).to(disc.rotation,{y:-Math.PI*1.5,duration:.9,ease:'power2.inOut'},'<')
      .to(disc.rotation,{x:0,y:0,duration:.01}).set(disc.rotation,{x:Math.PI/2,y:0})
      .to(lookCur,{x:g.position.x+1.55,y:1.16,z:g.position.z,duration:.5,ease:'power2.out'})
      .to(camera.position,{x:g.position.x+1.55,y:1.16,z:g.position.z+.12,duration:1.05,ease:'power3.in'},'-=.15')
      .add(()=>$('#flash').classList.add('on'),'-=.35');
  };
  return st;
}

/* ================= questions + engine ================= */
const SHORT={math:'maths',science:'physics and chemistry',bio:'biology',computers:'computing',art:'art and design',lang:'languages',history:'history and civics',business:'business',sport:'sport'};
const SUBJ=[['math','Mathematics'],['science','Physics and chemistry'],['bio','Biology'],['computers','Computers and coding'],['art','Art, design, music'],['lang','Languages and literature'],['history','History, civics, economics'],['business','Business and commerce'],['sport','Sports and physical education']];
const Q=[
{id:'stage',q:'Where are you right now?',h:'This changes how far ahead your roadmap starts.',type:'one',o:[['ms','Middle school (age 11 to 14)'],['hs1','Early high school (age 14 to 16)'],['hs2','Final years of high school (age 16 to 18)'],['gap','Finished school, deciding what is next']]},
{id:'subj',q:'Which subjects feel easy, even when they are hard?',h:'Pick up to three. Easy means time flies, not top marks.',type:'multi',max:3,o:SUBJ},
{id:'free',q:'A free Saturday afternoon. What do you end up doing?',h:'Be honest. Not what you think you should do.',type:'one',o:[['build','Taking apart, fixing or building something'],['make','Drawing, writing, editing videos or making music'],['read','Reading or watching deep dives on how things work'],['code','Gaming, coding or modding'],['people','Helping a friend, teaching, organising a group'],['sell','Selling something, running a small side hustle'],['out','Outside: sport, hiking, gardening, animals']]},
{id:'with',q:'You would rather spend your day working with',h:'Pick the one that drains you least.',type:'one',o:[['people','People: talking, persuading, caring'],['ideas','Ideas: designing, inventing, writing'],['things','Things: machines, tools, materials, nature'],['data','Data: numbers, patterns, systems']]},
{id:'prob',q:'Which problem would you most like to spend your life on?',h:'The problem you care about keeps you going in year twelve.',type:'one',o:[['climate','Climate and the environment'],['health','Health and disease'],['inequality','Unfairness, poverty, education'],['tech','Making technology better and safer'],['culture','Stories, art, culture, entertainment'],['money','Building businesses and wealth']]},
{id:'risk',q:'Pick one of these two lives.',h:'Neither is better. Most people lean one way.',type:'one',o:[['safe','A steady salary that rises slowly but surely'],['mid','Mostly steady, with one or two big bets'],['bold','Big ups and downs, with a shot at something huge']]},
{id:'study',q:'After school, how long are you willing to study full time?',h:'Count college, training and exams. Be realistic about money too.',type:'one',o:[['short','Up to 2 years, I want to start earning'],['mid','3 to 4 years, a normal degree'],['long','5 to 6 years, a master\'s or professional degree'],['vlong','As long as it takes, even 8 to 10 years']]},
{id:'place',q:'Where do you picture yourself working?',h:'This shifts which job markets are weighed.',type:'one',o:[['home','In my home country, close to family'],['abroad','Abroad, in a big global hub'],['remote','Anywhere, as long as I can work remotely'],['unsure','No idea yet']]},
{id:'country',q:'Which country do you live in?',h:'Used only to weigh local job markets and study routes.',type:'text',ph:'For example: India'},
{id:'proud',q:'Describe one thing you made, solved or did that you are proud of.',h:'Two or three sentences. Small things count. Please leave out names and schools.',type:'long',ph:'I fixed my grandmother\'s phone and taught her video calls...'}];
let qi=0,A=store.get('cos_answers')||{};
function renderQ(){
  const q=Q[qi],v=A[q.id],last=qi===Q.length-1;let body='';
  if(q.o)body=`<div class="opts" role="${q.type==='one'?'radiogroup':'group'}" aria-label="${esc(q.q)}">${q.o.map(([k,l],i)=>{const on=q.type==='one'?v===k:(v||[]).includes(k);return `<button class="opt" data-k="${k}" aria-pressed="${on}"><span class="k">${String.fromCharCode(65+i)}</span>${esc(l)}</button>`}).join('')}</div>`;
  else if(q.type==='text')body=`<input class="field" id="tx" maxlength="60" placeholder="${esc(q.ph)}" value="${esc(v||'')}" aria-label="${esc(q.q)}">`;
  else body=`<textarea class="field" id="tx" maxlength="600" placeholder="${esc(q.ph)}" aria-label="${esc(q.q)}">${esc(v||'')}</textarea>`;
  $('#qbox').innerHTML=`<div class="prog"><span class="cat">QUESTION ${qi+1} OF ${Q.length}</span><span class="cat">${Object.keys(A).filter(k=>A[k]&&A[k].length!==0).length} ANSWERED</span></div><div class="bar"><i style="width:${(qi+1)/Q.length*100}%"></i></div><h2>${esc(q.q)}</h2><p class="hint">${esc(q.h)}</p>${body}<div class="nav2"><button class="btn" id="qb" ${qi===0?'disabled':''}>Back</button><button class="btn pri" id="qn">${last?'See my top five':'Next'}</button></div>`;
  $('#qbox').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const k=b.dataset.k;
    if(q.type==='one'){A[q.id]=k;store.set('cos_answers',A);renderQ();if(!RM)setTimeout(()=>{if(qi===Q.indexOf(q)&&qi<Q.length-1){qi++;renderQ()}},280)}
    else{let a=A[q.id]||[];a=a.includes(k)?a.filter(x=>x!==k):a.length<q.max?[...a,k]:a;A[q.id]=a;store.set('cos_answers',A);renderQ()}});
  const tx=$('#tx');if(tx){tx.oninput=()=>{A[q.id]=tx.value.trim();store.set('cos_answers',A)};tx.onkeydown=e=>{if(e.key==='Enter'&&q.type==='text')$('#qn').click()}}
  $('#qb').onclick=()=>{qi--;renderQ()};
  $('#qn').onclick=()=>{const val=A[q.id];if(!val||(Array.isArray(val)&&!val.length)){toast('Pick an answer, or type one, to continue');return}if(last)run();else{qi++;renderQ()}};
}
const TR={free:{build:[0,0,0,1,0,0,0,0],make:[0,1,0,.3,0,0,.2,0],read:[1,0,0,0,0,.4,0,.4],code:[.5,.4,0,.3,0,.7,.2,0],people:[0,0,1,0,0,0,0,0],sell:[0,.2,.6,0,0,.3,1,0],out:[0,0,.2,.4,1,0,.1,0]},with:{people:[0,0,1,0,0,0,0,0],ideas:[.4,1,0,0,0,0,.2,0],things:[0,0,0,1,.6,0,0,0],data:[.7,0,0,0,0,1,0,0]}};
const SUBW={math:[.6,0,0,0,0,.5,0,0],science:[.6,0,0,.3,0,.2,0,.1],bio:[.4,0,.3,0,.3,0,0,.2],computers:[.4,.2,0,.2,0,.6,0,0],art:[0,1,0,.2,0,0,.2,0],lang:[.2,.5,.6,0,0,0,0,0],history:[.4,.2,.5,0,0,0,0,.1],business:[.2,0,.5,0,0,.4,.5,0],sport:[0,0,.3,.5,.7,0,.2,0]};
const RISK={safe:.1,mid:.45,bold:.95},STUDY={short:.2,mid:.5,long:.8,vlong:1};
const lbl=(qid,k)=>{const q=Q.find(x=>x.id===qid);return((q.o||[]).find(o=>o[0]===k)||[,''])[1].toLowerCase()};
const lf=s=>s[0].toLowerCase()+s.slice(1);
function localRank(a){
  const v=Array(8).fill(.3),add=w=>w&&w.forEach((x,i)=>v[i]+=x);add(TR.free[a.free]);add(TR.with[a.with]);(a.subj||[]).forEach(s=>add(SUBW[s]));
  const mx=Math.max(...v.slice(0,6));for(let i=0;i<6;i++)v[i]/=mx;v[6]=RISK[a.risk]??.4;v[7]=STUDY[a.study]??.5;
  return C.map(c=>{let s=0;for(let i=0;i<6;i++)s+=c.w[i]*v[i];s-=Math.abs(c.w[6]-v[6])*.9;const over=c.w[7]-v[7];s-=over>0?over*2.2:0;if(c.pr.includes(a.prob))s+=.9;s+=(a.subj||[]).filter(x=>c.sub.includes(x)).length*.45;return{c,s}}).sort((x,y)=>y.s-x.s);
}
function localResult(a){
  const r=localRank(a),top=r.slice(0,5),mx=top[0].s,mn=r[r.length-1].s;
  const startYrs={ms:'Grades 8 to 10',hs1:'Grades 10 to 11',hs2:'Final year of school',gap:'Next 6 months'}[a.stage]||'This year';
  return{mode:'local',summary:`You would rather work with ${lbl('with',a.with).split(':')[0]}, you care most about ${lbl('prob',a.prob)}, and you chose "${lbl('risk',a.risk)}". These five paths fit that mix best, counted down from fifth to first.`,
  careers:top.map((x,i)=>{const c=x.c,why=[],sm=(a.subj||[]).filter(s=>c.sub.includes(s)).map(s=>SHORT[s]),and=z=>z.length>1?z.slice(0,-1).join(', ')+' and '+z[z.length-1]:z[0];
    if(sm.length)why.push(`You find ${and(sm)} easy, and this path leans on ${sm.length>1?'them':'it'}.`);
    if(c.pr.includes(a.prob))why.push(`It works directly on ${lbl('prob',a.prob)}.`);
    why.push(`The daily work suits someone who picked "${lbl('with',a.with).split(':')[0]}".`);
    if(c.w[7]-(STUDY[a.study]??.5)>.15)why.push('One catch: it usually needs more study than you said you want.');
    return{rank:i+1,id:c.id,title:c.t,field:c.f,match:Math.round(60+38*(x.s-mn)/(mx-mn||1)),fit:why.join(' '),outlook:c.out,pay:'',study:c.deg,
      roadmap:[{when:'This month',title:'Run a small test',detail:`Spend 3 to 5 hours on ${lf(c.sk[2])}. Notice if you want more.`},{when:startYrs,title:'Build the base',detail:`Focus on ${lf(c.sk[0])} and ${lf(c.sk[1])}. Choose school subjects that keep this route open.`},{when:'Age 18 to 22',title:'Get qualified',detail:c.deg+'. Do at least one internship or real project each year.'},{when:'Year 1 to 3',title:c.roles[0],detail:'Learn fast, find a mentor, keep a record of what you built and fixed.'},{when:'Year 5 to 10',title:c.roles[1],detail:'Specialise in one area that is growing. Start teaching juniors.'},{when:'Year 15 to 20',title:c.roles[2],detail:'Lead teams, set direction, or start your own practice.'}],
      startNow:[`Watch a day-in-the-life video from a ${c.t.toLowerCase()}, then message one with a single question.`,`Start one tiny project: ${lf(c.sk[2])}.`,`Ask a teacher which competitions, clubs or olympiads link to ${c.f.toLowerCase()}.`],
      downsides:[c.down],adjacent:r.slice(5).filter(y=>y.c.f===c.f||y.c.pr.some(p=>c.pr.includes(p))).slice(0,2).map(y=>y.c.t)}}),
  rest:r.slice(5,13).map(x=>x.c.id)};
}
const sampleP=(window.claude&&claude.use)?claude.use('sample').catch(()=>null):Promise.resolve(null);
async function aiResult(a,local){
  const sample=await Promise.race([sampleP,sleep(4000).then(()=>null)]);if(!sample)return null;
  const ans=Q.map(q=>{const v=a[q.id];const t=Array.isArray(v)?v.map(k=>lbl(q.id,k)).join(', '):(q.o?lbl(q.id,v):v);return `${q.q}\n-> ${t}`}).join('\n\n');
  const prompt=`You are Career OS, a careful career advisor for school students. A student answered ten questions:\n\n${ans}\n\nA simple trait model suggested: ${local.careers.map(c=>c.title).join(', ')}. Use it only as a hint.\n\nChoose the five careers that best fit this student for the next 20 to 30 years. Weigh fit with their answers, global and ${a.country||'local'} job demand, exposure to automation by AI, realistic study routes and costs in their country, and their study length and risk answers. Be honest about downsides. Pay figures must be rough ranges in local currency for their country, marked as estimates. Do not invent statistics or cite sources you cannot verify. Do not use em dashes.\n\nReturn ONLY JSON: {"summary":"2 sentences about the student, second person","careers":[{"rank":1,"title":"short job title, max 4 words","field":"one or two words","match":0-100,"fit":"2 to 3 sentences, refer to their actual answers","outlook":"2 sentences on demand and automation, global and in their country","pay":"entry and mid-career rough ranges, local currency","study":"the route in their country","roadmap":[{"when":"This month","title":"","detail":""}],"startNow":["3 concrete actions for this month"],"downsides":["2 honest downsides"],"adjacent":["2 nearby careers"]}]}\nThe roadmap needs 6 stages from this month to year 20, tied to their school stage. Rank 1 is the best fit. Exactly 5 careers.`;
  try{const out=await sample.json(prompt,{modelTier:'default'});const cs=(out&&out.careers||[]).filter(c=>c&&c.title&&Array.isArray(c.roadmap)&&c.roadmap.length>=3).slice(0,5);if(cs.length<5)return null;cs.sort((x,y)=>(x.rank||9)-(y.rank||9));
    return{mode:'ai',summary:String(out.summary||''),careers:cs.map((c,i)=>{const lc=C.find(k=>k.t.toLowerCase()===String(c.title).toLowerCase());return{...c,title:String(c.title),field:String(c.field||''),rank:i+1,id:lc?lc.id:'ai'+i+String(c.title).slice(0,6),startNow:[].concat(c.startNow||[]).map(String),downsides:[].concat(c.downsides||[]).map(String),adjacent:[].concat(c.adjacent||[]).map(String),roadmap:c.roadmap.map(s=>({when:String(s.when||''),title:String(s.title||''),detail:String(s.detail||'')}))}}),rest:local.rest}}
  catch(e){if(e&&e.code==='rate_limited')toast('AI is busy, showing the local ranking');return null}
}

/* ================= results flow ================= */
let RES=null,order=[],cur=0;
const careerArt=c=>{const k=C.find(x=>x.id===c.id);if(k)return{...k,t:c.title||k.t,f:c.field||k.f};const r=rnd(c.id||c.title);return{id:String(c.id||c.title),t:c.title,f:c.field||'Career',tone:Math.floor(r()*8),motif:Math.floor(r()*8)}};
async function run(){
  $('#qbox').style.display='none';$('#intro').style.display='none';$('#results').classList.remove('on');$('#loading').classList.add('on');
  scrollToEl('#ask');
  const msgs=['Reading your answers','Building your trait profile','Weighing job demand and automation','Checking study routes for '+(A.country||'your country'),'Ranking your top five'];let mi=0;
  const iv=setInterval(()=>{mi=Math.min(msgs.length-1,mi+1);$('#lmsg').textContent=msgs[mi]},1600);
  const local=localResult(A);const[ai]=await Promise.all([aiResult(A,local),sleep(2600)]);clearInterval(iv);
  RES=ai||local;store.set('cos_result',RES);showResults(true);
}
function showResults(countdown){
  $('#loading').classList.remove('on');$('#qbox').style.display='none';$('#intro').style.display='none';$('#results').classList.add('on');
  const fill=(RES.rest||[]).map(id=>C.find(c=>c.id===id)).filter(Boolean).map(c=>({title:c.t,field:c.f,id:c.id}));
  order=[...fill.slice(0,4).map(c=>({c,r:0})),...[...RES.careers].reverse().map(c=>({c,r:c.rank})),...fill.slice(4).map(c=>({c,r:0}))];
  order.forEach(o=>o.cc=careerArt(o.c));
  $('#srcl').textContent=RES.mode==='ai'?'RANKED BY CLAUDE WITH THE LOCAL MODEL':'RANKED BY THE LOCAL MODEL';$('#summ').textContent=RES.summary;
  if(!SHELF){try{SHELF=buildShelf()}catch(e){console.warn(e)}}
  if(SHELF)SHELF.setCases(order);else{$('#fallist').style.display='block';$('#fallist').innerHTML=RES.careers.map(c=>`<button data-r="${c.rank}"><span class="cat">NO. ${c.rank}</span>${esc(c.title)}</button>`).join('');$('#fallist').querySelectorAll('button').forEach(b=>b.onclick=()=>{cur=order.findIndex(o=>o.r==b.dataset.r);openRel()})}
  const i5=order.findIndex(o=>o.r===5);
  if(countdown&&!RM){let r=5;sel(i5);const step=()=>{bign(r);if(r>1)setTimeout(()=>{r--;sel(order.findIndex(o=>o.r===r));step()},1500);else setTimeout(()=>bign(0),1300)};step()}
  else sel(order.findIndex(o=>o.r===1));
}
function bign(r){const b=$('#bign');if(!r){b.classList.remove('on');return}b.textContent='No. '+r;b.classList.add('on')}
function sel(i){cur=clamp(i,0,order.length-1);SHELF&&SHELF.select(cur);const o=order[cur];$('#ont').textContent=o.r?`ON THE PLATTER: NO. ${o.r} / ${o.c.title.toUpperCase()}`:`ALSO CONSIDERED / ${o.c.title.toUpperCase()}`;$('#sopen').disabled=!o.r}
$('#sprev').onclick=()=>sel(cur-1);$('#snext').onclick=()=>sel(cur+1);$('#sopen').onclick=()=>openRel();
$('#sc').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')sel(cur-1);if(e.key==='ArrowRight')sel(cur+1);if(e.key==='Enter')openRel()});
let sx=null,moved=false;$('#sc').addEventListener('pointerdown',e=>{sx=e.clientX;moved=false});
$('#sc').addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40){sel(cur+(e.clientX<sx?1:-1));moved=true}sx=null});
$('#sc').addEventListener('click',e=>{if(moved||!SHELF)return;const i=SHELF.pick(e);if(i<0)return;if(i===cur)openRel();else sel(i)});
let relC=null;
function openRel(){
  const o=order[cur];if(!o||!o.r)return;const c=o.c;relC=c;
  $('#rcat').textContent=`CAREER OS / COS-${String(c.rank).padStart(3,'0')}`;$('#rmeta').textContent=`NO. ${c.rank} OF 5 / ${String(c.field||'').toUpperCase()}${c.match?' / '+c.match+'% MATCH':''}`;
  $('#rt').textContent=c.title;$('#rfit').textContent=c.fit;
  $('#rtrk').innerHTML=c.roadmap.map((s,i)=>`<li><span class="n">${String(i+1).padStart(2,'0')}</span><div><b>${esc(s.title)}</b><p>${esc(s.detail)}</p></div><span class="w">${esc(s.when)}</span></li>`).join('');
  const sec=(h,b)=>`<section><h3>${h}</h3>${b}</section>`,ol=a=>`<ol>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
  $('#rfacts').innerHTML=sec('Market outlook',`<p>${esc(c.outlook)}</p>`)+sec('Study route',`<p>${esc(c.study)}</p>`)+(c.pay?sec('Pay, rough estimate',`<p>${esc(c.pay)}</p>`):'')+sec('Start this month',ol(c.startNow))+sec('Honest downsides',ol(c.downsides))+(c.adjacent.length?sec('Nearby paths',`<p>${c.adjacent.map(esc).join(', ')}</p>`):'');
  $('#rsrc').textContent=RES.mode==='ai'?'Written by Claude from your answers and its general knowledge of job markets up to its training cut-off. It does not browse live job data. Check figures with your national labour statistics office and university admissions pages.':'From the Career OS local model. Outlooks describe the general global direction, not a forecast for your city. Open this page on claude.ai to turn on AI analysis for country-specific pay and routes.';
  $('#rimg').src=paintCover(o.cc,c.rank,720).toDataURL('image/jpeg',.9);$('#rimg').alt=c.title+' cover';$('#rart').style.setProperty('--lbl',TONES[o.cc.tone][1]);
  const show=()=>{$('#rel').classList.add('on');$('#rel').scrollTop=0;lenis&&lenis.stop();document.body.style.overflow='hidden';setTimeout(()=>$('#flash').classList.remove('on'),60);$('#rback').focus()};
  if(SHELF)SHELF.open(cur,TONES[o.cc.tone][1],show);else show();
}
function closeRel(){$('#rel').classList.remove('on');document.body.style.overflow='';lenis&&lenis.start()}
$('#rback').onclick=closeRel;
const rmText=c=>`No. ${c.rank}: ${c.title}\n${c.fit}\n\nRoadmap\n${c.roadmap.map(s=>`- ${s.when}: ${s.title}. ${s.detail}`).join('\n')}\n\nStart this month\n${c.startNow.map(s=>'- '+s).join('\n')}`;
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Copied')}catch(e){toast('Copy was blocked by the browser')}};
$('#rcopy').onclick=()=>relC&&copy(rmText(relC));$('#copyall').onclick=()=>RES&&copy('My Career OS top five\n\n'+RES.careers.map(rmText).join('\n\n'));
const resetQ=()=>{$('#results').classList.remove('on');$('#intro').style.display='';$('#qbox').style.display='';qi=0;renderQ()};
$('#redo').onclick=()=>{resetQ();scrollToEl('#ask')};
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>$('#'+b.dataset.d).showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#clear').onclick=()=>{store.del('cos_answers');store.del('cos_result');A={};RES=null;resetQ();toast('Saved answers deleted')};

/* pulled screen */
let pi=0;const pullCache={};
function openPull(i){pi=(i+C.length)%C.length;const c=C[pi];if(!pullCache[c.id]){const k=canvas(960,600),x=k.getContext('2d');paintScene(x,960,600,c,'pull','a');x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,960,600);x.fillStyle='#f6f1e7';x.font=`72px ${SERIF}`;x.fillText(c.t,40,540);pullCache[c.id]=k.toDataURL('image/jpeg',.88)}
  $('#pimg').src=pullCache[c.id];$('#pimg').alt=c.t;$('#pn').textContent=`PATH ${pi+1} OF ${C.length} / ${c.f.toUpperCase()}`;$('#pt').textContent=c.t;$('#pd').textContent=c.out;$('#pm').textContent='ROUTE: '+c.deg.toUpperCase();$('#pull').classList.add('on');$('#pclose').focus()}
function closePull(){$('#pull').classList.remove('on');WELL&&WELL.release()}
$('#pprev').onclick=()=>openPull(pi-1);$('#pnext').onclick=()=>openPull(pi+1);$('#pclose').onclick=closePull;
$('#pull').addEventListener('click',e=>{if(e.target.id==='pull')closePull()});
let fi=0,fTimer=0,hovering=false;
$('#plist').innerHTML=C.map((c,i)=>`<li><button data-i="${i}">${esc(c.t)}</button></li>`).join('');
$('#plist').querySelectorAll('button').forEach(b=>b.onclick=()=>{setFeat(+b.dataset.i);fTimer=0});
function setFeat(i){fi=(i+C.length)%C.length;const c=C[fi];WELL&&WELL.feature(fi);$('#pi1').textContent=String(fi+1).padStart(2,'0');$('#pname').textContent=c.t;$('#pdesc').textContent=`${c.f}. Starts as ${c.roles[0].toLowerCase()}, grows into ${c.roles[2].toLowerCase()}.`;$('#pq').textContent='\u201C'+QUOTE[c.id]+'\u201D';['#pname','#pdesc','#pq'].forEach(s=>{const e=$(s);e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap')});$('#plist').querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j===fi))}
$('#pstep').onclick=()=>openPull(fi);
const stg=$('#well .stage'),pill=$('#pill');
stg.addEventListener('mousemove',e=>{if(!WELL)return;const on=WELL.hitFeature(e);hovering=on;pill.classList.toggle('on',on);stg.style.cursor=on?'pointer':'';if(on){const b=stg.getBoundingClientRect();pill.style.transform=`translate(${e.clientX-b.left+16}px,${e.clientY-b.top+14}px)`}});
stg.addEventListener('mouseleave',()=>{hovering=false;pill.classList.remove('on')});
stg.addEventListener('click',e=>{if(e.target.closest('a,button')||!WELL)return;if(WELL.hitFeature(e)){openPull(fi);return}const i=WELL.pickScreen(e);if(i!=null){setFeat(i);fTimer=0}});
function landTick(dt){const landed=S.wellS>.9;document.body.classList.toggle('landed',landed);if(landed&&!hovering&&!$('#pull').classList.contains('on')){fTimer+=dt;if(fTimer>4.4){fTimer=0;setFeat(fi+1)}}}
addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#rel').classList.contains('on'))closeRel();else if($('#pull').classList.contains('on'))closePull()}if($('#pull').classList.contains('on')){if(e.key==='ArrowRight')openPull(pi+1);if(e.key==='ArrowLeft')openPull(pi-1)}});

/* reel */
const REEL=[['NOW','Launch','Clubs, short courses and one small project. Cheap experiments beat long thinking.'],['GRADES 9 TO 12','Orbit','Choose subjects that keep your top two paths open, not just your favourite.'],['AGE 18 TO 22','Landing','The degree, diploma or apprenticeship your path needs, plus an internship each summer.'],['YEAR 1','Base','Your first role. Learn fast, find a mentor, write down what you shipped.'],['YEAR 10','First steps','Deep skill in one growing area. People who hire know your name.'],['YEAR 20','Command','You set direction, teach others, or run your own practice.']];
$('#track').innerHTML=REEL.map((s,i)=>`<figure class="frame"><div class="ph"><span>0${i+1}</span><img alt="${esc(s[1])} stage, rendered from the Moon scene" data-i="${i}"></div><h3><i>0${i+1}</i>${esc(s[1].toUpperCase())}</h3><p><b class="cat" style="display:block;margin-bottom:4px">${esc(s[0])}</b>${esc(s[2])}</p></figure>`).join('');
const reelGo=d=>{const t=$('#track'),f=t.querySelector('.frame');t.scrollBy({left:d*(f.offsetWidth+24),behavior:RM?'auto':'smooth'})};
$('#rp').onclick=()=>reelGo(-1);$('#rn').onclick=()=>reelGo(1);$('#track').addEventListener('keydown',e=>{if(e.key==='ArrowRight')reelGo(1);if(e.key==='ArrowLeft')reelGo(-1)});

/* ================= scroll + loop ================= */
let lenis=null;
function scrollToEl(s){const el=$(s);if(lenis)lenis.scrollTo(el,{offset:-10});else el.scrollIntoView({behavior:RM?'auto':'smooth'})}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length>1&&$(id)){e.preventDefault();scrollToEl(id)}}));
let lastY=scrollY;
function onScroll(){
  S.well=prog($('#well'));S.moon=prog($('#moon'));S.vel+=(scrollY-lastY)*.05;S.vel=clamp(S.vel,-60,60);lastY=scrollY;
  const p=S.well;$('#h1w').style.opacity=clamp(1-p*4.5);$('#h1w').style.transform=`translateY(${-p*120}px)`;$('#cue').style.opacity=clamp(1-p*6);
  $('#depth').textContent=`DEPTH ${(p*21.2).toFixed(1).padStart(4,'0')} M`;$('#hdepth').textContent=`DEPTH ${(p*21.2).toFixed(1).padStart(4,'0')} M`;$('#chip').style.opacity=p>.06&&p<.88?1:0;$('#whud').style.opacity=p>.88?0:1;
}
addEventListener('scroll',onScroll,{passive:true});
const clock=new THREE.Clock();
let fpsA=60,fpsT=0;
function loop(t){lenis&&lenis.raf(t);const rdt=clock.getDelta(),dt=Math.min(.05,rdt),T=clock.elapsedTime;fpsA=lerp(fpsA,1/Math.max(rdt,.001),.08);fpsT+=rdt;if(fpsT>.5){fpsT=0;$('#fps').textContent='FPS '+Math.round(Math.min(fpsA,120))}landTick(Math.min(rdt,.5));
  for(const s of stages)if(s.active&&s.tick){s.tick(dt,T);s.grain.uniforms.uTime.value=T;s.composer.render(dt)}
  requestAnimationFrame(loop)}

/* heading reveal, word by word */
if(!RM){document.querySelectorAll('#reel h2,#ask .intro h2,.mt h2').forEach(h=>{h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="rw"><span style="transition-delay:${i*45}ms">${esc(w)}</span></span>`).join(' ')});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.3});document.querySelectorAll('#reel h2,#ask .intro h2,.mt h2').forEach(h=>io.observe(h))}
/* ================= boot ================= */
(async()=>{
  const pc=$('#pc');let shown=0;const bump=n=>{shown=n;pc.textContent=n};
  renderQ();bump(8);
  await Promise.race([document.fonts.ready,sleep(2500)]);await Promise.all(['46px "Instrument Serif"','600 20px "Hanken Grotesk"','500 12px "IBM Plex Mono"'].map(f=>document.fonts.load(f).catch(()=>0)));
  bump(24);await sleep(30);
  let gl=true;try{const t=canvas(2,2);gl=!!(t.getContext('webgl2')||t.getContext('webgl'))}catch(e){gl=false}
  await Promise.race([preload(),sleep(8000)]);computeGlow();bump(40);
  if(gl){try{WELL=buildWell();setFeat(0);bump(58);await sleep(30);MOON=buildMoon();bump(92)}catch(e){console.error(e);gl=false}}
  if(!gl)document.documentElement.classList.add('nogl');
  if(window.Lenis&&!RM){lenis=new Lenis({lerp:.085,smoothWheel:true});lenis.on('scroll',onScroll)}
  onScroll();requestAnimationFrame(loop);
  const old=store.get('cos_result');if(old&&old.careers&&old.careers.length===5){RES=old;showResults(false)}
  bump(100);await sleep(250);$('#curtain').classList.add('off');document.body.classList.add('ready');
  if(MOON){const go=()=>{try{const imgs=MOON.snapshots();document.querySelectorAll('#track img').forEach((im,i)=>im.src=imgs[i])}catch(e){console.warn('reel',e)}};(window.requestIdleCallback||setTimeout)(go,{timeout:1500})}
})();
