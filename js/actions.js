'use strict';
function doAction(p){
if(p.state===1){
if(p.needle>0){
p.needle--;p.state=0;p.inv=1.3;
Snd.needle();
spawnP(p.x,p.y,0,0,0.35,10,'#ffffff',3);
}
}else placeBalloon(p);
}

const FL=[];
for(let i=0;i<6;i++)FL.push({a:false,x:0,y:0,t:0,s:'',c:''});
let flI=0;
function floatText(x,y,s,c){const f=FL[flI];flI=(flI+1)%6;f.a=true;f.x=x;f.y=y;f.t=1.2;f.s=s;f.c=c;}
function updateFloaters(dt){
for(let i=0;i<6;i++){const f=FL[i];if(!f.a)continue;f.t-=dt;f.y-=dt*28;if(f.t<=0)f.a=false;}
}
const ITN=['','풍선','물줄기','속도','바늘','방어막','발차기','이별','오리배','킥보드','하트 풍선','물줄기'];
const ITC=['','#7ec4ff','#ff8a8a','#ffe066','#ffffff','#9fe8ff','#ffb27a','#d79bff','#8be08b','#ffcf8a','#b8d8ff','#ff8a8a'];
function pickItem(p,i){
const t=itemG[i];
itemG[i]=0;
const st=CHARS[p.ch].st;
if(p.human){
let lb;
if(t===1)lb=ITN[1]+(p.maxB<st[1]?' +1':' MAX');
else if(t===2)lb=ITN[2]+(p.power<st[3]?' +1':' MAX');
else if(t===3)lb=ITN[3]+(p.spd<st[5]?' +1':' MAX');
else if(t===4)lb=p.needle<3?'바늘 +1':'바늘 MAX';
else if(t===5)lb='방어막!';
else if(t===6)lb='발차기!';
else if(t===7)lb='이별 통보!';
else if(t===11)lb='물줄기 MAX';
else lb=ITN[t]+' 탑승';
floatText((i%COLS+0.5)*TS,(((i/COLS)|0)+0.5)*TS-12,lb,ITC[t]);
}
if(t===1){if(p.maxB<st[1])p.maxB++;}
else if(t===2){if(p.power<st[3])p.power++;}
else if(t===3){if(p.spd<st[5])p.spd++;}
else if(t===4){if(p.needle<3)p.needle++;}
else if(t===5)p.shield=true;
else if(t===6)p.kick=true;
else if(t===7){p.devType=1+((Math.random()*4)|0);p.devT=10;p.autoT=0;}
else if(t>=8&&t<=10)p.mount=t-7;
else if(t===11)p.power=st[3];
const x=(i%COLS+0.5)*TS,y=(((i/COLS)|0)+0.5)*TS;
for(let k=0;k<6;k++){const a=Math.random()*TAU;spawnP(x,y,Math.cos(a)*90,Math.sin(a)*90,0.4,3,t===7?'#c06aff':'#ffe066',2);}
if(p.human)Snd.item();
}
function slideStep(b){
const nx=b.x+b.sdx,ny=b.y+b.sdy;
if(nx<0||ny<0||nx>=COLS||ny>=ROWS){b.sdx=0;b.sdy=0;return;}
const ni=ny*COLS+nx;
if(grid[ni]!==0||balloonAt[ni]!==null){b.sdx=0;b.sdy=0;return;}
for(let k=0;k<players.length;k++){
const q=players[k];
if(q.alive&&q.mount!==3&&tileIdxOf(q.x,q.y)===ni){b.sdx=0;b.sdy=0;return;}
}
balloonAt[b.i]=null;b.x=nx;b.y=ny;b.i=ni;balloonAt[ni]=b;b.sl=1;
if(fire[ni]>0)b.t=0;
}

function moveFree(p,dx,dy){
const nx=p.x+dx*3,ny=p.y+dy*3;
if(!blockedAt(nx,ny,p))return true;
if(dx!==0){
const cy=(Math.floor(p.y/TS)+0.5)*TS,off=cy-p.y;
return Math.abs(off)>0.01&&Math.abs(off)<=18&&!blockedAt(nx,cy,p);
}
const cx=(Math.floor(p.x/TS)+0.5)*TS,off=cx-p.x;
return Math.abs(off)>0.01&&Math.abs(off)<=18&&!blockedAt(cx,ny,p);
}
