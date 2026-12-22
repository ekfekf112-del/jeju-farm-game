/* ===== 메뉴 : Esc 설정 · I 가방 · M 전체 지도 · Q 퀘스트 (한 번에 하나만 열림, 열려 있으면 캐릭터 이동 차단) ===== */
const OVL={};
const menuOpen=()=>qwOpen()||['set','inv','map'].some(k=>OVL[k].style.display==='flex');
function ovlCloseOthers(except){for(const k of['set','inv','map'])if(k!==except)OVL[k].style.display='none';if(except!=='qw'&&qwOpen())qwToggle(false);}
function ovlCloseAll(){ovlCloseOthers('');}
const canMenu=(key)=>!(QD.open||window.__mgActive||dlgOpen||nameOpen||MG.state!=='hub'||window.__frzNoMenu)&&(GAME.phase==='play'||(GAME.phase==='title'&&key==='set'));
function mkOvl(key,inner){const o=el('div','position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(10,6,2,.55);z-index:60;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)');
  o.innerHTML=`<div style="width:min(${key==='map'?'760px':'520px'},calc(var(--gw)*94));max-height:calc(var(--gh)*88);overflow:auto;background:linear-gradient(#5a3a1a,#3a2410);border:3px solid #e8c27a;border-radius:20px;padding:14px 16px;color:#fff7e6;font-family:Malgun Gothic,sans-serif;box-shadow:0 10px 50px rgba(0,0,0,.6)"><div style="display:flex;align-items:center;margin-bottom:8px"><b style="font-size:19px;color:#ffd35a;flex:1">${inner}</b><button class="ovx" style="${'padding:6px 14px;border:0;border-radius:14px;background:#ffd36a;color:#3a2410;font:700 13px Malgun Gothic,sans-serif;cursor:pointer;min-height:36px'}">닫기</button></div><div class="ovb"></div></div>`;
  o.querySelector('.ovx').onclick=()=>menuToggle(key,false);o.addEventListener('mousedown',e=>{if(e.target===o)menuToggle(key,false);});OVL[key]=o;return o.querySelector('.ovb');}
const setB=mkOvl('set','⚙️ 설정'),invB=mkOvl('inv','🎒 가방'),mapB=mkOvl('map','🗺️ 제주 지도');
function menuToggle(key,on){if(key==='qw'){qwToggle(on);return;}const o=OVL[key];if(on===undefined)on=o.style.display!=='flex';
  if(!on){o.style.display='none';return;}if(!canMenu(key))return;ovlCloseOthers(key);o.style.display='flex';({set:renderSet,inv:renderInv,map:renderMap})[key]();}
