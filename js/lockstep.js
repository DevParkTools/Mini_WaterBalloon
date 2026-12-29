'use strict';
const Lock=(()=>{
const M=Math,Q=1e7;
const nat={sin:M.sin,cos:M.cos,tan:M.tan,atan2:M.atan2,hypot:M.hypot,pow:M.pow,exp:M.exp};
const q=v=>M.round(v*Q)/Q;
const fix={sin:x=>q(nat.sin(x)),cos:x=>q(nat.cos(x)),tan:x=>q(nat.tan(x)),atan2:(a,b)=>q(nat.atan2(a,b)),hypot:(a,b)=>q(M.sqrt(a*a+b*b)),pow:(a,b)=>q(nat.pow(a,b)),exp:x=>q(nat.exp(x))};
const realRandom=M.random;
let o=null,m=null,on=false,live=false,delay=6,wantDelay=-1,tick=0,sampled=0,outF=0,acc=0,rtt=0,seedA=0,inside=false,waitAt=0,told=false,pings=null,out=[],inp=[[],[]],hs=new Map(),fixes=0;
function rnd(){
 seedA=(seedA+0x6D2B79F5)|0;
 let t=M.imul(seedA^(seedA>>>15),1|seedA);
 t=(t+M.imul(t^(t>>>7),61|t))^t;
 return((t^(t>>>14))>>>0)/4294967296;
}
function enter(){inside=true;if(o.random!==false)M.random=rnd;for(const k in fix)M[k]=fix[k];}
function exit(){inside=false;M.random=realRandom;for(const k in fix)M[k]=nat[k];}
function run(fn){enter();try{return fn();}finally{exit();}}
function native(fn){
 if(!inside)return fn();
 const r=M.random;
 M.random=realRandom;
 try{return fn();}finally{M.random=r;}
}
function prep(match,opts){
 stop();
 m=match;o=opts;on=true;live=false;delay=6;wantDelay=-1;tick=0;acc=0;rtt=0;waitAt=0;told=false;out=[];inp=[[],[]];hs.clear();mine.clear();asked=false;fixes=0;
 seedA=m.seed|0;
 let n=0;
 const ping=()=>m.send({L:'p',a:performance.now()});
 ping();
 pings=setInterval(()=>{if(++n>8){clearInterval(pings);return;}ping();},220);
}
function start(){
 if(!on)return;
 live=true;
 if(m.host){
  const d=M.max(4,M.min(18,M.ceil((rtt||120)/2/((o.tick||1/60)*1000))+3));
  m.send({L:'b',d});open(d);
 }else if(wantDelay>=0)open(wantDelay);
}
function open(d){
 delay=d;sampled=d;outF=d;
 for(let i=0;i<d;i++){inp[0][i]=o.empty;inp[1][i]=o.empty;}
 wantDelay=d;tick=0;acc=0;ready=true;
}
let ready=false;
function stop(){on=false;live=false;ready=false;clearInterval(pings);}
function recv(d){
 if(!d||d.L===undefined)return false;
 if(!on)return true;
 switch(d.L){
 case 'p':m.send({L:'q',a:d.a});break;
 case 'q':{const r=performance.now()-d.a;rtt=rtt?M.max(rtt*0.8,r):r;break;}
 case 'b':wantDelay=d.d;if(live)open(d.d);break;
 case 'i':{const a=inp[1-m.me];for(let i=0;i<d.d.length;i++)a[d.f+i]=d.d[i];break;}
 case 'h':if(m.host)break;hs.set(d.f,d.h);if(tick>d.f&&mine.has(d.f))check(d.f);break;
 case 'r':{
  if(!m.host||!o.save)break;
  const s=JSON.stringify(o.save()),n=M.ceil(s.length/4000);
  for(let i=0;i<n;i++)m.send({L:'s',f:tick,a:seedA,i,n,s:s.substr(i*4000,4000)});
  break;
 }
 case 's':if(!d.i)parts='';parts+=d.s;if(d.i<d.n-1)break;o.load(JSON.parse(parts));parts='';seedA=d.a;tick=d.f;acc=0;mine.clear();hs.clear();asked=false;break;
 }
 return true;
}
const mine=new Map();
let asked=false,parts='';
function check(f){
 const h=hs.get(f),x=mine.get(f);
 hs.delete(f);mine.delete(f);
 if(h===undefined||x===undefined||h===x)return;
 fixes++;
 if(o.repair)o.repair(h,x);
 else if(o.load&&!asked){asked=true;m.send({L:'r'});}
}
function pump(dt){
 if(!on||!live||!ready)return 0;
 const TK=o.tick||1/60,me=m.me,A=inp[me],B=inp[1-me];
 acc+=dt;
 if(acc>TK*10)acc=TK*10;
 let n=0;
 const lead=B.length-1-tick;
 if(lead>delay+3)acc+=TK*0.5;
 while(acc>=TK&&n<8){
  if(sampled<=tick+delay){const v=o.sample();A[sampled++]=v;out.push(v);}
  if(A[tick]===undefined||B[tick]===undefined){
   if(!waitAt)waitAt=performance.now();
   else if(!told&&performance.now()-waitAt>1200){told=true;o.stall();}
   acc=M.min(acc,TK);
   break;
  }
  waitAt=0;told=false;
  enter();
  try{o.step(inp[0][tick],inp[1][tick],tick);}finally{exit();}
  tick++;acc-=TK;n++;
  if(!on)return n;
  if(tick%(o.every||60)===0){
   const h=o.hash();
   if(m.host)m.send({L:'h',f:tick,h});
   else{mine.set(tick,h);if(hs.has(tick))check(tick);if(mine.size>40)mine.delete(mine.keys().next().value);}
  }
 }
 if(out.length>=3||(out.length&&waitAt)){m.send({L:'i',f:outF,d:out});outF+=out.length;out=[];}
 return n;
}
return{prep,start,stop,recv,pump,run,native,get on(){return on&&live&&ready;},get alpha(){return M.min(1,acc/(o&&o.tick||1/60));},get stats(){return{tick,delay,rtt,fixes,lead:inp[1-(m?m.me:0)].length-tick};}};
})();
