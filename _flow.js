/* =====================================================================
   3단계: 타이틀 → 오프닝 → 제1장 시작 → 튜토리얼 → 첫 퀘스트
   + 저장/이어하기, 퀘스트 '바로 가기', 카메라 시점 전환
   (GAME.phase: boot → title → opening → play)  — 나중에 공용 대기실이 생기면 'title' 대신 로비로 연결
   ===================================================================== */
const FARM_FRONT=[34,3.2];
const TUT_A=[41,3.5],TUT_B=[62,5],LOGP=[68,4.8],TUT_C=[75,4.8];
const OPEN_KEY_NEW='jeju_flow_newstory';
let FI=false,tutRunT=0,tutJumped=false,tutLastTxt='',saveT=0,tutBeacon=null,openEl=null;
const flowCss=document.createElement('style');flowCss.textContent=`.flow-hide #help,.flow-hide .tbar,.flow-hide #prompt{display:none!important}
.fbtn{display:block;width:100%;margin:9px 0;padding:14px 18px;font:800 20px Malgun Gothic,sans-serif;color:#3a2410;background:linear-gradient(#ffe9a6,#f1b94e);border:3px solid #fff3c9;border-radius:18px;cursor:pointer;box-shadow:0 5px 0 #a96d1b,0 10px 24px rgba(0,0,0,.35);min-height:52px}
.fbtn:active{transform:translateY(3px);box-shadow:0 2px 0 #a96d1b}.fbtn[disabled]{filter:grayscale(.85) brightness(.8);cursor:not-allowed;opacity:.6}
/* 가로로 든 휴대폰: 타이틀을 한 화면에 (버튼 2열) */
html.land #tBox{width:min(560px,calc(var(--gw)*88))!important;padding:4px!important;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}html.land #tBox>div{width:100%;margin:0!important}html.land #tBox br{display:none}html.land #tBox>.fbtn{width:calc(50% - 4px);margin:0 0 4px;font-size:17px;padding:8px 12px;min-height:48px}html.land #tNick{padding:9px 12px!important;margin:4px 0!important}`;document.head.appendChild(flowCss);
const flowFade=el('div','position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .6s;z-index:44');
const hasSave=()=>!!(QS.started||QS.stage>0||QS.coins>0);
/* 예전 저장(오프닝 없던 버전) 호환: 이미 진행한 저장은 오프닝/튜토리얼을 본 것으로 처리 */
if(QS.stage>0&&!QS.seenOpening){QS.seenOpening=true;QS.started=true;QS.tut=5;}
if(QS.started&&QS.tut===0)QS.tut=5;
function flowHud(show){document.body.classList.toggle('flow-hide',!show);hubHud(show);if(show&&qhud)qhud.style.display='';applyTouchUI();}
function fadeTo(a,ms){flowFade.style.transition=`opacity ${ms||600}ms`;flowFade.style.opacity=a;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------------- 저장 ---------------- */
function flowSave(){if(GAME.phase!=='play')return;if(!window.__mgActive)QS.pos={x:+player.position.x.toFixed(2),z:+player.position.z.toFixed(2)};QS.clk={day:CLK.day,hour:+CLK.hour.toFixed(3)};
  QS.farm={m1:F.m1,m2:F.m2,m3:F.m3,found:F.found,feed:F.feed,veg:F.veg,grain:F.grain,water:F.water,trough:F.trough,bonds:Object.fromEntries(goats.map(g=>[g.n,+g.bond.toFixed(1)]))};qsave();}
addEventListener('pagehide',flowSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)flowSave();});
function flowRestore(){if(QS.clk){CLK.day=QS.clk.day;CLK.hour=QS.clk.hour;}
  if(QS.farm){for(const k of['m1','m2','m3','found','feed','veg','grain','water','trough'])if(QS.farm[k]!==undefined)F[k]=QS.farm[k];if(QS.farm.bonds)for(const g of goats)if(QS.farm.bonds[g.n]!==undefined)g.bond=QS.farm.bonds[g.n];}
  let x=FARM_FRONT[0],z=FARM_FRONT[1];if(QS.pos&&!blocked(QS.pos.x,QS.pos.z)){x=QS.pos.x;z=QS.pos.z;}
  player.position.set(x,H(x,z),z);floorY=H(x,z);jy=0;vy=0;window.__v.facing=Math.PI/2;window.__v.yaw=Math.PI*1.5;qSync();renderQHud();}

