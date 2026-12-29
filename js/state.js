'use strict';
const grid=new Uint8Array(N),itemG=new Uint8Array(N),fire=new Float32Array(N),fireMask=new Uint8Array(N),fireOwner=new Int8Array(N),pushT=new Float32Array(N),pushDX=new Int8Array(N),pushDY=new Int8Array(N),danger=new Float32Array(N);
const balloonAt=new Array(N).fill(null);
const tmpGrid=new Uint8Array(N);
let mapTr='';
const sand=new Uint8Array(N),convX=new Int8Array(N),convY=new Int8Array(N),barrel=new Uint8Array(N),rockT=new Float32Array(N);
let rockSpawn=0;
let balloons=[],players=[],human=null;
let scene='menu',paused=false,ff=false,phase='idle',cdT=0,cdLast=0,timeLeft=0,endT=0,timeoutEnd=false,deathSeq=0,mapIdx=0,curTheme=null,mode=2,selMap=settings.lmap,selChar=settings.lch,youT=0,gt=0,dT=0,resultShown=false;
const tmpB={i:0,x:0,y:0,power:1,t:0,dt:0,cells:new Int16Array(32),n:0,dead:false,owner:null};
const dl=[];

const PN=320,P=[];
for(let i=0;i<PN;i++)P.push({a:false,x:0,y:0,vx:0,vy:0,l:0,m:1,s:3,c:'#fff',k:0});
let pIdx=0;
function spawnP(x,y,vx,vy,l,s,c,k){
for(let n=0;n<PN;n++){
pIdx=(pIdx+1)%PN;
const q=P[pIdx];
if(!q.a){q.a=true;q.x=x;q.y=y;q.vx=vx;q.vy=vy;q.l=l;q.m=l;q.s=s;q.c=c;q.k=k;return;}
}
}
