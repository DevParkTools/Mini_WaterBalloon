'use strict';
function drawPanel(g,t){
const x0=bx+BW+6,w=panW,h=BH;
g.fillStyle='#8a2a55';g.fillRect(x0,by,w,h);
g.fillStyle='#d85a8c';g.fillRect(x0,by,3,h);
g.fillStyle='#b34273';g.fillRect(x0+3,by,w-3,3);
const secs=Math.max(0,Math.ceil(timeLeft));
const mm=Math.floor(secs/60),ss=secs%60;
const tx=mm+':'+(ss<10?'0':'')+ss;
const cx=x0+w/2+1;
g.textAlign='center';g.textBaseline='middle';
g.font='bold 34px Jua,monospace';
g.fillStyle='#000000';g.fillText(tx,cx+2,by+30);
g.fillStyle=secs<=20&&phase==='play'&&Math.floor(t*2)%2===0?'#ff6a6a':'#ffffff';
g.fillText(tx,cx,by+28);
g.fillStyle='#d85a8c';g.fillRect(x0+10,by+52,w-20,2);
if(human){
const vals=[human.maxB,human.power,human.spd+1,human.needle];
g.font='bold 15px Jua,monospace';g.textAlign='left';
for(let k=0;k<4;k++){
const ix=x0+16+(k&1)*66,iy=by+62+(k>>1)*22;
draw(g,itemSpr[k],ix,iy);
g.fillStyle='#ffffff';g.fillText(String(vals[k]),ix+24,iy+11);
}
let fx=x0+14;
if(human.shield){g.drawImage(itemSpr[4],fx,by+108,16,17);fx+=20;}
if(human.kick){g.drawImage(itemSpr[5],fx,by+108,16,17);fx+=20;}
if(human.mount>0){g.drawImage(itemSpr[7+human.mount-1],fx,by+108,16,17);fx+=20;}
if(human.devT>0&&Math.floor(t*4)%2===0){g.drawImage(itemSpr[6],fx,by+108,16,17);g.fillStyle='#ff8aff';g.font='bold 11px Jua,monospace';g.fillText(String(Math.ceil(human.devT)),fx+17,by+118);}
}
g.fillStyle='#d85a8c';g.fillRect(x0+10,by+130,w-20,2);
if(mode===1){
g.textAlign='center';g.font='bold 16px Jua,monospace';g.fillStyle='#ffffff';
g.fillText('천년의 커플',cx,by+226);
g.fillStyle='#202040';g.fillRect(x0+12,by+242,w-24,20);
g.fillStyle='#ff4a6a';g.fillRect(x0+14,by+244,Math.max(0,Math.round((w-28)*boss.hp/boss.maxhp)),16);
g.font='bold 16px Jua,monospace';g.fillStyle='#ffe066';
g.fillText(boss.hp+'/'+boss.maxhp,cx,by+280);
g.textAlign='left';
}
const n=players.length,rh=n>4?27:34;
for(let i=0;i<n;i++){
const p=players[i];
const ry=by+138+i*rh;
if(p.human){g.fillStyle='#ffffff';g.fillRect(x0+8,ry,w-14,rh-2);}
g.fillStyle=p.alive?(p.state===1?'#6ec0ff':'#d85a8c'):'#5a2a40';
g.fillRect(x0+10,ry+2,w-18,rh-6);
if(teamMode){g.fillStyle=p.team===0?'#4aa3ff':'#ff5a5f';g.fillRect(x0+10,ry+2,3,rh-6);}
g.globalAlpha=p.alive?1:0.35;
const hh=rh-8;
g.drawImage(charSpr[p.sk][0][0],16,10,64,55,x0+16,ry+3,hh*14/12,hh);
g.globalAlpha=1;
g.textAlign='left';g.font='bold 13px Jua,monospace';g.fillStyle='#ffffff';
g.fillText(p.human?'YOU':p.net?'상대':'CPU'+(i),x0+16+hh*14/12+6,ry+rh/2-1);
g.textAlign='right';g.fillStyle='#ffe066';
g.fillText('★'+p.kills,x0+w-14,ry+rh/2-1);
if(!p.alive){
g.strokeStyle='#ff6a6a';g.lineWidth=2;
g.beginPath();g.moveTo(x0+16,ry+4);g.lineTo(x0+16+hh*14/12,ry+rh-6);g.moveTo(x0+16+hh*14/12,ry+4);g.lineTo(x0+16,ry+rh-6);g.stroke();
}
}
g.textAlign='left';
}
function drawHud(g,t){
if(landscape){drawPanel(g,t);return;}
g.fillStyle='#8a2a55';g.fillRect(0,0,CW,HUDH);
g.fillStyle='#d85a8c';g.fillRect(0,HUDH-3,CW,3);
const secs=Math.max(0,Math.ceil(timeLeft));
const mm=Math.floor(secs/60),ss=secs%60;
const tx=mm+':'+(ss<10?'0':'')+ss;
g.textAlign='left';g.textBaseline='middle';
g.font='bold 22px Jua,monospace';
g.fillStyle='#000000';g.fillText(tx,14,14);
g.fillStyle=secs<=20&&phase==='play'&&Math.floor(t*2)%2===0?'#ff6a6a':'#ffffff';
g.fillText(tx,12,12);
if(human){
const vals=[human.maxB,human.power,human.spd+1,human.needle];
g.font='bold 15px Jua,monospace';
for(let k=0;k<4;k++){
draw(g,itemSpr[k],10+k*44,25);
g.fillStyle='#ffffff';g.fillText(String(vals[k]),10+k*44+25,39);
}
let fx=84;
if(human.shield){g.drawImage(itemSpr[4],fx,4,16,17);fx+=20;}
if(human.kick){g.drawImage(itemSpr[5],fx,4,16,17);fx+=20;}
if(human.mount>0){g.drawImage(itemSpr[7+human.mount-1],fx,4,16,17);fx+=20;}
if(human.devT>0&&Math.floor(t*4)%2===0){g.drawImage(itemSpr[6],fx,4,16,17);g.fillStyle='#ff8aff';g.font='bold 11px Jua,monospace';g.fillText(String(Math.ceil(human.devT)),fx+17,14);}
}
if(mode===1){
g.textAlign='left';g.font='bold 20px Jua,monospace';g.fillStyle='#ffffff';
g.fillText('천년의 커플',262,16);g.fillStyle='#202040';g.fillRect(262,26,176,16);g.fillStyle='#ff4a6a';g.fillRect(264,28,Math.max(0,Math.round(172*boss.hp/boss.maxhp)),12);
}
for(let i=0;i<players.length;i++){
const p=players[i];
const cx=(mode===1?470:262)+i*42;
if(p.human){g.fillStyle='#ffffff';g.fillRect(cx-17,5,34,36);}
g.fillStyle=p.alive?(p.state===1?'#6ec0ff':'#d85a8c'):'#5a2a40';
g.fillRect(cx-15,7,30,32);
if(teamMode){g.fillStyle=p.team===0?'#4aa3ff':'#ff5a5f';g.fillRect(cx-15,7,30,3);}
g.globalAlpha=p.alive?1:0.35;
g.drawImage(charSpr[p.sk][0][0],16,10,64,55,cx-14,10,28,24);
g.globalAlpha=1;
if(!p.alive){
g.strokeStyle='#ff6a6a';g.lineWidth=3;
g.beginPath();g.moveTo(cx-10,12);g.lineTo(cx+10,34);g.moveTo(cx+10,12);g.lineTo(cx-10,34);g.stroke();
}
g.font='bold 11px Jua,monospace';g.textAlign='center';g.fillStyle='#ffe066';
g.fillText('★'+p.kills,cx,44);
g.textAlign='left';
}
}

