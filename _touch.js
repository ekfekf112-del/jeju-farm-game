/* ===== 모바일 터치 조작 UI + 반응형 레이아웃 + 그래픽 품질 =====
   6단계: 방향키(기본)/조이스틱 선택(SET.pad), 가로 화면에서 안내창은 왼쪽·메뉴 줄은 위로 옮겨 화면 가운데 길 안내가 보이게 함 */
const isCoarse=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&'ontouchstart' in window);
const touchOn=()=>SET.touch==='on'||(SET.touch==='auto'&&isCoarse);
{const st=document.createElement('style');st.textContent=`
:root{--gw:1vw;--gh:1vh;--js:clamp(118px,28vmin,168px);--bs:clamp(64px,17vmin,84px)}
html.rot1 body,html.rot-1 body{position:fixed!important;left:0;top:0;transform-origin:0 0;overflow:hidden;margin:0}
html.rot1 body{transform:rotate(90deg) translateY(-100%)}html.rot-1 body{transform:rotate(-90deg) translateX(-100%)}
#uiTL{left:calc(10px + env(safe-area-inset-left))!important;top:calc(10px + env(safe-area-inset-top))!important}
#rcol{right:calc(10px + env(safe-area-inset-right))!important;top:calc(10px + env(safe-area-inset-top))!important}
#toast{top:calc(64px + env(safe-area-inset-top))!important;max-width:calc(var(--gw)*90);white-space:normal!important;text-align:center}
body.touch #help{display:none}
body.touch #prompt{bottom:calc(92px + env(safe-area-inset-bottom))!important;pointer-events:auto;font-size:15px}
html.narrow #uiTL{min-width:0!important;max-width:calc(var(--gw)*46);font-size:11px!important;padding:6px 9px!important}html.narrow #rcol{width:calc(var(--gw)*36)!important;min-width:128px;max-width:190px}html.narrow #qhud{font-size:11.5px!important;padding:6px 9px!important}
html.land{--bs:54px;--js:112px}html.land .tbtn b{font-size:20px}html.land .tbtn{font-size:10px}html.land #rcol{width:146px!important;min-width:0!important;gap:5px!important}html.land #mwrap>div:last-child{display:none}html.land #uiTL{font-size:10.5px!important}html.land body.touch #qhud{position:fixed!important;bottom:auto!important;right:auto!important;height:auto!important;left:calc(10px + env(safe-area-inset-left))!important;transform:none;top:var(--qtop,112px)!important;width:min(300px,calc(var(--gw)*35))!important;max-height:var(--qmax,130px);overflow:auto;font-size:11px!important;line-height:1.45!important}html.land body.touch #qhud .qh-red,html.land body.touch #qhud .qh-q,html.land body.touch #qhud .qh-hint,html.land body.touch #qhud .qh-place,html.land body.touch #qhud .qh-br{display:none}html.land body.touch #qhud .qh-dist{margin-left:6px}html.land body.touch #qhud #qguide,html.land body.touch #qhud .qh-loc{display:none}html.land body.touch #qhud button{min-height:30px!important;font-size:11.5px!important}html.land body.touch .tbar{top:calc(8px + env(safe-area-inset-top));bottom:auto;gap:6px}html.land body.touch .tmenu{padding:5px 10px;font-size:12.5px;min-height:38px}
.tbtn{position:absolute;pointer-events:auto;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;background:rgba(40,28,16,.55);border:2px solid rgba(255,224,138,.85);color:#fff7e6;font:700 12px Malgun Gothic,sans-serif;text-shadow:0 1px 3px #000;-webkit-user-select:none;user-select:none}
.tbtn b{font-size:24px;line-height:1}.tbtn.on{background:rgba(255,211,90,.55)}
.dpad{position:absolute;left:calc(18px + env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom));width:calc(var(--js) * 1.12);height:calc(var(--js) * 1.12);pointer-events:auto;touch-action:none;display:grid;grid-template:1fr 1fr 1fr/1fr 1fr 1fr;gap:3px}
.dpad i{font-style:normal;display:flex;align-items:center;justify-content:center;border-radius:14px;background:rgba(40,28,16,.6);border:2px solid rgba(255,224,138,.85);color:#fff7e6;font-size:22px;text-shadow:0 1px 3px #000;pointer-events:none}
.dpad i.on{background:rgba(255,211,90,.7);color:#3a2410}.dpad .c{background:rgba(40,28,16,.25);border-color:rgba(255,224,138,.35);border-radius:50%}
.tbar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:8px;pointer-events:none;white-space:nowrap}
html.port .tbar{bottom:calc(var(--js) + 40px + env(safe-area-inset-bottom))}html.port body.touch #prompt{bottom:calc(var(--js) + 96px + env(safe-area-inset-bottom))!important}
html.port body.touch #qhud{position:fixed!important;left:calc(10px + env(safe-area-inset-left))!important;right:calc(10px + env(safe-area-inset-right))!important;width:auto!important;bottom:auto!important;height:auto!important;transform:none;top:var(--qtop,250px)!important;max-height:var(--qmax,150px);overflow:auto;font-size:12px!important;line-height:1.45!important;padding:7px 10px!important}
html.port body.touch #qhud .qh-red,html.port body.touch #qhud .qh-q,html.port body.touch #qhud .qh-hint,html.port body.touch #qhud .qh-place,html.port body.touch #qhud .qh-br,html.port body.touch #qhud #qguide,html.port body.touch #qhud .qh-loc{display:none}
html.port body.touch #qhud button{min-height:34px!important;font-size:12px!important}
html.land body.touch .tbar{left:var(--tbx,50%);gap:4px}html.land body.touch .tmenu{padding:5px 8px;font-size:12px}
html.port body.touch #mgHint{bottom:calc(var(--js) * 1.12 + 40px + env(safe-area-inset-bottom))!important;width:max-content;max-width:88%;text-align:center}
html.port body.touch #orcBtn{bottom:calc(var(--js) * 1.12 + 100px + env(safe-area-inset-bottom))!important}
html.land body.touch #mgBox{left:calc(12px + env(safe-area-inset-left))!important;top:10px!important;transform:none!important;min-width:0!important;padding:6px 14px!important;text-align:left!important}html.land body.touch.mg #toast{top:calc(12px + env(safe-area-inset-top))!important}
html.port #mgBox{min-width:0!important;width:86%}
html.port body.touch .tbar{left:8px;right:8px;transform:none;flex-wrap:wrap;justify-content:center;gap:5px;white-space:normal;bottom:calc(var(--js) * 1.12 + 34px + env(safe-area-inset-bottom))}
html.port body.touch .tmenu{padding:5px 9px;font-size:12px;min-height:40px}
html.port body.touch #prompt{bottom:calc(var(--js) * 1.12 + 140px + env(safe-area-inset-bottom))!important}
html.port #gbar{bottom:calc(var(--js) * 1.12 + 136px + env(safe-area-inset-bottom))!important}
.tmenu{white-space:nowrap;pointer-events:auto;touch-action:manipulation;padding:9px 13px;border-radius:22px;background:rgba(40,28,16,.78);border:2px solid #e8c27a;color:#fff7e6;font:700 14px Malgun Gothic,sans-serif;min-height:44px}
`;document.head.appendChild(st);}
uiTL.id='uiTL';rcol.id='rcol';mwrap.id='mwrap';qhud.id='qhud';mgBox.id='mgBox';mgHint.id='mgHint';
/* ----- DOM ----- */
const tui=el('div','position:fixed;inset:0;pointer-events:none;z-index:25;display:none;touch-action:none;-webkit-user-select:none;user-select:none');
const JS='var(--js)',BS='var(--bs)',GAP='14px';
const jbase=document.createElement('div');jbase.style.cssText=`position:absolute;left:calc(22px + env(safe-area-inset-left));bottom:calc(24px + env(safe-area-inset-bottom));width:${JS};height:${JS};border-radius:50%;background:rgba(40,28,16,.35);border:2px solid rgba(255,224,138,.6);pointer-events:auto;touch-action:none`;
const jknob=document.createElement('div');jknob.style.cssText='position:absolute;left:50%;top:50%;width:42%;height:42%;border-radius:50%;background:rgba(255,224,138,.65);border:2px solid rgba(255,255,255,.7);transform:translate(-50%,-50%);pointer-events:none';jbase.appendChild(jknob);tui.appendChild(jbase);
/* ----- 방향키 (상하좌우 화살표). 버튼 사이를 손가락으로 밀면 대각선 이동도 됨 ----- */
const dpad=document.createElement('div');dpad.className='dpad';
dpad.innerHTML=['','▲','','◀','','▶','','▼',''].map((t,i)=>`<i class="${t?'':(i===4?'c':'')}" data-i="${i}" style="${t||i===4?'':'visibility:hidden'}">${t}</i>`).join('');tui.appendChild(dpad);
const DK=[...dpad.children];let did=null;
function dmove(e){const r=locRect(dpad),dx=ptrX(e)-(r.left+r.width/2),dy=ptrY(e)-(r.top+r.height/2);
  let sx=0,sz=0;if(Math.hypot(dx,dy)>r.width*.12){const o=Math.round(Math.atan2(dy,dx)/(Math.PI/4));sx=Math.round(Math.cos(o*Math.PI/4));sz=Math.round(Math.sin(o*Math.PI/4));}
  TOUCH.sx=sx;TOUCH.sz=sz;DK[1].classList.toggle('on',sz<0);DK[7].classList.toggle('on',sz>0);DK[3].classList.toggle('on',sx<0);DK[5].classList.toggle('on',sx>0);}
