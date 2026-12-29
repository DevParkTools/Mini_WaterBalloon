'use strict';
function buildFloor(mi){
const th=MAPS[mi].th,c=hiCv(BUFW,BUFH),g=c.getContext('2d');
const tile=[art('f'+mi+'_0'),art('f'+mi+'_1')];
const road=th.road?[art('rd0_0'),art('rd1_0')]:null,cross=th.road?[art('rd0_1'),art('rd1_1')]:null;
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
const px=x*20,py=y*20,odd=(x+y)&1;
if(road&&x>=6&&x<=8){
const edge=y===0||y===ROWS-1;
draw(g,(edge?cross:road)[odd],px,py);
if(x===7&&!edge){R(g,'#f2f4f8',px+9,py+2,2,6);R(g,'#f2f4f8',px+9,py+12,2,6);}
continue;
}
draw(g,tile[odd],px,py);
}
return c;
}
function buildGrid(mi){
const th=MAPS[mi].th,c=hiCv(BUFW,BUFH),g=c.getContext('2d');
const col=th.deco==='star'?'rgba(255,255,255,.14)':'rgba(0,0,0,.12)';
for(let y=0;y<ROWS;y++)R(g,col,0,y*20,BUFW,1);
for(let x=0;x<COLS;x++)R(g,col,x*20,0,1,BUFH);
R(g,col,0,BUFH-1,BUFW,1);
R(g,col,BUFW-1,0,1,BUFH);
return c;
}
const COLSHIFT=[0,90,180,270],COLHEX=['#ffffff','#7dff7d','#7fd4ff','#ff9fe0'];
function hueShift(src,deg){
const c=mkCv(src.width,src.height),g=c.getContext('2d');
g.drawImage(src,0,0);
const im=g.getImageData(0,0,c.width,c.height),d=im.data;
for(let i=0;i<d.length;i+=4){
if(d[i+3]===0)continue;
const r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255;
const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),l=(mx+mn)/2,df=mx-mn;
if(df<0.12)continue;
const sa=l>0.5?df/(2-mx-mn):df/(mx+mn);
let h;
if(mx===r)h=((gg-b)/df+(gg<b?6:0))*60;else if(mx===gg)h=((b-r)/df+2)*60;else h=((r-gg)/df+4)*60;
if(h>=8&&h<=45&&l>0.55)continue;
h=(h+deg)%360;
const q=l<0.5?l*(1+sa):l+sa-l*sa,p2=2*l-q;
const f=t=>{if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p2+(q-p2)*6*t;if(t<0.5)return q;if(t<2/3)return p2+(q-p2)*(2/3-t)*6;return p2};
const hh=h/360;
d[i]=Math.round(f(hh+1/3)*255);d[i+1]=Math.round(f(hh)*255);d[i+2]=Math.round(f(hh-1/3)*255);
}
g.putImageData(im,0,0);
return c;
}
function buildSprites(){
for(let ci=0;ci<CHARS.length;ci++){
charSpr[ci]=[];
for(let d=0;d<4;d++){charSpr[ci][d]=[];for(let f=0;f<3;f++)charSpr[ci][d][f]=art('c'+ci+'_'+d+'_'+f);}
}
for(let v=1;v<4;v++)for(let ci=0;ci<CHARS.length;ci++){
charSpr[ci+8*v]=[];
for(let d=0;d<4;d++){charSpr[ci+8*v][d]=[];for(let f=0;f<3;f++)charSpr[ci+8*v][d][f]=hueShift(charSpr[ci][d][f],COLSHIFT[v]);}
}
for(let t=0;t<3;t++)monSprC[t]=[art('m'+t+'_0'),art('m'+t+'_1')];
bossSprC[0]=art('b0');bossSprC[1]=art('b1');
bubSpr[0]=art('bu0');bubSpr[1]=art('bu1');
for(let k=0;k<4;k++)balSpr[k]=art('bl'+k);
buildBalSkins();
for(let k=0;k<11;k++)itemSpr[k]=art('it'+k);
for(let k=0;k<3;k++)mountSpr[k]=[0,1,2,3].map(d=>art('mt'+k+'_'+d));
shieldSpr=art('sh');airSpr=art('air');rockSpr=art('rock');sandSprC=art('sand');barrelSprC=art('barrel');
planeSpr[0]=art('pl0');planeSpr[1]=art('pl1');
for(let b=0;b<2;b++)for(let i=0;i<6;i++)coinSpr[b][i]=art('co'+b+'_'+i);
for(let i=0;i<6;i++)hatSpr['h'+(i+1)]=art('hat'+i);
for(let m=0;m<16;m++)waterSpr[m]=[art('w'+m+'_0'),art('w'+m+'_1')];
const pine=art('so_pine'),bush=art('so_bush'),house=[art('so_house0'),art('so_house1'),art('so_house2')];
const br=[0,1,2,3,4].map(i=>art('br'+i));
for(let mi=0;mi<MAPS.length;mi++){
const th=MAPS[mi].th;
let solids;
if(th.sk==='tree')solids=[pine,bush,house[0],pine,house[1],bush,house[2],pine];
else{
const own=art('so'+mi);
solids=th.sk==='rock'&&th.deco==='sand'?[own,house[1],own,house[0],bush]:[own];
}
themeSpr[mi]={crates:[art('cr'+mi+'_0'),br[0],br[1],br[2],br[th.cs===2?4:3]],mov:art('cr'+mi+'_1'),solids};
}
}

const fireTint={};
function fireSet(id){
if(!id)return waterSpr;
if(fireTint[id])return fireTint[id];
const col=FIREPAL[id][0];
return fireTint[id]=waterSpr.map(a=>a.map(src=>{
const c=mkCv(src.width,src.height),g=c.getContext('2d');
g.drawImage(src,0,0);
g.globalCompositeOperation='color';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);
g.globalCompositeOperation='destination-in';g.drawImage(src,0,0);
return c;
}));
}
function drawCoin(g,cx,cy,t,big){
const sz=big?14:13;
R(g,'rgba(0,0,0,0.22)',cx-(big?5:3),cy+(big?6:4),big?10:6,2);
g.drawImage(coinSpr[big?1:0][Math.floor(t*10)%6],cx-sz/2-1,cy-sz/2-1,sz+2,sz+2);
}
const balSkin={};
function buildBalSkins(){
for(const id in BALTINT){
const arr=[];
for(let k=0;k<4;k++){
const src=balSpr[k],c=mkCv(src.width,src.height),g=c.getContext('2d');
g.drawImage(src,0,0);
g.globalCompositeOperation='source-atop';
g.globalAlpha=k>=2?0.35:0.6;g.fillStyle=BALTINT[id];g.fillRect(0,0,c.width,c.height);
arr.push(c);
}
balSkin[id]=arr;
}
}
function drawHat(g,id,x,y){
if(hatSpr[id])draw(g,hatSpr[id],x-10,y-10);
}
const charTopC=[];
function charTop(ch){
if(charTopC[ch]!==undefined)return charTopC[ch];
const c=charSpr[ch][0][0],d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
let top=0;
outer:for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){top=y;break outer;}
charTopC[ch]=top/K;
return top/K;
}