/* ----- 설정 ----- */
const SBTN=(on)=>`padding:7px 11px;border:0;border-radius:14px;cursor:pointer;font:700 13px Malgun Gothic,sans-serif;min-height:38px;background:${on?'#ffd36a':'rgba(255,224,138,.18)'};color:${on?'#3a2410':'#fff7e6'}`;
function renderSet(){const wl=[['auto','🔄 자동'],['clear','☀️ 맑음'],['cloudy','☁️ 흐림'],['windy','🌬️ 바람'],['rain',ENV.season===3?'🌨️ 눈':'🌧️ 비']];
  const row=(title,btns)=>`<div style="margin:10px 0 4px;color:#e8c27a;font-size:13px">${title}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${btns}</div>`;
  const b=(act,val,label,on)=>`<button data-a="${act}" data-v="${val}" style="${SBTN(on)}">${label}</button>`;
  setB.innerHTML=row('날씨',wl.map(([k,l])=>b('weather',k,l,SET.weather===k)).join(''))
   +row('시간대 (지금 '+(Math.floor(CLK.hour)+'').padStart(2,'0')+'시)',[['7','🌅 아침'],['12','☀️ 낮'],['18','🌇 저녁'],['22','🌙 밤']].map(([h,l])=>b('hour',h,l,false)).join('')+b('flow','x',SET.timeFlow?'⏱ 시간 흐름: 켜짐':'⏸ 시간 멈춤',!SET.timeFlow))
   +row('그래픽 품질 (현재: '+Q_PRESETS[curQuality()].label+')',[['auto','자동'],['low','낮음'],['mid','보통'],['high','높음']].map(([k,l])=>b('quality',k,l,SET.quality===k)).join(''))
   +row('시점 (V 키로 바꿀 수 있어요)',[['auto','자동'],['chase','캐릭터 시점'],['wide','넓은 시점']].map(([k,l])=>b('cam',k,l,(SET.camMode||'auto')===k)).join(''))
   +row('터치 조작 UI (방향키·버튼)',[['auto','자동'],['on','켜기'],['off','끄기']].map(([k,l])=>b('touch',k,l,SET.touch===k)).join(''))
   +row('화면 방향',[['auto','📱 자동'],['land','🔄 가로'],['port','📱 세로']].map(([k,l])=>b('orient',k,l,(SET.orient||'auto')===k)).join(''))
   +row('모바일 이동 방식',[['dpad','⬆ 방향키'],['stick','🕹 조이스틱']].map(([k,l])=>b('pad',k,l,(SET.pad||'dpad')===k)).join(''))
   +row('배경음악',b('bgm','x',SET.bgm!==false?'🎵 켜짐':'🔇 꺼짐',SET.bgm!==false)+[['1','작게'],['2','보통'],['3','크게']].map(([k,l])=>b('vol',k,'🔊 '+l,(SET.bgmVol||2)==k)).join(''))
   +`<div style="margin:12px 0 4px;color:#e8c27a;font-size:13px">닉네임 (이 기기에만 저장)</div><input id="nickIn" maxlength="10" value="${PLAYER.nick||''}" placeholder="닉네임" style="padding:8px 10px;border-radius:10px;border:2px solid #e8c27a;font:14px Malgun Gothic,sans-serif;width:60%;box-sizing:border-box">
   <div style="margin-top:12px;font-size:11.5px;color:#b9a47a">플레이어 ID: ${PLAYER.id}</div>`;
  setB.querySelectorAll('button[data-a]').forEach(x=>{x.onclick=()=>{const a=x.dataset.a,v=x.dataset.v;
    if(a==='weather'){SET.weather=v;ENV.wMode=v;if(v==='auto'){rollWeather();}else{setWeather(v);ENV.wLeft=999;}}
    else if(a==='hour'){CLK.hour=+v;}
    else if(a==='flow'){SET.timeFlow=!SET.timeFlow;ENV.tFreeze=!SET.timeFlow;}
    else if(a==='quality'){SET.quality=v;applyQuality();}
    else if(a==='cam'){SET.camMode=v;}
    else if(a==='touch'){SET.touch=v;applyTouchUI();}
    else if(a==='pad'){SET.pad=v;applyPad();}
    else if(a==='orient'){SET.orient=v;onResize();setTimeout(onResize,200);}
    else if(a==='bgm'){bgmToggle();}
    else if(a==='vol'){SET.bgmVol=+v;try{bgmApply();}catch(e){}}
    saveSettings();renderSet();};});
  const ni=setB.querySelector('#nickIn');ni.onkeydown=e=>e.stopPropagation();ni.onchange=()=>{nickSave(ni.value);toast('닉네임을 저장했어요 😊',1500);};
  ni.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ni.blur();};ni.onkeyup=e=>e.stopPropagation();}
