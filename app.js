const KEY='bounce-v1';
const blank=()=>({v:1,log:{},games:{...GAMES},easy:{},me:{}});
let db;try{db=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){db=blank()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Could not save on this device.')}};
const $=q=>document.querySelector(q),app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>iso(new Date());
const plus=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
const nice=(d,o={weekday:'long',month:'short',day:'numeric'})=>new Date(d+'T12:00').toLocaleDateString('en-US',o);
let tab='today',cur=today(),slot=0;
const key=()=>cur+(slot?'#2':'');
// Second workout of the day. Dropped when there is a game today or tomorrow, or you are tired.
const second=d=>PLAN2[d]&&!db.games[d]&&!db.games[plus(d,1)]&&!db.easy[d]?PLAN2[d]:null;

// Which workout applies, after games are taken into account.
function pick(d){
  if(slot&&d===cur&&second(d))return second(d);
  if(db.games[d])return 'G';
  let k=PLAN[d]||'R';
  if(k==='G')k='CL';                                  // planned game was removed
  if(db.games[plus(d,1)]){if(S[k].type==='legs'||k==='C1'||k==='C2')k='CL';else if(k!=='UL'&&S[k].type==='upper')k='UL'}
  return k;
}
function blocks(d){const k=pick(d),e=db.easy[d];return S[k].b.map(b=>e&&b.k==='lift'?{...b,sets:Math.max(1,b.sets-1)}:b)}
function mins(d){const k=pick(d);if(S[k].type==='rest'||k==='G')return S[k].min;let t=0;for(const b of blocks(d)){if(b.k==='warm')t+=270;if(b.k==='lift')t+=b.sets*((EX[b.id].each?70:35)+b.rest);if(b.k==='shot')t+=b.att*13;if(b.k==='test')t+=240}return Math.max(15,Math.round(t*1.2/300)*5)}
const L=(d)=>db.log[d]||(db.log[d]={});

// Best plate combo per side from the plates he owns.
const PL=[45,25,25,10,10,5,2.5];
function plates(w){if(w<45)return null;let r=(w-45)/2,best=null;for(let m=0;m<128;m++){let t=0,o=[];PL.forEach((p,i)=>{if(m>>i&1){t+=p;o.push(p)}});if(t===r&&(!best||o.length<best.length))best=o}return best}
const plateText=w=>{w=+w;if(!w)return '';if(w===45)return 'Empty bar';const p=plates(w);return p?'Each side: '+p.join(' + '):'Can\'t load that with your plates'};
const e1=(w,r)=>r>0?Math.round(w*(1+Math.min(r,12)/30)):0;

function last(id,before){
  for(const d of Object.keys(db.log).filter(x=>x<before).sort().reverse()){const l=db.log[d];if(l[id]&&!l._light){const a=l[id].filter(x=>x&&x.ok);if(a.length)return{d,a}}}
}
function suggest(b,d,k){
  const x=EX[b.id],p=last(b.id,d);if(!p)return{txt:x.bar?'First time: pick a weight that leaves 2 to 3 good reps in the tank.':''};
  const r=p.a.map(s=>`${s.w?s.w+'×':''}${s.r}`).join(', ');
  if(!x.bar)return{txt:'Last time: '+r};
  const w=Math.max(...p.a.map(s=>+s.w||0)),top=p.a.filter(s=>+s.w===w),best=Math.max(...top.map(s=>+s.r||0));
  let nw;
  if(k==='TP'||k==='UL')nw=Math.max(45,Math.round(w*(k==='TP'?.8:.9)/5)*5);
  else{const est=e1(w,Math.min(...top.map(s=>+s.r||0)));const lp=p.d;const rng=b.lo;
    // same rep range: double progression. Different range: work from the estimate.
    const same=S[db.log[lp]._k||pick(lp)].b.find(q=>q.id===b.id);
    if(same&&same.lo===b.lo&&same.hi===b.hi)nw=top.length>=b.sets&&Math.min(...top.map(s=>+s.r||0))>=b.hi?w+x.inc:(best<b.lo?Math.max(45,w-x.inc):w);
    else nw=Math.max(45,Math.floor(est/(1+(b.hi+2)/30)/5)*5)}
  return{w:nw,txt:'Last time: '+r+'. Today: '+nw+' lb.'};
}

function vToday(){
  const d=cur,k=pick(d),w=S[k],l=db.log[key()]||{},isT=d===today(),ph=PHASES.find(p=>d>=p[0]&&d<=p[1]);
  let h=`<div class="row"><button aria-label="Previous day" onclick="go(-1)">‹</button><span class="mut">${isT?'Today, ':''}${nice(d)}</span><button aria-label="Next day" onclick="go(1)">›</button></div>
  <h1 style="margin-top:14px">${w.t}</h1><p class="mut">${esc(db.games[d]||w.sub)}${mins(d)?' · about '+mins(d)+' min':''}</p>`;
  if(second(d))h+=`<div class="row" style="margin-top:12px"><button style="flex:1" class="${slot?'':'on'}" onclick="sl(0)">1. ${S[PLAN[d]].t}</button><button style="flex:1" class="${slot?'on':''}" onclick="sl(1)">2. Court</button></div><p class="sm mut">${new Date(d+'T12:00').getDay()===3?'Up at 5:30 AM for legs, court after school. Be asleep by 9:30 PM the night before, or tap Tired and skip the second one.':'Take at least 4 hours and a meal between them if you can.'}</p>`;
  if(!PLAN[d])h+=`<div class="card">${d<'2026-12-28'?'The plan starts December 28.':'This plan ends April 4. Use your new test numbers to build the next block.'}</div>`;
  if(new Date(d+'T12:00').getDay()===6&&w.type==='legs')h+='<p>Tonight, after sunset. Try to finish by 9 PM so you still sleep well.</p>';
  if(w.note)h+=`<p>${w.note}</p>`;
  if(d>='2026-12-28'&&!db.me.reach&&isT)h+=`<p class="sm mut">Add your reach and jump touch on test day to see how far you are from dunking.</p>`;
  h+=`<div class="row" style="margin:12px 0;justify-content:flex-start;flex-wrap:wrap"><button class="${db.games[d]?'on':''}" aria-pressed="${!!db.games[d]}" onclick="tg('${d}')">Game today</button><button class="${db.games[plus(d,1)]?'on':''}" aria-pressed="${!!db.games[plus(d,1)]}" onclick="tg('${plus(d,1)}')">Game tomorrow</button>${w.b.some(b=>b.k==='lift')?`<button class="${db.easy[d]?'on':''}" aria-pressed="${!!db.easy[d]}" onclick="te()">Tired or sore</button>`:''}</div>`;
  if(db.easy[d])h+=`<p class="sm mut">One set removed from each exercise. If something hurts sharply, or knee pain lasts into the next day, skip jumping and tell a parent or trainer.</p>`;
  blocks(d).forEach((b,i)=>{
    if(b.k==='warm'||b.k==='do'){const on=l['c'+i];h+=`<div class="card row ${on?'done':''}"><div><b>${b.t}</b><p class="sm mut">${b.d}</p></div><button class="ck ${on?'on':''}" aria-label="Mark done" onclick="ck(${i})">✓</button></div>`}
    if(b.k==='test')h+=`<div class="card"><b>${b.t}</b><p class="sm mut">${b.d}</p><input inputmode="decimal" aria-label="${b.t} in inches" placeholder="inches" value="${esc(b.id==='reach'?db.me.reach:l.touch)}" onchange="tst('${b.id}',this.value)">${b.id==='reach'?'':'<button style="width:100%;margin-top:10px" onclick="jmOpen()">Measure with video</button>'}</div>`;
    if(b.k==='shot'){const v=l['s'+i]||{};h+=`<div class="card ${v.ok?'done':''}"><b>${b.t}</b><p class="sm mut">${b.att} shots. ${b.d}</p><div class="shot"><input inputmode="numeric" aria-label="Makes" placeholder="makes" value="${esc(v.m)}" onchange="sh(${i},'m',this.value,${b.att})"><input inputmode="numeric" aria-label="Attempts" value="${esc(v.a??b.att)}" onchange="sh(${i},'a',this.value,${b.att})"><button class="ck ${v.ok?'on':''}" aria-label="Save shots" onclick="shok(${i},${b.att})">✓</button></div></div>`}
    if(b.k==='lift'){const x=EX[b.id],g=suggest(b,d,k),a=l[b.id]||[],n=b.sets;const all=Array.from({length:n},(_,j)=>a[j]?.ok).every(Boolean);
      const rep=b.lo===b.hi?b.lo:b.lo+' to '+b.hi,w0=a.find(s=>s&&s.w)?.w||g.w||'';
      h+=`<div class="card ${all?'done':''}"><div class="row"><b>${x.n}</b><span class="mut">${n} × ${rep}${x.sec?' s':''}${x.each?' each':''}</span></div><p class="sm mut">${x.how}</p>${g.txt?`<p class="sm">${g.txt}</p>`:''}${x.bar?`<p class="sm" id="pl-${b.id}" style="color:var(--ac)">${plateText(w0)}</p>`:''}`;
      for(let j=0;j<n;j++){const q=a[j]||{};h+=`<div class="set ${x.bar?'':'nw'}"><span class="mut">${j+1}</span>${x.bar?`<input inputmode="decimal" aria-label="Set ${j+1} weight" placeholder="lb" value="${esc(q.w||w0)}" id="w-${b.id}-${j}" onchange="sw('${b.id}',${j},this.value,${n})">`:''}<input inputmode="numeric" aria-label="Set ${j+1} reps" id="r-${b.id}-${j}" value="${esc(q.r||b.hi)}" onchange="sr('${b.id}',${j},this.value)"><button class="ck ${q.ok?'on':''}" aria-label="Finish set ${j+1}" onclick="done('${b.id}',${j},${b.rest},${x.bar?1:0},'${k}')">✓</button></div>`}
      h+='</div>'}
  });
  if(w.type!=='rest'||k==='V')h+=`<button class="pri" onclick="fin()">${l._done?'Finished ✓':'Finish workout'}</button>`;
  if(ph)h+=`<p class="sm mut" style="margin-top:16px"><b>${ph[2]}.</b> ${ph[3]}</p>`;
  return h;
}
function vPlan(){slot=0;let h='<h1>Plan</h1><p class="mut">Tap a day to open it.</p>';
  PHASES.forEach(p=>{h+=`<h2>${p[2]}</h2><p class="sm mut">${p[3]}</p>`;for(let d=p[0];d<=p[1];d=plus(d,1)){const w=S[pick(d)];h+=`<button class="day ${d===today()?'now':''}" onclick="op('${d}')"><span class="sm mut">${nice(d,{weekday:'short'})}<br>${nice(d,{month:'numeric',day:'numeric'})}</span><span>${w.t}${second(d)?' + Court':''}<br><span class="sm mut">${esc(db.games[d]||w.sub)}</span></span><span>${db.log[d]?._done?'✓':''}</span></button>`}});return h}

function line(pts,goal,unit){if(pts.length<2)return `<p class="sm mut">The chart shows up after 2 entries.</p>`;const v=pts.map(p=>p[1]).concat(goal||[]),lo=Math.min(...v)*.97,hi=Math.max(...v)*1.02,X=i=>10+i*300/(pts.length-1),Y=y=>100-(y-lo)/(hi-lo||1)*88;
  return `<svg viewBox="0 0 320 112" role="img" aria-label="From ${pts[0][1]} to ${pts.at(-1)[1]} ${unit}">${goal?`<line x1="10" x2="310" y1="${Y(goal)}" y2="${Y(goal)}" stroke="#6b6d72" stroke-dasharray="4 4"/><text x="310" y="${Y(goal)+12}" fill="#a2a4a8" font-size="10" text-anchor="end">goal ${goal}</text>`:''}<polyline fill="none" stroke="#ff8a3d" stroke-width="2.5" points="${pts.map((p,i)=>X(i)+','+Y(p[1])).join(' ')}"/>${pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p[1])}" r="3.5" fill="#ff8a3d"/>`).join('')}</svg>`}
// Touch heights in inches. Rim, backboard and square are court measurements; the dunk rows are rules of thumb.
const JUMPS=[[114,'Touch the backboard'],[120,'Touch the rim'],[123,'Grab the rim'],[126,'One-hand dunk'],[128,'Two-hand dunk'],[131,'Dunk with ease, or in a game'],[138,'Touch the top of the square']];
const ft=x=>Math.floor(x/12)+"'"+(+(x%12).toFixed(1))+'"';
const n1=x=>+x.toFixed(1);
function jumps(bt,first){const r=+db.me.reach;let h=`<h2>What your jump gets you</h2><div class="card"><label for="rc" style="margin-top:0">Standing reach, inches</label><input id="rc" inputmode="decimal" placeholder="inches" value="${esc(db.me.reach)}" onchange="tst('reach',this.value);draw()">`;
  if(!r)return h+'<p class="sm mut">Add your reach to see the vertical you need for each one.</p></div>';
  if(bt)h+=`<div class="row" style="margin-top:12px"><span>Your best vertical</span><b class="big">${n1(bt-r)}"</b></div>${bt>first?`<p class="sm mut">Up ${n1(bt-first)}" since your first test.</p>`:''}`;
  JUMPS.forEach(([t,n])=>{const ok=bt>=t;h+=`<div class="row" style="border-top:1px solid var(--line);padding:10px 0;margin-top:${n===JUMPS[0][1]?12:0}px"><span>${n}<br><span class="sm mut">Reach ${ft(t)}</span></span><span style="text-align:right;white-space:nowrap"><b>${n1(t-r)}" vert</b><br><span class="sm" style="color:var(${ok?'--ok':'--mut'})">${ok?'✓ You have it':bt?n1(t-bt)+'" to go':'Not tested'}</span></span></div>`});
  return h+'<p class="sm mut">Vertical here is with a running approach. Dunk numbers are estimates: hand size and ball control change them by an inch or two.</p></div>'}
