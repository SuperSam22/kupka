const $=id=>document.getElementById(id),LS={get(k){try{return JSON.parse(localStorage.getItem('kupka-'+k))}catch(e){return null}},set(k,v){try{v===null?localStorage.removeItem('kupka-'+k):localStorage.setItem('kupka-'+k,JSON.stringify(v))}catch(e){}}};
/* тема */
const TH=['auto','light','dark'],TN={auto:'Тема: як у телефоні',light:'Тема: світла',dark:'Тема: темна'};let theme=LS.get('theme');if(!TH.includes(theme))theme='auto';
function setTheme(t){theme=t;LS.set('theme',t);document.documentElement.dataset.th=t;document.getElementById('th').textContent=TN[t];const d=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);document.querySelector('meta[name=theme-color]').content=d?'#131a22':'#e8ece9'}
const nextTheme=()=>setTheme(TH[(TH.indexOf(theme)+1)%3]);
const ICO={mix:'M3 6h3c5 0 6 12 11 12h4M3 18h3c2 0 3.300-2 4.500-4.500M13 9c1-2 2-3 4-3h4M18 3l3 3-3 3M18 15l3 3-3 3',back:'M9 7l-5 5 5 5M4 12h11a5 5 0 0 1 0 10h-2',swap:'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',pass:'M6 5l8 7-8 7zM18 5v14',zin:'M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13M15.500 15.500L21 21M7.500 10.500h6M10.500 7.500v6',zout:'M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13M15.500 15.500L21 21M7.500 10.500h6',x:'M6 6l12 12M18 6L6 18',bag:'M8 8c-3 3-4 6-4 8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4c0-2-1-5-4-8M7 4h10l-2 4H9z'};
function ic(n){const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('class','ic');v.setAttribute('aria-hidden','true');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',ICO[n]);v.append(p);return v}
const lab=(b,n,t)=>{b.replaceChildren(ic(n),document.createTextNode(t))};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
/* словник */
const DICT=(()=>{const bin=atob(document.getElementById('dict').textContent.trim()),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 const s=new TextDecoder().decode(fflate.gunzipSync(u)),S=new Set();let p='',i=0;while(i<s.length){const k=s.charCodeAt(i)-97;let j=i+1;while(j<s.length&&s.charCodeAt(j)>122)j++;p=p.slice(0,k)+s.slice(i+1,j);S.add(p);i=j}return S})();
const has=w=>DICT.has(w.toLowerCase());
let me=LS.get('me');if(!me||!/^[a-z0-9]{32}$/.test(me.key))me={key:rid(),name:me&&typeof me.name==='string'?me.name:''};LS.set('me',me);
let hid=null;/* мій публічний номер, якщо кімната моя */
const PRE='kupka-ua-',popt=window.__peerOpts||{};
let S=null,code=null,room=null,peer=null,conn=null,conns=new Map(),lastMsg=0,joined=false,alive=false,retryT=0,lockS=null,peeking=false;
let order=[],pend={},sel=null,swap=null,seenN=0,seenTurn=null,seenVote=null;

/* ---------- звʼязок ---------- */
function net(t){$('net').hidden=!t;if(t)$('net').textContent=t}
function kill(){clearTimeout(retryT);const p=peer;peer=null;conn=null;conns.clear();if(p)try{p.destroy()}catch(e){}}
function retry(ms){clearTimeout(retryT);if(alive)retryT=setTimeout(()=>room?hostUp():clientUp(),ms)}
function save(){if(room)LS.set('room',{code,t:Date.now(),d:room.dump()})}
function push(){if(!room)return;save();for(const [id,c] of conns)if(c.open)try{c.send({t:'state',s:room.view(id)})}catch(e){}got(room.view(hid))}
function hostUp(fresh){kill();const p=peer=new Peer(PRE+code,popt);
 p.on('open',()=>{if(p!==peer)return;net(null);if(fresh)push()});
 let open=0;
 p.on('connection',c=>{let id=null,cnt=0,win=0;if(++open>24){open--;c.on('open',()=>c.close());return}
  c.on('close',()=>open--);setTimeout(()=>{if(!id)try{c.close()}catch(e){}},15000);
  c.on('data',m=>{if(p!==peer||!room||!m||typeof m!=='object')return;const now=c.last=Date.now();if(now-win>1000){win=now;cnt=0}if(++cnt>25)return;try{
   if(m.t==='ping'){c.send({t:'pong'});return}
   if(m.t==='join'){if(m.key===me.key){c.send({t:'no',m:'Не вдалося зайти'});return}
     const e=room.join(m.key,m.name);if(e){c.send({t:'no',m:e});return}
     id=room.byKey(m.key).id;const old=conns.get(id);conns.set(id,c);if(old&&old!==c)try{old.close()}catch(e){}push();return}
   if(!id||conns.get(id)!==c)return;
   if(m.t==='leave'){conns.delete(id);room.offline(id);push();return}
   const e=room.act(id,m);if(e)c.send({t:'err',m:e});push()}catch(e){}});
  c.on('close',()=>{if(room&&p===peer&&id&&conns.get(id)===c){conns.delete(id);room.offline(id);push()}})});
 p.on('disconnected',()=>{if(p===peer)setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){retry(1500)}},1000)});
 p.on('error',e=>{if(p!==peer)return;if(e.type==='unavailable-id'){if(fresh){code=mkCode();hostUp(true)}else retry(3000);return}
  if(e.type==='peer-unavailable'||e.type==='webrtc')return;if(!conns.size){net('Немає звʼязку. Пробую ще раз…');retry(3000)}})}
