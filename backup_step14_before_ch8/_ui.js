/* ===== 화면 인터페이스 정리 (HUD / 퀘스트 창 / 개발자 메뉴) ===== */
const FONT='font-family:Malgun Gothic,sans-serif;';
/* --- 왼쪽 위: 플레이어 상태 (실제로 있는 수치만) --- */
const uiTL=el('div','position:fixed;left:14px;top:12px;min-width:190px;background:rgba(40,28,16,.82);border:2px solid #e8c27a;border-radius:14px;padding:8px 12px;color:#fff7e6;font:13px/1.55 Malgun Gothic,sans-serif;text-shadow:0 1px 3px #000;z-index:5');
uiTL.innerHTML='<div id="uiA"></div><button id="uiShop">🛒 아버님 상점</button>';const uiA=uiTL.querySelector('#uiA');let _coin0=null;
{const b=uiTL.querySelector('#uiShop');b.onclick=()=>{b.blur();goDad();};b.onkeydown=e=>e.preventDefault();}
function uiTLRender(){const hh=Math.floor(CLK.hour),mm=Math.floor((CLK.hour%1)*60/10)*10,fol=goats.filter(g=>g.follow).length;
  if(GAME.phase==='play'){if(_coin0!==null&&QS.coins>_coin0){const p=document.createElement('div');p.className='coinPop';p.textContent=`🪙 +${QS.coins-_coin0}`;document.body.appendChild(p);setTimeout(()=>p.remove(),1800);}_coin0=QS.coins;}
  uiA.innerHTML=`<div style="font-size:11.5px;color:#e8c27a">🏡 제주 서귀포 표선 며늘아기농장</div>
  <div style="margin-top:2px"><b style="color:#ffd35a;font-size:1.25em">🪙 ${QS.coins}</b>${QS.items.golden?` · 🍊 황금 감귤 ×${QS.items.golden}`:''}${fol?` · 🐐 ${fol}/3`:''}</div>
  <div style="font-size:11.5px;color:#bfe3ff">🕒 ${hh<12?'오전':'오후'} ${hh%12||12}:${String(mm).padStart(2,'0')} · ${envLabel().split(' · ').slice(0,2).join(' · ')}</div>`;}
setInterval(uiTLRender,500);uiTLRender();
/* --- 오른쪽 위: 작은 미니맵 + 바로 아래 메인 퀘스트 목표 --- */
const rcol=el('div','position:fixed;right:14px;top:12px;width:196px;display:flex;flex-direction:column;gap:8px;z-index:5');
for(const e of[mwrap,qhud]){e.style.position='static';e.style.width='auto';e.style.boxSizing='border-box';rcol.appendChild(e);}
mwrap.style.padding='5px';mc.style.width='100%';mc.style.height='auto';
{const t=mwrap.firstChild;t.textContent='🗺️ 지도';t.style.fontSize='11.5px';t.style.marginBottom='2px';}
mbtn.style.marginTop='4px';mbtn.childNodes[0].textContent='🏠 목장';mbtn.childNodes[1].textContent='⛲ 광장';for(const b of mbtn.childNodes){b.style.fontSize='11.5px';b.style.padding='4px 2px';}
qhud.style.padding='8px 12px';qhud.style.fontSize='12.5px';
mbox.remove();document.getElementById('title').style.display='none';
document.getElementById('help').textContent='WASD/방향키 이동 · Shift 달리기 · Space 점프 · E 상호작용 · Q 퀘스트 · Z/C 시점 · 휠 줌';
/* --- 퀘스트 데이터 --- */
function questData(){const s=QS.stage,es=QS.mg.escape||{plays:0,wins:0},hv=QS.mg.harvest||{};
  const st=(done,act,unl=true)=>!unl?'lock':done?'done':act?'active':'lock';
  const main=typeof chapterSteps==='function'?chapterSteps():[];
  const sub=[
   {t:'장군이 대탈출',d:'마을 게시판(농장 입구)에서 도전. 울타리 틈으로 도망가는 장군이를 잡아라!'+(es.plays?` (${es.wins}승 / ${es.plays}회)`:''),s:s<6?'lock':es.wins>0?'done':'active',lockMsg:'🔒 1장 「사라진 장군이」를 완료하면 열려요.'},
   {t:'감귤 수확 챌린지',d:'아직 준비 중인 미니게임이에요.',s:es.wins>0?'active':'lock',lockMsg:'🔒 「장군이 대탈출」을 성공하면 열려요.'}];
  const life=[
   {t:'물통 채우기',d:'우물에서 물을 길어 목장 물통을 채운다.',s:F.m1?'done':'active'},
   {t:'먹이 준비하기',d:'축사 먹이 상자에서 먹이를 준비한다.',s:F.m2?'done':'active'}];
  return{main,sub,life};}