function dend(e){if(e&&e.pointerId!==did)return;did=null;TOUCH.sx=TOUCH.sz=0;DK.forEach(k=>k.classList.remove('on'));}
dpad.addEventListener('pointerdown',e=>{if(did!==null)return;did=e.pointerId;try{dpad.setPointerCapture(e.pointerId);}catch(_){}dmove(e);e.preventDefault();});
dpad.addEventListener('pointermove',e=>{if(e.pointerId===did)dmove(e);});
for(const ev of['pointerup','pointercancel','lostpointercapture'])dpad.addEventListener(ev,dend);
function applyPad(){const d=SET.pad!=='stick';dpad.style.display=d?'grid':'none';jbase.style.display=d?'none':'block';dend();jend();}
let jid=null;
function jmove(e){const r=locRect(jbase),cx=r.left+r.width/2,cy=r.top+r.height/2,max=r.width/2*.8;let dx=ptrX(e)-cx,dy=ptrY(e)-cy;const d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d;}
  jknob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;const m=Math.hypot(dx,dy),dead=max*.14;if(m<dead){TOUCH.sx=TOUCH.sz=0;}else{const k=(m-dead)/(max-dead)/m;TOUCH.sx=dx*k;TOUCH.sz=dy*k;}}
function jend(e){if(e&&e.pointerId!==jid)return;jid=null;TOUCH.sx=TOUCH.sz=0;jknob.style.transform='translate(-50%,-50%)';}
jbase.addEventListener('pointerdown',e=>{if(jid!==null)return;jid=e.pointerId;try{jbase.setPointerCapture(e.pointerId);}catch(_){}jmove(e);e.preventDefault();});
jbase.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e);});
for(const ev of['pointerup','pointercancel','lostpointercapture'])jbase.addEventListener(ev,jend);
const sendKey=k=>{dispatchEvent(new KeyboardEvent('keydown',{key:k}));dispatchEvent(new KeyboardEvent('keyup',{key:k}));};
function mkBtn(label,icon,pos,size,down,up){const b=document.createElement('div');b.className='tbtn';b.style.cssText=`${pos};width:${size};height:${size}`;b.innerHTML=`<b>${icon}</b><span>${label}</span>`;let pid=null;
  b.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('on');down&&down();e.preventDefault();});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;b.classList.remove('on');up&&up();};for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,end);
  b._reset=()=>{pid=null;b.classList.remove('on');up&&up();};tui.appendChild(b);return b;}
