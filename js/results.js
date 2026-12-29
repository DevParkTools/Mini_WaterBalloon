'use strict';
function computeRanks(){
const arr=players.slice();
arr.sort((a,b)=>{
if(a.alive!==b.alive)return a.alive?-1:1;
if(a.alive&&b.alive)return b.kills-a.kills;
return b.diedAt-a.diedAt;
});
return arr;
}

function awardGold(n){
settings.gold+=n;saveSettings();updateGoldUI();
return '<div class="rank"><i style="background:#ffd23f"></i>획득 골드<span>+'+n+'G (보유 '+settings.gold+'G)</span></div>';
}
function showTeamResult(arr){
const cnt=[0,0];
for(let i=0;i<players.length;i++)if(players[i].alive)cnt[players[i].team]++;
let res=2;
if(cnt[0]!==cnt[1])res=cnt[human.team]>cnt[1-human.team]?0:1;
const title=res===0?'승리!':(res===1?'흠뻑 젖음':'무승부');
$('resTitle').textContent=title;
let html='';
for(let i=0;i<arr.length;i++){
const p=arr[i];
html+='<div class="rank'+(p===human?' me':'')+'"><i style="background:'+CHARS[p.ch].c+'"></i>'+(p.team===0?'A팀':'B팀')+' '+CHARS[p.ch].name+(p===human?' (나)':'')+'<span>'+(p.alive?'생존':'흠뻑')+' · 적신 수 '+p.kills+'</span></div>';
}
html+=awardGold(10+human.kills*10+(res===0?30:(res===2?15:0)));
$('resList').innerHTML=html;
if(res===0)Snd.win();else Snd.lose();
scene='result';
$('btnFF').style.display='none';
showScreen('sResult');
updateTouchUI();
}
function showMonResult(){
$('resTitle').textContent=monClear?'클리어!':'실패';
if(monClear){runGold+=30;settings.gold+=30;saveSettings();updateGoldUI();}
$('resList').innerHTML='<div class="rank me"><i style="background:'+CHARS[human.ch].c+'"></i>'+CHARS[human.ch].name+' (나)<span>'+(monClear?'커플 적시기 성공!':'커플 애정도 '+boss.hp+'/'+boss.maxhp)+'</span></div>'+(monClear?'<div class="rank"><i style="background:#ffd23f"></i>획득 골드<span>+'+runGold+'G (보유 '+settings.gold+'G)</span></div>':'');
if(monClear)Snd.win();else Snd.lose();
scene='result';
$('btnFF').style.display='none';
showScreen('sResult');
updateTouchUI();
}
function showResult(){
if(VS){vsFinish();return;}
if(mode===1){showMonResult();return;}
const arr=computeRanks();
if(teamMode){showTeamResult(arr);return;}
let aliveN=0;
for(let i=0;i<players.length;i++)if(players[i].alive)aliveN++;
let draw=false;
if(arr.length>1){
if(aliveN===0&&arr[0].diedTime===arr[1].diedTime)draw=true;
if(aliveN>1&&arr[0].kills===arr[1].kills)draw=true;
}
const myRank=arr.indexOf(human)+1;
let title;
if(draw&&myRank<=2&&(arr[0]===human||arr[1]===human)&&mode===2)title='무승부';
else if(mode===2)title=myRank===1&&!draw?'승리!':(draw?'무승부':'패배');
else title=myRank===1&&!draw?'솔로 만세!':(myRank+'위');
$('resTitle').textContent=title;
const medals=['🥇','🥈','🥉'];
let html='';
for(let i=0;i<arr.length;i++){
const p=arr[i];
html+='<div class="rank'+(p===human?' me':'')+'"><i style="background:'+CHARS[p.ch].c+'"></i>'+(medals[i]||(i+1)+'위')+' '+CHARS[p.ch].name+(p===human?' (나)':'')+'<span>적신 수 '+p.kills+'</span></div>';
}
html+=awardGold(10+human.kills*10+(myRank===1&&!draw?30:(myRank===2?15:0)));
$('resList').innerHTML=html;
if(title==='승리!'||title==='솔로 만세!'||myRank===1)Snd.win();else Snd.lose();
scene='result';
$('btnFF').style.display='none';
showScreen('sResult');
updateTouchUI();
}
