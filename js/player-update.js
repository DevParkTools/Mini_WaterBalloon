'use strict';
function updatePlayer(p,dt){
if(p.inv>0)p.inv-=dt;
if(p.devT>0){
p.devT-=dt;
if(p.devT<=0)p.devType=0;
else if(p.devType===2&&p.state===0){p.autoT-=dt;if(p.autoT<=0){p.autoT=0.9;placeBalloon(p);}}
}
if(p.net)vsRead(p);else if(p.human)readHumanInput(p);else botThink(p,dt);
if(p.hoverT>0){
p.hoverT-=dt;p.dx=0;p.dy=0;p.act=false;
if(p.hoverT<=0){
p.hoverT=0;
spawnFx(1,p.x,p.y+8,0.3,50,'#ffffff',0,0);
for(let k=0;k<8;k++){const a=Math.random()*TAU;spawnP(p.x,p.y+10,Math.cos(a)*90,Math.sin(a)*25-20,0.35,3,'#e8e0d0',0);}
shk=Math.max(shk,3);
}
}
if(p.act){p.act=false;doAction(p);}
if(!p.alive)return;
if(p.state===1){
p.trapT-=dt;
if(p.trapT<=0){die(p,p.trapBy);return;}
for(let k=0;k<players.length;k++){
const q=players[k];
if(q===p||!q.alive||q.state!==0)continue;
const ddx=q.x-p.x,ddy=q.y-p.y;
if(ddx*ddx+ddy*ddy<22*22){
if(q.team===p.team){p.state=0;p.inv=1.2;Snd.needle();spawnP(p.x,p.y,0,0,0.35,12,'#ffffff',3);break;}
die(p,q.id);return;
}
}
}
if(mapTr==='ice'&&p.state===0){
if(p.dx!==0||p.dy!==0){p.ldx=p.dx;p.ldy=p.dy;p.slT=0.3;}
else if(p.slT>0){p.slT-=dt;p.dx=p.ldx;p.dy=p.ldy;}
}
if(mapTr==='river'&&p.mount!==3&&p.state===0){const cv=convY[tileIdxOf(p.x,p.y)];if(cv!==0)movePlayer(p,0,cv,48*dt);}
if(mapTr==='belt'&&p.mount!==3){const cv=convX[tileIdxOf(p.x,p.y)];if(cv!==0)movePlayer(p,cv,0,48*dt);}
const sp=speedOf(p);
p.moving=false;
if(p.dx!==0||p.dy!==0){
p.moving=true;
p.dir=p.dy<0?1:(p.dy>0?0:(p.dx<0?2:3));
p.anim+=dt;
if((p.human||p.net)&&p.state===0){p.dustT-=dt;if(p.dustT<=0){p.dustT=0.16;spawnP(p.x+Math.random()*8-4,p.y+14,0,-14,0.28,4,'rgba(255,255,255,.8)',2);}}
const blocked=movePlayer(p,p.dx,p.dy,sp*dt);
if(blocked&&p.state===0){
const ax=((p.x/TS)|0)+p.dx,ay=((p.y/TS)|0)+p.dy;
if(ax>=0&&ay>=0&&ax<COLS&&ay<ROWS){
const ai=ay*COLS+ax;
const perp=p.dx!==0?Math.abs(p.y-((Math.floor(p.y/TS)+0.5)*TS)):Math.abs(p.x-((Math.floor(p.x/TS)+0.5)*TS));
if(grid[ai]===3&&perp<10){
p.pushAcc+=dt;
if(p.pushAcc>=0.28){p.pushAcc=0;tryPush(ai,p.dx,p.dy);}
}else if(p.kick&&perp<10&&balloonAt[ai]!==null&&p.passList.indexOf(balloonAt[ai])<0){
const bb=balloonAt[ai];
if(bb.sdx===0&&bb.sdy===0){bb.sdx=p.dx;bb.sdy=p.dy;slideStep(bb);if(bb.sdx!==0||bb.sdy!==0)Snd.push();}
p.pushAcc=0;
}else p.pushAcc=0;
}
}else p.pushAcc=0;
}else p.pushAcc=0;
for(let k=p.passList.length-1;k>=0;k--){
const b=p.passList[k];
if(b.dead||Math.abs(p.x-(b.x+0.5)*TS)>=HALF+TS/2||Math.abs(p.y-(b.y+0.5)*TS)>=HALF+TS/2)p.passList.splice(k,1);
}
const ti=tileIdxOf(p.x,p.y);
if(p.state===0&&p.inv<=0&&fire[ti]>0)trap(p,fireOwner[ti]);
if(p.state===0&&itemG[ti]!==0&&p.mount!==3)pickItem(p,ti);
if(p.human&&p.state===0&&coinG[ti]!==0)pickCoin(ti);
}
