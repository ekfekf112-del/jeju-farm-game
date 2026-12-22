/* =====================================================================
   7단계 — 처음 하는 사람도 헷갈리지 않게 (모바일 우선)
   1) 춘자 할망 근처에 가면 (할 이야기가 있을 때) 저절로 대화 시작
   2) 퀘스트 조사 지점(장군이 자리·발자국·숲의 장군이·돌하르방·흔적)은 가까이 가면 저절로 살펴봄
   3) 염소 근처에 가면 화면 아래에 쓰다듬기·안아주기·놀아주기·먹이 버튼이 저절로 뜸
   4) 지도 아래 '방향 안내' : 목적지 쪽을 가리키는 화살표 + 이름 + 남은 거리 (실시간)
   ===================================================================== */
const UX={inCh:false,autoCd:0,lastAuto:'',lastAutoT:0,goat:null};
/* ---- 1·2: 가까이 가면 저절로 ---- */
const AUTO_IDS=['q_spot','q_fp','q_goat','c2_hr','c2_cl','or_tree'];
function uxBusy(){return GAME.phase!=='play'||QD.open||window.__frz||window.__mgActive||MG.state!=='hub'||(typeof menuOpen==='function'&&menuOpen())||(typeof qwOpen==='function'&&qwOpen())||(typeof panelG!=='undefined'&&panelG);}
function chunjaHasNews(){if(QS.tut===4)return true;if(QS.tut<5)return false;const s=QS.stage;if(s===0||s===5)return true;try{if(orActive())return QS.ch2s===0;}catch(e){}try{if(c8Active())return true;if(c7Active())return QS.c7<=1||QS.c7===5;if(c6Active())return QS.c6===0||QS.c6===3;if(c5Active())return QS.c5===0||QS.c5===4;if(c4Active())return QS.c4!==1;}catch(e){}try{if(c2Active()&&(QS.c2===0||QS.c2===6))return true;}catch(e){}return false;}
function uxAuto(dt){UX.autoCd-=dt;if(uxBusy())return;
  const p=player.position,c=chunja.position,d=Math.hypot(p.x-c.x,p.z-c.z);
  if(d>5)UX.inCh=false;
  if(d<3.3&&!UX.inCh&&UX.autoCd<=0){UX.inCh=true;if(chunjaHasNews()){UX.autoCd=1.2;talkChunja();return;}}
  if(UX.autoCd>0)return;
  const n=near();if(!n||!AUTO_IDS.includes(n[1]))return;
  const key=n[1]+':'+(n[3]===undefined?'':n[3]);if(key===UX.lastAuto&&performance.now()-UX.lastAutoT<4000)return;
  UX.lastAuto=key;UX.lastAutoT=performance.now();UX.autoCd=.8;qAct(n);}
/* ---- 3: 염소 행동 버튼 ---- */
const gbar=el('div','position:fixed;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));z-index:26;display:none;flex-direction:column;align-items:center;gap:6px;pointer-events:none');
gbar.id='gbar';gbar.innerHTML='<div id="gbN" style="background:rgba(40,28,16,.88);border:2px solid #e8c27a;border-radius:14px;padding:3px 12px;color:#ffd77a;font:700 13px Malgun Gothic,sans-serif;text-shadow:0 1px 2px #000"></div><div id="gbB" style="display:flex;gap:6px;pointer-events:auto"></div>';
const gbN=gbar.querySelector('#gbN'),gbB=gbar.querySelector('#gbB');
const GACT=[['pet','🤚','쓰다듬기'],['hug','🤗','안아주기'],['play','🎾','놀아주기'],['feed','🌾','먹이']];
gbB.innerHTML=GACT.map(([k,ic,t])=>`<button data-a="${k}" style="min-width:66px;min-height:52px;padding:4px 8px;border-radius:16px;border:2px solid #e8c27a;background:rgba(255,224,138,.92);color:#3a2410;font:800 12.5px Malgun Gothic,sans-serif;touch-action:manipulation;box-shadow:0 3px 0 #9a6a2a"><div style="font-size:20px;line-height:1.1">${ic}</div>${t}</button>`).join('');
gbB.querySelectorAll('button').forEach(b=>{b.onclick=()=>{const gt=UX.goat;if(!gt)return;const keep=panelG;panelG=gt;try{doAct(b.dataset.a);}catch(e){}if(!keep){panelG=null;pbox.style.display='none';}b.blur();renderGbar(true);};b.onkeydown=e=>e.preventDefault();});
function renderGbar(force){const gt=UX.goat;if(!gt)return;const hl=gt.hunger>75?'배고파요!':gt.hunger>45?'출출해요':'배불러요';
  gbN.textContent=`🐐 ${gt.n} · ♥ ${Math.floor(gt.bond)} · ${hl}`;const fb=gbB.querySelector('[data-a="feed"]');if(fb)fb.lastChild.textContent=`먹이 ${foodTotal()}`;}
function uxGoat(){let show=null;if(!uxBusy()){const n=near();if(n&&n[1]==='goat')show=n[3];}
  if(show!==UX.goat){UX.goat=show;}
  const on=!!show;gbar.style.display=on?'flex':'none';document.body.classList.toggle('gbar',on);if(on)renderGbar();}
