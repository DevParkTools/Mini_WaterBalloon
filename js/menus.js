'use strict';
function syncSettingsUI(){
$('rBgm').value=Math.round(settings.bgm*100);
$('rSfx').value=Math.round(settings.sfx*100);
const segs=document.querySelectorAll('.seg');
for(let i=0;i<segs.length;i++){
const key=segs[i].getAttribute('data-key');
const bs=segs[i].querySelectorAll('button');
for(let k=0;k<bs.length;k++)bs[k].classList.toggle('on',String(settings[key])===bs[k].getAttribute('data-v'));
}
}

function drawMapPreview(cv,mi){
const g=cv.getContext('2d');
const th=MAPS[mi].th;
buildLayout(mi,mulberry(mi*13+5),tmpGrid);
const s=5;
cv.width=COLS*s;cv.height=ROWS*s;
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
const v=tmpGrid[y*COLS+x];
g.fillStyle=v===1?th.sB:(v>=2?th.cTop:(((x+y)&1)?th.fb:th.fa));
g.fillRect(x*s,y*s,s,s);
if(v===1){g.fillStyle=th.sA;g.fillRect(x*s,y*s,s,s-1.5);}
}
}

const ROOMS=[{k:0,c:2,t:'각자 솔로 1:1',n:2},{k:0,c:4,t:'각자 솔로 4인',n:4},{k:0,c:8,t:'각자 솔로 8인',n:8},{k:1,c:4,t:'솔로 연합 2:2',n:4},{k:1,c:8,t:'솔로 연합 4:4',n:8},{k:2,c:2,t:'커플 습격',n:3}];
function buildLobby(){
const box=$('lobList');
let h='';
for(let i=0;i<ROOMS.length;i++){
const r=ROOMS[i];
h+='<div class="card rm" data-room="'+r.k+':'+r.c+'"><div class="r1"><b>'+r.t+'</b><em>모집 중</em></div><div class="r2"><canvas width="192" height="56"></canvas><span>'+(r.k===2?'프러포즈 현장 · 거대 커플':(r.k===1?'팀 대항 · 랜덤 맵':'각자 대결 · 랜덤 맵'))+'</span><i>1/'+r.n+'</i></div></div>';
}
box.innerHTML=h;
const cs=box.querySelectorAll('canvas');
for(let i=0;i<cs.length;i++){
const r=ROOMS[i],g=cs[i].getContext('2d');
g.setTransform(2,0,0,2,0,0);
g.imageSmoothingEnabled=true;
if(r.k===2){const b=bossSprC[0];g.drawImage(b,34,0,28,28);}
else{const n=Math.min(r.n,8);for(let q=0;q<n;q++)g.drawImage(charSpr[(q+i)%8][0][0],0,4,96,56,(q%4)*24,((q/4)|0)*14,24,14);}
}
}
function buildMenus(){
const ml=$('mapList');
let html='<div class="card mp" data-map="-1"><canvas width="75" height="65" id="mpR"></canvas>랜덤</div>';
for(let i=0;i<NMAPS;i++)html+='<div class="card mp" data-map="'+i+'"><canvas width="75" height="65" id="mp'+i+'"></canvas>'+MAPS[i].name+'</div>';
ml.innerHTML=html;
for(let i=0;i<NMAPS;i++)drawMapPreview($('mp'+i),i);
const rc=$('mpR').getContext('2d');
rc.fillStyle='#3a3f66';rc.fillRect(0,0,75,65);
rc.fillStyle='#ffd23f';rc.font='900 44px system-ui,sans-serif';rc.textAlign='center';rc.textBaseline='middle';rc.fillText('?',37,34);
let ch='';
for(let i=0;i<CHARS.length;i++)ch+='<div class="card ch" data-char="'+i+'"><canvas width="128" height="128" id="ch'+i+'"></canvas>'+CHARS[i].name+'</div>';
$('charList').innerHTML=ch;
for(let i=0;i<CHARS.length;i++){
const g=$('ch'+i).getContext('2d');
g.imageSmoothingEnabled=true;
g.drawImage(charSpr[i][0][0],16,8,96,112);
}
syncCards();
}
function syncCards(){
const mc=document.querySelectorAll('[data-map]');
for(let i=0;i<mc.length;i++)mc[i].classList.toggle('sel',+mc[i].getAttribute('data-map')===selMap);
const sw=document.querySelectorAll('[data-col]');
for(let i=0;i<sw.length;i++){const v=+sw[i].getAttribute('data-col');sw[i].classList.toggle('sel',v===(settings.lcol|0));sw[i].style.background=CHARS[selChar].c;sw[i].style.filter='hue-rotate('+COLSHIFT[v]+'deg)';}
const cc=document.querySelectorAll('[data-char]');
for(let i=0;i<cc.length;i++)cc[i].classList.toggle('sel',+cc[i].getAttribute('data-char')===selChar);
const rmc=document.querySelectorAll('[data-room]');
for(let i=0;i<rmc.length;i++){const rp=rmc[i].getAttribute('data-room').split(':');rmc[i].classList.toggle('sel',+rp[0]===settings.kind&&(settings.kind===2||+rp[1]===settings.cnt));}
const dm=document.querySelectorAll('[data-mode]');
for(let i=0;i<dm.length;i++)dm[i].classList.toggle('sel',+dm[i].getAttribute('data-mode')===settings.kind);
const cs=CHARS[selChar].st;
{const defs=[['풍선','#4aa3ff',cs[0],cs[1]],['물줄기','#ff6a6a',cs[2],cs[3]],['속도','#ffd23f',cs[4],cs[5]]];
let h='';
for(let i=0;i<3;i++){
const d=defs[i];
let bars='';
for(let k=0;k<8;k++)bars+='<b'+(k<d[2]?' class="s"':(k<d[3]?' class="m"':''))+'></b>';
h+='<div class="st" style="--c:'+d[1]+'"><span>'+d[0]+' '+d[3]+'</span><div class="bar">'+bars+'</div></div>';
}
$('charStat').innerHTML=h;}
if(settings.kind===1&&settings.cnt<4)settings.cnt=4;
syncSettingsUI();
}