/* ---------------- 타이틀 ---------------- */
let titleEl=null;
function cineTitle(dt,t){const a=t*.07+.6,cx=29,cz=-7,r=26;const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r*.8;camera.position.set(x,Math.max(H(x,z),SEA)+9+Math.sin(t*.3)*1.2,z);camera.lookAt(29,2.2,-8);}
function showTitle(){GAME.phase='title';window.__cine=cineTitle;flowHud(false);ENV.tFreeze=true;CLK.hour=10.2;setWeather('clear');
  if(!titleEl){titleEl=el('div','position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 30%,rgba(20,12,4,.55) 100%);font-family:Malgun Gothic,sans-serif;color:#fff7e6');}
  const can=hasSave();
  titleEl.innerHTML=`<div id="tBox" style="width:min(420px,calc(var(--gw)*88));text-align:center;padding:14px"><div style="font:700 15px Malgun Gothic,sans-serif;color:#ffe08a;text-shadow:0 2px 6px #000;letter-spacing:2px">서귀포 표선 · 며늘아기농장</div>
  <div style="font:900 clamp(30px,calc(var(--gw)*6.2),50px)/1.2 Malgun Gothic,sans-serif;margin:8px 0 22px;text-shadow:0 3px 0 #7a4a12,0 6px 18px rgba(0,0,0,.7);color:#fff3c9">제주살이,<br>뭔가 이상하다</div>
  <input id="tNick" maxlength="12" placeholder="닉네임을 입력하세요 (캐릭터 위에 표시)" value="${(PLAYER.nick||'').replace(/"/g,'')}" style="width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:6px;font:700 17px Malgun Gothic,sans-serif;text-align:center;border:3px solid #fff3c9;border-radius:16px;background:rgba(255,250,235,.95);color:#3a2410"><button class="fbtn" id="tNew">🌱 새로운 이야기</button><button class="fbtn" id="tCont" ${can?'':'disabled'}>📖 이어하기${can?'':' (저장 없음)'}</button><button class="fbtn" id="tSet">⚙ 설정</button><button class="fbtn orientBtn" id="tOri">🔄 가로로</button>
  <div style="margin-top:12px;font-size:12px;color:#e8d8b8;text-shadow:0 1px 3px #000">PC: WASD·마우스 · 모바일: 방향키 터치</div></div>`;
  titleEl.style.display='flex';if(!titleEl.parentNode)document.body.appendChild(titleEl);
  const tn=titleEl.querySelector('#tNick');tn.onkeydown=e=>e.stopPropagation();tn.oninput=()=>nickSave(tn.value);
  titleEl.querySelector('#tNew').onclick=()=>{nickSave(tn.value);can?confirmNew():beginNew();};
  titleEl.querySelector('#tCont').onclick=()=>{nickSave(tn.value);if(can)continueGame();};
  titleEl.querySelector('#tSet').onclick=()=>menuToggle('set',true);titleEl.querySelector('#tOri').onclick=()=>orientToggle();try{applyOrient();}catch(e){}
  fadeTo(0,700);}
function confirmNew(){const m=el('div','position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center');
  m.innerHTML=`<div style="width:min(380px,calc(var(--gw)*88));background:linear-gradient(#5a3a1a,#3a2410);border:3px solid #ffd35a;border-radius:20px;padding:22px;color:#fff7e6;font:16px/1.7 Malgun Gothic,sans-serif;text-align:center"><div style="font-weight:800;font-size:19px;color:#ffd35a">⚠ 처음부터 다시 시작할까요?</div><div style="margin:8px 0 14px">저장된 진행은 처음 상태로 돌아가요.<br><span style="font-size:13px;color:#e8d8b8">(이전 저장은 백업 칸에 따로 보관돼요)</span></div><button class="fbtn" id="cY" style="font-size:17px">네, 새로 시작</button><button class="fbtn" id="cN" style="font-size:17px;background:linear-gradient(#e8e0d0,#b9ab90);box-shadow:0 5px 0 #6d6250">취소 (이어하기로 돌아가기)</button></div>`;
  document.body.appendChild(m);m.querySelector('#cN').onclick=()=>m.remove();
  m.querySelector('#cY').onclick=()=>{try{const raw=localStorage.getItem(QKEY);if(raw)localStorage.setItem(QKEY+'_backup_'+Date.now(),raw);localStorage.removeItem(QKEY);sessionStorage.setItem(OPEN_KEY_NEW,'1');}catch(e){}location.reload();};}
