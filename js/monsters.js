'use strict';
let boss=null,airT=0,plane=null;
const coinG=new Uint8Array(N); let runGold=0;
const airDrops=[],AIRPOOL=[1,1,2,2,3,3,5,6,4,11,8,9];
const mons=[];
let monLeft=0,monTotal=0,monClear=false,monHitT=0;
const MONT=[{hp:1,sp:55,c:'#5adc6a',d:'#2a9c3a'},{hp:2,sp:46,c:'#ff6a6a',d:'#b03030'},{hp:1,sp:88,c:'#b07aff',d:'#6a3ac0'}];
const monSprC=[[],[],[]],bossSprC=[];
function drawBossPx(g,m,t){
if(m.inv>0&&Math.floor(t*14)%2===0)return;
const fr=Math.floor(m.anim*5)%2;
const spr=bossSprC[fr];
const px=Math.round(m.x/2),py=Math.round(m.y/2);
draw(g,spr,px-24,py-34);
R(g,'#202040',px-16,py-40,32,5);
R(g,'#ff4a6a',px-15,py-39,Math.max(0,Math.round(30*m.hp/m.maxhp)),3);
}
function tgtP(){
for(let i=0;i<players.length;i++)if(players[i].alive)return players[i];
return human;
}
function monTouch(m,r){
const r2=r*r;
for(let i=0;i<players.length;i++){
const p=players[i];
if(!p.alive||p.hitT>0||p.inv>0)continue;
const dx=p.x-m.x,dy=p.y-m.y;
if(dx*dx+dy*dy<r2){
if(p.state===1)die(p,-1);
else{trap(p,-1);p.hitT=1.2;}
}
}
}
function spawnMinion(ty){
for(let tr=0;tr<40;tr++){
const cx=(Math.random()*COLS)|0,cy=(Math.random()*ROWS)|0,i=cy*COLS+cx;
if(grid[i]!==0||balloonAt[i]!==null)continue;
const tp=tgtP();
if(Math.abs(cx-((tp.x/TS)|0))+Math.abs(cy-((tp.y/TS)|0))<5)continue;
mons.push({x:(cx+0.5)*TS,y:(cy+0.5)*TS,dir:-1,tx:-1,ty:-1,type:ty,hp:MONT[ty].hp,inv:0.6,alive:true,anim:Math.random()});
spawnP((cx+0.5)*TS,(cy+0.5)*TS,0,0,0.4,8,'#ffffff',3);
return;
}
}
function bossStep(m,dt){
m.anim+=dt;if(m.inv>0)m.inv-=dt;
if(m.grace>0){m.grace-=dt;return;}
const ratio=m.hp/m.maxhp,sp=34+(1-ratio)*50;
m.tm-=dt;
if(m.tm<=0){
m.tm=1.4+Math.random()*1.6;
const tp=tgtP();
const ang=(tp.alive&&Math.random()<0.45)?Math.atan2(tp.y-m.y,tp.x-m.x)+(Math.random()-0.5)*1.3:Math.random()*6.2832;
m.ax=Math.cos(ang);m.ay=Math.sin(ang);
}
m.x+=m.ax*sp*dt;m.y+=m.ay*sp*dt;
const mg=38;
if(m.x<mg){m.x=mg;m.ax=Math.abs(m.ax);}else if(m.x>BW-mg){m.x=BW-mg;m.ax=-Math.abs(m.ax);}
if(m.y<mg){m.y=mg;m.ay=Math.abs(m.ay);}else if(m.y>BH-mg){m.y=BH-mg;m.ay=-Math.abs(m.ay);}
const cx=(m.x/TS)|0,cy=(m.y/TS)|0;
let hit=false;
for(let yy=cy-1;yy<=cy+1;yy++)for(let xx=cx-1;xx<=cx+1;xx++){
if(xx<0||yy<0||xx>=COLS||yy>=ROWS)continue;
const i=yy*COLS+xx;
if(grid[i]>=2)destroyCrate(i);
if(fire[i]>0)hit=true;
}
if(hit&&m.inv<=0){
m.hp--;m.inv=0.9;
burstWater(m.x,m.y,12,'#ff8aff',200);
Snd.pop();
if(m.hp<=0){
m.alive=false;
burstWater(m.x,m.y,30,'#c98aff',260);
spawnFx(1,m.x,m.y,0.5,120,'#ffffff',0,0);spawnFx(1,m.x,m.y,0.8,200,'#c98aff',0,0);spawnFx(1,m.x,m.y,1.1,280,'#ffd23f',0,0);
shk=Math.max(shk,14);slowT=0.6;
spawnP(m.x,m.y,0,0,0.6,16,'#ffffff',4);
for(let k=0;k<mons.length;k++){
const o=mons[k];
if(o.alive&&o.type!==3){o.alive=false;burstWater(o.x,o.y,10,MONT[o.type].c,180);}
}
return;
}
}
m.sp-=dt;
if(m.sp<=0){
m.sp=ratio<0.5?6:9;
let n=0;
for(let k=0;k<mons.length;k++)if(mons[k].alive&&mons[k].type!==3)n++;
if(n<3)spawnMinion(ratio<0.5?2:0);
}
monTouch(m,40);
}
function monFree(tx,ty){
if(tx<0||ty<0||tx>=COLS||ty>=ROWS)return false;
const i=ty*COLS+tx;
return grid[i]===0&&balloonAt[i]===null;
}
const monDirs=[0,0,0,0];
function monChoose(m){
const cx=(m.x/TS)|0,cy=(m.y/TS)|0;
let n=0;
for(let k=0;k<4;k++){
if(monFree(cx+DX[k],cy+DY[k])&&!(m.dir>=0&&k===(m.dir^1)))monDirs[n++]=k;
}
if(n===0){
for(let k=0;k<4;k++)if(monFree(cx+DX[k],cy+DY[k]))monDirs[n++]=k;
if(n===0){m.tx=-1;return;}
}
let pick=-1;
const tp=tgtP();
if(tp&&tp.alive){
const hx=(tp.x/TS)|0,hy=(tp.y/TS)|0;
if(Math.abs(hx-cx)+Math.abs(hy-cy)<6&&Math.random()<0.55){
let best=1e9;
for(let j=0;j<n;j++){
const k=monDirs[j],d=Math.abs(hx-(cx+DX[k]))+Math.abs(hy-(cy+DY[k]));
if(d<best){best=d;pick=k;}
}
}
}
if(pick<0){
if(m.dir>=0&&Math.random()<0.7){
for(let j=0;j<n;j++)if(monDirs[j]===m.dir){pick=m.dir;break;}
}
if(pick<0)pick=monDirs[(Math.random()*n)|0];
}
m.dir=pick;m.tx=cx+DX[pick];m.ty=cy+DY[pick];
}
function updateMons(dt){
for(let i=0;i<players.length;i++)if(players[i].hitT>0)players[i].hitT-=dt;
let left=0;
for(let k=0;k<mons.length;k++){
const m=mons[k];
if(!m.alive)continue;
if(m.type===3){bossStep(m,dt);continue;}
if(m.inv>0)m.inv-=dt;
m.anim+=dt;
if(fire[tileIdxOf(m.x,m.y)]>0&&m.inv<=0){
m.hp--;m.inv=0.7;
burstWater(m.x,m.y,8,MONT[m.type].c,160);
if(m.hp<=0){
m.alive=false;
burstWater(m.x,m.y,16,MONT[m.type].c,220);
spawnP(m.x,m.y,0,0,0.4,10,'#ffffff',3);
Snd.pop();
continue;
}
}
left++;
let rem=MONT[m.type].sp*dt*(m.inv>0?0.4:1);
let guard=4;
while(rem>0&&guard-->0){
if(m.tx<0){monChoose(m);if(m.tx<0)break;}
const cx=(m.tx+0.5)*TS,cy=(m.ty+0.5)*TS;
const dx=cx-m.x,dy=cy-m.y,d=Math.abs(dx)+Math.abs(dy);
if(d<=rem){m.x=cx;m.y=cy;rem-=d;m.tx=-1;}
else{m.x+=Math.sign(dx)*rem;m.y+=Math.sign(dy)*rem;rem=0;}
}
monTouch(m,24);
}
monLeft=left;
}
function drawMonPx(g,m,t){
if(m.type===3){drawBossPx(g,m,t);return;}
if(m.inv>0&&Math.floor(t*14)%2===0)return;
const fr=Math.floor(m.anim*6)%2;
const spr=monSprC[m.type][fr];
draw(g,spr,Math.round(m.x/2)-11,Math.round(m.y/2)-15);
}