const R0=`right:calc(20px + env(safe-area-inset-right))`,B0=`calc(26px + env(safe-area-inset-bottom))`;
const bE=mkBtn('상호작용','✋',`${R0};bottom:${B0}`,BS,()=>sendKey('e'));
const bJ=mkBtn('점프','⤒',`right:calc(20px + env(safe-area-inset-right));bottom:calc(${B0} + ${BS} + ${GAP})`,BS,()=>{TOUCH.jump=true;},()=>{TOUCH.jump=false;});
const bR=mkBtn('달리기','🏃',`right:calc(20px + env(safe-area-inset-right) + ${BS} + ${GAP});bottom:${B0}`,BS,()=>{TOUCH.run=!TOUCH.run;bR.style.outline=TOUCH.run?'4px solid #ffd35a':'none';bR.style.filter=TOUCH.run?'brightness(1.3)':'';});
window.__touchAct=on=>{bE.style.opacity=on?1:.38;bE.style.filter=on?'drop-shadow(0 0 10px #ffd35a)':'grayscale(.9)';};
window.__runSync=()=>{bR.style.outline=TOUCH.run?'4px solid #ffd35a':'none';bR.style.filter=TOUCH.run?'brightness(1.3)':'';};
const bF=mkBtn('먹이','🌾',`right:calc(20px + env(safe-area-inset-right) + ${BS} + ${GAP});bottom:calc(${B0} + ${BS} + ${GAP})`,`calc(${BS} * .8)`,()=>sendKey('f'));
bF.style.opacity='.9';bF.style.display='none';   // 7단계: 염소 곁에서 뜨는 행동 버튼으로 대신함
const tbar=document.createElement('div');tbar.className='tbar';
for(const[t,fn]of[['🗺️ 지도',()=>menuToggle('map')],['📜 퀘스트',()=>menuToggle('qw')],['🎥 시점',()=>cycleCam()],['🎒 가방',()=>menuToggle('inv')],['🎵',()=>{try{bgmToggle();}catch(e){}}],['🔄 가로로',()=>orientToggle()]]){const b=document.createElement('button');b.className='tmenu';b.textContent=t;b.onclick=fn;if(t==='🎵'){b.id='tMusic';b.setAttribute('aria-label','배경음악 켜기/끄기');}if(t==='🔄 가로로')b.classList.add('orientBtn');tbar.appendChild(b);}tui.appendChild(tbar);
window.__touchReset=()=>{jend();dend();bE._reset();bJ._reset();bR._reset();bF._reset();};
document.getElementById('prompt').addEventListener('pointerdown',e=>{if(touchOn()){e.preventDefault();sendKey('e');}});
qdbox.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(touchOn())sendKey('e');});
/* ----- 켜기/끄기 + 화면 회전 대응 ----- */
function applyTouchUI(){const on=touchOn();tui.style.display=on&&GAME.phase==='play'?'block':'none';document.body.classList.toggle('touch',on);if(!on||GAME.phase!=='play')window.__touchReset();}
function applyOrient(){const m=SET.orient||'auto',pt=innerHeight>innerWidth;ROT=m==='land'&&pt?1:m==='port'&&!pt?-1:0;
  const H=document.documentElement;H.classList.toggle('rot1',ROT===1);H.classList.toggle('rot-1',ROT===-1);
  if(ROT){document.body.style.width=innerHeight+'px';document.body.style.height=innerWidth+'px';}else{document.body.style.width='';document.body.style.height='';}
  /* vw/vh 는 화면을 돌려도 안 바뀌므로 게임 기준 1% 크기를 따로 둠 */
  if(ROT){H.style.setProperty('--gw',VW()/100+'px');H.style.setProperty('--gh',VH()/100+'px');}else{H.style.removeProperty('--gw');H.style.removeProperty('--gh');}
  const w=VW(),h=VH();H.classList.toggle('land',w>h&&h<=480);H.classList.toggle('port',h>w);H.classList.toggle('narrow',w<=700);
  for(const ob of document.querySelectorAll('.orientBtn'))ob.textContent=w>h?'📱 세로로':'🔄 가로로';}
