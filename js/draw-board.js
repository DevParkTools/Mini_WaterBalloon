'use strict';
function lightSpr(){
if(lightSprC)return lightSprC;
const c=mkCv(48,48),g=c.getContext('2d');
disc(g,'rgba(0,0,0,.28)',24,24,23);disc(g,'rgba(0,0,0,.3)',24,24,18);disc(g,'rgba(0,0,0,.4)',24,24,13);disc(g,'rgba(0,0,0,.6)',24,24,8);
lightSprC=c;return c;
}
function drawNight(g,t){
const dg=darkG,L=lightSpr();
dg.globalCompositeOperation='source-over';
dg.clearRect(0,0,BUFW,BUFH);
dg.fillStyle='rgba(6,8,30,.68)';dg.fillRect(0,0,BUFW,BUFH);
dg.globalCompositeOperation='destination-out';
for(let i=0;i<N;i++){
if(grid[i]===1)dg.drawImage(L,0,0,48,48,(i%COLS)*20-8,((i/COLS)|0)*20-14,36,36);
if(fire[i]>0)dg.drawImage(L,0,0,48,48,(i%COLS)*20-8,((i/COLS)|0)*20-8,36,36);
}
for(let i=0;i<balloons.length;i++){const b=balloons[i];dg.drawImage(L,0,0,48,48,b.x*20-3,b.y*20-3,26,26);}
for(let i=0;i<players.length;i++){
const p=players[i];
if(!p.alive)continue;
dg.drawImage(L,0,0,48,48,Math.round(p.x/2)-36,Math.round(p.y/2)-40,72,72);
}
dg.globalCompositeOperation='source-over';
g.drawImage(darkCv,0,0);
}
function drawChev(g,x,y,dir){
for(let j=0;j<4;j++){
const xx=x+(dir>0?j:3-j);
R(g,'#ffd23f',xx,y+j,2,1);R(g,'#ffd23f',xx,y+7-j,2,1);
}
}
function drawChevV(g,x,y,dir){
for(let j=0;j<4;j++){
const yy=y+(dir>0?j:3-j);
R(g,'#e8f8ff',x+j,yy,2,1);R(g,'#e8f8ff',x+7-j,yy,2,1);
}
}
const flowOf={};
function riverFlow(d){
return flowOf[d]||(flowOf[d]=new DPGfx.Flow(20,BUFH,(x,y)=>[Math.sin(y/9)*0.25,d*(1.25-Math.abs(x-10)/14)],['#3f8fe0','#7fc8f6','#ffffff']));
}
function drawAO(g){
for(let i=0;i<N;i++){
if(grid[i]!==0)continue;
const c=i%COLS,px=c*20,py=((i/COLS)|0)*20;
if(i>=COLS&&grid[i-COLS]!==0)g.drawImage(DPGfx.edge(0),px,py,20,9);
if(c<COLS-1&&grid[i+1]!==0)g.drawImage(DPGfx.edge(1),px+15,py,5,20);
if(c>0&&grid[i-1]!==0)g.drawImage(DPGfx.edge(3),px,py,7,20);
}
}
function renderBoard(g,t){
const sp=themeSpr[mapIdx];
g.globalAlpha=1;
g.drawImage(floorCache[mapIdx]||(floorCache[mapIdx]=buildFloor(mapIdx)),0,0,BUFW,BUFH);
if(settings.grid)g.drawImage(gridCache[mapIdx]||(gridCache[mapIdx]=buildGrid(mapIdx)),0,0,BUFW,BUFH);
if(mapTr==='belt'||mapTr==='sand'||mapTr==='river'){
const off=Math.floor(t*14)%10;
for(let i=0;i<N;i++){
const px=(i%COLS)*20,py=((i/COLS)|0)*20;
if(convX[i]!==0&&grid[i]!==1){
const d=convX[i];
R(g,'rgba(30,30,60,.55)',px,py+3,20,14);R(g,'#ffd23f',px,py+3,20,1);R(g,'#ffd23f',px,py+16,20,1);
for(let k=0;k<2;k++){const o=(k*10+off)%20;drawChev(g,px+(d>0?o:16-o),py+6,d);}
}
if(convY[i]!==0&&grid[i]!==1){
const d=convY[i];
if(DPGfx.on)g.drawImage(riverFlow(d).draw(t),2,py,16,20,px+2,py,16,20);else R(g,'rgba(70,150,230,.5)',px+2,py,16,20);R(g,'#bfe8ff',px+2,py,1,20);R(g,'#bfe8ff',px+17,py,1,20);
for(let k=0;k<2;k++){const o=(k*10+off)%20;drawChevV(g,px+6,py+(d>0?o:16-o)+2,d);}
}
if(sand[i]&&grid[i]!==1)draw(g,sandSprC,px,py);
}
}
if(DPGfx.on)drawAO(g);
for(let i=0;i<N;i++)if(fire[i]>0)drawFireCell(g,i);
for(let r=0;r<ROWS;r++){
for(let c=0;c<COLS;c++){
const i=r*COLS+c,v=grid[i];
if(v===1)draw(g,sp.solids[(c*3+r*5)%sp.solids.length],c*20-2,r*20-10);
else if(v>=2){
let px=c*20-2,py=r*20-2;
if(pushT[i]>0){const k=pushT[i]/0.14;px-=Math.round(pushDX[i]*20*k);py-=Math.round(pushDY[i]*20*k);}
draw(g,v===3?sp.mov:(barrel[i]?barrelSprC:sp.crates[((c*5+r*11)%6)<2?0:1+(((c*5+r*11)%6)-2)%4]),px,py);
}else{
if(itemG[i]!==0){const bob=Math.sin(t*4+c)>0.2?-1:0;draw(g,itemSpr[itemG[i]-1],c*20+10-12,r*20+10-12+bob);}
if(rockT[i]>0){
const e=1-rockT[i]/1.4,cx=c*20+10,cy=r*20+10;
R(g,'rgba(0,0,0,'+(0.15+0.3*e)+')',cx-3-Math.round(e*4),cy+4,6+Math.round(e*8),4);
if(Math.floor(t*10)%2===0)R(g,'#ff4a4a',cx-1,cy-5,2,6);
if(Math.floor(t*10)%2===0)R(g,'#ff4a4a',cx-1,cy+3,2,2);
const ry=cy-Math.round((1-e)*(1-e)*46);
draw(g,rockSpr,cx-7,ry-7);
}
if(coinG[i]!==0)drawCoin(g,c*20+10,r*20+10+(Math.sin(t*4+c*2)>0.2?-1:0),t+c,coinG[i]===2);
const b=balloonAt[i];
if(b!==null){
const urg=b.t<0.9,big=Math.floor(t*(urg?10:4))%2===1;
let bo=0,bq=0;
if(b.sl>0){bo=-Math.round(b.sdx*b.sl*20);bq=-Math.round(b.sdy*b.sl*20);}
draw(g,(b.owner.human&&settings.eqB&&balSkin[settings.eqB]?balSkin[settings.eqB]:balSpr)[(urg?2:0)+(big?1:0)],c*20+10-13+bo,r*20+10-12+bq);
R(g,CHARS[b.owner.ch].c,c*20+9+bo,r*20+10+bq,3,3);
}
}
}
rowPlayers.length=0;
for(let k=0;k<players.length;k++){
const p=players[k];
if(p.alive&&((p.y/TS)|0)===r)rowPlayers.push(p);
}
rowPlayers.sort((a,b)=>a.y-b.y);
for(let k=0;k<rowPlayers.length;k++)drawPlayerPx(g,rowPlayers[k],t);
for(let k=0;k<mons.length;k++){
const m=mons[k];
if(m.alive&&((m.y/TS)|0)===r)drawMonPx(g,m,t);
}
}
for(let i=0;i<balloons.length;i++){
const b=balloons[i];
if(b.t>1.1||b.dead)continue;
const bc=b.i%COLS,br=(b.i/COLS)|0;
g.fillStyle='rgba(255,70,70,.3)';
g.fillRect(bc*20,br*20,20,20);
for(let k=0;k<4;k++){
for(let st=1;st<=b.power;st++){
const nx=bc+DX[k]*st,ny=br+DY[k]*st;
if(nx<0||ny<0||nx>=COLS||ny>=ROWS)break;
const gv=grid[ny*COLS+nx];
if(gv===1)break;
g.fillRect(nx*20,ny*20,20,20);
if(gv!==0)break;
}
}
}
if(human&&human.alive){
const mx=Math.round(human.x/2),my=Math.round(human.y/2)-27+(Math.floor(t*4)%2);
R(g,'#222222',mx-3,my,7,1);R(g,'#222222',mx-2,my+1,5,1);R(g,'#222222',mx-1,my+2,3,1);R(g,'#222222',mx,my+3,1,1);
R(g,'#ffffff',mx-2,my,5,1);R(g,'#ffffff',mx-1,my+1,3,1);R(g,'#ffffff',mx,my+2,1,1);
}
drawAir(g,t);
drawFx(g,t);
drawParticlesPx(g);
if(mapTr==='night')drawNight(g,t);
}
