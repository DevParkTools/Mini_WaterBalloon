'use strict';
function pickCoin(i){
const g=coinG[i]===2?20:5;
coinG[i]=0;
runGold+=g;settings.gold+=g;saveSettings();
floatText((i%COLS+0.5)*TS,(((i/COLS)|0)+0.5)*TS-12,'+'+g+'G','#ffe066');
Snd.item();
}
function spawnCoins(){
let n=0,tr=0;
while(n<20&&tr<400){
tr++;
const i=(Math.random()*N)|0;
if(grid[i]!==0||balloonAt[i]!==null||coinG[i]!==0)continue;
coinG[i]=Math.random()<0.3?2:1;
n++;
}
for(let k=0;k<30;k++){const a=Math.random()*TAU,sp=80+Math.random()*180;spawnP(boss.x,boss.y,Math.cos(a)*sp,Math.sin(a)*sp,0.9,4,k%2?'#ffd23f':'#fff2a0',2);}
}
function rockStep(dt){
rockSpawn-=dt;
if(rockSpawn<=0){
rockSpawn=7+Math.random()*4;
let n=0,tr=0;
while(n<2&&tr<80){
tr++;
const i=(Math.random()*N)|0;
if(grid[i]!==0||balloonAt[i]!==null||rockT[i]>0)continue;
let occ=false;
for(let k=0;k<players.length;k++){const q=players[k];if(q.alive&&tileIdxOf(q.x,q.y)===i)occ=true;}
if(occ)continue;
rockT[i]=1.4;n++;
}
}
for(let i=0;i<N;i++){
if(rockT[i]<=0)continue;
rockT[i]-=dt;
if(rockT[i]>0)continue;
rockT[i]=0;
let occ=balloonAt[i]!==null||grid[i]!==0;
for(let k=0;k<players.length;k++){const q=players[k];if(q.alive&&tileIdxOf(q.x,q.y)===i)occ=true;}
if(occ)continue;
grid[i]=2;itemG[i]=0;coinG[i]=0;
const x=(i%COLS+0.5)*TS,y=(((i/COLS)|0)+0.5)*TS;
burstWater(x,y,10,'#b8a890',160);
spawnFx(1,x,y,0.3,TS*1.2,'#d8c8a8',0,0);
shk=Math.max(shk,3);
Snd.pop();
}
}
function airFree(i){return grid[i]===0&&itemG[i]===0&&balloonAt[i]===null&&fire[i]<=0;}
function spawnPlane(){
const n=2+(Math.random()<0.5?1:0),tg=[];
let tr=0;
while(tg.length<n&&tr<80){
tr++;
const i=((Math.random()*N)|0);
if(!airFree(i)||tg.indexOf(i)>=0)continue;
const cx=i%COLS,cy=(i/COLS)|0;
let near=false;
for(let k=0;k<players.length;k++){const q=players[k];if(q.alive&&Math.abs(((q.x/TS)|0)-cx)+Math.abs(((q.y/TS)|0)-cy)<2)near=true;}
if(near)continue;
tg.push(i);
}
if(tg.length===0)return;
const dir=Math.random()<0.5?1:-1;
tg.sort((a,b)=>dir>0?(a%COLS)-(b%COLS):(b%COLS)-(a%COLS));
plane={x:dir>0?-70:BW+70,y:(2+Math.random()*(ROWS-4))*TS,v:dir*230,tg:tg,di:0};
floatText(BW/2,BH/2-20,'프러포즈 비행기 출동!','#ffe066');
Snd.beep();
}
function updateAir(dt){
if(mode===1&&boss&&boss.alive){
airT-=dt;
if(!plane&&airT<=0){airT=16+Math.random()*6;spawnPlane();}
}
if(plane){
plane.x+=plane.v*dt;
while(plane.di<plane.tg.length){
const i=plane.tg[plane.di],tx=(i%COLS+0.5)*TS;
if((plane.v>0&&plane.x>=tx)||(plane.v<0&&plane.x<=tx)){
airDrops.push({i:i,sx:plane.x,sy:plane.y,t:0,it:AIRPOOL[(Math.random()*AIRPOOL.length)|0]});
plane.di++;
}else break;
}
if((plane.v>0&&plane.x>BW+80)||(plane.v<0&&plane.x<-80))plane=null;
}
for(let k=airDrops.length-1;k>=0;k--){
const d=airDrops[k];
d.t+=dt/1.1;
if(d.t>=1){
if(airFree(d.i)){
itemG[d.i]=d.it;
const x=(d.i%COLS+0.5)*TS,y=(((d.i/COLS)|0)+0.5)*TS;
for(let q=0;q<8;q++){const a=Math.random()*TAU;spawnP(x,y,Math.cos(a)*110,Math.sin(a)*110,0.4,3,'#ffffff',2);}
}
airDrops[k]=airDrops[airDrops.length-1];airDrops.pop();
}
}
}
function drawAir(g,t){
for(let k=0;k<airDrops.length;k++){
const d=airDrops[k],tx=(d.i%COLS+0.5)*TS,ty=(((d.i/COLS)|0)+0.5)*TS;
const e=d.t,px=(d.sx+(tx-d.sx)*e)/2,py=(d.sy+(ty-d.sy)*e)/2-Math.sin(e*Math.PI)*8-(1-e)*6;
R(g,'rgba(0,0,0,0.25)',Math.round(tx/2)-4,Math.round(ty/2)+4,8,3);
draw(g,airSpr,Math.round(px)-8,Math.round(py)-15);
}
if(plane){
const px=Math.round(plane.x/2),py=Math.round(plane.y/2);
R(g,'rgba(0,0,0,0.22)',px-12,py+12,24,4);
draw(g,planeSpr[plane.v>0?0:1],px-18,py-12);
}
}
