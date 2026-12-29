'use strict';
let last=0;
function frame(ts){
requestAnimationFrame(frame);
if(sTitleEl.classList.contains('on'))drawTitle(ts/1000);
let dt=(ts-last)/1000;last=ts;
if(!(dt>0))dt=0.016;
if(dt>0.05)dt=0.05;
if(scene==='game'||scene==='result'){
if(!paused){
const k=ff&&phase==='play'?3:1;
let sdt=dt;
if(slowT>0){slowT-=dt;sdt=dt*0.35;}
if(VS)vsFrame(dt);
else for(let i=0;i<k;i++)update(sdt);
}
render(ts/1000);
if(human){
const nb=$('btnNeedle');
const show=scene==='game'&&human.needle>0;
nb.style.display=show?'block':'none';
if(show)nb.textContent='바늘 '+human.needle;
}
}else render(ts/1000);
}

function fitScreens(){
const list=document.querySelectorAll('.screen.on');
for(let i=0;i<list.length;i++){
const el=list[i],inn=el.querySelector('.inner');
if(!inn)continue;
inn.style.transform='';inn.style.width='';inn.style.maxWidth='';el.style.overflow='';
if(inn.scrollWidth>inn.offsetWidth+1){inn.style.maxWidth='none';inn.style.width=inn.scrollWidth+'px';}
const sw=el.clientWidth,sh=el.clientHeight-2*PV,w=inn.offsetWidth,h=inn.offsetHeight;
if(!sw||!sh)continue;
if(h<=sh&&w<=sw)continue;
const k=Math.min(1,sh/h*0.97,sw/w*0.97);
const tx=w>sw?(sw-w)/2:0,ty=h>sh?(sh-h)/2:0;
el.style.overflow='hidden';inn.style.transformOrigin='center center';
inn.style.transform='translate('+tx+'px,'+ty+'px) scale('+k+')';
}
}
function showScreen(id){
const list=document.querySelectorAll('.screen');
for(let i=0;i<list.length;i++)list[i].classList.toggle('on',list[i].id===id);
fitScreens();
}
function updateTouchUI(){
const on=scene==='game'&&(settings.touch==='on'||(settings.touch==='auto'&&isTouch));
$('touch').style.display=on?'block':'none';
$('btnPause').style.display=scene==='game'?'block':'none';
if(scene!=='game')$('btnFF').style.display='none';
}
function pauseGame(){
if(VS){if(!document.hidden)vsQuit();return;}
if(scene!=='game'||paused)return;
paused=true;showScreen('sPause');
}
function resumeGame(){
paused=false;showScreen(null);
}
function quitToMenu(){
scene='menu';paused=false;ff=false;phase='idle';
showScreen('sTitle');updateTouchUI();
Snd.bgm(6);
}
