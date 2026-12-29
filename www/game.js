// Jewel Treasure - all of the game is in this file
document.head.insertAdjacentHTML("beforeend",`<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><link href="https://fonts.googleapis.com/css2?family=Lalezar&family=Cairo:wght@600;800&display=swap" rel="stylesheet"><style>
:root{box-sizing:border-box;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);color-scheme:dark}
*{box-sizing:border-box;margin:0;user-select:none;-webkit-tap-highlight-color:transparent}
html,body{height:100%;overflow:hidden}
body{background:radial-gradient(circle at 50% 0,#7b2a8c,#2b0f4a 55%,#120626);color:#fff;font-family:Cairo,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
h1{font:400 clamp(38px,12vw,58px) Lalezar,Cairo,sans-serif;color:#ffd75e;text-shadow:0 4px 0 #a34b00,0 0 30px #ffb300}
button{font:800 18px Cairo,sans-serif;color:#3a1600;background:linear-gradient(#ffe98a,#ffa41b);border:0;border-radius:16px;padding:8px 22px;box-shadow:0 5px 0 #a34b00}
button:active{transform:translateY(4px);box-shadow:0 1px 0 #a34b00}
button:disabled{background:#4b3566;color:#9c87b8;box-shadow:0 5px 0 #2a1a3f}
#map{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;width:min(92vw,400px)}
#map button{aspect-ratio:1;padding:0;font-size:22px}
#game{display:none;flex-direction:column;align-items:center;gap:12px;--s:min(95vw,calc(100dvh - 210px),520px)}
#hud{width:var(--s);display:flex;justify-content:space-between;background:#0006;border:2px solid #ffd75e88;border-radius:18px;padding:6px 16px;text-align:center}
#hud b{display:block;font:400 26px Lalezar,sans-serif;color:#ffd75e}
#board{position:relative;width:var(--s);height:var(--s);direction:ltr;touch-action:none;background:#0007;border-radius:18px;box-shadow:0 0 0 4px #c78bff55,0 0 40px #b44cff88}
.c,.g{position:absolute;width:12.5%;height:12.5%}
.c{border:1px solid #ffffff12}
.ice{background:#aef0ff66;border:2px solid #dff;border-radius:8px}
.g{transition:top .22s cubic-bezier(.4,1.4,.6,1),left .18s,transform .2s,opacity .2s;filter:drop-shadow(0 3px 3px #0009);z-index:1}
.g i{position:absolute;inset:9%;background:linear-gradient(135deg,#fff 0,var(--a) 28%,var(--b) 100%);clip-path:var(--p)}
.g i::after{content:"";position:absolute;inset:22%;background:linear-gradient(315deg,#ffffffaa,var(--a) 45%,var(--b));clip-path:var(--p)}
.sel{transform:scale(1.18)}
.out{transform:scale(1.7);opacity:0}
.bomb::after{content:"✦";position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--s)/13);text-shadow:0 0 8px #fff,0 0 16px #ff0;animation:p .6s infinite alternate}
@keyframes p{to{transform:scale(1.4)}}
.spark{position:absolute;width:9px;height:9px;border-radius:50%;pointer-events:none;z-index:3}
#pop{position:fixed;inset:0;background:#120626dd;display:none;flex-direction:column;align-items:center;justify-content:center;gap:22px;z-index:9;text-align:center}
#lang{display:flex;gap:10px;direction:ltr}
#lang button{font-size:14px;padding:4px 14px}
#lang .on{background:#fff}
</style>`);
document.body.innerHTML=`<section id="home" style="display:contents"><h1 data-t="title"></h1><div id="lang"><button data-l="ar">العربية</button><button data-l="en">English</button><button data-l="ru">Русский</button></div><div id="map"></div></section>
<main id="game">
<div id="hud"><span><span data-t="level"></span><b id="L"></b></span><span><span data-t="score"></span><b id="S"></b></span><span><span data-t="ice"></span><b id="I"></b></span><span><span data-t="moves"></span><b id="M"></b></span></div>
<div id="board"></div>
<button id="back" data-t="levels"></button>
</main>
<div id="pop"><h1 id="msg"></h1><button id="go"></button><button id="home2" data-t="levels"></button></div>`;