function continueGame(){titleEl.style.display='none';fadeTo(1,500);setTimeout(()=>{flowRestore();ENV.tFreeze=c2Active()&&(QS.c2>=3&&QS.c2<=5);window.__cine=null;GAME.phase='play';flowHud(true);tutBegin();renderQHud();fadeTo(0,700);toast('📖 이어서 시작해요',2000);},550);}

/* ---------------- 오프닝 ---------------- */
const OP={i:0,t:0,on:false,sc:null,tm:0};
const OPEN_SCENES=[
 {txt:'복잡한 육지 생활을 뒤로하고 제주로 내려왔다.<br>조금 느리게, 조금 자유롭게 살아보기 위해서.',dur:9,hour:8.4,c0:[70,3.6,11],c1:[75,3.8,9.5],l0:[88,1.2,5],l1:[92,1.4,5],pp:[80,5.5],pf:Math.PI/2},
 {txt:'내가 도착한 곳은 서귀포 표선의 작은 흑염소 농장.<br>앞으로 이곳에서 새로운 생활을 시작할 예정이다.',dur:9,hour:11.2,c0:[23,2.6,5],c1:[27,2.4,3.4],l0:[30,2.2,-3.5],l1:[30,1.8,-2.5],pp:[31.8,1.2],pf:Math.PI},
 {txt:'그런데 한 마리가 계속 나를 빤히 쳐다본다. 이름은 장군이.<br>기분 탓인가? 방금 웃은 것 같은데.',dur:9,hour:15.3,goat:1},
 {txt:'제주에 온 첫날 밤. 아무도 열지 않은 축사의 문이 열려 있었다.<br>그리고 장군이가 사라졌다.',dur:9.5,hour:22.4,c0:[23,6.2,-12],c1:[25,4.8,-18],l0:[26,1.6,-30],l1:[26,1.4,-31],barn:1}];
const opSub=el('div','position:fixed;left:50%;bottom:9%;transform:translateX(-50%);width:min(760px,calc(var(--gw)*92));text-align:center;color:#fff;font:700 clamp(15px,calc(var(--gw)*2.6),22px)/1.75 Malgun Gothic,sans-serif;text-shadow:0 2px 6px #000,0 0 14px #000;background:rgba(0,0,0,.42);border-radius:14px;padding:12px 18px;z-index:43;display:none;transition:opacity .5s');
const opSkip=el('button','position:fixed;right:14px;top:calc(12px + env(safe-area-inset-top));z-index:46;display:none;padding:9px 16px;border:2px solid #fff3c9;border-radius:16px;background:rgba(0,0,0,.55);color:#fff;font:700 15px Malgun Gothic,sans-serif;cursor:pointer;min-height:40px');opSkip.textContent='건너뛰기 ▶▶';
const opHint=el('div','position:fixed;left:50%;bottom:calc(2.5% );transform:translateX(-50%);color:#ffe9a6;font:12px Malgun Gothic,sans-serif;z-index:43;display:none;text-shadow:0 1px 3px #000');opHint.textContent='클릭 · 터치 · Enter 로 다음 장면';
opSkip.onclick=e=>{e.stopPropagation();endOpening();};
function cineOpen(dt,t){const o=OP,sc=o.sc;if(!sc)return;o.t+=dt;const k=Math.min(1,o.t/sc.dur),e=k*k*(3-2*k);const L=(a,b)=>a.map((v,i)=>v+(b[i]-v)*e);
  const c=L(sc.c0,sc.c1),l=L(sc.l0,sc.l1);camera.position.set(c[0],Math.max(H(c[0],c[2]),SEA)+c[1],c[2]);camera.lookAt(l[0],Math.max(H(l[0],l[2]),SEA)+l[1],l[2]);
  if(sc.goat){gj.g.rotation.y=Math.atan2(camera.position.x-gj.g.position.x,camera.position.z-gj.g.position.z);gj.g.rotation.z=Math.sin(o.t*1.6)*.07;gj.g.position.y=H(gj.g.position.x,gj.g.position.z)+(o.t>5.5&&o.t<6.3?Math.sin((o.t-5.5)/.8*Math.PI)*.25:0);}
  if(sc.barn&&o.t>sc.dur*.55&&!gj.away){QS.goatGone=true;gj.away=true;qSync();}
  if(performance.now()-o.tm>sc.dur*1000)nextScene();}
