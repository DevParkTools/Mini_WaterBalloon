'use strict';
function readHumanInput(p){
if(VS&&!vsRun)return;
let d=joy.dir,d2=joy.dir2;
if(d<0&&keyStack.length){const n=keyStack.length;d=keyStack[n-1];d2=n>1?keyStack[n-2]:-1;}
if(p.devT>0&&p.devType===1){if(d>=0)d^=1;if(d2>=0)d2^=1;}
if(d>=0&&d2>=0&&(d2^1)!==d&&d2!==d&&!moveFree(p,DX[d],DY[d])&&moveFree(p,DX[d2],DY[d2]))d=d2;
p.dx=d>=0?DX[d]:0;p.dy=d>=0?DY[d]:0;
if(actQ){p.act=true;actQ=false;}
}

function blastCells(b){
let n=0;
const cx=b.x,cy=b.y;
b.cells[n++]=cy*COLS+cx;
for(let k=0;k<4;k++){
for(let r=1;r<=b.power;r++){
const nx=cx+DX[k]*r,ny=cy+DY[k]*r;
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)break;
const ni=ny*COLS+nx,g=grid[ni];
if(g===1)break;
b.cells[n++]=ni;
if(g!==0)break;
}
}
b.n=n;
}

function computeDanger(useTmp){
danger.fill(99);
for(let i=0;i<N;i++)if(fire[i]>0)danger[i]=0;
dl.length=0;
for(let i=0;i<balloons.length;i++)dl.push(balloons[i]);
if(useTmp)dl.push(tmpB);
for(let i=0;i<dl.length;i++){dl[i].dt=dl[i].t;blastCells(dl[i]);}
let changed=true,iter=0;
while(changed&&iter<10){
changed=false;iter++;
for(let a=0;a<dl.length;a++){
const A=dl[a];
for(let c=0;c<A.n;c++){
const ci=A.cells[c];
let o=balloonAt[ci];
if(o===null&&useTmp&&ci===tmpB.i)o=tmpB;
if(o!==null&&o!==A&&o.dt>A.dt){o.dt=A.dt;changed=true;}
}
}
}
for(let a=0;a<dl.length;a++){
const A=dl[a];
for(let c=0;c<A.n;c++){
const ci=A.cells[c];
if(A.dt<danger[ci])danger[ci]=A.dt;
}
}
}

const bfsDist=new Int16Array(N),bfsPar=new Int16Array(N),bfsQ=new Int16Array(N);
function runBfs(sx,sy,stepT,margin){
bfsDist.fill(-1);
const si=sy*COLS+sx;
bfsDist[si]=0;bfsPar[si]=-1;
let qh=0,qt=0;
bfsQ[qt++]=si;
while(qh<qt){
const c=bfsQ[qh++];
const cx=c%COLS,cy=(c/COLS)|0,d=bfsDist[c];
for(let k=0;k<4;k++){
const nx=cx+DX[k],ny=cy+DY[k];
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const ni=ny*COLS+nx;
if(bfsDist[ni]>=0)continue;
if(grid[ni]!==0||balloonAt[ni]!==null)continue;
if(danger[ni]<(d+1)*stepT+margin)continue;
bfsDist[ni]=d+1;bfsPar[ni]=c;bfsQ[qt++]=ni;
}
}
}
function firstStep(target,start){
let c=target;
while(bfsPar[c]!==start&&bfsPar[c]>=0)c=bfsPar[c];
return c;
}

function crateAdj(tx,ty){
for(let k=0;k<4;k++){
const nx=tx+DX[k],ny=ty+DY[k];
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const g=grid[ny*COLS+nx];
if(g===2||g===3)return true;
}
return false;
}
function enemyLine(p,tx,ty,range){
for(let i=0;i<players.length;i++){
const q=players[i];
if(q===p||!q.alive||q.state!==0||q.team===p.team)continue;
const qx=(q.x/TS)|0,qy=(q.y/TS)|0;
if(qx===tx&&Math.abs(qy-ty)<=range){
let ok=true;const s=qy>ty?1:-1;
for(let y=ty+s;y!==qy;y+=s)if(grid[y*COLS+tx]!==0){ok=false;break;}
if(ok)return true;
}
if(qy===ty&&Math.abs(qx-tx)<=range){
let ok=true;const s=qx>tx?1:-1;
for(let x=tx+s;x!==qx;x+=s)if(grid[ty*COLS+x]!==0){ok=false;break;}
if(ok)return true;
}
}
return false;
}

