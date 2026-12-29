'use strict';
let roomMap=null,roomChars=null,roomTimers=[];
const ITEMRATE=[0.38,0.6,0.2];
function startGame(){
mode=settings.kind===2?1:settings.cnt;
if(settings.kind===1&&mode<4)mode=4;
settings.team=settings.kind===1?1:0;
mapIdx=settings.kind===2?BOSSMAP:(roomMap!==null?roomMap:(selMap<0?Math.floor(Math.random()*NMAPS):selMap));
roomMap=null;
curTheme=MAPS[mapIdx].th;
itemG.fill(0);fire.fill(0);fireMask.fill(0);pushT.fill(0);
for(let i=0;i<N;i++)balloonAt[i]=null;
balloons.length=0;
buildLayout(mapIdx,Math.random,grid);
teamMode=mode>2&&settings.team===1;
let sp;
if(teamMode){
const sa=[SPAWNS[0],SPAWNS[3],SPAWNS[6],SPAWNS[4]],sb=[SPAWNS[1],SPAWNS[2],SPAWNS[7],SPAWNS[5]];
const flip=Math.random()<0.5;
sp=[];
for(let i=0;i<mode;i++){const left=((i&1)===0)!==flip;sp.push((left?sa:sb)[i>>1]);}
}else if(mode===1)sp=Math.random()<0.5?[SPAWNS[0],SPAWNS[3]]:[SPAWNS[1],SPAWNS[2]];
else sp=shuffle(SPAWNS.slice(0,mode));
for(let s=0;s<sp.length;s++){
const sx=sp[s][0],sy=sp[s][1];
for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++){
if(Math.abs(xx)+Math.abs(yy)>2)continue;
const nx=sx+xx,ny=sy+yy;
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const v=grid[ny*COLS+nx];
if(v===2||v===3)grid[ny*COLS+nx]=0;
}
}
mapTr=MAPTR[mapIdx].tr;sand.fill(0);convX.fill(0);convY.fill(0);barrel.fill(0);rockT.fill(0);rockSpawn=6;
if(mapTr==='sand'){
let n=0,tr=0;
while(n<9&&tr<300){
tr++;
const i=(Math.random()*N)|0,cx=i%COLS,cy=(i/COLS)|0;
if(grid[i]===1||sand[i])continue;
let near=false;
for(let q=0;q<sp.length;q++)if(Math.abs(sp[q][0]-cx)+Math.abs(sp[q][1]-cy)<4)near=true;
if(near)continue;
sand[i]=1;n++;
}
}else if(mapTr==='belt'){
for(let x=0;x<COLS;x++){
if(grid[3*COLS+x]!==1)convX[3*COLS+x]=1;
if(grid[9*COLS+x]!==1)convX[9*COLS+x]=-1;
}
}else if(mapTr==='river'){
for(let y=0;y<ROWS;y++){
if(grid[y*COLS+3]!==1){convY[y*COLS+3]=1;grid[y*COLS+3]=0;}
if(grid[y*COLS+11]!==1){convY[y*COLS+11]=-1;grid[y*COLS+11]=0;}
}
}else if(mapTr==='barrel'){
for(let i=0;i<N;i++)if(grid[i]===2&&Math.random()<0.28)barrel[i]=1;
}
const chars=[];
for(let i=0;i<8;i++)if(i!==selChar)chars.push(i);
shuffle(chars);
if(roomChars){for(let k=0;k<roomChars.length;k++)chars[k]=roomChars[k];roomChars=null;}
players=[];deathSeq=0;
const np=mode===1?2:mode;
for(let i=0;i<np;i++){
const isH=i===0;
const ci=isH?selChar:chars[i-1];
const p=makePlayer(i,ci,isH,sp[i][0],sp[i][1]);
p.team=teamMode?(i&1):(mode===1?0:i);
if(!isH)p.ai=makeAi();
players.push(p);
}
human=players[0];
for(let i=0;i<PN;i++)P[i].a=false;
phase='countdown';cdT=1;cdLast=4;youT=5.5;
timeLeft=mode===1?210:(mode===2?150:(mode===4?180:210));
if(mode!==1)timeLeft=settings.rtime===1?90:(settings.rtime===2?300:timeLeft);
mons.length=0;monClear=false;monHitT=0;
boss=null;plane=null;airDrops.length=0;airT=9;coinG.fill(0);runGold=0;shk=0;slowT=0;for(let i=0;i<FXN;i++)FX[i].a=false;
if(mode===1){
const bx0=7,by0=6;
for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){const i=(by0+yy)*COLS+bx0+xx;if(grid[i]>=2)grid[i]=0;}
const hp=10+settings.diff*3;
boss={x:(bx0+0.5)*TS,y:(by0+0.5)*TS,dir:-1,tx:-1,ty:-1,type:3,hp:hp,maxhp:hp,inv:1.5,alive:true,anim:0,tm:0.5,ax:0,ay:0,sp:14,grace:7};
mons.push(boss);
monTotal=1;monLeft=1;
}
timeoutEnd=false;endT=0;gt=0;dT=0;paused=false;ff=false;resultShown=false;
scene='game';
showScreen(null);
updateTouchUI();
Snd.bgm(pickBgm());
}
