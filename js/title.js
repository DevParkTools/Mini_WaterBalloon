'use strict';
const titleCv=$('titleCv'),tg=titleCv.getContext('2d'),sTitleEl=$('sTitle');
const bigChars=new Image(),bigTint=[];
bigChars.src='img/title-chars.webp?v=6';
function drawBig(ci,fr){
const big=bigChars.complete&&bigChars.naturalWidth>0,col=settings.lcol|0;
if(!big){draw(tg,charSpr[ci+(ci===selChar?8*col:0)][0][fr],0,0);return;}
if(ci!==selChar||!col){tg.drawImage(bigChars,ci*288,fr*336,288,336,0,0,24,28);return;}
const k=ci+'/'+col;
if(bigTint[0]!==k){
const c=mkCv(576,336),q=c.getContext('2d');
q.drawImage(bigChars,ci*288,0,288,336,0,0,288,336);q.drawImage(bigChars,ci*288,336,288,336,288,0,288,336);
bigTint[0]=k;bigTint[1]=hueShift(c,COLSHIFT[col]);
}
tg.drawImage(bigTint[1],fr*288,0,288,336,0,0,24,28);
}
tg.setTransform(2,0,0,2,0,0);
tg.imageSmoothingEnabled=true;
const bgCv=$('titleBg'),bgg=bgCv.getContext('2d');
const BUBS=[];
for(let i=0;i<14;i++)BUBS.push({x:Math.random(),r:5+Math.random()*11,sp:10+Math.random()*16,o:Math.random()*400});
function drawTitleBg(t){
const cw=sTitleEl.clientWidth,ch=sTitleEl.clientHeight;
if(!cw||!ch)return;
const px=Math.max(2,Math.round(Math.min(cw,ch)/170)),q=Math.min(DPQuality.ratio,1.5);
const w=Math.ceil(cw/px),h=Math.ceil(ch/px),pw=Math.round(cw*q),ph=Math.round(ch*q);
if(pw!==bgCv.width||ph!==bgCv.height){bgCv.width=pw;bgCv.height=ph;}
const g=bgg;
g.setTransform(pw/w,0,0,ph/h,0,0);
g.globalAlpha=1;
const gr=g.createLinearGradient(0,0,0,h);
gr.addColorStop(0,'#ffc2d8');gr.addColorStop(0.45,'#ffd6e4');gr.addColorStop(1,'#ffe9c9');
g.fillStyle=gr;g.fillRect(0,0,w,h);
const cx=w/2,cy=h*0.44,RR=Math.max(w,h)*1.2,n=16;
g.fillStyle='rgba(255,255,255,.35)';
for(let i=0;i<n;i++){
const a0=t*0.05+i*TAU/n,a1=a0+TAU/n*0.5;
g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a0)*RR,cy+Math.sin(a0)*RR);g.lineTo(cx+Math.cos(a1)*RR,cy+Math.sin(a1)*RR);g.closePath();g.fill();
}
const rg=g.createRadialGradient(cx,cy,Math.min(w,h)*0.1,cx,cy,Math.max(w,h)*0.7);
rg.addColorStop(0,'rgba(255,255,255,.4)');rg.addColorStop(1,'rgba(255,120,170,.25)');
g.fillStyle=rg;g.fillRect(0,0,w,h);
const WV=[['#ff9cc0',0.74,5,0.07,0.6],['#5bbcff',0.8,4,0.09,-0.8],['#8fd6ff',0.88,3,0.11,1.0]];
for(let k=0;k<WV.length;k++){
const v=WV[k];
g.fillStyle=v[0];
g.beginPath();g.moveTo(0,h);
for(let x=0;x<=w+3;x+=3)g.lineTo(x,h*v[1]+Math.sin(x*v[3]+t*v[4]+k*2)*v[2]);
g.lineTo(w,h);g.fill();
}
for(let i=0;i<BUBS.length;i++){
const b=BUBS[i];
const y=h+b.r-((t*b.sp+b.o)%(h+b.r*2));
const x=b.x*w+Math.sin(t*0.8+i)*3;
g.fillStyle='rgba(120,200,255,.5)';g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1;
g.beginPath();g.arc(x,y,b.r,0,TAU);g.fill();g.stroke();
g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x-b.r*0.4,y-b.r*0.42,b.r*0.16,0,TAU);g.fill();
}
}
const tOth=[0,0,0,0,0,0,0],tOrd=[3,-3,2,-2,1,-1,0];
function drawTitle(t){
drawTitleBg(t);
tg.clearRect(0,0,420,170);
let oi=0;
for(let i=0;i<8;i++)if(i!==selChar)tOth[oi++]=i;
for(let q=0;q<7;q++){
const k=tOrd[q],ci=tOth[k+3],x=210+k*58,bob=Math.sin(t*3+k*1.3);
const s=3.1-Math.abs(k)*0.2,fy=160-Math.abs(k)*5+(bob>0.3?-2:0);
tg.fillStyle='rgba(0,0,0,.25)';tg.fillRect(Math.round(x-10*s),Math.round(fy+1),Math.round(20*s),5);
tg.save();tg.translate(Math.round(x-12*s),Math.round(fy-23*s));tg.scale(s,s);
drawBig(ci,0);
tg.restore();
}
const bob=Math.sin(t*2.6),s=6,fy=166+(bob>0?-4:0);
tg.fillStyle='rgba(0,0,0,.3)';tg.fillRect(210-60,fy+1,120,5);
tg.save();tg.translate(210-12*s,fy-23*s);tg.scale(s,s);
drawBig(selChar,Math.floor(t*4)%3===1?1:0);
if(settings.eqH)drawHat(tg,settings.eqH,12,charTop(selChar)+2);
tg.restore();
const by=Math.round(8+Math.sin(t*3)*5);
tg.save();tg.translate(338,by);tg.scale(3,3);draw(tg,balSpr[0],0,0);tg.restore();
}