function clientUp(){kill();const p=peer=new Peer(popt);lastMsg=Date.now();if(S||joined)net('Відновлюю звʼязок…');
 p.on('open',()=>{if(p!==peer)return;const c=conn=p.connect(PRE+code,{reliable:true});
  c.on('open',()=>{lastMsg=Date.now();c.send({t:'join',key:me.key,name:me.name})});
  c.on('data',m=>{if(p!==peer||!m)return;lastMsg=Date.now();
   if(m.t==='state'){joined=true;net(null);busy(false);LS.set('last',{code,t:Date.now()});got(m.s)}
   else if(m.t==='err')toast(String(m.m));else if(m.t==='no'){LS.set('last',null);leave(true);toast(String(m.m))}});
  c.on('close',()=>{if(p===peer)retry(800)})});
 p.on('error',e=>{if(p!==peer)return;if(e.type==='peer-unavailable'&&!joined){leave(true);toast('Кімнати з таким кодом немає. Перевір код');return}retry(2500);if(!joined)net('Немає звʼязку. Пробую ще раз…')});}
setInterval(()=>{if(!alive)return;const n=Date.now();if(room){for(const [id,c] of conns)if(n-(c.last||n)>16000){conns.delete(id);try{c.close()}catch(e){}room.offline(id);push()}}
 else{if(conn&&conn.open)try{conn.send({t:'ping'})}catch(e){}if(n-lastMsg>(joined?13000:20000)){lastMsg=n;clientUp()}}},4000);
document.addEventListener('visibilitychange',()=>{if(document.hidden||!alive)return;wake();if(room){if(!peer||peer.destroyed)hostUp();else if(peer.disconnected)try{peer.reconnect()}catch(e){hostUp()}}else if(Date.now()-lastMsg>6000)clientUp()});
async function wake(){try{if(navigator.wakeLock&&alive)lockS=await navigator.wakeLock.request('screen')}catch(e){}}
function send(m){if(room){const e=room.act(hid,m);if(e)toast(e);push()}else if(conn&&conn.open)conn.send(m);else toast('Немає звʼязку. Зачекай кілька секунд')}
const mkCode=()=>String(10000+Math.floor(Math.random()*90000));

