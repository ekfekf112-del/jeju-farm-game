/* ===== 모바일 터치 조작 UI + 반응형 레이아웃 + 그래픽 품질 ===== */
const isCoarse=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&'ontouchstart' in window);
const touchOn=()=>SET.touch==='on'||(SET.touch==='auto'&&isCoarse);
{const st=document.createElement('style');st.textContent=`
:root{--js:clamp(118px,28vmin,168px);--bs:clamp(64px,17vmin,84px)}
#uiTL{left:calc(10px + env(safe-area-inset-left))!important;top:calc(10px + env(safe-area-inset-top))!important}
#rcol{right:calc(10px + env(safe-area-inset-right))!important;top:calc(10px + env(safe-area-inset-top))!important}
#toast{top:calc(64px + env(safe-area-inset-top))!important;max-width:90vw;white-space:normal!important;text-align:center}
body.touch #help{display:none}
body.touch #prompt{bottom:calc(92px + env(safe-area-inset-bottom))!important;pointer-events:auto;font-size:15px}
@media (max-width:700px){#uiTL{min-width:0!important;max-width:46vw;font-size:11px!important;padding:6px 9px!important}#rcol{width:36vw!important;min-width:128px;max-width:190px}#qhud{font-size:11.5px!important;padding:6px 9px!important}}
@media (max-height:480px){:root{--bs:54px;--js:112px}.tbtn b{font-size:20px}.tbtn{font-size:10px}#rcol{width:146px!important;min-width:0!important;gap:5px!important}#mwrap>div:last-child{display:none}#uiTL{font-size:10.5px!important}#qhud div:nth-child(3),#qhud div:nth-child(4){display:none}#qhud{position:fixed!important;bottom:auto!important;right:auto!important;height:auto!important;left:50%!important;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top))!important;width:min(330px,34vw)!important}}
.tbtn{position:absolute;pointer-events:auto;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;background:rgba(40,28,16,.55);border:2px solid rgba(255,224,138,.85);color:#fff7e6;font:700 12px Malgun Gothic,sans-serif;text-shadow:0 1px 3px #000;-webkit-user-select:none;user-select:none}
.tbtn b{font-size:24px;line-height:1}.tbtn.on{background:rgba(255,211,90,.55)}
.tbar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:8px;pointer-events:none;white-space:nowrap}
@media (orientation:portrait){.tbar{bottom:calc(var(--js) + 40px + env(safe-area-inset-bottom))}body.touch #prompt{bottom:calc(var(--js) + 96px + env(safe-area-inset-bottom))!important}}
.tmenu{white-space:nowrap;pointer-events:auto;touch-action:manipulation;padding:9px 13px;border-radius:22px;background:rgba(40,28,16,.78);border:2px solid #e8c27a;color:#fff7e6;font:700 14px Malgun Gothic,sans-serif;min-height:44px}
`;document.head.appendChild(st);}
uiTL.id='uiTL';rcol.id='rcol';mwrap.id='mwrap';qhud.id='qhud';
/* ----- DOM ----- */
const tui=el('div','position:fixed;inset:0;pointer-events:none;z-index:25;display:none;touch-action:none;-webkit-user-select:none;user-select:none');
const JS='var(--js)',BS='var(--bs)',GAP='14px';
const jbase=document.createElement('div');jbase.style.cssText=`position:absolute;left:calc(22px + env(safe-area-inset-left));bottom:calc(24px + env(safe-area-inset-bottom));width:${JS};height:${JS};border-radius:50%;background:rgba(40,28,16,.35);border:2px solid rgba(255,224,138,.6);pointer-events:auto;touch-action:none`;
const jknob=document.createElement('div');jknob.style.cssText='position:absolute;left:50%;top:50%;width:42%;height:42%;border-radius:50%;background:rgba(255,224,138,.65);border:2px solid rgba(255,255,255,.7);transform:translate(-50%,-50%);pointer-events:none';jbase.appendChild(jknob);tui.appendChild(jbase);
let jid=null;
function jmove(e){const r=jbase.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,max=r.width/2*.8;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d;}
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
bF.style.opacity='.9';
const tbar=document.createElement('div');tbar.className='tbar';
for(const[t,fn]of[['🗺️ 지도',()=>menuToggle('map')],['📜 퀘스트',()=>menuToggle('qw')],['🎥 시점',()=>cycleCam()],['🎒 가방',()=>menuToggle('inv')]]){const b=document.createElement('button');b.className='tmenu';b.textContent=t;b.onclick=fn;tbar.appendChild(b);}tui.appendChild(tbar);
window.__touchReset=()=>{jend();bE._reset();bJ._reset();bR._reset();bF._reset();};
document.getElementById('prompt').addEventListener('pointerdown',e=>{if(touchOn()){e.preventDefault();sendKey('e');}});
qdbox.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(touchOn())sendKey('e');});
/* ----- 켜기/끄기 + 화면 회전 대응 ----- */
function applyTouchUI(){const on=touchOn();tui.style.display=on&&GAME.phase==='play'?'block':'none';document.body.classList.toggle('touch',on);if(!on||GAME.phase!=='play')window.__touchReset();}
function onResize(){camera.fov=innerWidth<innerHeight?62:50;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
addEventListener('resize',onResize);addEventListener('orientationchange',()=>setTimeout(onResize,250));
/* ----- 그래픽 품질 (조작/규칙은 동일, 해상도·그림자·시야 거리만 조정) ----- */
const Q_PRESETS={low:{pr:1,shadow:512,fog:[90,330],label:'낮음'},mid:{pr:1.5,shadow:1024,fog:[130,480],label:'보통'},high:{pr:2,shadow:2048,fog:[150,580],label:'높음'}};
const autoQuality=()=>isCoarse?(Math.min(innerWidth,innerHeight)<520?'low':'mid'):'high';
const curQuality=()=>SET.quality==='auto'?autoQuality():SET.quality;
function applyQuality(){const q=Q_PRESETS[curQuality()];renderer.setPixelRatio(Math.min(devicePixelRatio,q.pr));renderer.setSize(innerWidth,innerHeight);
  if(sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  scene.fog.near=q.fog[0];scene.fog.far=q.fog[1];}
applyQuality();applyTouchUI();onResize();
window.__touch={tui,applyTouchUI,applyQuality,curQuality,jbase,bE,bJ,bR};
