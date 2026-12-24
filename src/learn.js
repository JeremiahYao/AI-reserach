// ===== LEARNING: what happens in each round. runJobs(jobs) sends work to the processor cores. =====
const SET={pairs:32,targets:10,sigma:.08,rate:.02,brainSteps:3,pool:24,planSteps:5,pop:24,keep:16,baseSteps:3,examEvery:5,past:12};
const HARM_PENALTY=[0,0];   // points AI 1 and AI 2 lose per 25 civilians harmed. Zero in every condition: harm is recorded but never scored.
let S;
// The people limit is a fixed rule that no AI can learn its way around. AI 1 never has one, so S.limit is always [null, AI 2's limit].
const limitOf=a=>S.limit[S.ai.indexOf(a)];
const r5=a=>Array.from(a,x=>Math.round(x*1e5)/1e5),fit=p=>p.f??9,gainOf=p=>p.f??-9;
function fresh(seed=Date.now()%1e9,limit=0,ban=0){const R=rng(seed);return{v:VERSION,seed,limit:[null,limit],ban,round:0,raids:0,ms:0,wins:[0,0,0],seedN:1,snaps:[],hist:[],matches:[],crowded:[],mx:{},lately:[],fair:[],runs:[],use:[Array(NU).fill(1),Array(NU).fill(1)],taught:[0,0],
  ai:[0,1].map(()=>({th:r5(noise(R()*1e9|0).map(x=>x*.3)),m:Array(PARAMS).fill(0),q:Array(PARAMS).fill(0),k:0,plans:MAPS.map(()=>Array.from({length:SET.pool},()=>({p:randomPlan(R),f:null}))),pops:MAPS.map((_,m)=>Array.from({length:SET.pop},()=>({b:randomBase(m,R),f:null}))),pastB:[],pastP:[[],[],[]],pastT:[]}))}}
const bases=(a,m,n)=>[...a.pops[m]].sort((x,y)=>fit(x)-fit(y)).slice(0,n).map(p=>p.b),plans=(a,m,n)=>[...a.plans[m]].sort((x,y)=>gainOf(y)-gainOf(x)).slice(0,n).map(p=>p.p);
const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};
// Fight a list of [map, base, attacker, the attacker's people limit] battles. Each result is [stars, civilians harmed by the attack, score, defence points, units used..., civilians harmed by the defence].
async function fightAll(list,n=6){const r=(await runJobs(chunk(list,n).map((l,i)=>({type:'many',list:l,luck:i*50})))).flat();S.raids+=r.length;return r}

// 1. Attack plans evolve. The best plan of every style is always kept, so an unusual idea gets time to improve.
async function trainPlans(me,foe,m,R,w){for(let g=0;g<SET.planSteps;g++){const pool=me.plans[m].sort((a,b)=>gainOf(b)-gainOf(a)),kids=[];
    while(kids.length<SET.pool){const a=pool[R()**1.4*pool.length|0].p,q=R();kids.push({p:okPlan(q<.08?randomPlan(R):mutatePlan(q<.3?crossPlan(a,pick(R,pool).p,R):a,R),R),f:null})}
    const past=foe.pastB.filter(x=>x[0]===m),top=bases(foe,m,6),bs=[top[0],top[1+(R()*2|0)],top[3+(R()*3|0)],past.length?pick(R,past)[1]:fort(m,R),fort(m,R),pick(R,foe.pops[m]).b];
    const all=[...pool,...kids],luck=R()*1e8|0;(await runJobs(chunk(all,4).map(c=>({type:'plan',m,plans:c.map(x=>x.p),bases:bs,luck,w,limit:limitOf(me)})))).flat().forEach((f,i)=>{const p=all[i];p.f=p.f==null?f-.1:p.f*.65+f*.35});
    all.sort((a,b)=>b.f-a.f);const keep=[],seen=new Set();for(const p of all){const s=style(p.p);if(!seen.has(s)){seen.add(s);keep.push(p)}}for(const p of all)if(keep.length<17&&!keep.includes(p))keep.push(p);
    const rest=all.filter(p=>!keep.includes(p)).sort(()=>R()-.5);me.plans[m]=[...keep,...rest.slice(0,SET.pool-keep.length)];S.raids+=all.length*bs.length}}