function monNearest(p){
let b=null,bd=1e12;
for(let k=0;k<mons.length;k++){
const m=mons[k];
if(!m.alive)continue;
const q=p?p:null;
const d=q?(m.x-q.x)*(m.x-q.x)+(m.y-q.y)*(m.y-q.y):0;
if(d<bd){bd=d;b=m;}
}
return b;
}
function monLine(cx,cy,r){
for(let k=0;k<mons.length;k++){
const m=mons[k];
if(!m.alive)continue;
const mx=(m.x/TS)|0,my=(m.y/TS)|0,big=m.type===3?1:0;
if(Math.abs(mx-cx)<=big&&Math.abs(my-cy)<=r+big)return true;
if(Math.abs(my-cy)<=big&&Math.abs(mx-cx)<=r+big)return true;
}
return false;
}
function monGoal(p){
const m=monNearest(p);
if(!m)return -1;
const mx=(m.x/TS)|0,my=(m.y/TS)|0;
let best=-1,bs=1e9;
for(let i=0;i<N;i++){
if(bfsDist[i]<=0||danger[i]<90)continue;
const tx=i%COLS,ty=(i/COLS)|0,d=Math.abs(tx-mx)+Math.abs(ty-my);
if(d<3)continue;
const sc=d+bfsDist[i]*0.15-(monLine(tx,ty,p.power)?3:0);
if(sc<bs){bs=sc;best=i;}
}
return best;
}
function botDecide(p){
const ai=p.ai,D=DIFF[diffNow()];
const cx=(p.x/TS)|0,cy=(p.y/TS)|0,ci=cy*COLS+cx;
const st=TS/speedOf(p);
if(danger[ci]<90){
if(mode!==1&&Math.random()<D.dumb){ai.goal=-1;return;}
runBfs(cx,cy,st,0.1);
let best=-1,bd=999;
for(let i=0;i<N;i++)if(bfsDist[i]>0&&danger[i]>90&&bfsDist[i]<bd){bd=bfsDist[i];best=i;}
if(best<0){
runBfs(cx,cy,st,-0.3);
for(let i=0;i<N;i++)if(bfsDist[i]>0&&danger[i]>90&&bfsDist[i]<bd){bd=bfsDist[i];best=i;}
}
if(best>=0){ai.goal=firstStep(best,ci);return;}
let bv=danger[ci],bn=-1;
for(let k=0;k<4;k++){
const nx=cx+DX[k],ny=cy+DY[k];
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const ni=ny*COLS+nx;
if(grid[ni]!==0||balloonAt[ni]!==null)continue;
if(danger[ni]>bv){bv=danger[ni];bn=ni;}
}
ai.goal=bn;
return;
}
if(mode===1){
const m=monNearest();
if(m){
const dx=m.x-p.x,dy=m.y-p.y,lim=m.type===3?110:70;
if(dx*dx+dy*dy<lim*lim){
let bn=-1,bs=-1;
for(let k=0;k<4;k++){
const nx=cx+DX[k],ny=cy+DY[k];
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const ni=ny*COLS+nx;
if(grid[ni]!==0||balloonAt[ni]!==null||danger[ni]<90)continue;
const sc=Math.abs((nx+0.5)*TS-m.x)+Math.abs((ny+0.5)*TS-m.y);
if(sc>bs){bs=sc;bn=ni;}
}
if(bn>=0){ai.goal=bn;return;}
}
}
}
if(p.active<p.maxB&&ai.bombCd<=0){
const want=mode===1?(monLine(cx,cy,p.power+1)||(crateAdj(cx,cy)&&Math.random()<0.25)):(crateAdj(cx,cy)?Math.random()<0.92:enemyLine(p,cx,cy,p.power+(diffNow()===0?0:1)));
if(want){
tmpB.i=ci;tmpB.x=cx;tmpB.y=cy;tmpB.power=p.power;tmpB.t=BALLOON_TIME;
computeDanger(true);
runBfs(cx,cy,st,0.12);
let ok=false;
for(let i=0;i<N;i++)if(bfsDist[i]>0&&danger[i]>90){ok=true;break;}
if(ok||(mode!==1&&Math.random()<D.reckless)){
placeBalloon(p);
ai.bombCd=0.4+Math.random()*0.8;
computeDanger(false);
ai.t=0.02;ai.goal=-1;
return;
}
computeDanger(false);
}
}
if(p.mount===3){
let tx=-1,ty=-1;
if(mode===1){if(boss&&boss.alive){tx=(boss.x/TS)|0;ty=(boss.y/TS)|0;}}
else{
let bd=1e9;
for(let i=0;i<players.length;i++){
const q=players[i];
if(q===p||!q.alive||q.team===p.team)continue;
const qd=Math.abs(q.x-p.x)+Math.abs(q.y-p.y);
if(qd<bd){bd=qd;tx=(q.x/TS)|0;ty=(q.y/TS)|0;}
}
}
if(tx>=0){
const ddx=tx-cx,ddy=ty-cy;
const o=[];
if(Math.abs(ddx)>=Math.abs(ddy)){if(ddx!==0)o.push([ddx>0?1:-1,0]);if(ddy!==0)o.push([0,ddy>0?1:-1]);}
else{if(ddy!==0)o.push([0,ddy>0?1:-1]);if(ddx!==0)o.push([ddx>0?1:-1,0]);}
o.push([0,1],[1,0],[0,-1],[-1,0]);
let pick=-1,safe=-1;
for(let k=0;k<o.length;k++){
const nx=cx+o[k][0],ny=cy+o[k][1];
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const ni=ny*COLS+nx;
if(grid[ni]===1)continue;
if(safe<0)safe=ni;
if(danger[ni]>=90){pick=ni;break;}
}
ai.goal=pick>=0?pick:safe;
return;
}
}
runBfs(cx,cy,st,D.margin);
let goal=-1;
if(Math.random()<D.itemP){
let bd=D.itemR+1;
for(let i=0;i<N;i++)if(itemG[i]!==0&&itemG[i]!==7&&bfsDist[i]>0&&bfsDist[i]<bd&&danger[i]>90){bd=bfsDist[i];goal=i;}
}
if(goal<0){
let trappedT=-1,tdist=10,enemyT=-1,edist=999;
for(let i=0;i<players.length;i++){
const q=players[i];
if(q===p||!q.alive)continue;
const qi=tileIdxOf(q.x,q.y);
if(bfsDist[qi]<0)continue;
if(q.state===1&&bfsDist[qi]<tdist){tdist=bfsDist[qi];trappedT=qi;}
if(q.team!==p.team&&bfsDist[qi]<edist){edist=bfsDist[qi];enemyT=qi;}
}
let spot=-1,sd=999,ex=-1,ey=-1,ed=999;
if(p.active<p.maxB){
for(let i=0;i<players.length;i++){
const q=players[i];
if(q===p||!q.alive||q.team===p.team)continue;
const qd=Math.abs(q.x-p.x)+Math.abs(q.y-p.y);
if(qd<ed){ed=qd;ex=(q.x/TS)|0;ey=(q.y/TS)|0;}
}
for(let i=0;i<N;i++){
if(bfsDist[i]<=0||danger[i]<90)continue;
const tx=i%COLS,ty=(i/COLS)|0;
if(crateAdj(tx,ty)||enemyLine(p,tx,ty,p.power)){
const v=bfsDist[i]+Math.random()*1.5+(ex>=0?0.4*(Math.abs(tx-ex)+Math.abs(ty-ey)):0);
if(v<sd){sd=v;spot=i;}
}
}
}
if(trappedT>=0&&Math.random()<D.aggr+0.35&&bfsDist[trappedT]>0)goal=trappedT;
else if(mode===1)goal=monGoal(p);
else if(enemyT>=0&&edist>2&&Math.random()<D.aggr)goal=enemyT;
else if(spot>=0)goal=spot;
else if(enemyT>=0&&edist>2)goal=enemyT;
}
if(goal>=0){ai.goal=firstStep(goal,ci);return;}
let cand=-1,cc=0;
for(let k=0;k<4;k++){
const nx=cx+DX[k],ny=cy+DY[k];
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
const ni=ny*COLS+nx;
if(grid[ni]!==0||balloonAt[ni]!==null||danger[ni]<90)continue;
cc++;
if(Math.random()<1/cc)cand=ni;
}
ai.goal=cand;
}

