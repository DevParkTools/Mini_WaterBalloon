let vsQuitAt=0;
function vsQuit(){
 const n=Date.now();
 if(n-vsQuitAt<2500){mp.leave();return;}
 vsQuitAt=n;
 mp.toast('한 번 더 누르면 대전을 그만둡니다');
}

let VS=null,vsMe=0,vsRun=false,vsTheir=null,vsAcc=0;
const vsIn=[7,7];
const diffNow=()=>VS?VS.level:settings.diff;
function vsSample(){
let d=joy.dir,d2=joy.dir2;
if(d<0&&keyStack.length){const n=keyStack.length;d=keyStack[n-1];d2=n>1?keyStack[n-2]:-1;}
const v=(d<0?7:d)|((d2<0?7:d2)<<3)|(actQ?64:0);
actQ=false;
return v;
}
function vsRead(p){
const v=vsIn[p.id];
let d=v&7,d2=(v>>3)&7;
if(d>3)d=-1;
if(d2>3)d2=-1;
if(p.devT>0&&p.devType===1){if(d>=0)d^=1;if(d2>=0)d2^=1;}
if(d>=0&&d2>=0&&(d2^1)!==d&&d2!==d&&!moveFree(p,DX[d],DY[d])&&moveFree(p,DX[d2],DY[d2]))d=d2;
p.dx=d>=0?DX[d]:0;p.dy=d>=0?DY[d]:0;
if(v&64)p.act=true;
}
function vsStep(a,b){vsIn[0]=a;vsIn[1]=b;update(1/60);}
function vsHash(){
let h=7;
for(let i=0;i<N;i++)h=(h*31+grid[i]*7+itemG[i])|0;
for(const p of players)h=(h*31+Math.round(p.x*50)*3+Math.round(p.y*50)*5+p.state*7+(p.alive?11:0)+p.power+p.maxB*13+p.spd*17)|0;
return (h*31+balloons.length)|0;
}
const VSG=()=>[grid,itemG,fire,fireMask,fireOwner,pushT,pushDX,pushDY,sand,convX,convY,barrel,rockT,danger];
function vsSaveState(){
return {g:VSG().map(a=>Array.from(a)),t:[timeLeft,gt,dT,rockSpawn,endT,phase,timeoutEnd,deathSeq,cdT],
p:players.map(p=>{const o={pl:p.passList.map(b=>b.i)};for(const k in p){const v=p[k];if((typeof v==='number'||typeof v==='boolean')&&k!=='human'&&k!=='net')o[k]=v;}return o;}),
b:balloons.map(b=>({i:b.i,x:b.x,y:b.y,o:b.owner.id,power:b.power,t:b.t,sl:b.sl,sdx:b.sdx,sdy:b.sdy}))};
}
function vsLoadState(s){
VSG().forEach((a,k)=>a.set(s.g[k]));
[timeLeft,gt,dT,rockSpawn,endT,phase,timeoutEnd,deathSeq,cdT]=s.t;
balloonAt.fill(null);balloons.length=0;
for(const b of s.b){const n={i:b.i,x:b.x,y:b.y,owner:players[b.o],power:b.power,t:b.t,dead:false,cells:new Int16Array(32),n:0,dt:0,sl:b.sl,sdx:b.sdx,sdy:b.sdy};balloons.push(n);balloonAt[b.i]=n;}
s.p.forEach((o,k)=>{const p=players[k];for(const q in o)if(q!=='pl')p[q]=o[q];p.passList=o.pl.map(i=>balloonAt[i]).filter(Boolean);});
}
function vsBegin(){
const s=[settings.kind,settings.cnt,settings.team,selMap,selChar],ai=VS.mode==='ai';
const mine={c:selChar,l:settings.lcol|0},their=vsTheir||{c:(selChar+3)%8,l:0};
const ch=vsMe?[their,mine]:[mine,their];
settings.kind=0;settings.cnt=2;settings.team=0;selMap=-1;selChar=ch[0].c;roomMap=null;roomChars=ai?null:[ch[1].c];
DPMulti.withSeed(VS.seed,startGame);
[settings.kind,settings.cnt,settings.team,selMap,selChar]=s;
timeLeft=150;
for(let i=0;i<2;i++){
const p=players[i];
p.human=i===vsMe;p.net=!ai;
if(!ai||p.human)p.sk=p.ch+8*ch[i].l;
}
human=players[vsMe];
}
function vsFrame(dt){
if(!vsRun)return;
if(VS.mode==='ai')update(dt);
else Lock.pump(dt);
}
function vsFinish(){
if(!vsRun)return;
vsRun=false;
if(VS.mode!=='ai'&&!VS.host)return;
const a=players[vsMe],b=players[1-vsMe];
VS.result(a.alive!==b.alive?a.alive:a.kills!==b.kills?a.kills>b.kills:null);
}
const mp=DPMulti.setup({
game:'Mini_WaterBalloon',version:1,title:'솔로 1대1 물폭탄',desc:'상대를 물풍선에 가두고 먼저 흠뻑 적시면 승리. 고른 솔로가 그대로 나갑니다.',
rule:'custom',time:0,
theme:{accent:'#ff8fb5',accentInk:'#3a1024',bg:'#fff3f7',ink:'#3a1024',line:'#7a1f48'},
onPrepare(m){
VS=m;vsRun=false;vsMe=m.mode==='ai'?0:m.me;vsIn[0]=vsIn[1]=63;actQ=false;ff=false;
if(m.mode!=='ai'){
m.send({c:selChar,l:settings.lcol|0});
Lock.prep(m,{empty:63,sample:vsSample,step:vsStep,hash:vsHash,save:vsSaveState,load:vsLoadState,stall:()=>mp.toast('상대 신호를 기다리는 중')});
}
vsBegin();
},
onData(d){
if(d.c!==undefined){vsTheir={c:Math.max(0,Math.min(7,d.c|0)),l:Math.max(0,Math.min(3,d.l|0))};if(VS&&!vsRun&&!VS.over)vsBegin();return;}
Lock.recv(d);
},
onStart(m){vsRun=true;actQ=false;if(m.mode!=='ai')Lock.start();},
onEnd(){vsRun=false;Lock.stop();},
onExit(){VS=null;vsTheir=null;Lock.stop();quitToMenu();}
});
$('btnVs').addEventListener('click',()=>mp.open());
if(!DPRotate.can)$('rowRot').style.display='none';
DPRotate.button({css:'right:12px;bottom:12px',when:()=>!mp.busy&&$('sTitle').classList.contains('on')});
