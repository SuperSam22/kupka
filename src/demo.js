/* лише для перегляду дизайну: приклад партії без інтернету, суперники самі ходять */
(()=>{hostUp=()=>{};LS.set=()=>{};wake=()=>{};
const key=c=>'demo'.padEnd(20,c);let my=0;
window.demoStart=()=>{reset();code='12345';room=new Room(has);room.join(me.key,'Антон',true);hid=room.players[0].id;me.name='Антон';alive=true;room.join(key('a'),'Оля');room.join(key('b'),'Макс');got(room.view(hid));
 room.start();room.turn=1;room.log=[];
 const put=(w,i,d,p)=>{[...w].forEach((l,k)=>{const c=i+k*d;if(!room.board[c]){const n=room.bag.findIndex(t=>t.l===l);if(n>=0)room.bag.splice(n,1);room.board[c]={l,b:false}}});const s=[24,31,18,27,22][my++%5];const q=room.players[p];q.score+=s;room.last={type:'play',by:q.id,name:q.name,words:[w],score:s,cells:[...w].map((_,k)=>i+k*d),n:my};room.note()};
 put('СВЯТО',110,1,1);put('ТОРТ',98,15,2);put('ЗИМА',153,1,0);put('СНІГ',110,15,1);put('МОРОЗ',155,15,2);
 room.last.cells=room.last.cells.slice(1).filter(i=>i<225);
 const me0=room.players[0];room.bag.push(...me0.rack);me0.rack=[];for(const l of 'ЯЛИНКАО'){const n=room.bag.findIndex(t=>t.l===l);if(n>=0)me0.rack.push(room.bag.splice(n,1)[0])}while(me0.rack.length<7)me0.rack.push(room.bag.pop());room.turn=0;push()};
const bot=()=>{if(!room||room.phase!=='play')return;if(room.vote){for(const v of room.voters())if(room.vote&&v.id!==hid)room.act(v.id,{t:'vote',ok:true});push();return}const p=room.cur();if(p.id===hid)return;
 for(let z=0;z<6000;z++){const d=Math.random()<.5?1:15,n=1+Math.floor(Math.random()*4);let i=Math.floor(Math.random()*225);const q=shuffle(p.rack.filter(t=>t.l!=='*')),ts=[];for(let k=0;k<n&&k<q.length;k++){while(i<225&&room.board[i])i+=d;if(i>=225)break;ts.push({id:q[k].id,i,l:q[k].l,b:false});i+=d}const r=evaluate(room.board,ts);if(!r.err&&r.words.every(w=>has(w.w))){room.act(p.id,{t:'play',tiles:ts});push();return}}
 room.act(p.id,{t:'pass'});push()};
setInterval(()=>bot(),2200);
const c0=create;create=()=>{};$('create').onclick=()=>demoStart();$('jf').onsubmit=e=>{e.preventDefault();toast('Це зразок: натисни «Створити кімнату»')};$('name').value='Антон';$('back').hidden=true;
document.querySelector('.lead').textContent='Зразок нового дизайну. Натисни «Створити кімнату», щоб спробувати: суперники ходять самі.'})();
