// Training plan. Dates are local YYYY-MM-DD.
const EX = {
  squat:{n:'Back squat',bar:1,inc:10,how:'Brace your stomach before each rep. Set the rack safeties just below your lowest point. Sit between your hips, drive up fast.'},
  rdl:{n:'Romanian deadlift',bar:1,inc:10,how:'Soft knees, push hips back, bar stays on your legs. Stop when your back would round. Start light, about 95 lb. Skip it if your back hurts that day.'},
  bss:{n:'Bulgarian split squat',bar:1,inc:5,each:1,how:'Back foot on the bench. Start with bodyweight or the empty bar. Reps are per leg.'},
  pull:{n:'Jump shrug',bar:1,inc:5,how:'Bar at mid-thigh, jump and shrug hard. Light and fast. Stop if it slows down.'},
  thrust:{n:'Hip thrust',bar:1,inc:10,how:'Upper back on the bench, pad the bar, squeeze at the top for 1 second.'},
  calf:{n:'Standing calf raise',bar:1,inc:10,how:'Full stretch at the bottom, 1-second pause at the top.'},
  bench:{n:'Bench press',bar:1,inc:5,how:'Bench inside the rack with safeties at chest height, or have a spotter. Never max out alone. Leave 1 to 2 reps in the tank.'},
  row:{n:'Barbell row',bar:1,inc:5,how:'Flat back, pull to your belly button, control it down.'},
  inv:{n:'Inverted rows',how:'Set the bar in the rack at waist height, hang under it, pull your chest to the bar. Easy on your lower back. Raise your feet on the bench when it gets easy.'},
  ohp:{n:'Overhead press',bar:1,inc:5,how:'Squeeze your glutes, press straight up, head through at the top.'},
  close:{n:'Close-grip bench',bar:1,inc:5,how:'Hands about shoulder width. Same safety setup as bench.'},
  pullup:{n:'Pull-ups',how:'Dead hang to chin over the bar. Do slow negatives if you run out of reps.'},
  chin:{n:'Chin-ups',how:'Palms facing you. Full range.'},
  dip:{n:'Dips',how:'Slight forward lean. Stop at upper arms parallel, or sooner if your shoulders pinch.'},
  nordic:{n:'Nordic curl negatives',how:'Hook your heels under the loaded bar, or have someone hold them. Lower for 4 seconds, push back up with your hands.'},
  tib:{n:'Tibialis raises',how:'Back against a wall, feet out, lift your toes. Helps your shins handle all the jumping.'},
  plank:{n:'Side plank',sec:1,how:'Seconds per side. Straight line from head to feet.'},
  knee:{n:'Hanging knee raises',how:'No swinging.'},
  pushup:{n:'Push-ups',how:'Chest to the floor. Stop 1 to 2 reps before failure.'},
  splitbw:{n:'Split squats, bodyweight',how:'Reps per leg. Slow down, fast up.'},
  bridge:{n:'Single-leg glute bridge',how:'Reps per leg. Pause at the top.'},
  pogo:{n:'Pogo hops',jump:1,how:'Stiff ankles, quick off the ground.'},
  cmj:{n:'Max standing jumps',jump:1,how:'Full effort on every rep. Rest about 15 seconds between jumps.'},
  app:{n:'Max approach jumps',jump:1,how:'Your dunk approach, reaching as high as you can. Rest 20 to 30 seconds between jumps.'},
  broad:{n:'Broad jumps',jump:1,how:'Stick each landing for 2 seconds with knees over toes.'},
  bound:{n:'Single-leg bounds',jump:1,how:'Reps per leg. Smooth and springy.'},
  iso:{n:'Wall sit or split squat hold',sec:1,how:'Seconds. Should feel like work but not knee pain.'}
};
const W={k:'warm',t:'Warm-up, 5 min',d:'Jog or jump rope 2 min, leg swings, hip openers, 10 bodyweight squats, 2 easy build-up jumps.'};
const WU={k:'warm',t:'Warm-up, 4 min',d:'Arm circles, 10 push-ups, 10 scap pull-ups, then 2 lighter sets of your first lift.'};
const WC={k:'warm',t:'Warm-up, 4 min',d:'Easy jog, side shuffles, leg swings, 10 layups.'};
const s=(id,sets,lo,hi,rest)=>({k:'lift',id,sets,lo,hi,rest});
const h=(t,att,d)=>({k:'shot',t,att,d});
const S = {
  LA1:{t:'Legs A',sub:'Jump, then squat',min:42,type:'legs',b:[W,s('cmj',3,4,4,75),s('squat',3,5,6,150),s('rdl',2,8,8,90),s('calf',2,10,12,45),s('tib',2,20,20,30)]},
  LB1:{t:'Legs B',sub:'Approach jumps and power',min:40,type:'legs',b:[W,s('app',3,3,3,90),s('pull',3,4,4,75),s('bss',2,6,8,75),s('nordic',2,4,5,60),s('plank',2,30,30,20)]},
  UA1:{t:'Upper A',sub:'Bench day',min:40,type:'upper',b:[WU,s('bench',4,5,6,135),s('inv',3,8,10,75),s('dip',3,6,10,75),s('chin',3,5,10,75)]},
  UB1:{t:'Upper B',sub:'Volume for size',min:40,type:'upper',b:[WU,s('bench',3,8,10,105),s('pullup',3,5,10,75),s('ohp',3,6,8,75),s('knee',2,10,15,45)]},
  LA2:{t:'Legs A',sub:'Heavier squats',min:45,type:'legs',b:[W,s('app',3,3,3,75),s('squat',4,4,5,165),s('rdl',3,6,8,90),s('calf',3,8,12,45)]},
  LB2:{t:'Legs B',sub:'Power and single leg',min:43,type:'legs',b:[W,s('broad',3,4,4,75),s('pull',3,4,4,75),s('bss',3,6,8,75),s('nordic',2,5,6,60),s('tib',2,20,20,30)]},
  UA2:{t:'Upper A',sub:'Heavy bench',min:43,type:'upper',b:[WU,s('bench',4,4,6,150),s('inv',3,6,8,75),s('dip',3,6,10,75),s('chin',3,6,10,75)]},
  UB2:{t:'Upper B',sub:'Volume for size',min:43,type:'upper',b:[WU,s('bench',4,8,10,105),s('pullup',4,5,10,75),s('ohp',3,6,8,75),s('knee',2,10,15,45)]},
  LA3:{t:'Legs A',sub:'Fast squats, high jumps',min:43,type:'legs',b:[W,s('app',4,3,3,90),s('squat',4,3,4,165),s('thrust',3,6,8,75),s('calf',2,8,12,45)]},
  LB3:{t:'Legs B',sub:'Bounce and power',min:40,type:'legs',b:[W,s('pogo',2,15,15,45),s('bound',3,4,4,75),s('pull',4,3,3,75),s('bss',2,6,8,75),s('nordic',2,5,6,60)]},
  TP:{t:'Taper legs',sub:'Fast, short, leave fresh',min:30,type:'legs',b:[W,s('app',3,2,2,90),s('squat',2,3,3,150),s('tib',2,15,15,30)],note:'Use about 80% of your normal squat weight. You should finish feeling better than when you started.'},
  UL:{t:'Upper, light',sub:'Keep strength, no soreness',min:30,type:'upper',b:[WU,s('bench',2,5,6,120),s('inv',2,8,10,75),s('pullup',2,5,8,60)]},
  C1:{t:'Court A',sub:'Catch and shoot',min:42,type:'court',b:[WC,
    h('Form shots, 5 to 8 feet',25,'One hand, then two. Same finish every time.'),
    h('Free throws',10,'Same routine every time. Shoot 2, step off the line, repeat.'),
    h('Threes, 5 spots',50,'5 per spot, go around twice. Toss it to yourself, catch and shoot.'),
    h('Threes, never the same spot twice',20,'Move after every shot, like in a game.'),
    h('Free throws, tired',10,'Sprint baseline to half court and back before every 2 shots.')]},
  C2:{t:'Court B',sub:'Game shots off the dribble',min:42,type:'court',b:[WC,
    h('Finishes at the rim',24,'12 per hand. Layup, reverse, floater, off two feet.'),
    h('Free throws',10,'Same routine every time. Shoot 2, step off the line, repeat.'),
    h('One-dribble pull-ups',30,'Both directions, 12 to 16 feet.'),
    h('Threes on the move',30,'Relocate, step into it, or one dribble to the side.'),
    h('Free throws, tired',10,'Sprint baseline to half court and back before every 2 shots.')]},
  CL:{t:'Court, light',sub:'Form and free throws, no jumping hard',min:30,type:'court',b:[WC,
    h('Form shots, 5 to 8 feet',25,'Easy and smooth.'),h('Threes, 5 spots',25,'Low effort on your legs, 5 per spot.'),h('Free throws',20,'Two at a time.')]},
  CS:{t:'Court, shooting only',sub:'Legs are tired, so just shoot',min:25,type:'court',b:[WC,
    h('Form shots, 5 to 8 feet',20,'Easy and smooth.'),h('Threes, 5 spots',40,'Tired legs, same form. Move in a step if you start coming up short.'),h('Free throws, tired',20,'Two at a time.')]},
  G:{t:'Game day',sub:'Wake up your legs, then save them',min:12,type:'game',b:[
    {k:'do',t:'Easy movement, 5 min',d:'Walk or light jump rope, leg swings, hip openers.'},
    {k:'do',t:'3 easy jumps, 3 fast jumps',d:'Full rest between them. Then stop.'},
    {k:'do',t:'Form shots or 10 free throws',d:'Only if a court is easy to get to.'},
    {k:'do',t:'Eat and drink',d:'Real meal 3 to 4 hours before, snack about an hour before, water all day.'}],note:'No lifting today.'},
  V:{t:'Recovery',sub:'Easy movement only',min:20,type:'rest',b:[
    {k:'do',t:'Walk or easy bike, 10 min',d:'You should be able to talk the whole time.'},
    {k:'do',t:'Hips, calves and quads, 8 min',d:'About 45 seconds per stretch.'},s('iso',3,30,40,45)]},
  BW:{t:'Anywhere workout',sub:'No equipment needed',min:25,type:'upper',b:[W,s('cmj',3,4,4,60),s('splitbw',3,10,12,45),s('pushup',3,10,25,60),s('bridge',2,10,12,45),s('plank',2,30,45,20)]},
  T:{t:'Test day',sub:'Find your numbers',min:40,type:'test',b:[W,
    {k:'test',id:'touch',t:'Highest approach-jump touch',d:'5 tries with 1 minute rest. Measure from the floor in inches. Chalk on a wall works. The rim is 120.'},
    {k:'test',id:'reach',t:'Standing reach',d:'Flat feet, one arm up, in inches. Only needed once.'},
    s('bench',3,5,5,150),s('squat',3,5,5,150)],note:'Work up to a hard set of 5 with 1 to 2 good reps left. Do not test a 1-rep max alone.'},
  R:{t:'Rest',sub:'This is when you grow',min:0,type:'rest',b:[{k:'do',t:'Sleep 8 hours, eat enough',d:'Aim for protein at every meal. Nothing to log today.'}]}
};
const GAMES={'2027-01-05':'Game, 7:30 PM','2027-01-07':'Game, 6:30 PM','2027-01-11':'Game, 6:30 PM','2027-01-13':'Game, 7:30 PM','2027-01-27':'Hoops Classic','2027-01-28':'Hoops Classic','2027-01-29':'Hoops Classic','2027-01-30':'Hoops Classic'};
const PLAN={},PLAN2={}; // PLAN2 = second workout on two-a-day dates
const put=(d,...k)=>{let x=new Date(d+'T12:00');k.forEach(c=>{PLAN[iso(x)]=c;x.setDate(x.getDate()+1)})};
function iso(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
//              Sun   Mon   Tue   Wed   Thu   Fri   Sat
put('2026-12-28',     'R',  'T',  'C1', 'LB1','UB1','R');
put('2027-01-03','LA1','C2', 'G',  'UL', 'G',  'LB1','R');
put('2027-01-10','CL', 'G',  'UL', 'G',  'V',  'LA1','R');
put('2027-01-17','UB1','LB1','UA1','C1', 'TP', 'UL', 'R');
put('2027-01-24','TP', 'CL', 'V',  'G',  'G',  'G',  'G');
put('2027-01-31','R',  'V',  'UL', 'V',  'R',  'UB1','R');
put('2027-02-07','LA2','C1', 'UA2','LB2','V',  'UB2','R'); PLAN2['2027-02-07']='CS';PLAN2['2027-02-10']='C2';
put('2027-02-14','LA2','C1', 'UA2','LB2','V',  'UB2','R'); PLAN2['2027-02-14']='CS';PLAN2['2027-02-17']='C2';
put('2027-02-21','LA2','C1', 'UA2','LB2','V',  'UB2','R'); PLAN2['2027-02-21']='CS';PLAN2['2027-02-24']='C2';
put('2027-02-28','TP', 'C1', 'UL', 'CL', 'T',  'R',  'R');
put('2027-03-07','C1', 'BW', 'R',  'BW', 'R',  'BW', 'R');
put('2027-03-14','LA3','C1', 'UA2','LB3','V',  'UB2','R'); PLAN2['2027-03-14']='CS';PLAN2['2027-03-17']='C2';
put('2027-03-21','LA3','C1', 'UA2','LB3','V',  'UB2','R'); PLAN2['2027-03-21']='CS';PLAN2['2027-03-24']='C2';
put('2027-03-28','TP', 'C1', 'UL', 'CL', 'T',  'UB1','R');
put('2027-04-04','C2');
const PHASES=[['2026-12-28','2027-01-17','Build in season','Short, hard leg days placed at least 2 days before games.'],['2027-01-18','2027-01-30','Peak for the Classic','Less volume, same speed, so your legs are fresh.'],['2027-01-31','2027-02-06','Recover','An easy week after the tournament.'],['2027-02-07','2027-03-06','Strength and size','The hardest month. Heavier squats, more bench. Two-a-days on Sundays and Wednesdays.'],['2027-03-07','2027-03-13','Spring break','Bodyweight workouts you can do anywhere.'],['2027-03-14','2027-04-04','Turn it into bounce','Lower reps, faster lifts, more max jumps. Two-a-days on Sundays and Wednesdays.']];
if(typeof module!=='undefined')module.exports={EX,S,PLAN,PLAN2,GAMES,PHASES,iso};