const HUE=['#c51a33','#1c50a8','#1d7a4f','#8443ab','#a85400','#0c7480'];
const hue=id=>HUE[Math.max(0,S.players.findIndex(p=>p.id===id))%6];
const ava=(id,name)=>{const a=el('span','ava',[...name][0]||'?');a.style.background=hue(id);a.setAttribute('aria-hidden','true');return a};
/* ---------- екрани ---------- */
let tT;function toast(m){$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>$('toast').hidden=true,3600)}
function show(id){for(const s of ['home','lobby','game','end'])$(s).hidden=s!==id}
function busy(b){for(const i of ['create','back'])$(i).disabled=b;$('jf').querySelector('button').disabled=b;$('jf').querySelector('button').textContent=b?'Заходжу…':'Зайти'}
function getName(){const n=$('name').value.trim();if(!n){toast('Спочатку напиши своє імʼя');$('name').focus();return false}me.name=n;LS.set('me',me);return true}
function reset(){S=null;order=[];pend={};sel=null;swap=null;seenN=0;seenTurn=null;seenVote=null;peeking=false;prevScore={};zoom(false)}
function create(){if(!getName())return;reset();code=mkCode();room=new Room(has);room.join(me.key,me.name,true);hid=room.players[0].id;alive=true;wake();got(room.view(hid));hostUp(true)}
function join(c){if(!getName())return;c=String(c).replace(/\D/g,'');if(c.length!==5){toast('Код складається з 5 цифр');return}reset();room=null;code=c;alive=true;joined=false;busy(true);wake();clientUp()}
function resume(){const r=LS.get('room');if(!r)return;if(!$('name').value.trim())$('name').value=me.name;if(!getName())return;reset();code=r.code;room=new Room(has,r.d);const hp=room.players.find(p=>p.host);if(!hp||hp.key!==me.key){room=null;LS.set('room',null);home();return toast('Не вдалося відновити кімнату. Створи нову')}hid=hp.id;if(room.phase==='lobby')room.players=[hp];room.players.forEach(p=>{if(!p.host)p.online=false});alive=true;wake();got(room.view(hid));hostUp()}
function leave(keep){if(!keep){if(room){LS.set('room',null);for(const c of conns.values())try{c.send({t:'no',m:'Власник закрив кімнату'})}catch(e){}}else{try{conn&&conn.open&&conn.send({t:'leave'})}catch(e){}LS.set('last',null)}}
 alive=false;const f=()=>{if(!alive)kill()};keep?f():setTimeout(f,250);room=null;joined=false;reset();busy(false);net(null);if($('dlg').open)$('dlg').close();try{lockS&&lockS.release()}catch(e){}home()}
function home(){show('home');$('name').value=me.name;const r=LS.get('room'),l=LS.get('last'),fresh=x=>x&&Date.now()-x.t<12*36e5,b=$('back');b.hidden=true;
 if(fresh(r)){b.hidden=false;b.textContent='Повернутися до кімнати '+r.code;b.onclick=resume}
 else if(fresh(l)){b.hidden=false;b.textContent='Повернутися до кімнати '+l.code;b.onclick=()=>join(l.code)}}
const link=()=>location.origin+location.pathname+'#'+code;
function got(s){const prev=S;S=s;const mine=S.players.find(p=>p.id===S.me);if(!mine&&S.phase!=='play'){leave(true);toast('Тебе прибрали з кімнати');return}
 if(prev&&prev.phase!==s.phase){pend={};sel=null;swap=null;order=[];peeking=false;if(s.phase==='play'){seenTurn=null;prevScore={}}}
 if(s.phase==='lobby')return drawLobby();
 if(s.phase==='end'&&!peeking)return drawEnd();
 drawGame()}
function drawLobby(){show('lobby');zoom(false);const host=!!room;if($('code').textContent!==code){$('code').textContent=code;const q=qrcode(0,'M');q.addData(link());q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true})}
 const u=$('lp');u.replaceChildren();for(const p of S.players){const li=el('li');li.append(ava(p.id,p.name),el('span','nm',p.name+(p.id===S.me?' (ти)':'')));if(p.host)li.append(el('span','mute','створив кімнату'));else if(host){const b=el('button','','Прибрати');b.onclick=()=>{const c=conns.get(p.id);if(c){c.send({t:'no',m:'Тебе прибрали з кімнати'});conns.delete(p.id)}send({t:'kick',id:p.id})};li.append(b)}u.append(li)}
 $('start').hidden=!host;$('hn').hidden=!host;const n=S.players.length;$('start').disabled=n<2;$('start').textContent=n<2?'Чекаємо на друзів…':'Почати гру';$('lw').hidden=host;$('lw').textContent='Ти в кімнаті. Гра почнеться, коли її запустить власник.'}