function orientToggle(){const land=VW()>VH(),pt=innerHeight>innerWidth;const want=land?'port':'land';SET.orient=(want==='land'&&!pt)||(want==='port'&&pt)?'auto':want;saveSettings();onResize();setTimeout(onResize,200);
  try{toast(VW()>VH()?'🔄 가로 화면으로 바꿨어요':'📱 세로 화면으로 바꿨어요',1600);}catch(e){}try{if(typeof renderSet==='function'&&document.getElementById('setBox'))renderSet();}catch(e){}}
function onResize(){applyOrient();camera.fov=VW()<VH()?62:50;camera.aspect=VW()/VH();camera.updateProjectionMatrix();renderer.setSize(VW(),VH());try{layoutHud();}catch(e){}}
addEventListener('resize',onResize);addEventListener('orientationchange',()=>setTimeout(onResize,250));
/* ----- 그래픽 품질 (조작/규칙은 동일, 해상도·그림자·시야 거리만 조정) ----- */
const Q_PRESETS={low:{pr:1,shadow:512,fog:[90,330],label:'낮음'},mid:{pr:1.5,shadow:1024,fog:[130,480],label:'보통'},high:{pr:2,shadow:2048,fog:[150,580],label:'높음'}};
const autoQuality=()=>isCoarse?(Math.min(innerWidth,innerHeight)<520?'low':'mid'):'high';
const curQuality=()=>SET.quality==='auto'?autoQuality():SET.quality;
function applyQuality(){const q=Q_PRESETS[curQuality()];renderer.setPixelRatio(Math.min(devicePixelRatio,q.pr));renderer.setSize(VW(),VH());
  if(sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  scene.fog.near=q.fog[0];scene.fog.far=q.fog[1];}
function layoutHud(){try{if(document.documentElement.classList.contains('port')){const top=Math.round(Math.max(locRect(uiTL).bottom,locRect(rcol).bottom)+8),tb=locRect(tbar).top;
    document.documentElement.style.setProperty('--qtop',top+'px');document.documentElement.style.setProperty('--qmax',Math.max(80,Math.min(170,tb-top-120))+'px');return;}
  if(document.documentElement.classList.contains('land')){const a=locRect(uiTL).right,b=locRect(rcol).left;document.documentElement.style.setProperty('--tbx',Math.round((a+b)/2)+'px');}
  const r=locRect(uiTL),top=Math.round(r.bottom+6),padTop=locRect(dpad.style.display==='none'?jbase:dpad).top-4;
  document.documentElement.style.setProperty('--qtop',top+'px');document.documentElement.style.setProperty('--qmax',Math.max(70,padTop-top-6)+'px');}catch(e){}}
setInterval(()=>{if(document.body.classList.contains('touch'))layoutHud();},700);addEventListener('resize',()=>setTimeout(layoutHud,300));
applyQuality();applyPad();applyTouchUI();onResize();layoutHud();
window.__touch={applyOrient,orientToggle,onResize,tui,applyTouchUI,applyQuality,curQuality,jbase,bE,bJ,bR,dpad,applyPad,layoutHud};
