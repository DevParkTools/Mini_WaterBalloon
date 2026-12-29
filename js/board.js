'use strict';
function tileIdxOf(x,y){return ((y/TS)|0)*COLS+((x/TS)|0);}

function blockedAt(px,py,p){
const x0=Math.floor((px-HALF)/TS),x1=Math.floor((px+HALF-0.01)/TS),y0=Math.floor((py-HALF)/TS),y1=Math.floor((py+HALF-0.01)/TS);
if(x0<0||y0<0||x1>=COLS||y1>=ROWS)return true;
for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
const i=ty*COLS+tx;
const gv=grid[i];
if(gv===1||(gv!==0&&p.mount!==3))return true;
const b=balloonAt[i];
if(b!==null&&p.mount!==3&&p.passList.indexOf(b)<0)return true;
}
return false;
}

function movePlayer(p,dx,dy,dist){
let rem=dist,hit=false;
while(rem>0.001){
const s=rem>3?3:rem;rem-=s;
const nx=p.x+dx*s,ny=p.y+dy*s;
if(!blockedAt(nx,ny,p)){p.x=nx;p.y=ny;hit=false;continue;}
let slid=false;
if(dx!==0){
const cy=(Math.floor(p.y/TS)+0.5)*TS;
const off=cy-p.y;
if(Math.abs(off)>0.01&&Math.abs(off)<=18&&!blockedAt(nx,cy,p)){
const m=Math.min(s,Math.abs(off))*(off>0?1:-1);
if(!blockedAt(p.x,p.y+m,p)){p.y+=m;slid=true;}
}
}else{
const cx=(Math.floor(p.x/TS)+0.5)*TS;
const off=cx-p.x;
if(Math.abs(off)>0.01&&Math.abs(off)<=18&&!blockedAt(cx,ny,p)){
const m=Math.min(s,Math.abs(off))*(off>0?1:-1);
if(!blockedAt(p.x+m,p.y,p)){p.x+=m;slid=true;}
}
}
if(!slid){hit=true;break;}
}
return hit;
}

function tryPush(i,dx,dy){
const ax=i%COLS,ay=(i/COLS)|0,bx=ax+dx,by=ay+dy;
if(bx<0||by<0||bx>=COLS||by>=ROWS)return;
const j=by*COLS+bx;
if(grid[j]!==0||balloonAt[j]!==null||itemG[j]!==0||fire[j]>0)return;
for(let k=0;k<players.length;k++){
const q=players[k];
if(q.alive&&tileIdxOf(q.x,q.y)===j)return;
}
grid[j]=3;grid[i]=0;
pushT[j]=0.14;pushDX[j]=dx;pushDY[j]=dy;
Snd.push();
}

function placeBalloon(p){
if(p.state!==0||p.active>=p.maxB)return false;
if(p.devT>0&&p.devType===4)return false;
const tx=(p.x/TS)|0,ty=(p.y/TS)|0,i=ty*COLS+tx;
if(balloonAt[i]!==null||grid[i]!==0||fire[i]>0)return false;
const b={i,x:tx,y:ty,owner:p,power:p.power,t:BALLOON_TIME,dead:false,cells:new Int16Array(32),n:0,dt:0,sl:0,sdx:0,sdy:0};
balloons.push(b);balloonAt[i]=b;p.active++;
for(let k=0;k<players.length;k++){
const q=players[k];
if(q.alive&&Math.abs(q.x-(tx+0.5)*TS)<HALF+TS/2&&Math.abs(q.y-(ty+0.5)*TS)<HALF+TS/2)q.passList.push(b);
}
Snd.place();
if(p.human)vib(12);
return true;
}

function addFire(i,oid,mask){
if(fire[i]<=0)fireMask[i]=0;
fire[i]=FIRE_DUR;fireMask[i]|=mask;fireOwner[i]=oid;
}