function nextScene(){if(OP.i>=OPEN_SCENES.length-1){endOpening();return;}OP.i++;playScene();}
function playScene(){const sc=OPEN_SCENES[OP.i],s0=performance.now();OP.tm=s0;OP.t=0;
  opSub.style.opacity=0;fadeTo(1,350);
  setTimeout(()=>{if(GAME.phase!=='opening')return;OP.sc=sc;OP.tm=performance.now();OP.t=0;CLK.hour=sc.hour;
    if(sc.pp){player.position.set(sc.pp[0],H(sc.pp[0],sc.pp[1]),sc.pp[1]);floorY=H(sc.pp[0],sc.pp[1]);window.__v.facing=sc.pf;}
    if(sc.goat){window.__cineFreeze=true;const g=gj.g.position,gx=g.x,gz=g.z;sc.c0=[gx+1.6,1.0,gz+4.4];sc.c1=[gx+.5,1.1,gz+2.7];sc.l0=[gx,1.1,gz];sc.l1=[gx,1.05,gz];}
    if(sc.barn){const BG=[26.4,-29.2];gj.g.position.set(BG[0],H(BG[0],BG[1]),BG[1]);gj.g.rotation.y=0;gj.g.rotation.z=0;if(typeof setWeather==='function')setWeather('clear');}
    opSub.innerHTML=sc.txt;opSub.style.display='block';setTimeout(()=>opSub.style.opacity=1,60);fadeTo(0,700);},380);}
function startOpening(){GAME.phase='opening';titleEl.style.display='none';ovlCloseAll&&ovlCloseAll();flowHud(false);ENV.tFreeze=true;window.__cine=cineOpen;OP.i=0;OP.sc=null;OP.on=true;
  opSkip.style.display='block';opHint.style.display='block';window.__cineFreeze=false;playScene();}
let openLock=0;
function opAdvance(){if(GAME.phase!=='opening'||performance.now()-OP.tm<900||performance.now()-openLock<500)return;openLock=performance.now();nextScene();}
addEventListener('pointerdown',e=>{if(GAME.phase==='opening'&&e.target!==opSkip)opAdvance();});
addEventListener('keydown',e=>{if(GAME.phase==='opening'&&(e.key==='Enter'||e.key===' ')){opAdvance();e.preventDefault();}});
function endOpening(){if(GAME.phase!=='opening')return;GAME.phase='chapter';OP.on=false;opSub.style.display='none';opSkip.style.display='none';opHint.style.display='none';
  fadeTo(1,500);
  setTimeout(()=>{window.__cineFreeze=false;window.__cine=null;
    QS.goatGone=true;QS.seenOpening=true;QS.started=true;QS.tut=1;gj.g.rotation.z=0;qSync();
    /* 다음 날 아침 */
    CLK.day++;CLK.hour=7.3;ENV.tFreeze=false;setWeather('clear');
    player.position.set(FARM_FRONT[0],H(FARM_FRONT[0],FARM_FRONT[1]),FARM_FRONT[1]);floorY=H(FARM_FRONT[0],FARM_FRONT[1]);jy=0;vy=0;window.__v.facing=Math.PI/2;window.__v.yaw=Math.PI*1.5;
    qsave();showChapter('제1장','— 사라진 장군이',()=>{GAME.phase='play';flowHud(true);tutBegin();renderQHud();flowSave();});},560);}