function drawEnd(){show('end');if($('dlg').open)$('dlg').close();const r=S.result||[],top=r[0]?r[0].score:0,w=r.filter(x=>x.score===top);$('et').textContent=w.length>1?'Нічия!':(w[0]&&w[0].id===S.me?'Перемога твоя!':'Перемога: '+(w[0]?w[0].name:''));
 const o=$('er');o.replaceChildren();for(const x of r){const li=el('li'),d=el('div');d.append(el('b','',x.name+(x.id===S.me?' (ти)':'')));const n=x.out?(x.plus?'+'+x.plus+' за літери суперників':'виклав усі літери'):(x.left?'−'+x.left+' за літери, що лишилися':'');if(n){d.append(el('br'));d.append(el('small','',n))}li.append(ava(x.id,x.name),d,el('i','',String(x.score).replace('-','−')));o.append(li)}
 const best=(S.log||[]).filter(l=>l.type==='play').sort((a,b)=>b.score-a.score)[0];$('eb').textContent=best?'Найкращий хід: '+best.name+', '+best.words.join(', ')+' (+'+best.score+')':'';
 $('again').hidden=!room;$('ew').hidden=!!room}

/* ---------- дошка ---------- */
const cells=[];for(let i=0;i<N*N;i++){const c=el('div','c');c.dataset.i=i;cells.push(c);$('board').append(c)}
const tileEl=(l,b)=>{const t=el('div','t'+(b?' b':''),l==='*'?'':l);if(!b&&l!=='*')t.append(el('small','',val(l)));if(l==='*')t.setAttribute('aria-label','Порожня фішка');return t};
const myTurn=()=>S&&S.phase==='play'&&S.turn===S.me&&!S.vote;
const pendTiles=()=>Object.entries(pend).map(([i,t])=>({i:+i,id:t.id,l:t.l,b:t.b}));
const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
let prevScore={};
function drawGame(){show('game');
 const ids=new Set(S.rack.map(t=>t.id));order=order.filter(i=>ids.has(i));for(const t of S.rack)if(!order.includes(t.id))order.push(t.id);
 for(const i in pend)if(!ids.has(pend[i].id)||S.board[i])delete pend[i];if(sel&&!ids.has(sel))sel=null;
 $('pl').replaceChildren(...S.players.map(p=>{const d=el('div','p'+(S.turn===p.id?' on':'')+(p.online?'':' off')),t=el('div','pt');d.style.setProperty('--h',hue(p.id));t.append(el('b','',p.id===S.me?'Ти':p.name),el('i','',p.score));if(S.players.length<4)d.append(ava(p.id,p.name));d.append(t);if(prevScore[p.id]!=null&&p.score>prevScore[p.id])d.classList.add('up');prevScore[p.id]=p.score;return d}));
 $('pl').className=S.players.length>4?'many':S.players.length>3?'four':'';drawBoard();drawRack();drawBar();
 if(S.turn!==seenTurn){seenTurn=S.turn;if(S.turn===S.me&&navigator.vibrate)try{navigator.vibrate([80,60,80])}catch(e){}if(S.turn!==S.me)swap=null}
 const L=S.last;if(L&&L.n!==seenN){seenN=L.n;if(L.by===S.me&&L.type==='reject')toast('Гравці не зарахували слово. Спробуй інше');else if(L.by===S.me&&L.bonus)toast('Усі 7 літер за хід! +50 балів')}
 voteBox()}
