'use strict';
function roomSay(msg,cls){
const c=$('roomChat'),d=document.createElement('div');
d.textContent=msg;if(cls)d.className=cls;
c.appendChild(d);
while(c.children.length>5)c.removeChild(c.firstChild);
}
function roomClear(){for(let i=0;i<roomTimers.length;i++)clearTimeout(roomTimers[i]);roomTimers.length=0;}
function roomStart(){roomClear();startGame();}
function slotFill(el,ci,name,tag,boss){
const cv=el.querySelector('canvas'),g=cv.getContext('2d');
g.setTransform(2,0,0,2,0,0);
g.clearRect(0,0,48,56);g.imageSmoothingEnabled=true;
if(boss)g.drawImage(bossSprC[0],0,8,48,48);
else g.drawImage(charSpr[ci][0][0],0,0,48,56);
el.classList.remove('join');el.classList.add('fill');
el.querySelector('b').textContent=name;
el.querySelector('i').textContent=tag;el.setAttribute('data-t',tag);
}
let roomRun=false,roomEls=null,roomTotal=0,roomMapQ=null;
function setRoomTab(n){
const st=$('rmTabs').children,ch=$('roomSlots').parentNode.children;
for(let i=0;i<3;i++){st[i].classList.toggle('on',i===n);ch[i].classList.toggle('off',i!==n);}
}
function updateRoomMap(forced){
const kind=settings.kind,cv=$('roomMapCv');
const mi=forced!==undefined?forced:(kind===2?BOSSMAP:selMap);
if(mi<0){
cv.width=75;cv.height=65;
const g=cv.getContext('2d');
g.fillStyle='#3a3f66';g.fillRect(0,0,75,65);
g.fillStyle='#ffd23f';g.font='900 44px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',37,34);
$('roomMapName').textContent='랜덤 맵';
$('roomMapTr').textContent='시작할 때 정해져요 · 맵마다 특성이 달라요';
}else{
drawMapPreview(cv,mi);
$('roomMapName').textContent=MAPS[mi].name;
$('roomMapTr').textContent=MAPTR[mi].t;
}
}
function mySk(){return selChar+8*(settings.lcol|0);}
function myRoomName(){return (settings.kind===1?'A ':'')+CHARS[selChar].name;}
function refreshMySlot(){
if(roomEls&&roomEls[0]&&!roomRun)slotFill(roomEls[0],mySk(),myRoomName(),'방장');
}
function openRoom(){
roomClear();
if(!settings.seen){settings.seen=1;saveSettings();setTimeout(()=>showScreen('sHow'),50);}
roomRun=false;
const kind=settings.kind;
let np=kind===2?2:settings.cnt;
if(kind===1&&np<4)np=4;
roomTotal=kind===2?np+1:np;
const kn=['각자 솔로','솔로 연합','커플 습격'][kind];
$('roomTitle').textContent='#'+(1000+((Math.random()*9000)|0))+' '+kn+' 방';
const info=$('roomInfo');
info.textContent='1/'+roomTotal+' 명';
const box=$('roomSlots');
box.className='p2';
let h='';
for(let i=0;i<8;i++)if(i>=roomTotal)h+='<div class="slot off"><canvas width="96" height="112"></canvas><b>&nbsp;</b><i>&nbsp;</i></div>';else h+='<div class="slot'+((kind===2&&i===roomTotal-1)?' boss':'')+'"><canvas width="96" height="112"></canvas><b>대기 중</b><i>&nbsp;</i></div>';
box.innerHTML=h;
roomEls=box.querySelectorAll('.slot:not(.off)');
for(let i=0;i<roomEls.length;i++){
const g=roomEls[i].querySelector('canvas').getContext('2d');
g.setTransform(2,0,0,2,0,0);
g.imageSmoothingEnabled=true;
if(kind===2&&i===roomTotal-1)g.drawImage(bossSprC[0],0,8,48,48);
else g.drawImage(charSpr[(selChar+i)%8][0][0],0,0,48,56);
}
slotFill(roomEls[0],mySk(),myRoomName(),'방장');
$('roomChat').innerHTML='';
roomSay('솔로 집합 완료!','sys');
roomSay(CHARS[selChar].name+' 님이 방장이에요','sys');
roomSay('장소와 솔로를 고른 뒤 [출동]을 눌러요');
$('tabMap').disabled=kind===2;
$('rmTabs').style.pointerEvents='';
document.querySelector('[data-act="roomGo"]').textContent='출동';
updateRoomMap();
setRoomTab(0);
showScreen('sRoom');
}
function roomBegin(){
if(roomRun)return;
roomRun=true;
const kind=settings.kind;
setRoomTab(0);
$('rmTabs').style.pointerEvents='none';
document.querySelector('[data-act="roomGo"]').textContent='바로 시작';
const mi=kind===2?BOSSMAP:(selMap<0?Math.floor(Math.random()*NMAPS):selMap);
roomMap=mi;
updateRoomMap(mi);
const np=kind===2?2:Math.max(settings.cnt,kind===1?4:0);
const others=[];
for(let i=0;i<8;i++)if(i!==selChar)others.push(i);
shuffle(others);
roomChars=others.slice(0,np-1);
const slots=[];
for(let i=1;i<np;i++)slots.push({ci:roomChars[i-1],name:(kind===1?((i&1)?'B ':'A '):'')+CHARS[roomChars[i-1]].name,tag:'준비'});
if(kind===2)slots.push({boss:true,name:'천년의 커플',tag:'염장!'});
const els=roomEls,total=roomTotal;
const setInfo=n=>{$('roomInfo').textContent=n+'/'+total+' 명';};
let t=300;
for(let i=0;i<slots.length;i++){
const sl=slots[i],el=els[i+1],idx=i+1;
roomTimers.push(setTimeout(()=>{el.classList.add('join');el.querySelector('b').textContent='입장 중...';},t));
roomTimers.push(setTimeout(()=>{
slotFill(el,sl.ci,sl.name,sl.tag,sl.boss);
setInfo(idx+1);
if(sl.boss){roomSay('천년의 커플이 나타났어요!','warn');Snd.trap();vib(120);}
else{roomSay((kind===2?'AI 팀원 ':'')+sl.name+' 님이 입장했어요!');Snd.item();}
},t+380));
t+=380+620;
}
roomTimers.push(setTimeout(()=>{roomSay('모두 준비 완료! 곧 시작합니다','sys');for(let i=0;i<els.length;i++){const ii=els[i].querySelector('i');if(ii.textContent==='준비'){ii.textContent='READY';}}Snd.go();},t));
roomTimers.push(setTimeout(roomStart,t+1100));
}
