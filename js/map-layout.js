'use strict';
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}

function buildLayout(mi,rng,out){
const q=MAPS[mi].q;
out.fill(0);
for(let y=0;y<7;y++)for(let x=0;x<8;x++){
const ch=q[y][x];
let v=0;
if(ch==='#')v=1;else if(ch==='c')v=2;else if(ch==='m')v=3;else if(ch==='.')v=rng()<0.62?2:0;
out[y*COLS+x]=v;
out[y*COLS+(14-x)]=v;
out[(12-y)*COLS+x]=v;
out[(12-y)*COLS+(14-x)]=v;
}
}
