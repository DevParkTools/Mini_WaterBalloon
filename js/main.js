'use strict';
document.addEventListener('click',e=>{
Snd.init();Snd.resume();
const t=e.target.closest('button,.card');
if(!t)return;
const go=t.getAttribute('data-go');
const act=t.getAttribute('data-act');
if(t.hasAttribute('data-tab')){Snd.click();shopTab=+t.getAttribute('data-tab');$('shopMsg').textContent='';renderShop();return;}
if(t.hasAttribute('data-shop')){Snd.click();shopClick(t.getAttribute('data-shop'));return;}
if(go||act||t.hasAttribute('data-mode')||t.hasAttribute('data-map')||t.hasAttribute('data-char')||t.hasAttribute('data-col')||t.parentNode&&t.parentNode.classList&&t.parentNode.classList.contains('seg'))Snd.click();
if(t.parentNode&&t.parentNode.classList&&t.parentNode.classList.contains('seg')){
const key=t.parentNode.getAttribute('data-key');
const v=t.getAttribute('data-v');
settings[key]=(key==='diff'||key==='rtime'||key==='ritem'||key==='vibrate'||key==='grid'||key==='team'||key==='cnt')?+v:v;
saveSettings();syncSettingsUI();
if(key==='orient')layout();
return;
}
if(t.hasAttribute('data-room')){
Snd.click();
const rp=t.getAttribute('data-room').split(':');
settings.kind=+rp[0];if(settings.kind!==2)settings.cnt=+rp[1];
saveSettings();syncCards();
openRoom();return;
}
if(t.hasAttribute('data-mode')){settings.kind=+t.getAttribute('data-mode');saveSettings();syncCards();showScreen(settings.kind===2?'sChar':'sMap');return;}
if(t.hasAttribute('data-map')){selMap=+t.getAttribute('data-map');settings.lmap=selMap;saveSettings();syncCards();updateRoomMap();return;}
if(t.hasAttribute('data-char')){selChar=+t.getAttribute('data-char');settings.lch=selChar;saveSettings();syncCards();refreshMySlot();return;}
if(t.hasAttribute('data-col')){settings.lcol=+t.getAttribute('data-col');saveSettings();syncCards();refreshMySlot();return;}
if(t.hasAttribute('data-rtab')){Snd.click();setRoomTab(+t.getAttribute('data-rtab'));return;}
if(go){
if(go==='sSet'&&scene==='game'){showScreen('sSet');return;}
if(go==='sMap'&&settings.kind===2){showScreen('sMode');return;}
if(go==='sShop'){shopTab=0;$('shopMsg').textContent='';renderShop();}
showScreen(go);return;
}
if(act==='start'){openRoom();}
else if(act==='roomCancel'){roomClear();roomChars=null;roomMap=null;roomRun=false;showScreen('sMode');}
else if(act==='roomGo'){if(roomRun)roomStart();else roomBegin();}
else if(act==='quick'){openRoom();roomBegin();}
else if(act==='retry'){startGame();}
else if(act==='toRoom'){quitToMenu();openRoom();}
else if(act==='resume'){resumeGame();}
else if(act==='quit'){quitToMenu();}
else if(act==='setback'){showScreen(scene==='game'&&paused?'sPause':'sTitle');}
else if(act==='saveOut'){
const code='SA1:'+btoa(unescape(encodeURIComponent(JSON.stringify({gold:settings.gold,own:settings.own,eqH:settings.eqH,eqB:settings.eqB,eqF:settings.eqF}))));
const fb=()=>window.prompt('세이브 코드를 복사하세요',code);
try{
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(()=>window.alert('세이브 코드를 복사했어요'),fb);
else fb();
}catch(er){fb();}
}
else if(act==='saveIn'){
const c=window.prompt('세이브 코드를 붙여넣으세요');
if(c&&c.indexOf('SA1:')===0){
try{
const d=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));
if(typeof d.gold==='number'&&d.gold>=0&&Array.isArray(d.own)){
settings.gold=Math.floor(d.gold);settings.own=d.own.filter(x=>typeof x==='string');
settings.eqH=typeof d.eqH==='string'?d.eqH:'';settings.eqB=typeof d.eqB==='string'?d.eqB:'';settings.eqF=typeof d.eqF==='string'?d.eqF:'';
saveSettings();updateGoldUI();window.alert('불러왔어요! 골드 '+settings.gold+'G');
}else window.alert('올바르지 않은 코드예요');
}catch(er){window.alert('올바르지 않은 코드예요');}
}else if(c)window.alert('올바르지 않은 코드예요');
}
else if(act==='full'){
try{
if(!document.fullscreenElement){
const p=document.documentElement.requestFullscreen?document.documentElement.requestFullscreen():null;
if(p&&p.then)p.then(()=>{if(screen.orientation&&screen.orientation.lock){if(settings.orient==='landscape')screen.orientation.lock('landscape').catch(()=>{});else if(settings.orient==='portrait')screen.orientation.lock('portrait').catch(()=>{});}}).catch(()=>{});
}else if(document.exitFullscreen)document.exitFullscreen();
}catch(er){}
}
});
$('btnPause').addEventListener('click',()=>{if(phase!=='ending')pauseGame();});
$('btnFF').addEventListener('click',()=>{ff=!ff;$('btnFF').textContent=ff?'빨리감기 해제 ▶':'관전 빨리감기 ▶▶';});
$('rBgm').addEventListener('input',e=>{settings.bgm=e.target.value/100;Snd.applyVol();saveSettings();});
$('rSfx').addEventListener('input',e=>{settings.sfx=e.target.value/100;Snd.applyVol();saveSettings();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scene==='game'&&phase!=='ending')pauseGame();});
window.addEventListener('resize',layout);
if(window.visualViewport)window.visualViewport.addEventListener('resize',layout);
window.addEventListener('orientationchange',()=>setTimeout(layout,120));
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerdown',()=>{Snd.init();Snd.resume();if(scene==='menu')Snd.bgm(6);},{passive:true});

atlasImg.onload=()=>{
buildSprites();
buildMenus();
buildLobby();
syncCards();
(function(){
const H=[[0,'풍선','동시 설치 수 +1'],[1,'물줄기','물줄기 길이 +1'],[2,'롤러','이동 속도 +1'],[3,'바늘','갇혔을 때 탈출'],[4,'방어막','물줄기 1회 방어'],[5,'킥','풍선 밀어 차기'],[6,'이별','10초 나쁜 효과'],[7,'오리배','탑승 · 느리지만 방어'],[8,'킥보드','탑승 · 빠름 · 방어'],[9,'하트 풍선','탑승 · 상자 위 비행'],[10,'MAX','물줄기 최대치']];
let h='';
for(let i=0;i<H.length;i++)h+='<div class="hi"><img src="'+itemSpr[H[i][0]].toDataURL()+'"><span><b>'+H[i][1]+'</b> '+H[i][2]+'</span></div>';
$('helpItems').innerHTML=h;
})();
updateGoldUI();
syncSettingsUI();
layout();
requestAnimationFrame(frame);
};
atlasImg.src=ASSET_DATA.atlasImg;