const N=8,MAX=20,$=id=>document.getElementById(id),wait=t=>new Promise(r=>setTimeout(r,t));
const GEMS=[["#ff5c7a","#a3002e","circle(50%)"],["#4fd2ff","#0047b3","polygon(50% 0,100% 50%,50% 100%,0 50%)"],["#5dff9b","#00793d","polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%)"],["#ffe14d","#d97000","polygon(50% 0,63% 34%,100% 37%,71% 61%,81% 98%,50% 77%,19% 98%,29% 61%,0 37%,37% 34%)"],["#d98bff","#5b12a8","polygon(50% 0,100% 90%,0 90%)"],["#ffab5c","#b33c00","polygon(18% 6%,82% 6%,94% 18%,94% 82%,82% 94%,18% 94%,6% 82%,6% 18%)"]];
let open=1,lv,score,moves,goal,cols,B,ice,sel,busy,start,run=0,ac;
try{open=+localStorage.getItem("jw")||1}catch(e){}
const B$=$("board"),rnd=()=>Math.random()*cols|0;
function beep(f){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.2)}catch(e){}}
function home(){run++;$("pop").style.display=$("game").style.display="none";$("home").style.display="contents";$("map").innerHTML="";
for(let n=1;n<=MAX;n++){const b=document.createElement("button");b.textContent=n>open?"🔒":n;b.disabled=n>open;b.onclick=()=>play(n);$("map").append(b)}}
function place(g,i){g.el.style.left=i%N*12.5+"%";g.el.style.top=(i/N|0)*12.5+"%"}
function gem(c){const el=document.createElement("div");el.className="g";el.innerHTML="<i></i>";const [a,b,p]=GEMS[c];el.style.cssText=`--a:${a};--b:${b};--p:${p}`;B$.append(el);return{c,el,bomb:false}}
function hud(){$("L").textContent=lv;$("S").textContent=score+"/"+goal;$("M").textContent=moves;$("I").textContent=ice.filter(Boolean).length}
function play(n){run++;lv=n;score=0;sel=null;busy=false;
goal=800+n*250;moves=Math.max(14,28-(n>>1));cols=n<4?5:6;
$("home").style.display=$("pop").style.display="none";$("game").style.display="flex";B$.innerHTML="";
ice=Array(64).fill(false);let k=n<3?0:Math.min(n+4,22);while(k){const i=16+(Math.random()*48|0);if(!ice[i]){ice[i]=true;k--}}
ice.forEach((v,i)=>{const d=document.createElement("div");d.className="c"+(v?" ice":"");d.id="c"+i;B$.append(d);place({el:d},i)});
fresh();hud()}
function fresh(){if(B)B.forEach(g=>g&&g.el.remove());B=[];
for(let i=0;i<64;i++){let c;do c=rnd();while(i%N>1&&B[i-1].c==c&&B[i-2].c==c||i>15&&B[i-8].c==c&&B[i-16].c==c);B[i]=gem(c);place(B[i],i)}
if(!anyMove())fresh()}
function runs(){const out=[];for(const [step,line] of [[1,8],[8,1]])for(let a=0;a<8;a++){let r=[a*line];for(let j=1;j<=8;j++){const i=a*line+j*step;if(j<8&&B[i].c==B[r[0]].c)r.push(i);else{if(r.length>2)out.push(r);r=[i]}}}return out}
function swap(a,b){[B[a],B[b]]=[B[b],B[a]];place(B[a],a);place(B[b],b)}
function anyMove(){for(let i=0;i<64;i++)for(const j of [i%8<7?i+1:-1,i<56?i+8:-1]){if(j<0)continue;[B[i],B[j]]=[B[j],B[i]];const ok=runs().length;[B[i],B[j]]=[B[j],B[i]];if(ok)return true}return false}
function sparks(i,c){for(let k=0;k<6;k++){const s=document.createElement("div");s.className="spark";s.style.cssText=`left:${i%8*12.5+5}%;top:${(i/8|0)*12.5+5}%;background:${GEMS[c][0]};box-shadow:0 0 10px ${GEMS[c][0]}`;B$.append(s);const a=Math.random()*6.3;s.animate([{},{transform:`translate(${Math.cos(a)*50}px,${Math.sin(a)*50}px) scale(0)`}],450).onfinish=()=>s.remove()}}
async function move(a,b){if(busy||moves<1)return;const me=run;busy=true;swap(a,b);await wait(220);if(me!=run)return;
if(!runs().length){swap(a,b);await wait(200);if(me==run)busy=false;return}
moves--;let combo=1,r,pref=[a,b];
while((r=runs()).length){const del=new Set(r.flat()),keep=new Set;
for(const x of r)if(x.length>3){const k=x.find(i=>pref.includes(i))??x[1];keep.add(k)}
for(const i of del)if(B[i].bomb){B[i].bomb=false;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const c=i%8+x,w=(i/8|0)+y;if(c>=0&&c<8&&w>=0&&w<8)del.add(w*8+c)}}
for(const i of keep){del.delete(i);B[i].bomb=true;B[i].el.classList.add("bomb")}
for(const i of new Set([...del,...keep])){ice[i]=false;$("c"+i).classList.remove("ice")}
for(const i of del){const g=B[i];g.el.classList.add("out");sparks(i,g.c);setTimeout(()=>g.el.remove(),220);B[i]=null}
score+=del.size*10*combo;beep(300+combo*120);if(navigator.vibrate)navigator.vibrate(25);hud();await wait(230);if(me!=run)return;
for(let x=0;x<8;x++){let w=7;for(let y=7;y>=0;y--)if(B[y*8+x]){const g=B[y*8+x];B[y*8+x]=null;B[w*8+x]=g;place(g,w*8+x);w--}
for(let y=w;y>=0;y--){const g=gem(rnd());B[y*8+x]=g;place(g,(y-w-1)*8+x);g.el.offsetTop;place(g,y*8+x)}}
combo++;pref=[];await wait(260);if(me!=run)return}
const win=score>=goal&&!ice.some(Boolean);
if(win||!moves){if(win&&lv==open&&open<MAX){open++;try{localStorage.setItem("jw",open)}catch(e){}}
$("msg").textContent=T[win?(lv==MAX?"end":"win"):"lose"];
$("go").textContent=T[win&&lv<MAX?"next":"again"];$("go").onclick=()=>play(win&&lv<MAX?lv+1:lv);$("pop").style.display="flex"}
else{if(!anyMove())fresh();busy=false}}
const cell=e=>{const r=B$.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*8|0,y=(e.clientY-r.top)/r.height*8|0;return x>=0&&x<8&&y>=0&&y<8?y*8+x:null};
const unsel=()=>{if(sel!=null&&B[sel])B[sel].el.classList.remove("sel");sel=null};
const near=(a,b)=>Math.abs(a%8-b%8)+Math.abs((a/8|0)-(b/8|0))==1;
B$.onpointerdown=e=>{if(busy)return;const i=cell(e);if(i==null)return;start=i;if(sel!=null&&near(sel,i)){const a=sel;unsel();start=null;move(a,i)}else{unsel();sel=i;B[i].el.classList.add("sel")}};
B$.onpointermove=e=>{if(start==null||busy)return;const i=cell(e);if(i!=null&&near(start,i)){const a=start;start=null;unsel();move(a,i)}};
onpointerup=()=>start=null;
$("back").onclick=$("home2").onclick=home;
const LANGS={ar:{title:"كنز الجواهر",level:"المرحلة",score:"النقاط",ice:"التلج",moves:"الحركات",levels:"المراحل",win:"برافو! 🎉",end:"ختمت اللعبة! 🏆",lose:"الحركات خلصت",next:"المرحلة اللي بعدها",again:"العب تاني"},
en:{title:"Jewel Treasure",level:"Level",score:"Score",ice:"Ice",moves:"Moves",levels:"Levels",win:"Great job! 🎉",end:"You beat the game! 🏆",lose:"Out of moves",next:"Next level",again:"Play again"},
ru:{title:"Сокровища",level:"Уровень",score:"Очки",ice:"Лёд",moves:"Ходы",levels:"Уровни",win:"Отлично! 🎉",end:"Игра пройдена! 🏆",lose:"Ходы закончились",next:"Следующий уровень",again:"Ещё раз"}};
let T;
function setLang(l){if(!LANGS[l])l="ar";T=LANGS[l];document.documentElement.lang=l;document.documentElement.dir=l=="ar"?"rtl":"ltr";document.title=T.title;
document.querySelectorAll("[data-t]").forEach(e=>e.textContent=T[e.dataset.t]);
document.querySelectorAll("[data-l]").forEach(b=>b.classList.toggle("on",b.dataset.l==l));
try{localStorage.setItem("jl",l)}catch(e){}}
document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>setLang(b.dataset.l));
let saved;try{saved=localStorage.getItem("jl")}catch(e){}
setLang(saved);
home();
