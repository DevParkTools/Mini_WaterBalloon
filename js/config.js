'use strict';
const TS=40,COLS=15,ROWS=13,N=COLS*ROWS,BW=COLS*TS,BH=ROWS*TS,HUDH=52,CW=BW,CH=BH+HUDH,HALF=14;
const FIRE_DUR=0.28,BALLOON_TIME=2.6,TRAP_TIME=4.2,TAU=Math.PI*2;
const DX=[0,0,-1,1],DY=[-1,1,0,0];
const SPAWNS=[[0,0],[14,12],[14,0],[0,12],[7,0],[7,12],[0,6],[14,6]];
const $=id=>document.getElementById(id);
const stage=$('stage'),canvas=$('cv'),ctx=canvas.getContext('2d',{alpha:false});
const settings={bgm:0.6,sfx:0.8,touch:'auto',vibrate:1,mute:0,shake:1,left:0,bsz:1,bop:.85,diff:1,grid:1,team:0,kind:0,cnt:4,lmap:-1,lch:0,lcol:0,rtime:0,ritem:0,seen:0,gold:0,own:[],eqH:'',eqB:'',eqF:''};
try{const s=localStorage.getItem('splashArcade1');if(s)Object.assign(settings,JSON.parse(s));}catch(e){}
if(!Array.isArray(settings.own))settings.own=[];
if(typeof settings.gold!=='number'||!(settings.gold>=0))settings.gold=0;
function saveSettings(){try{localStorage.setItem('splashArcade1',JSON.stringify(settings));}catch(e){}}

const SHOP=[
[{id:'h1',n:'빨간 모자',p:100},{id:'h5',n:'새싹',p:120},{id:'h6',n:'리본',p:150},{id:'h3',n:'고양이 귀',p:200},{id:'h4',n:'해탈의 링',p:250},{id:'h2',n:'모태솔로 왕관',p:350}],
[{id:'b1',n:'분홍 풍선',p:100},{id:'b2',n:'초록 풍선',p:100},{id:'b3',n:'황금 풍선',p:200},{id:'b4',n:'먹물 풍선',p:250}],
[{id:'f1',n:'분홍 물줄기',p:120},{id:'f2',n:'초록 물줄기',p:120},{id:'f3',n:'불꽃 물줄기',p:220},{id:'f4',n:'보라 물줄기',p:250}]];
const SHOPKEY=['eqH','eqB','eqF'];
const BALTINT={b1:'#ff7ac8',b2:'#4cd37b',b3:'#ffd23f',b4:'#2b2b4a'};
const FIREPAL={f1:['#e8458f','#ff9cc9','#fff0f7'],f2:['#2fb85a','#8fe8a8','#ffffff'],f3:['#ff7a1a','#ffc04a','#fff4c9'],f4:['#8a4ae0','#c9a0ff','#ffffff']};
const FIREDEF=['#2f8cf0','#8fd2ff','#ffffff'];
function shopOwned(id){return settings.own.indexOf(id)>=0;}