function vProg(){slot=0;
  const ds=Object.keys(db.log).sort(),bn=[],th=[],three=[0,0],ft=[0,0],wk=[];let n=0;
  ds.forEach(d=>{const l=db.log[d];if(l._done)n++;if(l.bench&&!l._light){const m=Math.max(0,...l.bench.filter(s=>s&&s.ok&&+s.w).map(s=>e1(+s.w,+s.r)));if(m)bn.push([d,m])}if(+l.touch)th.push([d,+l.touch]);
    const bl=S[l._k||pick(d.slice(0,10))].b;let t=[0,0];bl.forEach((b,i)=>{const v=l['s'+i];if(b.k==='shot'&&v&&v.ok){if(/^Three/.test(b.t)){three[0]+=+v.m;three[1]+=+v.a;t[0]+=+v.m;t[1]+=+v.a}if(/^Free/.test(b.t)){ft[0]+=+v.m;ft[1]+=+v.a}}});if(t[1])wk.push([d,Math.round(100*t[0]/t[1])])});
  const pc=a=>a[1]?Math.round(100*a[0]/a[1])+'%':'–',bt=th.length?Math.max(...th.map(x=>x[1])):0,gap=bt?Math.max(0,126-bt):null;
  return `<h1>Progress</h1><p class="mut">${n} workout${n===1?'':'s'} finished</p><div class="stat" style="margin-top:12px">
  <div class="card"><div class="big">${bn.length?bn.at(-1)[1]:'–'}</div><div class="sm mut">Bench, estimated max (goal 185)</div></div>
  <div class="card"><div class="big">${gap===null?'–':gap?n1(gap)+'"':'Dunk'}</div><div class="sm mut">${gap===null?'Inches from dunking':gap?'More touch height to dunk':'Touch height is there'}</div></div>
  <div class="card"><div class="big">${pc(three)}</div><div class="sm mut">Threes in practice (${three[1]} shots)</div></div>
  <div class="card"><div class="big">${pc(ft)}</div><div class="sm mut">Free throws in practice (${ft[1]} shots)</div></div></div>
  <h2>Bench</h2><div class="card">${line(bn,185,'lb')}</div><h2>Jump touch</h2><div class="card">${line(th,126,'inches')}<p class="sm mut">The rim is 120 inches. Most people need to touch about 6 inches above it to dunk.</p></div>${jumps(bt,th.length?th[0][1]:0)}${jmProg()}<h2>Threes</h2><div class="card">${line(wk,0,'percent')}</div>
  <h2>Games</h2><p class="sm mut">Got a new game? Add it and the workouts around it change.</p><div class="row"><input type="date" id="gd" aria-label="Game date"><button onclick="ag()">Add</button></div>
  <h2>Backup</h2><p class="sm mut">Everything is saved only on this phone. Save a backup once in a while.</p><div class="row"><button onclick="bk()">Save backup</button><button onclick="document.getElementById('f').click()">Load backup</button><input id="f" type="file" accept=".json,application/json" hidden onchange="ld(this)"></div>`}

