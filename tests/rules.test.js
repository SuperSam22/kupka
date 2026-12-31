const {N,C,SET,PREM,evaluate,Room,newBag}=require('../src/engine.js'),A=require('assert');
A.equal(newBag().length,Object.values(SET).reduce((s,x)=>s+x[0],0));console.log('фішок',newBag().length,'бонусів',PREM.filter(Boolean).length);
const E=()=>Array(225).fill(null),T=(w,i,d)=>[...w].map((l,k)=>({i:i+k*d,l}));
const lay=(b,ts)=>{ts.forEach(t=>b[t.i]={l:t.l,b:t.b});return b};
A(evaluate(E(),T('КІТ',0,1)).err);A.equal(evaluate(E(),T('КІТ',C,1)).score,(2+1+1)*2);
A(evaluate(E(),[{i:C,l:'А'}]).err);
let b=lay(E(),T('КІТ',C,1));
A(evaluate(b,T('ОКО',0,1)).err);A(evaluate(b,[{i:C+3,l:'А'},{i:C+5,l:'А'}]).err);A(evaluate(b,[{i:C+3,l:'А'},{i:C+N,l:'А'}]).err);
let r=evaluate(b,[{i:C+3,l:'И'}]);A.deepEqual(r.words.map(w=>w.w),['КІТИ']);A.equal(r.score,5);
r=evaluate(b,[{i:C-N,l:'О'},{i:C+N,l:'О'}]);A.deepEqual(r.words.map(w=>w.w),['ОКО']);
r=evaluate(b,T('АС',C+N+2,1).map(x=>x));A.deepEqual(r.words.map(w=>w.w).sort(),['АС','ТА'].sort());
A(evaluate(b,[{i:C+N+1,l:'А'},{i:C+3,l:'А'}]).err);
// перенос рядка: кінець рядка 7 і початок рядка 8 не з'єднуються
b=lay(E(),[{i:7*N+14,l:'А'},{i:7*N+13,l:'Н'}]);A(evaluate(b,[{i:8*N,l:'А'}]).err);
r=evaluate(E(),T('ПРИВІТИ'.slice(0,7),C-3,1));A(r.bonus);
// випадкові партії: літери не губляться
const dict=new Set(['ОН','АН','НА','НО','ТО','ТА','ОТ','АТ','ІТ','НІ','НЕ','ЕН','РА','АР','ОР','ОС','КО','ОК']);
let ends=0;for(let g=0;g<150;g++){const R=new Room(w=>dict.has(w)||Math.random()<.3);const n=2+g%5;for(let i=0;i<n;i++)A.equal(R.join(('k'+i).padEnd(20,'x'),'Оля',i===0),null);
 A.equal(new Set(R.players.map(p=>p.name)).size,n);A(R.act('p2',{t:'start'}));A.equal(R.act('p1',{t:'start'}),null);
 for(let k=0;k<400&&R.phase==='play';k++){const p=R.cur();const o=R.players.find(x=>x!==p);A(R.act(o.id,{t:'pass'}));
  let done=false;for(let z=0;z<300&&!done;z++){const c=Math.floor(Math.random()*225),d=Math.random()<.5?1:N,m=1+Math.floor(Math.random()*Math.min(3,p.rack.length));let i=c;const ts=[];for(const t of p.rack.slice().sort(()=>Math.random()-.5).slice(0,m)){while(i<225&&R.board[i])i+=d;if(i>=225)break;ts.push({id:t.id,i,l:t.l==='*'?'А':undefined});i+=d}
    if(R.board.every(x=>!x))ts.forEach((t,q)=>t.i=C+q);
    const e=R.act(p.id,{t:'play',tiles:ts,ask:true});if(R.vote){R.voters().forEach(v=>R.vote&&R.act(v.id,{t:'vote',ok:Math.random()<.6}));A(!R.vote);}
    done=!e&&(R.cur()!==p||R.phase!=='play')}
  if(!done)R.act(p.id,Math.random()<.5&&R.bag.length?{t:'swap',ids:[p.rack[0].id]}:{t:'pass'});
  A.equal(R.board.filter(Boolean).length+R.bag.length+R.players.reduce((s,q)=>s+q.rack.length,0),newBag().length);
  JSON.parse(JSON.stringify(R.dump()))}
 if(R.phase==='end')ends++}
console.log('завершених партій',ends,'з 150');// сміття від зловмисника не ламає кімнату й не змінює стан
const J=[null,undefined,0,-1,1e9,NaN,'','*','__proto__','constructor','toString','А',{},[],[null],{t:'x'},'<img src=x onerror=alert(1)>',{length:1e9},true];const rnd=()=>J[Math.floor(Math.random()*J.length)];let nn=0;
for(let g=0;g<300;g++){const R=new Room(()=>true);for(let i=0;i<3;i++)R.join(('k'+i).padEnd(20,'x'),'Г',i===0);R.act('p1',{t:'start'});
 for(let k=0;k<200;k++){const c=R.cur(),id=Math.random()<.7?c.id:'p2';const t=['play','swap','vote','kick','join','finish','skip','lobby','start','unvote',rnd()][Math.floor(Math.random()*11)];if(id==='p1'&&(t==='finish'))continue;
  const m={t,ok:rnd(),ask:rnd(),id:rnd(),ids:Math.random()<.5?rnd():[rnd(),rnd()],tiles:Math.random()<.2?rnd():Array.from({length:Math.floor(Math.random()*9)},()=>Math.random()<.2?rnd():{id:Math.random()<.6?c.rack[Math.floor(Math.random()*c.rack.length)]?.id:rnd(),i:Math.random()<.6?Math.floor(Math.random()*240)-5:rnd(),l:rnd()})};
  R.act(id,m);R.act(rnd(),m);R.join(rnd(),rnd());nn++;A.equal(R.players.length,3);
  if(R.phase==='play'){A.equal(R.board.filter(Boolean).length+R.bag.length+R.players.reduce((s,q)=>s+q.rack.length,0),104);A(R.board.length===225&&R.board.every(x=>!x||Object.keys(SET).includes(x.l)&&x.l!=='*'));A(R.players.every(p=>Number.isFinite(p.score)))}else break}}
console.log('шкідливих повідомлень',nn);
{const R=new Room(()=>true);R.join('a'.repeat(32),'А',true);R.join('b'.repeat(32),'Б');R.act('p1',{t:'start'});const v=JSON.stringify(R.view('p1'));A(!v.includes('b'.repeat(32))&&!v.includes('a'.repeat(32)));const o=R.P('p2').rack;A(!('rack' in R.view('p1').players[1]));A(R.join('p2','х'));}
console.log('OK');