const curMain=()=>{const m=questData().main;return m.find(q=>q.s==='active');};
/* --- 퀘스트 창 (Q) --- */
const qw=el('div','position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(10,6,2,.55);z-index:60');
qw.innerHTML=`<div style="width:min(560px,calc(var(--gw)*94));max-height:calc(var(--gh)*84);display:flex;flex-direction:column;background:linear-gradient(#5a3a1a,#3a2410);border:3px solid #e8c27a;border-radius:20px;padding:14px 16px;color:#fff7e6;${FONT}box-shadow:0 10px 50px rgba(0,0,0,.6)"><div style="display:flex;align-items:center;margin-bottom:8px"><b style="font-size:19px;color:#ffd35a;flex:1">📜 퀘스트</b><span style="font-size:12px;color:#e8c27a">Q 또는 Esc로 닫기</span></div><div id="qwt" style="display:flex;gap:6px;margin-bottom:8px"></div><div id="qwl" style="overflow:auto;display:flex;flex-direction:column;gap:7px;padding-right:4px"></div></div>`;
let qwTab='main';const qwOpen=()=>qw.style.display==='flex';
const BADGE={active:['진행 중','#ffd35a','#3a2410'],done:['완료','#7ec86a','#16300f'],lock:['잠김','#777','#eee']};
function qwRender(){const D=questData(),tabs=[['main','메인 퀘스트'],['sub','서브 퀘스트'],['life','생활 퀘스트']];
  qw.querySelector('#qwt').innerHTML=tabs.map(([k,n])=>{const c=D[k].filter(q=>q.s==='active').length;return`<button data-t="${k}" style="flex:1;padding:8px 4px;${FONT}font-weight:700;font-size:14px;border:0;border-radius:12px;cursor:pointer;background:${k===qwTab?'#ffd36a':'rgba(255,224,138,.18)'};color:${k===qwTab?'#3a2410':'#fff7e6'}">${n}${c?` <span style="background:#e5604a;color:#fff;border-radius:9px;padding:0 6px;font-size:11px">${c}</span>`:''}</button>`;}).join('');
  qw.querySelectorAll('#qwt button').forEach(b=>{b.onclick=()=>{qwTab=b.dataset.t;qwRender();};b.onkeydown=e=>e.preventDefault();});
  let list=D[qwTab];const ord={active:0,lock:1,done:2};
  qw.querySelector('#qwl').innerHTML=list.map((q,qi)=>{const[bt,bg,fg]=BADGE[q.s];const CHN={1:'1장 · 사라진 장군이',2:'2장 · 감귤밭의 수상한 삼촌',3:'3장 · 밤마다 움직이는 돌하르방',4:'4장 · 현무암 요정들의 소동',5:'5장 · 용암동굴의 심장',6:'6장 · 바다가 기억하는 이야기',7:'7장 · 지도에 없는 오름'};const hd=qwTab==='main'&&q.ch&&(qi===0||list[qi-1].ch!==q.ch)?`<div style="font-size:13px;color:#e8c27a;margin:${qi?8:0}px 0 2px">${CHN[q.ch]}</div>`:'';return hd+`<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 12px;border-radius:12px;background:${q.s==='active'?'rgba(255,211,90,.16)':'rgba(0,0,0,.22)'};border:1px solid ${q.s==='active'?'#ffd35a':'rgba(232,194,122,.25)'};opacity:${q.s==='lock'?.62:1}"><span style="flex:0 0 auto;background:${bg};color:${fg};border-radius:10px;padding:1px 9px;font-size:12px;font-weight:700;margin-top:2px">${bt}</span><div><div style="font-weight:700;${q.s==='done'?'text-decoration:line-through;color:#bfe3b0':''}">${q.t}</div><div style="font-size:12.5px;color:#e8d8b8">${q.s==='lock'&&q.lockMsg?q.lockMsg:q.d}</div>${q.go&&q.s==='active'?'<button class="qgo" style="margin-top:5px;padding:6px 12px;border:0;border-radius:12px;background:#ffd36a;color:#3a2410;font:700 12.5px Malgun Gothic,sans-serif;cursor:pointer;min-height:32px">📍 바로 가기</button>':''}</div></div>`;}).join('')
   +(qwTab==='life'&&D.life.every(q=>q.s==='done')?'<div style="text-align:center;color:#ffe08a;margin-top:4px">🌟 오늘 농장 일과 끝!</div>':'')
   ;qwBind();}
