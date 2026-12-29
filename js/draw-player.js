'use strict';
function drawFireCell(g,i){
const tx=(i%COLS)*20,ty=((i/COLS)|0)*20,m=fireMask[i];
const f=Math.floor(gt*14+i)%2;
g.globalAlpha=Math.min(1,fire[i]/0.2);
const id=settings.eqF&&human&&fireOwner[i]===human.id&&FIREPAL[settings.eqF]?settings.eqF:'';
draw(g,fireSet(id)[m][f],tx,ty);
g.globalAlpha=1;
}
function drawPlayerPx(g,p,t){
if(p.inv>0&&Math.floor(t*14)%2===0)return;
const px=Math.round(p.x/2);
let py=Math.round(p.y/2);
if(p.state===1)py-=1+(Math.floor(t*3+p.id)%2);
const fr=(p.moving&&p.state===0)?1+(Math.floor(p.anim*9)%2):0;
let lift=0;
if(p.mount>0&&p.state===0){
draw(g,mountSpr[p.mount-1][p.dir],px-16,py-5+(p.mount===3?(Math.floor(t*4)%2)-1:0));
lift=4;
}
if(p.hoverT>0){
const e=1-p.hoverT;
const hv=e<0.15?14*e/0.15:(e<0.7?14+Math.sin(e*16)*1.4:14*(1-(e-0.7)/0.3));
const sw=Math.max(5,12-Math.round(hv/3));
R(g,'rgba(0,0,0,0.25)',px-(sw>>1),py+2,sw,3);
lift+=Math.round(hv);
}
draw(g,charSpr[p.sk][p.dir][fr],px-12,py-16-lift);
if(p.human&&settings.eqH)drawHat(g,settings.eqH,px,py-16-lift+charTop(p.ch)+2);
if(teamMode){R(g,'#202040',px-4,py-25-lift,8,4);R(g,p.team===0?'#4aa3ff':'#ff5a5f',px-3,py-24-lift,6,2);}
if(p.shield)draw(g,shieldSpr,px-15,py-19-lift);
if(p.state===1){
const blink=p.trapT<1.3&&Math.floor(t*10)%2===0;
draw(g,bubSpr[blink?1:0],px-16,py-20);
}
}
function drawParticlesPx(g){
for(let i=0;i<PN;i++){
const q=P[i];
if(!q.a)continue;
const a=q.l/q.m;
g.globalAlpha=a>0.4?1:0.55;
const s=Math.max(1,Math.round(q.s/2));
const x=Math.floor(q.x/2),y=Math.floor(q.y/2);
if(q.k===3){
g.strokeStyle=q.c;g.lineWidth=1;
const r=Math.max(1,Math.round(q.s/2));
g.strokeRect(x-r+0.5,y-r+0.5,r*2,r*2);
}else{
g.fillStyle=q.c;g.fillRect(x,y,s,s);
}
}
g.globalAlpha=1;
}

const rowPlayers=[];
let lightSprC=null;
