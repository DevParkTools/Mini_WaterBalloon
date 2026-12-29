'use strict';
let cwL=CW,chL=CH,hudH=HUDH,bx=0,by=HUDH,panW=0,PANW=150,LW=800,LH=450,rotated=false,dpr=1,sc=1,ox=0,oy=0,U=18,PV=0,landscape=true,boardBottom=0;
const isTouch=(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window);

function layout(){
const W=window.innerWidth,H=window.innerHeight;
let rot=false;
if(settings.orient==='landscape'&&H>W)rot=true;
if(settings.orient==='portrait'&&W>H)rot=true;
rotated=rot;
LW=rot?H:W;LH=rot?W:H;
stage.style.width=LW+'px';stage.style.height=LH+'px';
stage.style.transformOrigin='0 0';
stage.style.transform=rot?'translate('+W+'px,0) rotate(90deg)':'none';
U=Math.min(LW,LH)/22;
PV=Math.round(LH*0.04);
stage.style.setProperty('--pv',PV+'px');
stage.style.setProperty('--u',U+'px');
landscape=LW>=LH;
stage.classList.toggle('pt',!landscape||LW/LH<1.3);
dpr=Math.min(window.devicePixelRatio||1,2.5);
canvas.width=Math.round(LW*dpr);canvas.height=Math.round(LH*dpr);
canvas.style.width=LW+'px';canvas.style.height=LH+'px';
if(landscape){panW=PANW;hudH=0;bx=2;by=2;cwL=BW+panW+bx*2+6;chL=BH+by*2;sc=Math.min(LW/cwL,(LH-2*PV)/chL);}else{panW=0;hudH=HUDH;bx=0;by=HUDH;cwL=CW;chL=CH;sc=Math.min(LW/CW,(LH-PV*2-U*3.4-Math.max(U*10.5,LH*0.28))/CH);}
{const ps=sc*2*dpr,fl=Math.floor(ps);if(fl>=1&&fl>=ps*0.96)sc=fl/(2*dpr);}
if(landscape){ox=(LW-cwL*sc)/2;oy=(LH-chL*sc)/2;}else{ox=(LW-CW*sc)/2;const ctrlH=Math.max(U*10.5,LH*0.28);oy=Math.max(U*3.4+PV,(LH-ctrlH-CH*sc)/2);}
boardBottom=oy+chL*sc;
const zone=$('joyZone'),bomb=$('btnBomb'),ndl=$('btnNeedle');
if(landscape){
zone.style.left='0px';zone.style.top='0px';zone.style.width=(LW*0.5)+'px';zone.style.height=LH+'px';
bomb.style.width=bomb.style.height=(U*6.8)+'px';
{const mr=(LW-(ox+(bx+BW+6+panW)*sc)),bs=Math.max(Math.min(U*6.8,mr-U*1.2),U*4.8);bomb.style.width=bomb.style.height=bs+'px';bomb.style.right=(U*0.6)+'px';bomb.style.bottom=(U*2.5+PV)+'px';bomb.style.left='auto';bomb.style.top='auto';ndl.style.right=(U*1.2)+'px';ndl.style.bottom=(U*2.5+PV+bs+U*1.2)+'px';}
$('btnPause').style.top=(U*0.6+PV)+'px';ndl.style.left='auto';ndl.style.top='auto';
}else{
const top=Math.min(oy+chL*sc+U*0.3,LH-U*8),rem=LH-PV-top,bs=Math.min(U*7.8,rem*0.82),by0=(rem-bs)/2;
zone.style.left='0px';zone.style.top=top+'px';zone.style.width=(LW*0.62)+'px';zone.style.height=rem+'px';
bomb.style.width=bomb.style.height=bs+'px';
bomb.style.right=(U*1.6)+'px';bomb.style.bottom=(by0+PV)+'px';bomb.style.left='auto';bomb.style.top='auto';
const ns=Math.min(U*3.8,bs*0.5);ndl.style.width=ndl.style.height=ns+'px';
ndl.style.right=(U*1.6+bs+U*0.8)+'px';ndl.style.bottom=(by0+PV)+'px';
$('btnPause').style.top=Math.max(U*0.4+PV,(oy-U*2.8)/2)+'px';ndl.style.left='auto';ndl.style.top='auto';
}
joyIdle();
fitScreens();
}