let Z=false,zx=0,zy=0;const ZK=1.75;
function zoom(on,i){Z=on;const b=$('board'),w=$('bw');w.classList.toggle('z',on);if(on&&i!=null){const c=b.offsetWidth/N,r=Math.floor(i/N),q=i%N;zx=-(((q+.5)*c)-b.offsetWidth/2)*ZK;zy=-(((r+.5)*c)-b.offsetHeight/2)*ZK}if(!on)zx=zy=0;pan(0,0)}
function pan(dx,dy){const b=$('board'),w=$('bw');if(Z){const mx=Math.max(0,(b.offsetWidth*ZK-w.clientWidth)/2),my=Math.max(0,(b.offsetHeight*ZK-w.clientHeight)/2);zx=Math.min(mx,Math.max(-mx,zx+dx));zy=Math.min(my,Math.max(-my,zy+dy))}b.style.transform=Z?`translate(${zx}px,${zy}px) scale(${ZK})`:''}
addEventListener('resize',()=>pan(0,0));
function drawBoard(){const last=new Set(S.last&&S.last.cells||[]),v={},pt=pendTiles();if(S.vote)for(const t of S.vote.tiles)v[t.i]=t;
 const r=pt.length?evaluate(S.board,pt):null,ok=r&&!r.err&&r.words.every(w=>has(w.w)),st=!r||r.err?'':ok?' ok':' no',end=r&&!r.err?r.words[0].cells[r.words[0].cells.length-1]:-1;
 cells.forEach((c,i)=>{const b=S.board[i],p=v[i]||pend[i],bd=i===end&&!S.vote?r.score+st:'',key=(b?'b'+b.l+b.b+last.has(i):p?'p'+p.l+p.b+st:'')+bd;if(c.dataset.k===key)return;const was=c.dataset.k;c.dataset.k=key;
  c.className='c '+(b||p?'':PREM[i])+(bd?' top':'');c.replaceChildren();
  if(b){const t=tileEl(b.l,b.b);if(last.has(i)){t.classList.add('last');if(was!=null&&was[0]!=='b')t.classList.add('drop')}c.append(t)}else if(p){const t=tileEl(p.l,p.b);t.className+=' new'+st;c.append(t)}
  else if(i===C)c.append(el('span','star','★'));else if(PREM[i])c.append(el('span','','×'+PREM[i][1]),el('small','',PREM[i][0]==='W'?'слово':'літера'));
  if(bd)c.append(el('span','bdg'+st,'+'+r.score))})}
function drawRack(){const used=new Set(Object.values(pend).map(t=>t.id)),m=new Map(S.rack.map(t=>[t.id,t]));
 $('rack').replaceChildren(...Array.from({length:RACK},(_,k)=>{const d=el('div'),id=order[k];if(id&&!used.has(id)){const t=tileEl(m.get(id).l);t.dataset.id=id;if(sel===id)t.classList.add('sel');if(swap&&swap.has(id))t.classList.add('sw');d.append(t)}return d}))}
function moveText(L){const who=L.by===S.me?'Ти':L.name;return L.type==='play'?who+': '+L.words.join(', ')+' +'+L.score:L.type==='swap'?who+': обмін, '+L.k+' '+plural(L.k,'літера','літери','літер'):L.type==='reject'?'Слово '+L.words.join(', ')+' не зарахували':who+': пас'}
function drawBar(){const say=$('say');say.replaceChildren();const L=S.last,mine=myTurn(),cur=S.players.find(p=>p.id===S.turn),bx=el('div','msg');say.append(bx);
 if(S.phase==='end'){bx.append(el('b','','Гру завершено'));const b=el('button','','До результатів');b.onclick=()=>{peeking=false;zoom(false);drawEnd()};say.append(b)}
 else{bx.append(el('b','',swap?'Вибери літери для обміну':S.turn===S.me?'Твій хід':'Ходить '+cur.name),el('div','mute',L?moveText(L):S.turn===S.me?'Перше слово: через зірочку':'Можеш поки складати своє слово'));
  if(room&&cur&&!cur.online&&cur.id!==S.me){const b=el('button','','Пропустити');b.onclick=()=>send({t:'skip'});say.append(b)}
  else{const g=el('span','bag');g.append(ic('bag'),document.createTextNode(S.bag));g.title='Літер у мішечку';g.setAttribute('aria-label','Літер у мішечку: '+S.bag);say.append(g)}}
 const z=el('button','zb');z.append(ic(Z?'zout':'zin'));z.setAttribute('aria-label',Z?'Зменшити дошку':'Збільшити дошку');z.onclick=()=>{const p=Object.keys(pend)[0],l=S.last&&S.last.cells&&S.last.cells[0];zoom(!Z,p!=null?+p:l!=null?l:C);drawBar()};say.append(z);
 const n=Object.keys(pend).length,pl=$('play');$('act').hidden=S.phase!=='play';let r=null;pl.classList.remove('ask');
 if(swap){pl.textContent=swap.size?'Обміняти '+swap.size+' і пропустити хід':'Торкнись літер, які хочеш замінити';pl.disabled=!swap.size||!mine}
 else{r=n?evaluate(S.board,pendTiles()):null;const bad=r&&!r.err?r.words.filter(w=>!has(w.w)).map(w=>w.w):[],ws=r&&!r.err?r.words.map(w=>w.w).join(', '):'';
  pl.textContent=!n?(mine?'Постав літери на дошку':'Чекаємо на свій хід'):r.err?r.err:bad.length?(mine?'Немає в словнику: ':'Немає в словнику: ')+bad.join(', '):(mine?'Походити: ':'Вийде: ')+ws+' +'+r.score;pl.disabled=!mine||!n||!!r.err;pl.classList.toggle('ask',!!bad.length)}
 lab($('mix'),n?'back':'mix',n?'Забрати':'Перемішати');$('mix').disabled=!!swap;lab($('swap'),swap?'x':'swap',swap?'Скасувати':'Обміняти');$('swap').disabled=!mine||(!swap&&!S.bag);lab($('pass'),'pass','Пас');$('pass').disabled=!mine||!!swap}