/* ----- 가방 ----- */
function renderInv(){const it=QS.items||{},NAME=typeof ITEM_NAME!=='undefined'?ITEM_NAME:{golden:'🍊 황금 감귤',key:'🗝 현무암 열쇠'};
  const cell=(i,n,q)=>`<div style="background:rgba(0,0,0,.25);border:1px solid rgba(232,194,122,.35);border-radius:12px;padding:8px 10px;display:flex;justify-content:space-between"><span>${i} ${n}</span><b>${q}</b></div>`;
  const rows=[cell('🪙','코인',QS.coins),cell('🌾','기본 먹이',F.feed),...FOOD.filter(f=>QS.food[f.k]>0).map(f=>cell(f.ic,f.n,'×'+QS.food[f.k])),cell('🥬','채소',F.veg),cell('🪣','물',F.water?'있음':'없음')];
  for(const k in it)if(it[k])rows.push(cell(NAME[k]?NAME[k].slice(0,2):'🎁',NAME[k]?NAME[k].slice(3):k,'×'+it[k]));
  invB.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:7px">${rows.join('')}</div>${it.map?'<button id="invMap" style="margin-top:8px;min-height:44px;padding:8px 16px;border:0;border-radius:14px;background:#e0a21a;color:#3a2410;font:800 14px Malgun Gothic,sans-serif">🗺 오래된 지도 펼쳐 보기</button>':''}<div style="margin:12px 0 4px;color:#e8c27a;font-size:13px">🐐 염소 친밀도</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;font-size:13px">${goats.filter(g=>!g.away).map(g=>`<div style="background:rgba(0,0,0,.2);border-radius:10px;padding:5px 9px">${g.n} <span style="color:#ff9aa8">♥${Math.floor(g.bond)}</span></div>`).join('')}</div>`;
  {const mb=invB.querySelector('#invMap');if(mb)mb.onclick=()=>{try{menuToggle('inv',false);}catch(e){}orShowMap();};}}
/* ----- 전체 지도 (클릭하면 그 위치로 이동) ----- */
let bigCtx=null,bigT=0;const DEVQ=/[?&]dev=1/.test(location.search);
function mapLive(dt){if(OVL.map.style.display!=='flex'||!bigCtx)return;bigT+=dt;if(bigT>.2){bigT=0;drawMap(bigCtx,3,bgBig);}}
function renderMap(){mapB.innerHTML='<canvas id="bigmap" style="width:100%;border-radius:10px;cursor:pointer;display:block"></canvas><div style="font-size:12px;color:#e8c27a;margin-top:6px">빨간 점선을 따라가면 목적지예요. 흰 화살표가 내 위치입니다.</div>';
  const c=mapB.querySelector('#bigmap');c.width=MW*3;c.height=MH*3;const x=c.getContext('2d');if(!bgBig)bgBig=makeBg(3);drawMap(x,3,bgBig);bigCtx=x;
  c.onclick=e=>{if(!DEVQ)return;const r=c.getBoundingClientRect(),wx=MX0+(e.clientX-r.left)/r.width*(MX1-MX0),wz=MZ0+(e.clientY-r.top)/r.height*(MZ1-MZ0);if(blocked(wx,wz)){toast('그곳은 갈 수 없는 곳이에요',1600);return;}menuToggle('map',false);goTo(wx,wz,yaw,'📍 지도에서 고른 곳으로 이동했어요!');};}
/* ----- 단축키 / 설정 버튼 ----- */
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();
  if(k==='escape'){e.preventDefault();if(menuOpen())ovlCloseAll();else if(canMenu('set')&&GAME.phase==='play')menuToggle('set',true);}
  else if(!e.repeat&&k==='i')menuToggle('inv');else if(!e.repeat&&k==='m')menuToggle('map');});
{const head=mwrap.firstChild;head.style.cssText+=';display:flex;align-items:center;justify-content:space-between';head.innerHTML='<span>🗺️ 지도</span>';
 const g=document.createElement('button');g.textContent='⚙️';g.title='설정 (Esc)';g.style.cssText='border:0;background:#ffd36a;border-radius:12px;font-size:14px;cursor:pointer;min-width:34px;min-height:28px;padding:0 6px';g.onclick=()=>menuToggle('set');g.onkeydown=e=>e.preventDefault();head.appendChild(g);}
document.getElementById('help').textContent='WASD/방향키 이동 · Shift 달리기 · Space 점프 · E 상호작용 · I 가방 · Q 퀘스트 · M 지도 · Esc 설정 · N 음악 · Z/C 시점 · 휠 줌';
/* 저장된 설정 적용 */
if(SET.weather!=='auto'){ENV.wMode=SET.weather;ENV.weather=SET.weather;ENV.wLeft=999;}
ENV.tFreeze=!SET.timeFlow;
window.__menus={menuToggle,menuOpen,OVL};