function showChapter(a,b,done){const c=el('div','position:fixed;inset:0;z-index:45;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff3c9;font-family:Malgun Gothic,sans-serif;text-shadow:0 3px 14px #000;pointer-events:none;opacity:0;transition:opacity .9s');
  c.innerHTML=`<div style="font:700 clamp(18px,calc(var(--gw)*3),26px)/1.4 Malgun Gothic,sans-serif;letter-spacing:6px;color:#ffd35a">${a}</div><div style="font:900 clamp(30px,calc(var(--gw)*6),56px)/1.3 Malgun Gothic,sans-serif">${b}</div>`;
  setTimeout(()=>c.style.opacity=1,50);setTimeout(()=>{c.style.opacity=0;fadeTo(0,1400);},2900);setTimeout(()=>{c.remove();done&&done();},3900);}
function beginNew(){titleEl.style.display='none';QS.started=false;startOpening();}

/* ---------------- 튜토리얼 ---------------- */
function tutBlock(){return GAME.phase!=='play'||(QS.tut>=1&&QS.tut<5);}
function tutTarget(){const s=QS.tut;return s===1?TUT_A:s===2?TUT_B:s===3?TUT_C:s===4?CH_POS:null;}
function tutText(){let t=false;try{t=touchOn();}catch(e){return null;}const s=QS.tut,d=tutTarget();if(!d)return null;const m=Math.round(Math.hypot(player.position.x-d[0],player.position.z-d[1]));
  const pd=SET.pad==='stick'?'조이스틱':'방향키';
  if(s===1)return[t?pd+'로 표시된 곳까지 걸어가 보세요':'WASD / 방향키로 표시된 곳까지 걸어가 보세요',`남은 거리 ${m}m`+(t?'':' · 땅을 마우스로 눌러도 이동해요')];
  if(s===2)return[t?'「달리기」 버튼을 켜고 '+pd+'로 달려 보세요':'Shift 를 누른 채 달려서 다음 표시까지 가 보세요',tutRunT<1?`달리면서 도착해야 해요 · 남은 ${m}m`:`좋아요! 남은 ${m}m`];
  if(s===3)return[t?'「점프」 버튼으로 통나무를 넘어가 보세요':'Space 로 점프해서 통나무를 넘어가 보세요',`통나무 건너편 표시까지 · 남은 ${m}m`];
  if(s===4){const near=m<4.5;return[near?(t?'「상호작용」 버튼으로 춘자 할망에게 말을 걸어 보세요':'E 키로 춘자 할망에게 말을 걸어 보세요'):'우물가의 춘자 할망에게 다가가 보세요',near?'바로 앞이에요!':`남은 거리 ${m}m`];}}
