'use strict';
for(let i=0;i<FXN;i++)FX.push({a:false,k:0,x:0,y:0,t:0,m:1,r:0,c:'#fff',ch:0,d:0});
let shk=0,slowT=0;
function spawnFx(k,x,y,m,r,c,ch,d){
for(let i=0;i<FXN;i++){
const f=FX[i];
if(!f.a){f.a=true;f.k=k;f.x=x;f.y=y;f.t=0;f.m=m;f.r=r;f.c=c;f.ch=ch;f.d=d;return;}
}
}
function updateFx(dt){
for(let i=0;i<FXN;i++){const f=FX[i];if(!f.a)continue;f.t+=dt;if(f.t>=f.m)f.a=false;}
}
function drawFx(g,t){
for(let i=0;i<FXN;i++){
const f=FX[i];
if(!f.a)continue;
const e=f.t/f.m,px=Math.round(f.x/2),py=Math.round(f.y/2);
if(f.k===1){
const rad=f.r*(0.15+0.85*(1-(1-e)*(1-e)))/2;
g.globalAlpha=1-e;g.strokeStyle=f.c;g.lineWidth=Math.max(1,Math.round(3*(1-e)));
g.beginPath();g.arc(px,py,rad,0,TAU);g.stroke();
g.globalAlpha=1;
}else if(f.k===0){
g.globalAlpha=1-e;
draw(g,mountSpr[f.ch-1][f.d],px-16+Math.round(e*18*(f.d===2?-1:1)),py-5-Math.round(e*e*60));
g.globalAlpha=1;
}else if(f.k===2){
const wob=Math.round(Math.sin(e*14)*3),up=Math.round(e*44);
g.globalAlpha=e<0.7?1:1-(e-0.7)/0.3;
if(e<0.12){g.globalAlpha=1;draw(g,bubSpr[0],px-16,py-20);}
else{
draw(g,charSpr[f.ch][0][0],px-12+wob,py-16-up);
R(g,'#ffe066',px-5+wob,py-22-up,10,1);R(g,'#fff6b0',px-4+wob,py-23-up,8,1);R(g,'#ffe066',px-6+wob,py-21-up,1,1);R(g,'#ffe066',px+5+wob,py-21-up,1,1);
const bl=Math.floor(t*10)%2;
if(bl)R(g,'#ffffff',px-3+wob,py-8-up,6,1);
}
g.globalAlpha=1;
}
}
}
