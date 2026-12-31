/* Правила гри: чиста логіка без екрана й мережі */
const N=15,C=112,RACK=7;
const SET={'А':[8,1],'Б':[2,4],'В':[4,1],'Г':[2,4],'Ґ':[1,10],'Д':[3,2],'Е':[5,1],'Є':[1,8],'Ж':[1,6],'З':[2,4],'И':[7,1],'І':[5,1],'Ї':[1,6],'Й':[1,5],'К':[4,2],'Л':[3,2],'М':[4,2],'Н':[7,1],'О':[10,1],'П':[3,2],'Р':[5,1],'С':[4,2],'Т':[5,1],'У':[4,3],'Ф':[1,8],'Х':[1,5],'Ц':[1,6],'Ч':[1,5],'Ш':[1,6],'Щ':[1,8],'Ь':[1,4],'Ю':[1,7],'Я':[2,4],'*':[2,0]};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),isL=l=>typeof l==='string'&&own(SET,l);
const val=l=>isL(l)?SET[l][1]:0;
const rid=()=>{const a=new Uint8Array(16);globalThis.crypto.getRandomValues(a);return[...a].map(x=>x.toString(16).padStart(2,'0')).join('')};
const PREM=(()=>{const p=Array(N*N).fill('');
 const put=(k,a,b)=>{for(const [x,y] of [[a,b],[b,a]])for(const s of [1,-1])for(const t of [1,-1])p[(7+s*x)*N+7+t*y]=k};
 put('W3',7,4);put('W2',2,2);put('W2',5,5);put('W2',7,0);put('L3',0,4);put('L3',4,4);put('L3',7,7);
 put('L2',1,3);put('L2',1,6);put('L2',6,6);put('L2',3,5);p[C]='W2';return p})();
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function newBag(){const b=[];let id=1;for(const l in SET)for(let i=0;i<SET[l][0];i++)b.push({id:id++,l});return shuffle(b)}
/* tiles: [{i:клітинка,l:літера,b:порожня фішка?}] */
function evaluate(board,tiles){
 if(!tiles.length)return{err:'Постав хоча б одну літеру на дошку'};
 const put={};
 for(const t of tiles){if(!(t.i>=0&&t.i<N*N)||board[t.i]||put[t.i])return{err:'Ця клітинка вже зайнята'};put[t.i]=t}
 const at=i=>board[i]||put[i]||null;
 const rows=new Set(tiles.map(t=>Math.floor(t.i/N))),cols=new Set(tiles.map(t=>t.i%N));
 if(rows.size>1&&cols.size>1)return{err:'Літери мають стояти в одному рядку або стовпчику'};
 const empty=!board.some(Boolean);
 if(empty&&!put[C])return{err:'Перше слово йде через зірочку'};
 if(empty&&tiles.length<2)return{err:'У слові має бути хоча б дві літери'};
 const line=(i,d)=>{const lim=d===1;const ok=(a,b)=>b>=0&&b<N*N&&(!lim||Math.floor(a/N)===Math.floor(b/N));
  let s=i;while(ok(s,s-d)&&at(s-d))s-=d;const r=[s];while(ok(s,s+d)&&at(s+d)){s+=d;r.push(s)}return r};
 const d=rows.size===1&&(cols.size>1||line(tiles[0].i,1).length>1)?1:N;
 const main=line(tiles[0].i,d);
 if(!tiles.every(t=>main.includes(t.i)))return{err:'Між літерами не має бути пропусків'};
 if(!empty){const touch=tiles.some(t=>{const r=Math.floor(t.i/N),c=t.i%N;return(r>0&&board[t.i-N])||(r<N-1&&board[t.i+N])||(c>0&&board[t.i-1])||(c<N-1&&board[t.i+1])});
  if(!touch)return{err:'Слово має торкатися літер, що вже на дошці'}}
 const lines=[];if(main.length>1)lines.push(main);
 for(const t of tiles){const x=line(t.i,d===1?N:1);if(x.length>1)lines.push(x)}
 let score=0;const words=lines.map(ln=>{let s=0,m=1,w='';for(const i of ln){const t=at(i);let v=t.b?0:val(t.l);
   if(put[i]){const p=PREM[i];if(p==='L2')v*=2;if(p==='L3')v*=3;if(p==='W2')m*=2;if(p==='W3')m*=3}
   s+=v;w+=t.l}s*=m;score+=s;return{w,score:s,cells:ln}});
 const bonus=tiles.length===RACK;if(bonus)score+=50;
 return{words,score,bonus}}

