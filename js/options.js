'use strict';
DPQuality.onChange(layout);
const optRow=(tab,type,label,k,o)=>Object.assign({tab,type,label,get:()=>type==='toggle'?!!settings[k]:settings[k],set:v=>{settings[k]=typeof v==='string'?v:+v;}},o);
const optTouch={when:()=>isTouch||settings.touch==='on'};
DPSettings.setup({
theme:{bg:'#fff3f7',text:'#3a1024',accent:'#ff8fb5',accentText:'#3a1024',line:'#7a1f48',off:'#e3c6d2'},
onChange(){Snd.applyVol();saveSettings();updateTouchUI();layout();},
onOpen(){if(scene==='game'&&!VS&&phase!=='ending')pauseGame();},
rows:[
optRow('sound','range','배경음','bgm'),
optRow('sound','range','효과음','sfx',{done:()=>Snd.place()}),
optRow('sound','toggle','소리 끄기','mute'),
optRow('screen','toggle','화면 흔들림','shake'),
optRow('screen','toggle','격자선','grid'),
DPGfx.row,
optRow('control','choice','화면 버튼','touch',{options:[['auto','자동'],['on','켜기'],['off','끄기']]}),
optRow('control','range','버튼 크기','bsz',{min:.8,max:1.25,when:optTouch.when}),
optRow('control','range','버튼 진하기','bop',{min:.2,max:1,when:optTouch.when}),
optRow('control','toggle','왼손 모드','left',optTouch),
optRow('control','toggle','진동','vibrate',optTouch),
{tab:'game',type:'choice',label:'난이도',options:[[0,'쉬움'],[1,'보통'],[2,'어려움']],get:()=>settings.diff,set:v=>{settings.diff=+v;syncSettingsUI();},when:()=>scene!=='game'},
{tab:'game',type:'button',label:'세이브 내보내기',text:'복사',run:saveOut},
{tab:'game',type:'button',label:'세이브 가져오기',text:'붙여넣기',when:()=>scene!=='game',run:saveIn},
{tab:'game',type:'button',label:'대전 그만두기',text:'나가기',danger:true,close:true,when:()=>!!VS,run:()=>mp.leave()}
]
});