const redraw=()=>{drawBoard();drawRack();drawBar()};
function place(id,i,from){if(S.vote||S.board[i]||(pend[i]&&i!==from)||S.phase!=='play')return;const t=S.rack.find(x=>x.id===id);if(!t)return;
 const old=from!=null?pend[from]:null;if(from!=null)delete pend[from];sel=null;
 if(t.l==='*'&&!old){redraw();askLetter(l=>{if(S&&S.phase==='play'&&!S.board[i]&&!pend[i]&&S.rack.some(x=>x.id===id)){pend[i]={id,l,b:true};redraw()}});return}
 pend[i]=old||{id,l:t.l,b:false};redraw()}
function box(title,...kids){const d=$('dlg');d.replaceChildren();d.oncancel=null;const s=el('div','stack');if(title)d.append(el('h2','',title));s.append(...kids);d.append(s);if(!d.open)d.showModal();return d}
const btn=(t,f,c)=>{const b=el('button',c,t);b.onclick=f;return b},shut=()=>$('dlg').close();
function askLetter(cb){const g=el('div','abc'),t0=Date.now(),late=f=>()=>{if(Date.now()-t0>350)f()};for(const l in SET)if(l!=='*')g.append(btn(l,late(()=>{shut();cb(l)})));$('dlg').dataset.v='';box('Яка це буде літера?',g,btn('Скасувати',late(shut)))}
function voteBox(){const v=S.vote,d=$('dlg');if(!v){if(seenVote){seenVote=null;if(d.dataset.v)d.close();d.dataset.v=''}return}
 const key=v.by+'|'+v.bad+'|'+JSON.stringify(v.votes);if(key===seenVote&&d.open)return;seenVote=key;const who=S.players.find(p=>p.id===v.by),w=el('p','bigw',v.bad.join(', '));d.dataset.v='1';
 const yes=Object.values(v.votes).filter(Boolean).length,tot=S.players.filter(p=>p.online&&p.id!==v.by).length,cnt=el('p','mute','За: '+yes+' із '+tot);
 if(v.by===S.me)box('Гравці вирішують',w,cnt,btn('Забрати слово назад',()=>send({t:'unvote'})));
 else if(S.me in v.votes)box('Чекаємо на решту',w,cnt);
 else{const t=el('div','two');t.append(btn('Ні',()=>send({t:'vote',ok:false})),btn('Зарахувати',()=>send({t:'vote',ok:true}),'go'));box(who.name+' ставить слово, якого немає в словнику',w,el('p','','Такий хід дасть '+v.score+' '+plural(v.score,'бал','бали','балів')+'. Приймаєте?'),t)}
 d.oncancel=e=>e.preventDefault()}
function play(){const ts=pendTiles();if(swap){send({t:'swap',ids:[...swap]});swap=null;return}const r=evaluate(S.board,ts);if(r.err)return toast(r.err);
 const bad=[...new Set(r.words.map(w=>w.w).filter(w=>!has(w)))],m={t:'play',tiles:ts.map(t=>({id:t.id,i:t.i,l:t.l}))};
 if(!bad.length)return send(m);
 $('dlg').dataset.v='';box('Немає в словнику',el('p','bigw',bad.join(', ')),el('p','','У словнику є тільки початкові форми: СТІЛ, а не СТОЛИ. Можна попросити гравців зарахувати це слово.'),btn('Запитати гравців',()=>{shut();send({...m,ask:true})},'go'),btn('Змінити слово',shut))}