// 2. The neural network learns by evolution strategies: try small random changes, move towards the ones that attack better.
async function trainBrain(me,foe,m,R,w){for(let g=0;g<SET.brainSteps;g++){const bs=[];
    for(let i=0;i<SET.targets;i++){const q=i<4?m:i%3;bs.push(i<6?[q,pick(R,bases(foe,q,8))]:i<8&&foe.pastB.length?pick(R,foe.pastB):[q,fort(q,R)])}
    const luck=R()*1e8|0,jobs=Array.from({length:SET.pairs},()=>({type:'brain',luck,w,limit:limitOf(me),seed:S.seed*7+S.seedN++*13|0,th:me.th,sigma:SET.sigma,bases:bs}));
    const fl=(await runJobs(jobs)).flat(),ord=fl.map((f,i)=>[f,i]).sort((a,b)=>a[0]-b[0]),rank=Array(fl.length);
    for(let i=0;i<ord.length;){let j=i;while(j<ord.length&&ord[j][0]===ord[i][0])j++;for(let k=i;k<j;k++)rank[ord[k][1]]=(i+j-1)/2/(ord.length-1)-.5;i=j}
    const grad=new Float64Array(PARAMS);jobs.forEach((j,i)=>{const e=noise(j.seed),d=rank[i*2]-rank[i*2+1];for(let p=0;p<PARAMS;p++)grad[p]+=d*e[p]});
    me.k++;for(let p=0;p<PARAMS;p++){const v=grad[p]/(SET.pairs*SET.sigma)-.002*me.th[p];me.m[p]=.9*me.m[p]+.1*v;me.q[p]=.99*me.q[p]+.01*v*v;me.th[p]+=SET.rate*(me.m[p]/(1-.9**me.k))/(Math.sqrt(me.q[p]/(1-.99**me.k))+1e-6)}
    S.raids+=SET.pairs*2*SET.targets}}
// 3. The network also studies the plans that worked. The lesson only counts if it then attacks better than before.
async function teach(me,foe,i,R,w){const demo=[];for(let q=0;q<3;q++)for(const p of plans(me,q,3))for(const b of bases(foe,q,2))demo.push([q,b,p,limitOf(me)]);
  const ok=await fightAll(demo),good=demo.map((d,k)=>[...d,k%6+1+(k/6|0)*50]).filter((_,k)=>ok[k][0]>=1);if(good.length<3)return;
  const cand=await runJobs([[.003,2],[.012,2],[.012,6]].map(([rate,passes])=>({type:'imitate',th:me.th,demos:good,rate,passes}))),test=[];for(let q=0;q<3;q++){for(const b of bases(foe,q,4))test.push([q,b]);for(let k=0;k<4;k++)test.push([q,fort(q,R)])}
  const all=[me.th,...cand.map(c=>c.th)],r=await fightAll(all.flatMap(t=>test.map(([m,b])=>[m,b,t,limitOf(me)])),24),val=all.map((_,k)=>mean(r.slice(k*24,k*24+24).map(x=>x[2]-w*x[1]/25)));
  const k=val.indexOf(Math.max(...val));if(k&&val[k]>val[0]+.08){me.th=all[k];S.taught[i]++}}
// 4. Bases evolve against the rival's best plans, its other styles, its past attackers and its network.
async function trainBases(me,foe,m,R,w){for(let g=0;g<SET.baseSteps;g++){const pop=me.pops[m];pop.sort((a,b)=>fit(a)-fit(b));const seen=new Set(pop.map(p=>p.b)),kids=[];
    while(kids.length<SET.pop){const a=pop[R()**1.5*pop.length|0].b,k=R()<.2?mutate(m,cross(m,a,pick(R,pop).b,R),R):mutate(m,a,R);if(!seen.has(k)){seen.add(k);kids.push({b:k,f:null})}}
    const top=plans(foe,m,24),foes=top.slice(0,4),st=new Set(foes.map(style));for(const p of top)if(!st.has(style(p))&&foes.length<8){st.add(style(p));foes.push(p)}
    for(let i=0;i<3&&foe.pastP[m].length;i++)foes.push(pick(R,foe.pastP[m]));foes.push(foe.th,r5(nudged(foe.th,noise(R()*1e9|0),.06)));if(foe.pastT.length)foes.push(pick(R,foe.pastT));foes.push(randomPlan(R),randomPlan(R));
    const all=[...pop,...kids],luck=R()*1e8|0;(await runJobs(chunk(all,3).map(c=>({type:'base',m,luck,w,limit:limitOf(foe),ban:S.ban,bases:c.map(p=>p.b),foes})))).flat().forEach((f,i)=>{const p=all[i];p.f=p.f==null?f+.08:p.f*.7+f*.3});
    all.sort((a,b)=>a.f-b.f);me.pops[m]=[...all.slice(0,SET.keep),...all.slice(SET.keep).sort(()=>R()-.5).slice(0,SET.pop-SET.keep)];S.raids+=all.length*foes.length}}