function tutSkip(){if(GAME.phase!=='play'||QD.open||window.__mgActive||!(QS.tut>=1&&QS.tut<5))return;QS.tut=4;qsave();tutRunT=0;tutJumped=false;
  const[sx,sz]=frontSpot(CH_POS[0],CH_POS[1],2.4),fc=Math.atan2(CH_POS[0]-sx,CH_POS[1]-sz);
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc;renderQHud();},()=>setTimeout(()=>talkChunja(),150));}
function tutMarks(){const d=tutTarget();return QS.tut>=1&&QS.tut<5&&d?[[d[0],d[1],'●']]:null;}
function tutBegin(){tutRunT=0;tutJumped=false;tutLastTxt='';if(tutBeacon)tutBeacon.visible=false;renderQHud();}
function tutAdvance(){QS.tut++;qsave();SFX.ding();tutRunT=0;tutJumped=false;toast(['','','✔ 걷기 완료!','✔ 달리기 완료!','✔ 점프 완료! 이제 춘자 할망을 만나 볼까요?'][QS.tut]||'✔',2200);renderQHud();}
function tutTick(dt,running){
  const s=QS.tut;if(s<1||s>4){if(tutBeacon&&tutBeacon.visible)tutBeacon.visible=false;return;}const d=tutTarget(),px=player.position.x,pz=player.position.z,dd=Math.hypot(px-d[0],pz-d[1]);
  if(s===2&&running)tutRunT+=dt;
  if(s===3){if(jy>.3&&Math.abs(px-LOGP[0])<2&&Math.abs(pz-LOGP[1])<4)tutJumped=true;}
  if(s===1&&dd<2.4)tutAdvance();
  else if(s===2&&dd<2.8){if(tutRunT>=1)tutAdvance();else if(!tutBeacon||!tutBeacon._warn||performance.now()-tutBeacon._warn>4000){toast('걷지 말고 달려서 도착해야 해요! 🏃',1800);if(tutBeacon)tutBeacon._warn=performance.now();}}
  else if(s===3&&tutJumped&&px>LOGP[0]+1.1&&Math.abs(pz-LOGP[1])<4.4&&jy===0)tutAdvance();
  const tx=tutText();const key=tx?tx.join('|'):'';if(key!==tutLastTxt){tutLastTxt=key;renderQHud();}
  if(tutBeacon){const tt=tutTarget();tutBeacon.visible=!!tt&&QS.tut>=1&&QS.tut<5;if(tt){tutBeacon.position.set(tt[0],H(tt[0],tt[1]),tt[1]);tutBeacon.children[1].rotation.z+=dt*2;tutBeacon.children[0].material.opacity=.28+Math.sin(performance.now()/300)*.1;}}}
function flowInit(){FI=true;
  /* 낮은 통나무 (점프 튜토리얼) */
  LOWOBS.push({x:LOGP[0],z:LOGP[1],hw:.45,hd:3.3,h:.78});
  const lg=new THREE.Group(),bm=new THREE.MeshStandardMaterial({color:0x7a5230,roughness:1});const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.4,.42,6.8,14),bm);trunk.rotation.x=Math.PI/2;trunk.position.y=.4;trunk.castShadow=true;lg.add(trunk);
  for(const z of[-3.4,3.4]){const cap=new THREE.Mesh(new THREE.CircleGeometry(.4,14),new THREE.MeshStandardMaterial({color:0xc99a5e,roughness:1}));cap.position.set(0,.4,z);if(z<0)cap.rotation.y=Math.PI;lg.add(cap);}
  lg.position.set(LOGP[0],H(LOGP[0],LOGP[1]),LOGP[1]);scene.add(lg);
  const bg=new THREE.Group(),cy=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,7,16,1,true),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide,fog:false}));cy.position.y=3.5;bg.add(cy);
  const rg=new THREE.Mesh(new THREE.RingGeometry(1.0,1.4,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.85,depthWrite:false,fog:false}));rg.position.y=.1;bg.add(rg);bg.visible=false;scene.add(bg);tutBeacon=bg;
  window.__cine=null;showTitle();}
/* 매 프레임 (루프에서 호출) */
function flowUpdate(dt,t,sp,running,moving){
  if(!FI){if(sessionStorage.getItem(OPEN_KEY_NEW)){sessionStorage.removeItem(OPEN_KEY_NEW);flowInit();beginNew();}else flowInit();return;}
  nickUpdate();nickPlace();guideUpdate(dt,t);mapLive(dt);
  if(GAME.phase==='title')return;
  if(GAME.phase!=='play')return;
  tutTick(dt,running);ch2Tick(dt,t);try{uxTick(dt,t);}catch(e){console.warn(e);}try{orTick(dt,t);}catch(e){console.warn(e);}try{shopTick();}catch(e){console.warn(e);}try{c4Tick(dt);}catch(e){console.warn(e);}try{c5Tick(dt,t);}catch(e){console.warn(e);}try{c6Tick(dt,t);}catch(e){console.warn(e);}try{dadTick(dt,t);}catch(e){console.warn(e);}try{c7Tick(dt,t);}catch(e){console.warn(e);}try{c8Tick();}catch(e){console.warn(e);}
  saveT+=dt;if(saveT>2){saveT=0;flowSave();}}