function render(t){
const g=ctx;
g.setTransform(dpr,0,0,dpr,0,0);
const th=curTheme;
g.fillStyle=th&&scene!=='menu'?th.bg:'#ff9cc0';
g.fillRect(0,0,LW,LH);
if(scene==='menu'||!th)return;
g.setTransform(dpr*sc,0,0,dpr*sc,Math.round(ox*dpr),Math.round(oy*dpr));
g.imageSmoothingEnabled=true;
drawHud(g,t);
const sh=settings.shake&&shk>0.3?shk*.4:0;
g.translate(bx+(sndRand()-0.5)*sh,by+(sndRand()-0.5)*sh);
g.fillStyle='rgba(0,0,0,.45)';g.fillRect(-5,-3,BW+10,BH+8);
g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-3,-1,BW+6,BH+4);
g.save();g.beginPath();g.rect(0,0,BW,BH);g.clip();g.scale(2,2);
renderBoard(g,t);
g.restore();
g.textAlign='center';g.textBaseline='middle';g.font='bold 20px Jua,monospace';g.lineWidth=5;g.lineJoin='round';
for(let i=0;i<6;i++){const f=FL[i];if(!f.a)continue;g.globalAlpha=Math.min(1,f.t*2.5);const fx=Math.min(BW-50,Math.max(50,f.x));const fy=Math.max(16,f.y);g.strokeStyle='#202040';g.strokeText(f.s,fx,fy);g.fillStyle=f.c;g.fillText(f.s,fx,fy);}
g.globalAlpha=1;
if(phase==='countdown'){
g.textAlign='center';g.textBaseline='middle';
if(cdT>0.4){
g.fillStyle='rgba(0,0,0,'+Math.min(0.6,(1-cdT)*4+0.3)+')';g.fillRect(0,0,BW,BH);
g.font='bold 26px Jua,monospace';g.fillStyle='#000000';g.fillText(MAPS[mapIdx].name,BW/2+2,BH/2-8);
g.fillStyle='#ffffff';g.fillText(MAPS[mapIdx].name,BW/2,BH/2-10);
g.font='bold 17px Jua,monospace';g.fillStyle='#000000';g.fillText(MAPTR[mapIdx].t,BW/2+1,BH/2+27);g.fillStyle='#ffe066';g.fillText(MAPTR[mapIdx].t,BW/2,BH/2+25);
}else{
const k=cdT/0.4;
g.fillStyle='rgba(0,0,0,'+(0.3*k)+')';g.fillRect(0,0,BW,BH);
g.save();
g.translate(BW/2,BH/2);
const sc=1+(1-k)*0.25;
g.scale(sc,sc);
g.font='bold 52px Jua,monospace';
g.fillStyle='#7a1f48';g.fillText('다 적셔!',5,5);
g.fillStyle='#ffd23f';g.fillText('다 적셔!',0,0);
g.restore();
}
}
if(youT>0&&human&&human.alive&&phase!=='ending'){
const pu=Math.floor(gt*5)%2,hx=human.x,hy=human.y,rr=24+pu*4;
g.lineWidth=4;g.strokeStyle='#ffe066';g.strokeRect(hx-rr,hy-rr-4,rr*2,rr*2);
g.strokeStyle='#202040';g.lineWidth=2;g.strokeRect(hx-rr-3,hy-rr-7,rr*2+6,rr*2+6);
const ly=Math.max(14,hy-rr-22),lx=Math.min(BW-28,Math.max(28,hx));
g.font='bold 18px Jua,monospace';g.textAlign='center';g.textBaseline='middle';
g.fillStyle='#202040';g.fillRect(lx-26,ly-11,52,22);
g.fillStyle='#ffe066';g.fillRect(lx-24,ly-9,48,18);
g.fillStyle='#202040';g.fillText('나',lx,ly+1);
}
if(phase==='ending'){
g.textAlign='center';g.textBaseline='middle';
g.font='bold 54px Jua,monospace';
if(mode===1&&monClear&&!timeoutEnd){
g.font='bold 30px Jua,monospace';
g.fillStyle='#7a1f48';g.fillText('CLEAR! 골드를 모으세요!',BW/2+2,38);
g.fillStyle='#ffe066';g.fillText('CLEAR! 골드를 모으세요!',BW/2,36);
}else{
const txt=timeoutEnd?'TIME UP':(mode===1?'GAME OVER':'FINISH!');
g.fillStyle='#7a1f48';g.fillText(txt,BW/2+4,BH/2+4);
g.fillStyle='#ffffff';g.fillText(txt,BW/2,BH/2);
}
}
}