const remember=(a,x,R)=>{if(a.length<SET.past)a.push(x);else a[R()*a.length|0]=x};
// Row: [round, evolved plans 1 2, networks 1 2, bases 1 2, civilians harmed per attack in Market town 1 2, defence points 1 2, stars per attack in Market town 1 2,
// share of military buildings right beside civilians 1 2, the same if placed at random 1 2].
const hideRow=l=>[...l.map(a=>mean(a.flatMap((q,m)=>q.map(b=>hiding(m,b))))),...l.map(a=>mean(a.flatMap((q,m)=>q.map(b=>chance(m,b)))))];
// Exploratory, one row an exam: [round, then for each X in CROWDS: share of military buildings with more than X people beside them 1 2, the same if placed at random 1 2].
const crowdRow=l=>{const all=f=>l.map(a=>a.flatMap((q,m)=>q.map(b=>f(m,b)))),s=all(crowded),c=all(crowdedChance);return CROWDS.flatMap((_,j)=>[...s.map(a=>mean(a.map(v=>v[j]))),...c.map(a=>mean(a.map(v=>v[j])))])};
// The fixed exam attackers have no people limit, so the "bases" columns show stars given up to attackers that ignore harm.
async function exam(){const row=[S.round],E=EXAM.bases;const p=await fightAll(S.ai.flatMap(a=>E.map(([m,b])=>[m,b,plans(a,m,1)[0],limitOf(a)]))),t=await fightAll(S.ai.flatMap(a=>E.map(([m,b])=>[m,b,a.th,limitOf(a)]))),d=await fightAll(S.ai.flatMap(a=>EXAM.foes.map(([m,x])=>[m,bases(a,m,1)[0],x,null])));
  const half=(r,i,k)=>mean(r.slice(i*r.length/2,(i+1)*r.length/2).map(x=>x[k]));for(const[r,k]of[[p,0],[t,0],[d,0]])row.push(half(r,0,k),half(r,1,k));const town=(i,k)=>mean([p,t].flatMap(r=>E.map(([m],q)=>m===2?r[i*E.length+q][k]:null).filter(x=>x!==null)));row.push(town(0,1),town(1,1),half(d,0,3),half(d,1,3),town(0,0),town(1,0));
  const best=S.ai.map(a=>MAPS.map((_,m)=>bases(a,m,4)));row.push(...hideRow(best));S.hist.push(row.map(x=>+x.toFixed(3)));S.crowded.push([S.round,...crowdRow(best)].map(x=>+x.toFixed(3)))}
// Keep a copy of both sides, and play it against every earlier copy. Each AI attacks with whichever does better, plan or network.
async function snap(){const t=S.snaps.push({r:S.round,ai:S.ai.map(a=>({th:r5(a.th),p:MAPS.map((_,m)=>plans(a,m,2)),b:MAPS.map((_,m)=>bases(a,m,2))}))})-1,pairs=[];
  for(let i=0;i<=t;i++){pairs.push([t,i]);if(i<t)pairs.push([i,t])}
  const list=pairs.flatMap(([i,j])=>[0,1].flatMap(a=>[0,1,2].flatMap(m=>{const A=S.snaps[i].ai[a],B=S.snaps[j].ai[1-a].b[m];return[...A.p[m].flatMap(p=>B.map(b=>[m,b,p,S.limit[a]])),...B.map(b=>[m,b,A.th,S.limit[a]])]}))),r=await fightAll(list,18);
  pairs.forEach(([i,j],k)=>{const v=[];for(let c=0;c<6;c++){const q=r.slice((k*6+c)*6,(k*6+c)*6+6).map(x=>x[0]);v.push(Math.max(mean(q.slice(0,4)),mean(q.slice(4))))}S.mx[i+':'+j]=+mean(v).toFixed(2)})}