/* ---------------- 퀘스트 목표 / 퀘스트창 ---------------- */
function currentObjective(){const s=QS.stage;
  if(QS.tut>=1&&QS.tut<5){const tx=tutText();return{head:'📖 기본 조작 안내 ('+Math.min(QS.tut,4)+'/4)',obj:tx?tx[0]:'',hint:tx?tx[1]:'',go:false,skip:true};}
  if(orActive()){try{return orObjective();}catch(e){}}
  try{if(c8On())return c8Objective();}catch(e){}
  try{if(c7On())return c7Objective();}catch(e){}
  try{if(c6On())return c6Objective();}catch(e){}
  try{if(c5On())return c5Objective();}catch(e){}
  try{if(c4On())return c4Objective();}catch(e){}   /* 로딩 중(4장 코드가 아직 준비 전)에도 불리므로 감쌈 */
  if(c2Active()){try{return c2Objective();}catch(e){}}
  const n=QS.fp.reduce((a,b)=>a+b,0),H1='📜 제1장 · 사라진 장군이';
  if(s===0)return{head:H1,obj:'춘자 할망에게 말을 걸기',hint:'우물가의 노란 ! 표시',go:true};
  if(s===1)return{head:H1,obj:'농장으로 돌아가 장군이가 서 있던 자리 확인하기',hint:'농장 안쪽 ? 표시',go:true};
  if(s===2)return{head:H1,obj:`장군이의 발자국 찾기 (${n}/3)`,hint:'✨ 반짝이는 곳을 살펴보세요',go:true};
  if(s===3)return{head:H1,obj:'발자국을 따라 숲 입구까지 가기',hint:'동쪽 숲의 🌲 표시',go:true};
  if(s===4)return CH1_STOP_AT_GATE?{head:H1,obj:'✅ 숲 입구에 도착했다',hint:'이야기는 다음 단계에서 이어져요',go:false}:{head:H1,obj:'숲 입구 바위 뒤의 장군이에게 다가가기',hint:'가까이 가면 장군이 잡기가 시작돼요',go:true};
  if(s===5)return{head:H1,obj:'장군이와 함께 춘자 할망에게 돌아가기',hint:'할망 곁에 가면 저절로 이야기가 시작돼요',go:true};
  return null;}
function chapterSteps(){const s=QS.stage,td=QS.tut>=5||s>=1,st=CH1_STOP_AT_GATE;
  const L=[
   {ch:1,t:'제주에 온 첫날',d:'기본 조작(걷기·달리기·점프)을 익히고 춘자 할망을 만난다.',s:td?'done':'active'},
   {ch:1,t:'춘자 할망의 부탁',d:'우물가의 춘자 할망과 대화하고 퀘스트를 받는다.',s:s>=1?'done':td?'active':'lock',go:true},
   {ch:1,t:'장군이의 발자국',d:'농장에서 장군이의 자리를 확인하고 발자국 단서 3개를 찾는다.',s:s>=3?'done':s>=1?'active':'lock',go:true},
   {ch:1,t:'수상한 숲으로',d:'발자국을 따라 직접 숲 입구까지 걸어간다.',s:s>=4?'done':s>=3?'active':'lock',go:true},
   {ch:1,t:'숲속에서 장군이를 찾다',d:'숲 속으로 도망친 장군이를 따라가 붙잡는다.',s:st?'lock':s>=5?'done':s>=4?'active':'lock',lockMsg:'🔒 다음 단계에서 이어져요.',go:!st},
   {ch:1,t:'말하는 흑염소',d:'장군이를 데리고 춘자 할망에게 돌아가 보상을 받는다.',s:st?'lock':s>=6?'done':s>=5?'active':'lock',lockMsg:'🔒 다음 단계에서 이어져요. (보상은 장군이를 구출한 뒤에 받아요)',go:!st}];
  if(!CH2_READY)L.push({ch:2,t:'감귤밭의 수상한 삼촌',d:'',s:'lock',lockMsg:'🔒 준비 중인 챕터예요. 지금은 1장을 마치면 3장이 바로 열려요.'});else try{L.push(...orSteps());}catch(e){}
  try{L.push(...ch3Steps());}catch(e){}try{L.push(...ch4Steps());}catch(e){}try{L.push(...ch5Steps());}catch(e){}try{L.push(...ch6Steps());}catch(e){}try{L.push(...ch7Steps());}catch(e){}try{L.push(...ch8Steps());}catch(e){}
  return L;}