function qwBind(){qw.querySelectorAll('.qgo').forEach(b=>{b.onclick=()=>{qwToggle(false);setTimeout(()=>questGo(),120);};b.onkeydown=e=>e.preventDefault();});}
function qwToggle(on){if(on===undefined)on=!qwOpen();if(on){if(QD.open||window.__mgActive||dlgOpen||nameOpen||MG.state!=='hub'||GAME.phase!=='play')return;if(typeof ovlCloseOthers==='function')ovlCloseOthers('qw');qwRender();qw.style.display='flex';window.__frz=1;}else{qw.style.display='none';window.__frz=0;}}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='q'&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)))qwToggle();});
qw.addEventListener('mousedown',e=>{if(e.target===qw)qwToggle(false);});
/* --- 개발자 메뉴 (F2) --- */
const dev=el('div','position:fixed;left:14px;bottom:48px;display:none;flex-direction:column;gap:6px;background:rgba(20,14,8,.92);border:2px dashed #888;border-radius:14px;padding:10px;z-index:70');
dev.innerHTML='<div style="font:700 12px Malgun Gothic,sans-serif;color:#bbb;margin-bottom:2px">🛠 개발자 메뉴 (F2) · 테스트용</div>';
{const eb=document.getElementById('envbar');eb.style.cssText='display:flex;flex-direction:column;gap:6px';dev.appendChild(eb);
 const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='padding:6px 12px;font:700 12.5px Malgun Gothic,sans-serif;background:rgba(190,190,200,.95);border:0;border-radius:16px;cursor:pointer;color:#222;text-align:left';b.onclick=()=>{fn();b.blur();};b.onkeydown=e=>e.preventDefault();dev.appendChild(b);};
 mk('↺ 퀘스트 초기화 (새로고침)',()=>{if(confirm('퀘스트 진행을 처음부터 다시 시작할까요?')){try{localStorage.removeItem(QKEY);}catch(e){}location.reload();}});
 mk('🔓 미니게임 모두 해금 (토글)',()=>{QS.devUnlock=!QS.devUnlock;toast(QS.devUnlock?'🔓 미니게임 해금됨':'🔒 해금 해제',1500);});}
function devToggle(){dev.style.display=dev.style.display==='flex'?'none':'flex';}
addEventListener('keydown',e=>{if(e.key==='F2'){e.preventDefault();devToggle();}});
const devBtn=el('div','position:fixed;left:14px;bottom:14px;display:none;cursor:pointer;font:12px Malgun Gothic,sans-serif;color:#ddd;background:rgba(0,0,0,.45);border-radius:10px;padding:3px 9px;z-index:70');devBtn.textContent='🛠 개발자';devBtn.onclick=devToggle;
if(/[?&]dev=1/.test(location.search))devBtn.style.display='block';
window.__ui={questData,qwToggle,devToggle,uiTL,rcol,dev};