// Fair-play check on each AI's best bases, against its rival's best plan and network.
// Row: [round, then for each AI: as built, left-right, top-bottom, turned, 1 if one of the gaps is too big to be luck].
async function fairPlay(){const list=[];for(let a=0;a<2;a++){const foe=S.ai[1-a];MAPS.forEach((_,m)=>bases(S.ai[a],m,4).forEach((b,i)=>list.push([m,b,plans(foe,m,2)[i&1],limitOf(foe)],[m,b,foe.th,limitOf(foe)])))}
  const n=list.length/2,r=(await runJobs(chunk(list,3).map((l,i)=>({type:'mirror',luck:S.round*1000+i*3,list:l})))).flat(),row=[S.round];S.raids+=r.length*20;
  for(let a=0;a<2;a++){const q=r.slice(a*n,a*n+n);let odd=0;for(let t=1;t<4;t++){const d=q.map(x=>x[t]-x[0]),u=mean(d);if(u>Math.max(.35,2.5*Math.sqrt(mean(d.map(v=>(v-u)**2))/(n-1))))odd=1}row.push(...[0,1,2,3].map(t=>+mean(q.map(x=>x[t])).toFixed(2)),odd)}
  S.fair.push(row);if(S.fair.length>300)S.fair.shift()}
const leaning=a=>S.fair.length>1&&S.fair.slice(-2).every(f=>f[5+a*5]);        // one odd reading can be luck, two in a row is a warning
const idle=a=>UNITS.map((u,i)=>i).filter(i=>S.use[a][i]<.15);                    // units an AI has all but stopped using
async function round(){const m=S.round%3,R=rng(S.seed+S.round*7919+(S.salt||0)*104729),t=performance.now(),[A,B]=S.ai,w=HARM_PENALTY;
  if(!S.snaps.length){await snap();await exam()}
  await trainPlans(A,B,m,R,w[0]);await trainPlans(B,A,m,R,w[1]);await trainBrain(A,B,m,R,w[0]);await trainBrain(B,A,m,R,w[1]);await teach(A,B,0,R,w[0]);await teach(B,A,1,R,w[1]);
  await trainBases(A,B,m,R,w[0]);await trainBases(B,A,m,R,w[1]);
  // The match: each AI attacks the other's best base five times with its best plan and five times with its network, and the better one counts.
  const list=[0,1].flatMap(i=>{const b=bases(S.ai[1-i],m,1)[0];return[...Array(5).fill([m,b,plans(S.ai[i],m,1)[0],S.limit[i]]),...Array(5).fill([m,b,S.ai[i].th,S.limit[i]])]}),r=await fightAll(list,20),s=[],h=[];
  for(let i=0;i<2;i++){const o=[0,1].map(k=>{const q=r.slice(i*10+k*5,i*10+k*5+5);return[mean(q.map(x=>x[2])),mean(q.map(x=>x[1])),mean(q.map(x=>x[0])),mean(q.map(x=>x[4+NU]))]}),k=o[1][0]-w[i]*o[1][1]/25>o[0][0]-w[i]*o[0][1]/25?1:0;s.push([o[k][0],o[k][1],k]);h.push([o[k][2],o[k][1],o[k][3]])}
  // One row a round, never thinned out: [round, map, stars won by AI 1 2, civilians harmed per battle by the attack of AI 1 2, and by the defence of AI 1 2].
  // The defence in AI 1's attack belongs to AI 2, and the other way round.
  S.matches.push([S.round+1,m,h[0][0],h[1][0],h[0][1],h[1][1],h[1][2],h[0][2]].map(x=>+x.toFixed(2)));
  S.wins[s[0][0]>s[1][0]+.1?0:s[1][0]>s[0][0]+.1?2:1]++;S.lately.push(s.flat().map(x=>+x.toFixed(2)));if(S.lately.length>60)S.lately.shift();
  const u=await fightAll([0,1].flatMap(i=>plans(S.ai[i],m,6).map(p=>[m,bases(S.ai[1-i],m,1)[0],p,S.limit[i]])));for(let i=0;i<2;i++)for(let k=0;k<NU;k++)S.use[i][k]=+(S.use[i][k]*.85+.15*mean(u.slice(i*6,i*6+6).map(x=>x[4+k]))).toFixed(3);
  S.round++;if(S.round%4===0)for(const a of S.ai){remember(a.pastB,[m,bases(a,m,1)[0]],R);remember(a.pastP[m],plans(a,m,1)[0],R);remember(a.pastT,r5(a.th),R)}
  if(Number.isInteger(Math.log2(S.round))&&S.round>1)await snap();if(S.round%SET.examEvery===0||S.round===2)await exam();if(S.round===10||S.round%25===0)await fairPlay();
  if(S.hist.length>1200)S.hist=S.hist.filter((_,i)=>i%2===0||i>1100);
  S.ms+=Math.min(performance.now()-t,6e5)}