/* торкання й перетягування */
let drag=null,hinted=false;
function down(e){const rt=e.target.closest('#rack .t'),bc=e.target.closest('.c');if(!S||S.phase!=='play')return;
 if(rt){drag={id:+rt.dataset.id,x:e.clientX,y:e.clientY,from:null}}else if(bc){const i=+bc.dataset.i;drag={id:pend[i]&&!S.vote?pend[i].id:null,cell:i,x:e.clientX,y:e.clientY,from:pend[i]?i:null}}else return;drag.pid=e.pointerId}
const under=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.closest('.c')};let tapI=-1,tapT=0;
function move(e){if(drag&&S&&e.pointerId===drag.pid&&drag.id==null&&Z){if(!drag.pan&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.pan=true;pan(e.clientX-(drag.lx??drag.x),e.clientY-(drag.ly??drag.y));drag.lx=e.clientX;drag.ly=e.clientY;return}
 if(!drag||e.pointerId!==drag.pid||drag.id==null||swap||S.vote)return;if(!drag.g){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;const t=drag.from!=null?pend[drag.from]:S.rack.find(x=>x.id===drag.id);if(!t){drag=null;return}drag.g=tileEl(t.l,t.b);drag.g.id='ghost';document.body.append(drag.g)}
 e.preventDefault();drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';drag.lift=e.pointerType==='mouse'?0:40;if(!drag.lift)drag.g.style.margin='-26px 0 0 -26px';
 const c=under(e.clientX,e.clientY-drag.lift);if(c!==drag.h){drag.h&&drag.h.classList.remove('h');drag.h=c;c&&c.classList.add('h')}}
function up(e){const d=drag;if(!d||e.pointerId!==d.pid)return;drag=null;if(d.h)d.h.classList.remove('h');if(d.g)d.g.remove();if(!S||S.phase!=='play')return;
 if(e.type==='pointercancel'||d.pan)return;
 if(d.g){if(d.h)place(d.id,+d.h.dataset.i,d.from);else{if(d.from!=null)delete pend[d.from];const s=[...$('rack').children].findIndex(x=>{const r=x.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-20&&e.clientY<=r.bottom+30});if(s>=0){order=order.filter(x=>x!==d.id);order.splice(s,0,d.id)}redraw()}return}
 if(d.cell==null){if(swap){swap.has(d.id)?swap.delete(d.id):swap.add(d.id)}else sel=sel===d.id?null:d.id;drawRack();drawBar();return}
 if(d.from!=null&&!S.vote){delete pend[d.from];redraw();return}if(sel)return place(sel,d.cell);const nw=Date.now();if(tapI===d.cell&&nw-tapT<350){tapI=-1;zoom(!Z,d.cell);drawBar();return}tapI=d.cell;tapT=nw;if(S.board[d.cell]||PREM[d.cell]||Z)return;if(!Object.keys(pend).length&&!hinted){hinted=true;toast('Торкнись літери внизу, а потім клітинки')}}
document.addEventListener('pointerdown',down);document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);

