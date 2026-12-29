'use strict';
const sndRand=Math.random;
const MOT=[
[7,-1,5,7,-1,9,7,5, 4,-1,5,7,5,-1,4,-1],
[5,5,7,-1,9,-1,7,5, 4,4,5,-1,7,-1,5,-1],
[9,-1,7,5,7,-1,9,-1, 10,9,7,-1,5,-1,4,-1],
[4,5,7,5,4,-1,2,-1, 4,5,7,9,7,-1,5,-1],
[7,-1,-1,5,7,-1,9,10, 9,-1,7,-1,5,4,5,-1],
[2,-1,4,-1,5,-1,7,-1, 9,7,5,4,5,-1,2,-1],
[9,9,-1,7,9,-1,10,-1, 9,7,5,-1,7,5,4,-1],
[4,-1,7,-1,9,7,-1,5, 4,-1,2,4,5,-1,-1,-1]];
const MAJ=[0,4,7,12],MIN=[0,3,7,12];
const BGMDEF=[
{bpm:132,root:60,sc:[0,2,4,7,9],prog:[0,0,5,5,7,7,5,0],chord:MAJ,wave:'square',vol:0.085,form:[0,1,2,1],drums:1},
{bpm:122,root:62,sc:[0,2,4,5,7,9,10],prog:[0,0,-2,-2,5,5,-2,0],chord:MAJ,wave:'triangle',vol:0.16,form:[3,4,6,4],drums:1},
{bpm:108,root:69,sc:[0,2,4,7,9],prog:[0,7,5,7,0,7,9,5],chord:MAJ,wave:'triangle',vol:0.15,form:[5,0,2,5],drums:2},
{bpm:144,root:57,sc:[0,2,3,5,7,8,10],prog:[0,0,-4,-4,-2,-2,-5,-5],chord:MIN,wave:'square',vol:0.08,form:[1,3,4,3],drums:1},
{bpm:150,root:64,sc:[0,2,4,5,7,9,11],prog:[0,5,7,5,0,5,7,0],chord:MAJ,wave:'square',vol:0.08,form:[0,3,6,3],drums:1},
{bpm:96,root:60,sc:[0,2,4,7,9],prog:[0,-3,-5,-3,0,-3,-5,-7],chord:MAJ,wave:'triangle',vol:0.17,form:[5,7,2,7],drums:2},
{bpm:112,root:67,sc:[0,2,4,7,9],prog:[0,5,7,5,0,5,9,7],chord:MAJ,wave:'square',vol:0.08,form:[0,3,5,3],drums:1},
{bpm:156,root:57,sc:[0,3,5,7,10],prog:[0,0,-2,-2,-4,-4,-5,-5],chord:MIN,wave:'sawtooth',vol:0.06,form:[4,2,6,2],drums:3},
{bpm:126,root:65,sc:[0,2,4,7,9],prog:[0,5,7,5,0,5,9,7],chord:MAJ,wave:'square',vol:0.085,form:[2,5,0,5],drums:1},
{bpm:116,root:64,sc:[0,2,4,5,7,9,10],prog:[0,0,5,5,7,7,0,5],chord:MAJ,wave:'triangle',vol:0.16,form:[6,1,3,1],drums:1},
{bpm:100,root:67,sc:[0,2,4,7,9],prog:[0,5,0,7,5,0,7,9],chord:MAJ,wave:'triangle',vol:0.15,form:[0,5,3,5],drums:2},
{bpm:138,root:55,sc:[0,2,3,5,7,8,10],prog:[0,-2,-4,-5,0,-2,-4,-5],chord:MIN,wave:'square',vol:0.08,form:[3,1,6,1],drums:1},
{bpm:160,root:67,sc:[0,2,4,5,7,9,11],prog:[0,7,5,7,0,7,9,5],chord:MAJ,wave:'square',vol:0.08,form:[4,0,2,0],drums:1},
{bpm:88,root:62,sc:[0,2,4,7,9],prog:[0,5,3,5,0,5,7,3],chord:MAJ,wave:'triangle',vol:0.17,form:[7,2,5,2],drums:2},
{bpm:148,root:52,sc:[0,3,5,7,10],prog:[0,0,3,3,-2,-2,-4,-4],chord:MIN,wave:'sawtooth',vol:0.06,form:[4,6,2,6],drums:3},
{bpm:164,root:55,sc:[0,2,3,5,7,8,10],prog:[0,-4,-2,-5,0,-4,-2,-5],chord:MIN,wave:'square',vol:0.07,form:[2,4,7,4],drums:3},
{bpm:104,root:57,sc:[0,3,5,7,10],prog:[0,0,-2,-2,-4,-4,-2,0],chord:MIN,wave:'triangle',vol:0.15,form:[3,1,6,1],drums:2},
{bpm:128,root:62,sc:[0,2,4,7,9],prog:[0,5,7,5,0,5,9,7],chord:MAJ,wave:'triangle',vol:0.16,form:[1,4,0,4],drums:1},
{bpm:120,root:55,sc:[0,3,5,7,10],prog:[0,-2,-4,-2,0,-2,3,-2],chord:MIN,wave:'square',vol:0.075,form:[5,3,7,3],drums:1},
{bpm:136,root:60,sc:[0,2,4,5,7,9,11],prog:[0,7,5,7,0,7,9,5],chord:MAJ,wave:'triangle',vol:0.16,form:[6,0,4,0],drums:1}];
const MAPALT=[8,9,10,11,12,13,18,19],BOSSBGM=[7,14,15];
function pickBgm(){return mode===1?BOSSBGM[(sndRand()*BOSSBGM.length)|0]:(sndRand()<0.5?MAPS[mapIdx].music:MAPALT[mapIdx]);}

