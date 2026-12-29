'use strict';
function update(dt){
gt+=dt;
if(shk>0)shk=shk<0.2?0:shk*(1-Math.min(1,dt*9));
updateFx(dt);
if(youT>0)youT-=dt;
updateFloaters(dt);
updateParticles(dt);
if(phase==='countdown'){
cdT-=dt;
if(cdT<=0){phase='play';Snd.go();}
return;
}
for(let i=0;i<N;i++){
if(fire[i]>0){fire[i]-=dt;if(fire[i]<=0){fire[i]=0;fireMask[i]=0;}}
if(pushT[i]>0)pushT[i]-=dt;
}
for(let i=0;i<balloons.length;i++){
const b=balloons[i];
b.t-=dt;
if(b.sdx!==0||b.sdy!==0){
if(b.sl>0){b.sl-=dt*7;if(b.sl<0)b.sl=0;}
else slideStep(b);
}
}
updateAir(dt);
if(mapTr==='rock'&&phase==='play')rockStep(dt);
let again=true;
while(again){
again=false;
for(let i=0;i<balloons.length;i++){
if(balloons[i].t<=0){explode(balloons[i]);again=true;break;}
}
}
dT-=dt;
if(dT<=0){dT=0.05;computeDanger(false);}
for(let i=0;i<players.length;i++){
const p=players[i];
if(p.alive)updatePlayer(p,dt);
}
if(phase==='play'){
timeLeft-=dt;
let amask=0,ta=2;
if(mode===1){
updateMons(dt);
if(boss&&!boss.alive){monClear=true;ta=0;spawnCoins();}
else{let al=false;for(let i=0;i<players.length;i++)if(players[i].alive)al=true;if(!al)ta=0;}
}else{
for(let i=0;i<players.length;i++)if(players[i].alive)amask|=1<<players[i].team;
ta=amask===0?0:((amask&(amask-1))===0?1:2);
}
if(ta<=1){phase='ending';endT=(mode===1&&monClear)?8:1.8;}
else if(timeLeft<=0){timeLeft=0;phase='ending';timeoutEnd=true;endT=1;}
if(!human.alive&&phase==='play')$('btnFF').style.display='block';
}else if(phase==='ending'){
endT-=dt;
if(endT<=0&&!resultShown){resultShown=true;showResult();}
}
}