function chapterNote(){const c=el('div','position:fixed;left:50%;top:30%;transform:translate(-50%,-50%);background:linear-gradient(#5a3a1a,#3a2410);border:3px solid #ffd35a;border-radius:20px;padding:18px 28px;text-align:center;color:#fff7e6;font:17px/1.8 Malgun Gothic,sans-serif;z-index:40;box-shadow:0 0 40px rgba(255,200,80,.4);transition:opacity .6s');
  c.innerHTML='🌲 <b>숲 입구에 도착했다</b><br><span style="font-size:14px;color:#e8d8b8">장군이를 찾는 이야기는 다음 단계에서 이어져요.<br>(보상은 장군이를 구출한 뒤에 받아요)</span>';document.body.appendChild(c);setTimeout(()=>c.style.opacity=0,4200);setTimeout(()=>c.remove(),4900);flowSave();}

/* ---------------- 퀘스트 '바로 가기' ---------------- */
function frontSpot(tx,tz,r){const px=player.position.x,pz=player.position.z,base=Math.atan2(px-tx,pz-tz);for(let i=0;i<12;i++){const a=base+(i%2?1:-1)*Math.ceil(i/2)*.52;const x=tx+Math.sin(a)*r,z=tz+Math.cos(a)*r;if(!blocked(x,z))return[x,z];}return[tx+r,tz];}
function questGo(){if(GAME.phase!=='play'||QD.open||window.__mgActive||MG.state!=='hub'||window.__frz)return;
  if(tutBlock()){toast('먼저 안내를 끝까지 따라가 보세요 🙂',1600);return;}
  if(orActive())return orGo();
  if(c8Active())return c8Go();
  if(c7Active())return c7Go();
  if(c6Active())return c6Go();
  if(c5Active()&&C2.built)return c5Go();
  if(c4Active()&&C2.built)return c4Go();
  if(c2Active()&&C2.built&&QS.c2<7)return c2Go();
  const s=QS.stage;let tg=null,act=null,r=2.4;
  if(s===0){tg=CH_POS;act=()=>talkChunja();}
  else if(s===1){tg=SPOT;act=()=>qAct([0,'q_spot']);}
  else if(s===2){const i=QS.fp.findIndex(v=>!v);if(i<0)return;tg=FP[i];act=()=>qAct([0,'q_fp','',i]);r=1.8;}
  else if(s===3){tg=FG;r=8;}
  else if(s===4&&!CH1_STOP_AT_GATE){tg=gj.g.position?[GOAT_HIDE[0],GOAT_HIDE[1]]:FG;act=()=>qAct([0,'q_goat']);}
  else if(s===5){tg=CH_POS;act=()=>talkChunja();}
  if(!tg)return;const[sx,sz]=frontSpot(tg[0],tg[1],r),fc=Math.atan2(tg[0]-sx,tg[1]-sz);
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc;toast('📍 목표 앞으로 이동했어요',1800);},()=>{if(act)setTimeout(act,150);});}
addEventListener('keydown',e=>{if(e.key==='v'||e.key==='V')cycleCam();});

/* ---------------- 카메라 시점 ---------------- */
function cycleCam(){if(GAME.phase!=='play'||QD.open)return;const L=['auto','chase','wide'],N={auto:'자동 (움직이면 캐릭터 시점)',chase:'캐릭터 시점 고정',wide:'넓은 시점 고정'};SET.camMode=L[(L.indexOf(SET.camMode||'auto')+1)%3];saveSettings();toast('🎥 시점: '+N[SET.camMode],1800);}
window.__flow={GAME,OP,hasSave,flowSave,flowRestore,questGo,tutTarget,tutText,get LOWOBS(){return LOWOBS;},get tutRunT(){return tutRunT;},showTitle,beginNew,continueGame,endOpening,opAdvance,nextScene,cycleCam};