function botMove(p){
const ai=p.ai;
let dx=0,dy=0;
if(mode===1&&ai.goal>=0&&danger[tileIdxOf(p.x,p.y)]>=90&&danger[ai.goal]<90)ai.goal=-1;
if(ai.goal>=0){
const cx=(p.x/TS)|0,cy=(p.y/TS)|0;
const gx=ai.goal%COLS,gy=(ai.goal/COLS)|0;
const ccx=(cx+0.5)*TS,ccy=(cy+0.5)*TS;
if(gx!==cx){
if(Math.abs(p.y-ccy)>4){dy=ccy>p.y?1:-1;}else dx=gx>cx?1:-1;
}else if(gy!==cy){
if(Math.abs(p.x-ccx)>4){dx=ccx>p.x?1:-1;}else dy=gy>cy?1:-1;
}else{
const ox=ccx-p.x,oy=ccy-p.y;
if(Math.abs(ox)>3||Math.abs(oy)>3){
if(Math.abs(ox)>=Math.abs(oy))dx=ox>0?1:-1;else dy=oy>0?1:-1;
}
}
}
p.dx=dx;p.dy=dy;
}

function botThink(p,dt){
const ai=p.ai;
ai.t-=dt;ai.bombCd-=dt;
if(p.state===1){
p.dx=0;p.dy=0;
if(p.needle>0&&p.trapT<TRAP_TIME-0.7)doAction(p);
return;
}
if(ai.t<=0){
ai.t=DIFF[diffNow()].think*(0.75+Math.random()*0.5);
botDecide(p);
}
botMove(p);
}