function hist(){const o=el('ol','hist');for(const l of [...(S.log||[])].reverse()){const li=el('li');li.append(ava(l.by,l.name),el('span','nm',l.type==='play'?l.words.join(', '):l.type==='swap'?'обмін літер':'пас'),el('b','',l.type==='play'?'+'+l.score:''));o.append(li)}$('dlg').dataset.v='';box('Усі ходи',o.children.length?o:el('p','','Ще ніхто не ходив.'),btn('Назад до гри',shut,'go'))}
/* масштаб сторінки заблоковано (Safari не зважає на viewport), дошку збільшує лупа */
for(const t of ['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
function rules(){const u=el('ul','rules');for(const t of ['По черзі складайте слова з літер своєї купки: зліва направо або згори вниз.','Перше слово проходить через зірочку. Кожне наступне має торкатися літер, що вже на дошці.','Щоб поставити літеру, перетягни її або торкнись літери, а потім клітинки.','Подвійний дотик або лупа збільшує дошку, рух пальцем її пересуває.','Бали: цифра на кожній літері. Виклав усі 7 за хід: ще +50.','Порожня фішка замінює будь-яку літеру, але дає 0 балів.','Апостроф не пишемо: ПЯТЬ, СІМЯ.','У словнику початкові форми слів. Якщо слова немає, гравці голосують, чи зарахувати його.','Гра закінчується, коли мішечок порожній і хтось виклав усі літери або всі двічі поспіль пасували. Бали за літери, що лишилися, віднімаються.'])u.append(el('li','',t));
 const k=el('p');for(const [c,t] of [['W2','×2'],['W3','×3']])k.append(chip(c,t),' ');k.append('множить слово');const q=el('p');for(const [c,t] of [['L2','×2'],['L3','×3']])q.append(chip(c,t),' ');q.append('множить літеру');$('dlg').dataset.v='';box('Як грати',u,k,q,btn('Зрозуміло',shut,'go'))}
const chip=(c,t)=>{const s=el('span','k',t);s.classList.add(c);return s};
const sure=(q,t,f)=>{$('dlg').dataset.v='';box(q,btn(t,()=>{shut();f()},'go'),btn('Скасувати',shut))};
$('menu').onclick=()=>{if(S.vote)return;const k=[btn('Усі ходи',hist),btn('Як грати',rules)],tb=btn(TN[theme],()=>{nextTheme();tb.textContent=TN[theme]});k.push(tb);if(room&&S.phase==='play')k.push(btn('Завершити гру й порахувати бали',()=>sure('Завершити гру для всіх?','Завершити',()=>send({t:'finish'}))));
 k.push(btn('Вийти',()=>sure(room?'Вийти? Кімната закриється для всіх':'Вийти з гри?','Вийти',()=>leave())),btn('Назад до гри',shut,'go'));$('dlg').dataset.v='';box('Кімната '+code,...k)};
$('create').onclick=()=>{const r=LS.get('room');create()};$('jf').onsubmit=e=>{e.preventDefault();join($('jc').value)};$('hr').onclick=rules;$('th').onclick=nextTheme;setTheme(theme);
$('share').onclick=async()=>{const d={title:'Купка',text:'Заходь грати в слова! Код кімнати: '+code,url:link()};try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(link());toast('Посилання скопійовано')}catch(e){toast(link())}};
$('start').onclick=()=>send({t:'start'});$('again').onclick=()=>send({t:'lobby'});$('ll').onclick=()=>leave();$('el').onclick=()=>leave();$('see').onclick=()=>{peeking=true;drawGame()};
$('play').onclick=play;$('mix').onclick=()=>{if(Object.keys(pend).length)pend={};else shuffle(order);sel=null;redraw()};
$('swap').onclick=()=>{swap=swap?null:new Set();pend={};sel=null;redraw()};$('pass').onclick=()=>sure('Пропустити хід?','Пас',()=>{pend={};send({t:'pass'})});
/* вишивана смуга */
(()=>{const g=['...r.......r...','..rrr.....rrr..','.rr.rr...rr.rr.','rr.b.rr.rr.b.rr','r.bbb.rrr.bbb.r','rr.b.rr.rr.b.rr','.rr.rr...rr.rr.','..rrr.....rrr..','...r.......r...'];let p={r:'',b:''};g.forEach((l,y)=>[...l].forEach((c,x)=>{if(p[c]!=null)p[c]+=`M${x*4+.7} ${y*4+.7}l2.6 2.6m0-2.6l-2.6 2.6`}));
 const s=`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="36"><g fill="none" stroke-width="1.5" stroke-linecap="round"><path stroke="#c51a33" d="${p.r}"/><path stroke="#1c50a8" d="${p.b}"/></g></svg>`;document.querySelectorAll('.band').forEach(b=>b.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(s)+'")')})();
$('dlg').addEventListener('close',()=>{if(S&&S.vote&&$('dlg').dataset.v){seenVote=null;setTimeout(()=>{if(S&&S.vote&&!$('dlg').open)voteBox()},0)}});
(()=>{const h=document.querySelector('.hero'),L={5:'Г',12:'Р',15:'К',16:'У',17:'П',18:'К',19:'А'},P={0:'L3',3:'W3',8:'L2',10:'W2',13:'L2',21:'W3',23:'L2',26:'W2'};for(let i=0;i<28;i++){const c=el('span','c '+(P[i]||''));if(L[i])c.append(tileEl(L[i],false));else if(P[i])c.append(el('span','','×'+P[i][1]));h.append(c)}})();
home();{const h=location.hash.replace(/\D/g,'');if(h.length===5){$('jc').value=h;history.replaceState(null,'',location.pathname+location.search);if(me.name){const l=LS.get('room');if(!(l&&l.code===h))join(h)}else $('name').focus()}}