function draw(top){app.innerHTML=tab==='today'?vToday():tab==='plan'?vPlan():vProg();$('#nav').innerHTML=[['today','Workout'],['plan','Plan'],['prog','Progress']].map(t=>`<button class="${tab===t[0]?'on':''}" onclick="nav('${t[0]}')">${t[1]}</button>`).join('');if(top)scrollTo(0,0)}
function nav(t){tab=t;slot=0;if(t==='today')cur=today();draw(1);if(t==='plan')$('.day.now')?.scrollIntoView({block:'center'})}
function sl(n){slot=n;stopRest();draw(1)}function go(n){slot=0;cur=plus(cur,n);draw(1)}function op(d){slot=0;cur=d;tab='today';draw(1)}
function tg(d){slot=0;if(db.games[d])delete db.games[d];else db.games[d]='Game';save();draw()}
function te(){if(db.easy[cur])delete db.easy[cur];else{db.easy[cur]=1;slot=0}save();draw()}
function ck(i){const l=L(key());l['c'+i]=!l['c'+i];save();draw()}
function row(id,j){const l=L(key());l[id]=l[id]||[];return l[id][j]=l[id][j]||{}}
function sw(id,j,v,n){row(id,j).w=+v||'';for(let i=j+1;i<n;i++){const q=row(id,i);if(!q.ok){q.w=+v||'';const e=$(`#w-${id}-${i}`);if(e)e.value=v}}const p=$('#pl-'+id);if(p)p.textContent=plateText(v);save()}
function sr(id,j,v){row(id,j).r=+v||0;save()}
function done(id,j,r,bar,k){const q=row(id,j);if(!q.ok){if(bar){q.w=+$(`#w-${id}-${j}`).value;if(!q.w){alert('Add the weight first. The bar is 45.');return}}q.r=+$(`#r-${id}-${j}`).value||0;q.ok=1;if(k==='TP'||k==='UL')L(key())._light=1;L(key())._k=k;startRest(r)}else q.ok=0;save();draw()}
function sh(i,f,v,a){const l=L(key()),q=l['s'+i]=l['s'+i]||{a};q[f]=Math.max(0,+v||0);save()}
function shok(i,a){const l=L(key()),q=l['s'+i]=l['s'+i]||{a};if(!q.ok){if(q.m==null){alert('Add how many you made.');return}if(q.a==null)q.a=a;if(q.m>q.a){alert('Makes can\'t be more than attempts.');return}q.ok=1;l._k=pick(cur)}else q.ok=0;save();draw()}
function tst(id,v){if(id==='reach')db.me.reach=+v||'';else L(key()).touch=+v||'';save()}
function fin(){const l=L(key());l._done=!l._done;l._k=pick(cur);stopRest();save();draw()}
function ag(){const v=$('#gd').value;if(!v)return;db.games[v]='Game';save();op(v)}
function bk(){const b=new File([JSON.stringify(db)],'bounce-backup-'+today()+'.json',{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[b]}))navigator.share({files:[b]}).catch(()=>{});else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=b.name;a.click()}}
function ld(i){const f=i.files[0];if(!f)return;f.text().then(t=>{const x=JSON.parse(t);if(!x||x.v!==1||!x.log)throw 0;if(confirm('Replace what is on this phone with this backup?')){db=Object.assign(blank(),x);save();draw(1)}}).catch(()=>alert('That file is not a Bounce backup.'))}
let end=0,tm;function tick(){const s=Math.ceil((end-Date.now())/1000);if(s<=0){stopRest();return}$('#rt').textContent='Rest '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function startRest(s){end=Date.now()+s*1000;$('#rest').style.display='flex';clearInterval(tm);tm=setInterval(tick,250);tick()}
function addRest(s){end+=s*1000;tick()}function stopRest(){clearInterval(tm);$('#rest').style.display='none'}
let seen=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==seen){seen=today();cur=seen;draw(1)}});
draw();if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
