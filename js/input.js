'use strict';
const joy={id:-1,ox:0,oy:0,dir:-1,dir2:-1};
const joyBase=$('joyBase'),joyKnob=$('joyKnob'),joyZone=$('joyZone');
function joyIdle(){
const zr=joyZone;
const zl=parseFloat(zr.style.left)||0,zt=parseFloat(zr.style.top)||0,zw=parseFloat(zr.style.width)||0,zh=parseFloat(zr.style.height)||0;
joyBase.style.left=(zl+Math.min(zw*0.5,U*6))+'px';
joyBase.style.top=(zt+zh-Math.min(zh*0.5,U*6))+'px';
joyBase.style.opacity=0.55;
joyKnob.style.transform='translate(0,0)';
}
function toLocal(cx,cy){return rotated?[cy,window.innerWidth-cx]:[cx,cy];}
function joyUpdate(vx,vy){
const R=U*3.2;
let r=Math.sqrt(vx*vx+vy*vy);
if(r>R*1.3){
const k=(r-R*1.3)/r;
joy.ox+=vx*k;joy.oy+=vy*k;
vx-=vx*k;vy-=vy*k;r=Math.sqrt(vx*vx+vy*vy);
joyBase.style.left=joy.ox+'px';joyBase.style.top=joy.oy+'px';
}
const kr=Math.min(r,R);
const kx=r>0?vx/r*kr:0,ky=r>0?vy/r*kr:0;
joyKnob.style.transform='translate('+kx+'px,'+ky+'px)';
if(r<U*0.55){joy.dir=-1;joy.dir2=-1;return;}
const ax=Math.abs(vx),ay=Math.abs(vy);
let horiz=ax>=ay;
if(joy.dir>=0){const curH=joy.dir>=2;horiz=curH?!(ay>ax*1.25):(ax>ay*1.25);}
joy.dir=horiz?(vx<0?2:3):(vy<0?0:1);
const pc=horiz?ax:ay,sd=horiz?ay:ax;
if(sd>pc*0.4)joy.dir2=horiz?(vy<0?0:1):(vx<0?2:3);else joy.dir2=-1;
}
joyZone.addEventListener('pointerdown',e=>{
if(joy.id>=0)return;
joy.id=e.pointerId;
try{joyZone.setPointerCapture(e.pointerId);}catch(er){}
const l=toLocal(e.clientX,e.clientY);
joy.ox=l[0];joy.oy=l[1];joy.dir=-1;joy.dir2=-1;
joyBase.style.left=joy.ox+'px';joyBase.style.top=joy.oy+'px';joyBase.style.opacity=0.95;
e.preventDefault();
});
joyZone.addEventListener('pointermove',e=>{
if(e.pointerId!==joy.id)return;
const l=toLocal(e.clientX,e.clientY);
joyUpdate(l[0]-joy.ox,l[1]-joy.oy);
e.preventDefault();
});
function joyEnd(e){
if(e.pointerId!==joy.id)return;
joy.id=-1;joy.dir=-1;joy.dir2=-1;joyIdle();
}
joyZone.addEventListener('pointerup',joyEnd);
joyZone.addEventListener('pointercancel',joyEnd);

let actQ=false;
$('btnBomb').addEventListener('pointerdown',e=>{actQ=true;e.preventDefault();});
$('btnNeedle').addEventListener('pointerdown',e=>{if(human&&human.state===1)actQ=true;e.preventDefault();});

const keyStack=[];
const KEYDIR={ArrowUp:0,KeyW:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,ArrowRight:3,KeyD:3};
window.addEventListener('keydown',e=>{
Snd.init();Snd.resume();
if(e.code in KEYDIR){const d=KEYDIR[e.code];if(keyStack.indexOf(d)<0)keyStack.push(d);if(scene==='game')e.preventDefault();}
else if(e.code==='Space'||e.code==='Enter'||e.code==='KeyZ'||e.code==='KeyX'){if(scene==='game'&&!e.repeat){actQ=true;e.preventDefault();}}
else if(e.code==='Escape'||e.code==='KeyP'){if(scene==='game'&&!paused&&phase!=='ending')pauseGame();}
});
window.addEventListener('keyup',e=>{
if(e.code in KEYDIR){const k=keyStack.indexOf(KEYDIR[e.code]);if(k>=0)keyStack.splice(k,1);}
});
window.addEventListener('blur',()=>{keyStack.length=0;});