const MAXP=6;
class Room{
 constructor(has,data){this.has=has;Object.assign(this,data||{phase:'lobby',players:[],turn:0,board:[],bag:[],last:null,vote:null,zeros:0,result:null,round:0,seq:0})}
 dump(){const{has,...d}=this;return d}
 P(id){return this.players.find(p=>p.id===id)}
 join(key,name,host){if(typeof key!=='string'||!/^[a-z0-9]{16,64}$/.test(key))return'Не вдалося зайти. Онови сторінку';name=(typeof name==='string'?name:'').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').trim().slice(0,14)||'Гравець';let p=this.byKey(key);const id=p?p.id:'p'+(++this.seq);
  if(p){p.online=true;if(this.phase!=='play')p.name=this.free(name,id);return null}
  if(this.phase!=='lobby')return'Гра вже почалася. Зачекай на наступну партію';
  if(this.players.length>=MAXP)return'У кімнаті вже '+MAXP+' гравців';
  this.players.push({id,key,name:this.free(name,id),host:!!host,online:true,score:0,rack:[]});return null}
 byKey(k){return this.players.find(p=>p.key===k)}
 free(n,id){let r=n,k=2;while(this.players.some(p=>p.id!==id&&p.name===r))r=n+' '+k++;return r}
 offline(id){const p=this.P(id);if(!p||p.host)return;
  if(this.phase==='lobby')this.players=this.players.filter(x=>x!==p);else{p.online=false;if(this.vote){delete this.vote.votes[id];this.tally()}}}
 start(){if(this.players.length<2)return'Потрібно хоча б двоє гравців';
  this.players=this.players.filter(p=>p.online);if(this.players.length<2)return'Потрібно хоча б двоє гравців на звʼязку';
  this.bag=newBag();this.board=Array(N*N).fill(null);this.players.forEach(p=>{p.score=0;p.rack=[];this.draw(p)});
  this.turn=this.round++%this.players.length;this.phase='play';this.last=null;this.vote=null;this.zeros=0;this.result=null;this.log=[];return null}
 draw(p){while(p.rack.length<RACK&&this.bag.length)p.rack.push(this.bag.pop())}
 cur(){return this.players[this.turn]}
 next(){this.turn=(this.turn+1)%this.players.length}
 resolve(p,tiles){if(!Array.isArray(tiles)||tiles.length>RACK)return null;const seen=new Set(),out=[];for(const t of tiles){if(!t||typeof t!=='object')return null;const r=p.rack.find(x=>x.id===t.id);
   if(!r||seen.has(t.id)||!Number.isInteger(t.i))return null;seen.add(t.id);const b=r.l==='*';const l=b?t.l:r.l;if(l==='*'||!isL(l))return null;out.push({id:t.id,i:t.i,l,b})}return out}
 act(id,m){if(!m||typeof m!=='object')return null;const p=this.P(id);if(!p)return'Тебе немає в цій кімнаті';
  if(m.t==='start')return p.host?(this.phase==='play'?null:this.start()):'Почати може той, хто створив кімнату';
  if(m.t==='kick'){if(p.host&&this.phase==='lobby')this.players=this.players.filter(x=>x.host||x.id!==m.id);return null}
  if(m.t==='lobby'){if(p.host&&this.phase==='end'){this.phase='lobby';this.players=this.players.filter(x=>x.online)}return null}
  if(this.phase!=='play')return'Гра ще не йде';
  if(m.t==='finish'){if(p.host)this.end(null);return null}
  if(m.t==='skip'){if(p.host&&!this.cur().online){this.vote=null;this.pass(this.cur(),'skip')}return null}
  if(m.t==='vote'){if(!this.vote||this.vote.by===id)return null;this.vote.votes[id]=!!m.ok;this.tally();return null}
  if(this.cur()!==p)return'Зараз не твій хід';
  if(m.t==='unvote'){this.vote=null;return null}
  if(this.vote)return'Зачекай на голосування';
  if(m.t==='pass'){this.pass(p,'pass');return null}
  if(m.t==='swap'){const ids=Array.isArray(m.ids)?m.ids.slice(0,RACK):[],ts=p.rack.filter(t=>ids.includes(t.id));if(!ts.length)return'Вибери літери для обміну';
   if(this.bag.length<ts.length)return'У мішечку вже замало літер для обміну';
   p.rack=p.rack.filter(t=>!ts.includes(t));this.draw(p);this.bag.push(...ts);shuffle(this.bag);this.pass(p,'swap',ts.length);return null}
  if(m.t==='play'){const ts=this.resolve(p,m.tiles);if(!ts)return'Не вдалося походити. Забери літери й спробуй ще раз';
   const r=evaluate(this.board,ts);if(r.err)return r.err;
   const bad=[...new Set(r.words.map(w=>w.w).filter(w=>!this.has(w)))];
   if(bad.length){if(!m.ask)return'Немає в словнику: '+bad.join(', ');
    this.vote={by:id,tiles:ts,bad,score:r.score,votes:{}};this.tally();return null}
   this.commit(p,ts,r);return null}
  return null}
 voters(){return this.players.filter(p=>p.online&&p.id!==this.vote.by)}
 tally(){const v=this.vote,q=this.voters(),need=Math.floor(q.length/2)+1,y=q.filter(p=>v.votes[p.id]===true).length,n=q.filter(p=>v.votes[p.id]===false).length;
  if(q.length&&y>=need){const p=this.P(v.by),r=evaluate(this.board,v.tiles);this.vote=null;this.commit(p,v.tiles,r,true)}
  else if(q.length&&n>q.length-need){this.vote=null;this.last={type:'reject',by:v.by,name:this.P(v.by).name,words:v.bad,cells:[],n:(this.last?this.last.n:0)+1}}}
 commit(p,ts,r,voted){const ids=ts.map(t=>t.id);for(const t of ts)this.board[t.i]={l:t.l,b:t.b};p.rack=p.rack.filter(t=>!ids.includes(t.id));p.score+=r.score;this.draw(p);this.zeros=0;
  this.last={type:'play',by:p.id,name:p.name,words:r.words.map(w=>w.w),score:r.score,bonus:r.bonus,voted:!!voted,cells:ts.map(t=>t.i),n:(this.last?this.last.n:0)+1};
  this.note();if(!p.rack.length&&!this.bag.length)this.end(p);else this.next()}
 pass(p,type,k){this.last={type,by:p.id,name:p.name,k,cells:[],n:(this.last?this.last.n:0)+1};this.note();this.zeros++;if(this.zeros>=this.players.length*2)this.end(null);else this.next()}
 note(){const l=this.last;(this.log=this.log||[]).push({by:l.by,name:l.name,type:l.type,words:l.words,score:l.score,k:l.k});if(this.log.length>200)this.log.shift()}
 end(out){this.vote=null;let sum=0;const rows=this.players.map(p=>{const left=p.rack.reduce((s,t)=>s+val(t.l),0);sum+=left;p.score-=left;return{id:p.id,name:p.name,left,out:p===out}});
  if(out)out.score+=sum;this.result=rows.map(r=>({...r,plus:r.out?sum:0,score:this.P(r.id).score})).sort((a,b)=>b.score-a.score);this.phase='end'}
 view(id){const me=this.P(id);return{me:id,phase:this.phase,board:this.board,bag:this.bag.length,turn:this.phase==='play'?this.cur().id:null,last:this.last,log:this.log||[],result:this.result,
  players:this.players.map(p=>({id:p.id,name:p.name,host:p.host,online:p.online,score:p.score,n:p.rack.length})),rack:me?me.rack:[],
  vote:this.vote&&{by:this.vote.by,bad:this.vote.bad,score:this.vote.score,tiles:this.vote.tiles.map(t=>({i:t.i,l:t.l,b:t.b})),votes:this.vote.votes}}}
}
if(typeof module!=='undefined')module.exports={N,C,SET,PREM,evaluate,Room,newBag,val};
