'use strict';
function updateParticles(dt){
for(let i=0;i<PN;i++){
const q=P[i];
if(!q.a)continue;
q.l-=dt;
if(q.l<=0){q.a=false;continue;}
q.x+=q.vx*dt;q.y+=q.vy*dt;
if(q.k===0||q.k===1)q.vy+=520*dt;
if(q.k===3)q.s+=90*dt;
}
}
function burstWater(x,y,n,col,spd){
for(let i=0;i<n;i++){
const a=Math.random()*TAU,s=(0.4+Math.random())*spd;
spawnP(x,y,Math.cos(a)*s,Math.sin(a)*s-60,0.45+Math.random()*0.3,2+Math.random()*2.5,col,0);
}
}