/* 염소 버튼이 떠 있을 땐 같은 내용의 안내 문구는 숨김 */
{const st=document.createElement('style');st.textContent=`body.gbar #prompt{display:none!important}
body.touch .gbarfix{}body.mg .tbar{display:none!important}
#qhud{border:3px solid #e09b1a!important;box-shadow:0 0 0 3px rgba(255,255,255,.55),0 4px 16px rgba(0,0,0,.45)!important;background:#fff3cf!important;color:#3a2410!important;text-shadow:none!important;animation:qhGlow 2.4s ease-in-out infinite}
@keyframes qhGlow{50%{box-shadow:0 0 0 3px rgba(255,255,255,.55),0 0 22px 4px rgba(255,200,60,.85)}}
#qhud.qnew{animation:qhPop .6s ease-out 3}@keyframes qhPop{40%{transform:scale(1.05)}}
#objBan{position:fixed;left:50%;top:22%;transform:translate(-50%,-20px);opacity:0;z-index:40;pointer-events:none;background:#fff3cf;border:4px solid #e09b1a;border-radius:18px;padding:10px 22px;text-align:center;color:#3a2410;font:800 18px/1.4 Malgun Gothic,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.45);transition:opacity .35s,transform .35s;max-width:calc(var(--gw)*86)}
#objBan.on{opacity:1;transform:translate(-50%,0)}#objBan small{display:block;font-size:13px;color:#d2302a;font-weight:800}
#gdir{display:flex;align-items:center;gap:8px;background:rgba(150,20,20,.92);border:2px solid #fff;border-radius:14px;padding:5px 9px;color:#fff;font:800 13px/1.25 Malgun Gothic,sans-serif;text-shadow:0 1px 2px #000;box-shadow:0 2px 10px rgba(0,0,0,.4)}
#gdir i{flex:0 0 26px;height:26px;display:block;background:#fff;clip-path:polygon(50% 0,100% 100%,50% 72%,0 100%);transition:transform .12s linear}
@media (max-height:480px){#gdir{font-size:11.5px;padding:3px 7px}#gdir i{flex-basis:20px;height:20px}}`;document.head.appendChild(st);}
/* ---- 새 목표 배너: 목표가 바뀌면 화면 가운데에 2.6초 동안 크게 보여 줌 ---- */
const objBan=document.createElement('div');objBan.id='objBan';document.body.appendChild(objBan);let _lastObj=null,_banT=null;
function uxObjChanged(o){const k=o.head+'|'+o.obj;if(k===_lastObj)return;const first=_lastObj===null;_lastObj=k;if(first||GAME.phase!=='play'||/^✅/.test(o.obj))return;
  objBan.innerHTML=`<small>📜 새 목표</small>${o.obj}`;objBan.classList.add('on');qhud.classList.remove('qnew');void qhud.offsetWidth;qhud.classList.add('qnew');
  clearTimeout(_banT);_banT=setTimeout(()=>objBan.classList.remove('on'),2600);}
/* ---- 4: 방향 안내 (지도 바로 아래) ---- */
const gdir=document.createElement('div');gdir.id='gdir';gdir.innerHTML='<i></i><div><div id="gdN"></div><div id="gdD" style="font-size:.92em;color:#ffe0a0"></div></div>';gdir.style.display='none';
try{rcol.insertBefore(gdir,mwrap.nextSibling);}catch(e){document.body.appendChild(gdir);}
const gdI=gdir.querySelector('i'),gdN=gdir.querySelector('#gdN'),gdD=gdir.querySelector('#gdD'),_va=new THREE.Vector3(),_vb=new THREE.Vector3();
function uxDir(){let g=null;try{g=GAME.phase==='play'&&!window.__mgActive?guideInfo():null;}catch(e){}
  if(!g){gdir.style.display='none';return;}const p=player.position,d=Math.hypot(p.x-g.x,p.z-g.z);
  gdir.style.display='flex';gdN.textContent='🧭 '+g.name;gdD.textContent=d<g.radius+.6?'도착했어요!':`${Math.round(d)}m · ${g.place}`;
  /* 화면 기준 방향 (캐릭터 → 목적지) */
  let tx=g.x,tz=g.z;try{const P=GPATH.pts;if(P&&P.length>2&&GPATH.key===g.key){const q=P[Math.min(P.length-1,GPATH.i0+14)];tx=q[0];tz=q[1];}}catch(e){}   /* 길을 따라 7m 앞 지점 → 바닥 화살표와 같은 방향 */
  _va.set(p.x,p.y+1,p.z).project(camera);_vb.set(tx,p.y+1,tz).project(camera);let vx=_vb.x-_va.x,vy=_vb.y-_va.y;if(_vb.z>1){vx=-vx;vy=-vy;}
  const ang=Math.atan2(vx*VW(),vy*VH());gdI.style.transform=`rotate(${ang}rad)`;}
/* ---- 매 프레임 ---- */
let _uxT=0;
function uxTick(dt,t){document.body.classList.toggle('mg',!!window.__mgActive);_uxT+=dt;
  uxAuto(dt);if(_uxT>.12){_uxT=0;uxGoat();uxDir();}}
window.__ux={UX,uxAuto,uxGoat,uxDir,gbar,gdir,chunjaHasNews};
window.__cam=camera;window.__blocked=(x,z)=>blocked(x,z);   // 테스트용