const Snd=(function(){
let ac=null,bgmG=null,sfxG=null,noiseBuf=null,timer=null,lastBoom=0,lastClick=0;
const st={theme:-1,step:0,next:0};
function init(){
if(ac)return;
try{
const AC=window.AudioContext||window.webkitAudioContext;
ac=new AC();
bgmG=ac.createGain();sfxG=ac.createGain();
bgmG.connect(ac.destination);sfxG.connect(ac.destination);
noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
const d=noiseBuf.getChannelData(0);
for(let i=0;i<d.length;i++)d[i]=sndRand()*2-1;
applyVol();
}catch(e){ac=null;}
}
function applyVol(){if(!ac)return;bgmG.gain.value=settings.mute?0:settings.bgm*0.55;sfxG.gain.value=settings.mute?0:settings.sfx;}
function resume(){if(ac&&ac.state==='suspended')ac.resume();}
function tone(type,f0,f1,t0,dur,vol,dest){
const o=ac.createOscillator(),g=ac.createGain();
o.type=type;
o.frequency.setValueAtTime(f0,t0);
if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
g.gain.setValueAtTime(0.0001,t0);
g.gain.exponentialRampToValueAtTime(vol,t0+0.01);
g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
o.connect(g);g.connect(dest);
o.start(t0);o.stop(t0+dur+0.05);
}
function noise(t0,dur,vol,ftype,f0,f1,dest){
const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
s.buffer=noiseBuf;
f.type=ftype;
f.frequency.setValueAtTime(f0,t0);
f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+dur);
g.gain.setValueAtTime(vol,t0);
g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
s.connect(f);f.connect(g);g.connect(dest);
s.start(t0,sndRand()*0.5);s.stop(t0+dur+0.05);
}
function mf(m){return 440*Math.pow(2,(m-69)/12);}
function playStep(def,step,t){
const sd=60/def.bpm/2;
const bar=((step/8)|0)%8,s8=step%8,ro=def.prog[bar];
if(def.drums===3){
if(s8===0||s8===3||s8===4||s8===7)tone('sine',150,45,t,0.12,0.5,bgmG);
if(s8===2||s8===6)noise(t,0.08,0.2,'highpass',2800,2000,bgmG);
noise(t,0.02,0.05,'highpass',8000,7000,bgmG);
}else if(def.drums===1){
if(s8===0||s8===4)tone('sine',150,50,t,0.1,0.34,bgmG);
if(s8===2||s8===6)tone('sine',1100,800,t,0.05,0.14,bgmG);
noise(t,0.02,0.03,'highpass',8000,7000,bgmG);
}else{
if(s8===0)tone('sine',140,60,t,0.12,0.2,bgmG);
if((s8&1)===0)noise(t,0.02,0.02,'highpass',8000,7000,bgmG);
}
const bn=def.root+ro-12;
if(s8===0)tone('triangle',mf(bn),mf(bn),t,sd*1.4,0.3,bgmG);
else if(s8===2||s8===6)tone('triangle',mf(bn+12),mf(bn+12),t,sd*0.7,0.2,bgmG);
else if(s8===4)tone('triangle',mf(bn+7),mf(bn+7),t,sd*1.2,0.26,bgmG);
if(s8&1){
const m=def.root+ro+def.chord[((s8>>1)+bar)%4];
tone('triangle',mf(m),mf(m),t,sd*0.7,0.07,bgmG);
}
const ld=MOT[def.form[((step/16)|0)%4]][step%16];
if(ld>=0){
const len=def.sc.length;
const m=def.root+12+ro+def.sc[ld%len]+12*((ld/len)|0);
tone(def.wave,mf(m),mf(m),t,sd*0.8,def.vol,bgmG);
if(s8===0||s8===4||s8===6)tone('sine',mf(m+12),mf(m+12),t,sd*2.2,0.07,bgmG);
}
}
function tick(){
if(!ac||st.theme<0)return;
const def=BGMDEF[st.theme];
const sd=60/def.bpm/2;
while(st.next<ac.currentTime+0.2){
playStep(def,st.step,st.next);
st.next+=sd;st.step++;
}
}
function bgm(i){
init();if(!ac)return;resume();
if(st.theme===i&&timer)return;
stopBgm();
st.theme=i;st.step=0;st.next=ac.currentTime+0.08;
timer=setInterval(tick,30);
}
function stopBgm(){if(timer){clearInterval(timer);timer=null;}st.theme=-1;}
function sfx(fn){if(!ac||settings.sfx<=0)return;resume();fn(ac.currentTime);}
return{
init,resume,applyVol,bgm,stopBgm,
click(){const n=performance.now();if(n-lastClick<80)return;lastClick=n;sfx(t=>tone('square',700,900,t,0.06,0.18,sfxG));},
place(){sfx(t=>{tone('sine',560,240,t,0.14,0.5,sfxG);});},
boom(){sfx(t=>{
const heavy=t-lastBoom>0.05;lastBoom=t;
noise(t,0.5,heavy?0.9:0.35,'lowpass',2200,150,sfxG);
if(heavy)tone('sine',130,35,t,0.4,0.7,sfxG);
});},
item(){sfx(t=>{tone('square',660,660,t,0.07,0.22,sfxG);tone('square',880,880,t+0.07,0.07,0.22,sfxG);tone('square',1320,1320,t+0.14,0.12,0.22,sfxG);});},
trap(){sfx(t=>{tone('sawtooth',720,180,t,0.55,0.3,sfxG);tone('sine',500,250,t+0.05,0.5,0.3,sfxG);});},
pop(){sfx(t=>{tone('triangle',900,1700,t,0.12,0.5,sfxG);noise(t,0.12,0.4,'bandpass',3000,1500,sfxG);});},
needle(){sfx(t=>{tone('square',900,1800,t,0.15,0.3,sfxG);});},
push(){sfx(t=>{noise(t,0.12,0.4,'lowpass',500,200,sfxG);});},
beep(){sfx(t=>tone('sine',660,660,t,0.14,0.5,sfxG));},
go(){sfx(t=>{tone('sine',990,990,t,0.3,0.55,sfxG);tone('square',1320,1320,t,0.3,0.2,sfxG);});},
win(){sfx(t=>{[523,659,784,1047,784,1047,1319].forEach((f,k)=>tone('square',f,f,t+k*0.11,0.14,0.28,sfxG));});},
lose(){sfx(t=>{[440,392,330,262].forEach((f,k)=>tone('triangle',f,f*0.97,t+k*0.2,0.3,0.4,sfxG));});}
};
})();
