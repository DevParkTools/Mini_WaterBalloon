'use strict';
const CHARS=[
{name:'모솔이',c:'#e08a3a',d:'#a8651f',st:[1,6,1,7,0,6]},
{name:'차임이',c:'#4a7fd0',d:'#2b53a0',st:[1,5,1,8,0,5]},
{name:'썸탄이',c:'#8a5cf0',d:'#5a34b8',st:[1,5,2,8,0,5]},
{name:'군인이',c:'#aebccb',d:'#7a8a9c',st:[2,7,1,5,0,5]},
{name:'까임이',c:'#3a4252',d:'#1b2029',st:[1,5,1,6,1,8]},
{name:'짝사랑',c:'#f4f4f0',d:'#c4c4bc',st:[1,7,1,6,0,5]},
{name:'돌싱이',c:'#4cd3e0',d:'#2a9ca8',st:[1,6,1,7,0,7]},
{name:'혼영이',c:'#ff7ac8',d:'#cc4f9b',st:[2,6,1,6,0,6]}];
const MAPS=[
{name:'벚꽃 산책길',music:0,th:{road:1,bg:'#1c4d2c',fa:'#b8f080',fb:'#a6e46a',deco:'grass',cs:0,cTop:'#ffc46b',cSide:'#d98a2b',cLine:'#7b4e1c',sk:'tree',sA:'#38a85a',sB:'#1f7338',sC:'#7a4a22'},
q:["__.c.c__","_#.#.#._",".c.c.c.c",".#.#.#.#",".c.c.c.c","_#.#.#.#","_.c.c.c."]},
{name:'해수욕장',music:1,th:{bg:'#7a5224',fa:'#ffeab5',fb:'#f8dd9f',deco:'sand',cs:0,cTop:'#ffb25e',cSide:'#d6782a',cLine:'#6b3f15',sk:'rock',sA:'#c79a68',sB:'#8f6740',sC:'#e3c294'},
q:["__..c.__","_.##.c._",".c#..c..","c..m.#.c",".##.c...","_.c..##.","_.c.c.c."]},
{name:'스케이트장',music:2,th:{bg:'#1a4670',fa:'#dff5ff',fb:'#cdeefc',deco:'ice',cs:2,cTop:'#bfe9ff',cSide:'#7fc4ee',cLine:'#ffffff',sk:'crystal',sA:'#7ad0ff',sB:'#3a97d6',sC:'#e8fbff'},
q:["__.m.m__","_m#.m#._",".m...m..","#.m#.m.#",".m...m..","_.#.m.#.","_.m.#.m."]},
{name:'한강 유람선',music:3,th:{bg:'#12335a',fa:'#c99a60',fb:'#bf8e55',deco:'deck',cs:3,cTop:'#b5733a',cSide:'#7d4a22',cLine:'#4b2b10',sk:'rock',sA:'#7a5636',sB:'#4a321e',sC:'#9a7650'},
q:["__c.c.__","_..c....","##.##.##",".c.c.c.c","##.##.#.","..c.c.c.","_.c...c."]},
{name:'놀이공원',music:4,th:{bg:'#42256b',fa:'#ffeef5',fb:'#ffe0ee',deco:'toy',cs:1,cTop:'#ff6fa8',cSide:'#d6407f',cLine:'#ffe066',sk:'toy',sA:'#46b6ff',sB:'#2a85d6',sC:'#ffd23f'},
q:["__.c.c__","_.#.#.._",".c.c.c#.",".#.....c","..c##.c.","_#.c.c.#","_..c#c.."]},
{name:'별빛 전망대',music:5,th:{bg:'#0e1a16',fa:'#5d7064',fb:'#52655a',deco:'star',cs:0,cTop:'#8a7f6a',cSide:'#5e553f',cLine:'#3a3326',sk:'tomb',sA:'#aab4b8',sB:'#707c80',sC:'#e1e8ea'},
q:["__c.c.__","_.#.c.#_",".c..c.c.",".#c...#c","c.c.##..","_.#.c.c.","_.c.m.c."]},
{name:'동굴 카페',music:16,th:{bg:'#241a12',fa:'#9a8670',fb:'#8c7860',deco:'sand',cs:0,cTop:'#d4a560',cSide:'#94602f',cLine:'#4a2e14',sk:'crystal',sA:'#ffb347',sB:'#c46a1a',sC:'#fff0c0'},
q:["__.c.c__","_#.#..c.",".c.m.#c.","c..#c...",".#c...#.","_.c.#.c.","_.c.c.c."]},
{name:'계곡 캠핑장',music:17,th:{bg:'#10301a',fa:'#86c960',fb:'#78bb52',deco:'grass',cs:0,cTop:'#d9b064',cSide:'#9a6a30',cLine:'#4d3416',sk:'rock',sA:'#7aa85e',sB:'#476e34',sC:'#b4dc94'},
q:["__c.c.__","_.#.c.#.","c.c.#.c.",".#.#..c.",".c.#c.#.","_.c.c.c.","_#.c..c."]},
{name:'프러포즈 현장',music:7,th:{bg:'#2a1744',fa:'#e6d8ff',fb:'#d8c6f8',deco:'star',cs:1,cTop:'#ff8ac0',cSide:'#cf4f8f',cLine:'#ffe066',sk:'crystal',sA:'#b58cff',sB:'#7a4fd0',sC:'#f3e8ff'},
q:["--------","-------c","---#----","----c---","-c----#-","---#----","-------c"]}];
const NMAPS=8,BOSSMAP=8;

const MAPTR=[
{tr:'road',t:'가운데 산책로에서는 눈물 나게 빨라져요'},
{tr:'sand',t:'하트 모래 그림을 밟으면 발이 빠져요'},
{tr:'ice',t:'얼음 바닥! 손잡아 줄 사람이 없어 미끄러져요'},
{tr:'barrel',t:'이벤트용 폭죽 상자! 부서지면 터져요'},
{tr:'belt',t:'무빙워크가 커플석 쪽으로 밀어요'},
{tr:'night',t:'분위기 잡느라 불을 꺼 놨어요! 주변만 보여요'},
{tr:'rock',t:'천장에서 돌이 떨어져요! 붉은 표시를 피하세요'},
{tr:'river',t:'계곡물이 솔로만 밀어내요!'},
{tr:'none',t:'천년의 커플 등장! 애정 행각을 피하세요'}];
