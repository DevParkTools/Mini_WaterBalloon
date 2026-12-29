'use strict';
let shopTab=0;
function updateGoldUI(){
$('lobGold').textContent='보유 골드 '+settings.gold+'G';
$('btnShop').innerHTML='상점<small>'+settings.gold+'G</small>';
}
function drawShopPrev(cv,tab,id){
const g=cv.getContext('2d');
g.setTransform(2,0,0,2,0,0);
g.imageSmoothingEnabled=true;
g.clearRect(0,0,cv.width,cv.height);
if(tab===0){
g.drawImage(charSpr[selChar+8*(settings.lcol|0)][0][0],0,8,48,56);
g.save();g.scale(2,2);drawHat(g,id,12,4+charTop(selChar)+2);g.restore();
}else if(tab===1){
g.drawImage(balSkin[id][0],2,4,44,48);
}else{
const set=fireSet(id),T=[[20,20,15],[0,20,8],[40,20,4],[20,0,2],[20,40,1]];
for(let k=0;k<T.length;k++)draw(g,set[T[k][2]][0],T[k][0],T[k][1]);
}
}
function renderShop(){
$('shopGold').textContent='보유 골드 '+settings.gold+'G';
const tb=$('shopTab').children;
for(let i=0;i<tb.length;i++)tb[i].classList.toggle('on',i===shopTab);
const list=SHOP[shopTab],eq=settings[SHOPKEY[shopTab]];
let h='';
for(let i=0;i<list.length;i++){
const it=list[i],own=shopOwned(it.id),on=eq===it.id;
h+='<div class="card'+(on?' sel':'')+'" data-shop="'+it.id+'"><canvas width="'+(shopTab===2?120:96)+'" height="'+(shopTab===0?128:(shopTab===2?120:96))+'"></canvas><span>'+it.n+'</span><em>'+(on?'장착 중':(own?'보유 · 장착하기':it.p+'G'))+'</em></div>';
}
$('shopList').innerHTML=h;
const cs=$('shopList').querySelectorAll('canvas');
for(let i=0;i<cs.length;i++)drawShopPrev(cs[i],shopTab,list[i].id);
fitScreens();
}
function shopClick(id){
const list=SHOP[shopTab];
let it=null;
for(let i=0;i<list.length;i++)if(list[i].id===id)it=list[i];
if(!it)return;
const key=SHOPKEY[shopTab];
if(!shopOwned(id)){
if(settings.gold<it.p){$('shopMsg').textContent='골드가 부족해요! 커플을 적셔 모아보세요';Snd.pop();return;}
settings.gold-=it.p;settings.own.push(id);settings[key]=id;
$('shopMsg').textContent=it.n+' 구매 완료!';Snd.item();
}else if(settings[key]===id){settings[key]='';$('shopMsg').textContent=it.n+' 해제';}
else{settings[key]=id;$('shopMsg').textContent=it.n+' 장착!';}
saveSettings();updateGoldUI();renderShop();
}
