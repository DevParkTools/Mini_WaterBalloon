'use strict';
function makePlayer(id,ci,isH,sx,sy){
return{id,ch:ci,sk:isH?ci+8*(settings.lcol|0):ci,human:isH,x:(sx+0.5)*TS,y:(sy+0.5)*TS,dir:0,alive:true,state:0,trapT:0,trapBy:-1,maxB:CHARS[ci].st[0],power:CHARS[ci].st[2],spd:CHARS[ci].st[4],team:id,shield:false,kick:false,mount:0,devT:0,devType:0,autoT:0,needle:0,inv:0,anim:0,moving:false,kills:0,passList:[],pushAcc:0,dustT:0,active:0,hitT:0,ldx:0,ldy:0,slT:0,diedAt:0,diedTime:0,hoverT:0,ai:null,dx:0,dy:0,act:false};
}
function speedOf(p){
if(p.state===1)return 34;
let s=p.mount===1?100:(p.mount===2?195:(p.mount===3?170:150+p.spd*14));
if(p.devT>0&&(p.devType===3||(p.devType===1&&!p.human&&!p.net)))s*=0.5;
if(mapTr==='road'){const c=(p.x/TS)|0;if(c>=6&&c<=8)s*=1.25;}
else if(mapTr==='sand'&&p.mount!==3&&sand[tileIdxOf(p.x,p.y)])s*=0.55;
return s;
}
function makeAi(){return{t:Math.random()*0.3,goal:-1,bombCd:1+Math.random()};}
const DIFF=[
{think:0.5,itemP:0.4,itemR:4,aggr:0.1,margin:-0.1,reckless:0.3,dumb:0.25},
{think:0.34,itemP:0.6,itemR:6,aggr:0.3,margin:0,reckless:0.18,dumb:0.12},
{think:0.2,itemP:0.85,itemR:9,aggr:0.55,margin:0.1,reckless:0.06,dumb:0.04}];

let teamMode=false;
const FXN=40,FX=[];
