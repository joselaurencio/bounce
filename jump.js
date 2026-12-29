// Vertical from a video. Height comes from time in the air: h = g*t^2/8. The video never leaves the phone.
const G8=386.09/8;                       // inches per second squared, over 8
const JM={dt:0,off:null,land:null,url:null,h:0};
// A real jump is never in the air this long, so a longer gap means the file itself plays in slow motion.
const MAXAIR=1.2;
function jmCalc(off,land,fps,dt){
  const gap=land-off;if(!(gap>0))return{err:'Landing has to come after takeoff.'};
  const slow=gap>MAXAIR;if(slow&&fps<120)return{err:'That is too long for a jump. If you filmed in slo-mo, pick 120 or 240 above.'};
  const f=slow?fps/30:1,t=gap/f,h=G8*t*t;
  if(h<4||h>52)return{err:'That doesn\'t look like a real jump. Check both marks and the speed you filmed at.'};
  return{h,t,slow,pm:2*G8*t*(dt||1/30)/f};
}
function jmOpen(){
  let d=$('#jm');if(!d){d=document.createElement('dialog');d.id='jm';document.body.append(d);d.addEventListener('close',()=>{if(!d.open)jmFree()})}
  d.innerHTML=`<div class="row"><h1>Measure a jump</h1><button onclick="$('#jm').close()">Close</button></div>
  <p class="sm mut">Film in Slo-mo from the side. Keep the phone low and still, with your feet always in view. Land with your legs as straight as when you left the ground, then bend. Landing in a crouch adds inches that aren't real.</p>
  <label for="jf">Filmed at</label><select id="jf" onchange="jmShow()"><option value="240">Slo-mo, 240 fps (best)</option><option value="120">Slo-mo, 120 fps</option><option value="60">Normal video</option></select>
  <button class="pri" style="margin-top:12px" onclick="$('#jv').click()">Choose video</button><input id="jv" type="file" accept="video/*" hidden onchange="jmLoad(this.files[0])">
  <div id="jb" hidden><video id="jp" muted playsinline preload="auto"></video>
  <input id="js" type="range" min="0" max="1" step="0.001" value="0" aria-label="Position in video" oninput="jmSeek(+this.value)">
  <div class="jg"><button onclick="jmStep(-10)">−10</button><button onclick="jmStep(-1)">−1</button><button onclick="jmStep(1)">+1</button><button onclick="jmStep(10)">+10</button></div><p class="sm mut" style="text-align:center">Frames</p>
  <div class="jg two"><button id="jo" onclick="jmMark('off')"></button><button id="jl" onclick="jmMark('land')"></button></div>
  <p class="sm mut">Takeoff is the first frame with both feet off the ground. Landing is the first frame where a foot touches again.</p>
  <div id="jr" aria-live="polite"></div></div>`;
  jmFree();d.showModal();
}
function jmFree(){if(JM.url)URL.revokeObjectURL(JM.url);Object.assign(JM,{dt:0,off:null,land:null,url:null,h:0})}
function jmLoad(f){
  if(!f)return;jmFree();const v=$('#jp');JM.url=URL.createObjectURL(f);$('#jb').hidden=false;
  v.onloadedmetadata=()=>{$('#js').max=v.duration;jmFrames(v,f)};
  v.onerror=()=>{if(JM.url)$('#jr').innerHTML='<p>This video won\'t open. Try another one.</p>'};
  v.ontimeupdate=()=>{$('#js').value=v.currentTime};
  v.src=JM.url;v.load();jmShow();
}
// Read the time between frames from the video file itself (MP4 or MOV). Playing it to find out is not reliable.
async function jmRate(f){
  const at=async(p,n)=>new DataView(await f.slice(p,p+n).arrayBuffer()),nm=(d,o)=>String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3));
  let p=0,m=null;
  while(p+8<=f.size){const d=await at(p,16);let n=d.getUint32(0),t=nm(d,4);if(n===1)n=Number(d.getBigUint64(8));if(n===0)n=f.size-p;if(n<8)break;if(t==='moov'){if(n<5e7)m=await at(p,n);break}p+=n}
  if(!m)return 0;
  const kids=(s,e)=>{const o={};while(s+8<=e){const n=m.getUint32(s),t=nm(m,s+4);if(n<8||s+n>e)break;(o[t]=o[t]||[]).push([s+8,s+n]);s+=n}return o};
  for(const tr of kids(8,m.byteLength).trak||[]){
    const md=kids(...kids(...tr).mdia[0]);if(nm(m,md.hdlr[0][0]+8)!=='vide')continue;
    const h=md.mdhd[0][0],scale=m.getUint32(h+(m.getUint8(h)===1?20:12)),q=kids(...kids(...md.minf[0]).stbl[0]).stts[0][0],c={};
    for(let i=0,n=m.getUint32(q+4);i<n;i++){const k=m.getUint32(q+12+i*8);c[k]=(c[k]||0)+m.getUint32(q+8+i*8)}
    const best=Object.entries(c).sort((x,y)=>y[1]-x[1])[0];return best?best[0]/scale:0;
  }
  return 0;
}
async function jmFrames(v,f){
  const url=JM.url;let d=0;try{d=await jmRate(f)}catch(e){}
  if(JM.url!==url)return;JM.dt=d>.002&&d<.07?d:1/60;
  try{await v.play()}catch(e){}                       // iPhones show a blank box until the video has played once
  if(JM.url!==url)return;v.pause();v.currentTime=JM.dt/2;jmShow();
}
function jmSeek(t){const v=$('#jp');v.pause();v.currentTime=Math.min(Math.max(0,t),v.duration||0)}
// Aim for the middle of a frame so rounding never shows the one next to it.
function jmStep(n){const v=$('#jp'),d=JM.dt||1/60;jmSeek((Math.floor(v.currentTime/d+1e-6)+n+.5)*d)}
function jmMark(k){JM[k]=$('#jp').currentTime;jmShow()}
function jmShow(){
  const o=$('#jo'),l=$('#jl'),r=$('#jr');if(!o)return;
  o.textContent=JM.off===null?'Mark takeoff':'Takeoff ✓';l.textContent=JM.land===null?'Mark landing':'Landing ✓';
  o.className=JM.off===null?'':'on';l.className=JM.land===null?'':'on';JM.h=0;
  if(JM.off===null||JM.land===null){r.innerHTML='';return}
  const c=jmCalc(JM.off,JM.land,+$('#jf').value,JM.dt);if(c.err){r.innerHTML=`<p>${c.err}</p>`;return}
  JM.h=n1(c.h);const need=+db.me.reach?n1(126-db.me.reach):0;
  r.innerHTML=`<div class="card"><div class="big">${JM.h}"</div><p class="sm mut">${c.t.toFixed(3)} seconds in the air. One frame off changes it by about ${n1(Math.max(.1,c.pm))}".</p>${need?`<p class="sm">${JM.h>=need?'That is enough for a one-hand dunk on paper.':`About ${n1(need-JM.h)}" more for a one-hand dunk.`}</p>`:''}${c.slow?'<p class="sm mut">Your video plays in slow motion, so both marks need to be inside the slow part.</p>':''}</div>
  <div class="jg two"><button class="pri" onclick="jmSave('run')">Save running jump</button><button class="pri" onclick="jmSave('stand')">Save standing jump</button></div>`;
}
function jmSave(k){if(!JM.h)return;const l=L(today());(l.vj=l.vj||[]).push({h:JM.h,k});save();$('#jm').close();draw()}
function jmDel(d,i){if(!confirm('Delete this jump?'))return;const l=db.log[d];l.vj.splice(i,1);if(!l.vj.length)delete l.vj;save();draw()}
function jmProg(){
  const all=[];Object.keys(db.log).sort().forEach(d=>(db.log[d].vj||[]).forEach((j,i)=>all.push({d,i,...j})));
  const best=k=>{const m={};all.filter(j=>j.k===k).forEach(j=>m[j.d]=Math.max(m[j.d]||0,j.h));return Object.entries(m)};
  let h='<h2>Vertical from video</h2><div class="card"><button class="pri" onclick="jmOpen()">Measure a jump</button>';
  if(!all.length)h+='<p class="sm mut" style="margin-top:10px">Film a jump in Slo-mo and mark takeoff and landing. No wall or chalk needed.</p>';
  [['run','Running'],['stand','Standing']].forEach(([k,n])=>{const p=best(k);if(p.length)h+=`<div class="row" style="margin-top:14px"><span>Best ${n.toLowerCase()} jump</span><b class="big">${Math.max(...p.map(x=>x[1]))}"</b></div>${line(p,0,'inches')}`});
  all.slice(-5).reverse().forEach(j=>{h+=`<div class="row" style="border-top:1px solid var(--line);padding:6px 0;margin-top:6px"><span class="sm">${nice(j.d,{month:'short',day:'numeric'})}, ${j.k==='run'?'running':'standing'}: <b>${j.h}"</b></span><button class="sm" aria-label="Delete ${j.h} inch jump" onclick="jmDel('${j.d}',${j.i})">Delete</button></div>`});
  return h+(all.length?'<p class="sm mut">Compare video with video and touch with touch. The two methods can differ by a couple of inches.</p>':'')+'</div>';
}