function destroyCrate(i){
const th=curTheme;
const wasB=barrel[i]===1;barrel[i]=0;
grid[i]=0;pushT[i]=0;
const cx=(i%COLS+0.5)*TS,cy=(((i/COLS)|0)+0.5)*TS;
for(let k=0;k<8;k++){
const a=Math.random()*TAU,s=60+Math.random()*120;
spawnP(cx,cy,Math.cos(a)*s,Math.sin(a)*s-80,0.5,3+Math.random()*3,k%2?th.cTop:th.cSide,1);
}
if(Math.random()<ITEMRATE[VS?0:settings.ritem|0]){
const r=Math.random()*100;
let it;
if(r<20)it=1;else if(r<40)it=2;else if(r<54)it=3;else if(r<62)it=4;else if(r<69)it=5;else if(r<76)it=6;else if(r<82)it=7;else if(r<86)it=8;else if(r<90)it=9;else if(r<94)it=10;else it=11;
itemG[i]=it;
}
if(wasB){
Snd.boom();
burstWater(cx,cy,14,'#ff9a3a',240);
addFire(i,-1,0);
for(let k=0;k<4;k++){
const nx=(i%COLS)+DX[k],ny=((i/COLS)|0)+DY[k];
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const ni=ny*COLS+nx,g2=grid[ni];
if(g2===1)continue;
if(g2!==0)destroyCrate(ni);
addFire(ni,-1,0);
const ob=balloonAt[ni];
if(ob!==null)explode(ob);
}
}
}

function explode(b){
if(b.dead)return;
b.dead=true;
const k0=balloons.indexOf(b);
if(k0>=0)balloons.splice(k0,1);
balloonAt[b.i]=null;
b.owner.active--;
Snd.boom();
const cx=b.x,cy=b.y,oid=b.owner.id;
addFire(b.i,oid,0);
burstWater((cx+0.5)*TS,(cy+0.5)*TS,10,'#9fdcff',200);
spawnFx(1,(cx+0.5)*TS,(cy+0.5)*TS,0.26,TS*1.4,'#ffffff',0,0);
shk=Math.max(shk,1.8);
spawnP((cx+0.5)*TS,(cy+0.5)*TS,0,0,0.35,8,'#ffffff',3);
for(let k=0;k<4;k++){
let r=0;
for(let s=1;s<=b.power;s++){
const nx=cx+DX[k]*s,ny=cy+DY[k]*s;
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)break;
const ni=ny*COLS+nx,g=grid[ni];
if(g===1)break;
r++;
addFire(ni,oid,1<<(k^1));
if(g!==0){destroyCrate(ni);break;}
if(itemG[ni]!==0){itemG[ni]=0;burstWater((nx+0.5)*TS,(ny+0.5)*TS,5,'#ffffff',120);}
const ob=balloonAt[ni];
if(ob!==null)explode(ob);
}
for(let s=1;s<r;s++){
fireMask[(cy+DY[k]*s)*COLS+cx+DX[k]*s]|=(1<<k);
}
if(r>0)fireMask[b.i]|=(1<<k);
}
}

function vib(ms){if(settings.vibrate&&navigator.vibrate){try{navigator.vibrate(ms);}catch(e){}}}

function trap(p,by){
if(p.shield||p.mount>0){
if(p.shield)p.shield=false;
else{
spawnFx(0,p.x,p.y,0.9,0,'#fff',p.mount,p.dir);
p.mount=0;p.hoverT=1;
if(p.human)floatText(p.x,p.y-24,'탈것 파괴!','#ffb27a');
}
spawnFx(1,p.x,p.y,0.4,60,'#9fdcff',0,0);
shk=Math.max(shk,p.human?5:2.5);
p.inv=1.5;
Snd.needle();
spawnP(p.x,p.y,0,0,0.35,12,'#9fdcff',3);
burstWater(p.x,p.y,8,'#9fdcff',140);
return;
}
p.state=1;p.trapT=TRAP_TIME;p.trapBy=by;spawnFx(1,p.x,p.y,0.45,70,'#ffffff',0,0);shk=Math.max(shk,p.human?5:2.5);
Snd.trap();
if(p.human)vib(80);
}
function die(p,kid){
if(!p.alive)return;
p.alive=false;p.diedAt=++deathSeq;p.diedTime=gt;
if(kid>=0&&kid!==p.id&&players[kid].team!==p.team)players[kid].kills++;
const dcol=CHARS[p.ch].c;
burstWater(p.x,p.y,30,dcol,260);
burstWater(p.x,p.y,14,'#ffffff',320);
spawnP(p.x,p.y,0,0,0.4,10,'#ffffff',3);
for(let k=0;k<12;k++){const a=Math.random()*TAU,sp=140+Math.random()*160;spawnP(p.x,p.y,Math.cos(a)*sp,Math.sin(a)*sp,0.7,4,k%2?'#ffe066':'#ffffff',2);}
spawnFx(2,p.x,p.y,1.5,0,dcol,p.sk,0);
spawnFx(1,p.x,p.y,0.45,100,'#ffffff',0,0);
spawnFx(1,p.x,p.y,0.75,150,dcol,0,0);
shk=Math.max(shk,p.human?11:6);
if(p.human)slowT=0.5;
Snd.pop();
if(p.human)vib([60,40,100]);
}
