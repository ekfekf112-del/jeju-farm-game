/* ===== 허브 월드 ↔ 미니게임 공통 프레임워크 =====
   - 메인 마을(허브)은 그대로 두고, 미니게임은 멀리 떨어진 별도 맵(아레나)에 만들어 들어가고, 끝나면 허브로 복귀합니다.
   - 공유 상태: QS(골드/경험치/인벤토리/스토리/해금), goats(친밀도), F(먹이), CLK(시간) 는 그대로 유지됩니다.
   - 새 미니게임은 registerMinigame({...}) 한 번으로 연결합니다. (_mg_escape.js 참고)
*/
QS.xp=QS.xp||0;QS.mg=QS.mg||{};QS.devUnlock=/[?&]dev=1/.test(location.search);
const lvOf=()=>1+Math.floor(QS.xp/100);
const MGREG={},MG={state:'hub',active:null,ret:null,api:null};
function registerMinigame(def){MGREG[def.id]=def;if(!QS.mg[def.id])QS.mg[def.id]={plays:0,wins:0,best:0};}
function mgUnlocked(id){const d=MGREG[id];return !!d&&(QS.devUnlock||d.unlock());}
/* ----- 화면 전환 ----- */
const mgfade=el('div','position:fixed;inset:0;background:#0b0a14;opacity:0;pointer-events:none;transition:opacity .5s;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff7e6;text-align:center');
function mgTransition(title,sub,mid,done){window.__frz=1;mgfade.style.pointerEvents='auto';mgfade.innerHTML=title?`<div style="font:700 34px Malgun Gothic,sans-serif;color:#ffe08a">${title}</div><div style="font:16px Malgun Gothic,sans-serif;margin-top:10px;color:#e8c27a">${sub||''}</div>`:'';
  mgfade.style.opacity=1;setTimeout(()=>{mid&&mid();setTimeout(()=>{mgfade.style.opacity=0;mgfade.style.pointerEvents='none';window.__frz=0;done&&done();},title?900:250);},560);}
/* ----- 허브 HUD 숨김/표시 ----- */
function hubHud(show){for(const e of[uiTL,rcol,document.getElementById('prompt')])if(e)e.style.display=show?(e===uiTL||e===rcol?(e===rcol?'flex':'block'):''):'none';if(!show){dev.style.display='none';qwToggle(false);}}
/* ----- 미니게임 API ----- */
const mgBox=el('div','position:fixed;left:50%;top:14px;transform:translateX(-50%);display:none;min-width:320px;background:rgba(40,28,16,.9);border:2px solid #ffd35a;border-radius:16px;padding:8px 18px;color:#fff7e6;text-align:center;font:15px/1.6 Malgun Gothic,sans-serif;z-index:20');
const mgHint=el('div','position:fixed;left:50%;bottom:34px;transform:translateX(-50%);display:none;background:rgba(40,28,16,.85);border:1px solid #e8c27a;border-radius:20px;padding:6px 16px;color:#fff7e6;font:13px Malgun Gothic,sans-serif;z-index:20');
const MGAPI={
  setCamera(o){const v=window.__v;if(o.yaw!==undefined)v.yaw=o.yaw;if(o.pitch!==undefined)v.pitch=o.pitch;if(o.dist!==undefined)v.dist=o.dist;},
  setFloor(y){window.__mgFloor=y;},setBlocked(fn){window.__mgBlocked=fn;},
  hud(html){mgBox.innerHTML=html;},hint(t){mgHint.textContent=t;},
  placePlayer(x,z,yaw){player.position.set(x,0,z);player.rotation.y=yaw||0;facing=yaw||0;pvx=pvz=0;jy=0;vy=0;floorY=window.__mgFloor||0;},
  finish(res){mgFinish(res);}};
/* ----- 시작 / 종료 ----- */
function mgBegin(id){const d=MGREG[id];if(!d||MG.state!=='hub')return;MG.state='starting';
  MG.ret={x:player.position.x,z:player.position.z,yaw:window.__v?0:0,rot:player.rotation.y};
  mgTransition(`${d.icon} ${d.title}`,d.tagline||'',()=>{window.__mgActive=true;hubHud(false);mgBox.style.display='block';mgHint.style.display='block';MG.state='play';MG.active=d;QS.mg[id].plays++;qsave();d.enter(MGAPI);},null);}
function mgUpdate(dt,t){if(MG.state==='play'&&MG.active)MG.active.update(dt,t,MGAPI);}
let _mgResult=null;
function mgFinish(res){if(MG.state!=='play')return;MG.state='result';const d=MG.active;const st=QS.mg[d.id];
  if(res.win){st.wins++;if(res.score&&res.score>st.best)st.best=res.score;}
  QS.coins+=res.coins||0;QS.xp+=res.xp||0;for(const[k,n]of Object.entries(res.items||{}))QS.items[k]=(QS.items[k]||0)+n;
  if(res.feed)F.feed=Math.min(12,F.feed+res.feed);if(res.bond&&typeof gj!=='undefined')gj.bond=Math.min(100,gj.bond+res.bond);
  const newly=[];if(res.win&&d.unlocks){for(const u of d.unlocks){if(!QS.mg[u]||!QS.mg[u].unlockedAt){QS.mg[u]=QS.mg[u]||{plays:0,wins:0,best:0};QS.mg[u].unlockedAt=Date.now();newly.push(u);}}}
  qsave();renderQHud();SFX[res.win?'fanfare':'meh']();
  mgBox.style.display='none';mgHint.style.display='none';
  const box=el('div','position:fixed;left:50%;top:46%;transform:translate(-50%,-50%) scale(.85);opacity:0;transition:all .4s;background:linear-gradient(#5a3a1a,#3a2410);border:3px solid '+(res.win?'#ffd35a':'#c97a6a')+';border-radius:22px;padding:22px 34px;text-align:center;color:#fff7e6;font:17px/1.85 Malgun Gothic,sans-serif;z-index:95;min-width:340px;box-shadow:0 0 60px rgba(0,0,0,.6)');
  const rw=[];if(res.coins)rw.push(`🪙 코인 +${res.coins}`);if(res.xp)rw.push(`✨ 경험치 +${res.xp}`);for(const[k,n]of Object.entries(res.items||{}))rw.push(`🎁 ${k==='golden'?'황금 감귤':k} ×${n}`);if(res.feed)rw.push(`🌾 먹이 +${res.feed}`);if(res.bond)rw.push(`💛 장군이 친밀도 +${res.bond}`);
  box.innerHTML=`<div style="font-size:30px;font-weight:700;color:${res.win?'#ffd35a':'#ff9a8a'}">${res.win?'🏆 성공!':'💦 실패…'}</div><div style="color:#bfe3ff">${d.icon} ${d.title}</div><div style="margin:8px 0;color:#e8d8b8">${res.summary||''}</div>${(res.stats||[]).map(s=>`<div style="font-size:14px;color:#cfc3a0">${s}</div>`).join('')}<div style="margin-top:8px">${rw.join('<br>')}</div>${newly.map(u=>`<div style="margin-top:8px;color:#a9e0a0">🔓 새 미니게임 해금: ${MGREG[u]?MGREG[u].icon+' '+MGREG[u].title:u}</div>`).join('')}<div style="margin-top:6px;font-size:13px;color:#e8c27a">Lv.${lvOf()} · 🪙 ${QS.coins} · ✨ ${QS.xp}xp</div>
   <div style="display:flex;gap:10px;margin-top:14px;justify-content:center"><button id="mgret" style="padding:10px 22px;font:700 16px Malgun Gothic,sans-serif;background:#ffd36a;border:0;border-radius:24px;cursor:pointer;color:#3a2410">🏡 마을로 돌아가기</button><button id="mgagain" style="padding:10px 22px;font:700 16px Malgun Gothic,sans-serif;background:rgba(255,224,138,.2);border:1px solid #e8c27a;border-radius:24px;cursor:pointer;color:#fff7e6">🔁 다시 도전</button></div>`;
  requestAnimationFrame(()=>{box.style.opacity=1;box.style.transform='translate(-50%,-50%) scale(1)';});window.__frz=1;
  box.querySelector('#mgret').onclick=()=>{box.remove();mgReturn();};
  box.querySelector('#mgagain').onclick=()=>{box.remove();mgRestart();};}
function mgTeardown(){const d=MG.active;try{d&&d.exit&&d.exit(MGAPI);}catch(e){console.warn(e);}window.__mgBlocked=null;window.__mgFloor=undefined;}
function mgReturn(){const d=MG.active;mgTransition('🏡 며늘아기농장','마을로 돌아가는 중…',()=>{mgTeardown();window.__mgActive=false;MG.state='hub';MG.active=null;hubHud(true);mgBox.style.display='none';mgHint.style.display='none';
  const r=MG.ret;player.position.set(r.x,H(r.x,r.z),r.z);player.rotation.y=r.rot;floorY=H(r.x,r.z);jy=0;vy=0;MGAPI.setCamera({yaw:0,pitch:.5,dist:11});toast('🏡 마을로 돌아왔어요! 골드·경험치·친밀도는 그대로예요.',3200);renderQHud();hudFarm();});}
function mgRestart(){const d=MG.active;MG.state='starting';mgTransition(`${d.icon} ${d.title}`,'다시 도전!',()=>{mgTeardown();MG.state='play';QS.mg[d.id].plays++;qsave();d.enter(MGAPI);});}
/* ----- 허브의 미니게임 입구 ----- */
const BOARD=[36.6,-1.4];
const boardG=new THREE.Group();{const wd=new THREE.MeshStandardMaterial({color:0x6b4423,roughness:.9});
  for(const s of[-1,1])boardG.add(mesh(new THREE.CylinderGeometry(.15,.18,2.7,8),wd,s*1.35,1.35,0,true));
  const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d');x.fillStyle='#f3e2b6';x.beginPath();x.roundRect(6,6,500,308,20);x.fill();x.strokeStyle='#7a4a22';x.lineWidth=8;x.stroke();
  x.fillStyle='#b32d2d';x.font='700 58px Malgun Gothic,sans-serif';x.textAlign='center';x.fillText('긴급 공지!',256,80);x.fillStyle='#3a2208';x.font='700 46px Malgun Gothic,sans-serif';x.fillText('🐐 장군이 대탈출',256,160);
  x.font='28px Malgun Gothic,sans-serif';x.fillText('울타리 틈으로 도망가기 전에',256,220);x.fillText('붙잡아 주세요!',256,262);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const pn=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.56),new THREE.MeshStandardMaterial({map:tx,roughness:.85}));pn.position.set(0,1.85,.12);boardG.add(pn);const pb=pn.clone();pb.material=new THREE.MeshStandardMaterial({color:0x8a5a30});pb.position.z=-.1;pb.rotation.y=Math.PI;boardG.add(pb);
  boardG.position.set(BOARD[0],H(BOARD[0],BOARD[1]),BOARD[1]);boardG.rotation.y=.25;scene.add(boardG);solids.push({x:BOARD[0],z:BOARD[1],r:1.4});}
const boardMark=qSprite('!','#ffd21e',1.2);
function mgNear(L){if(QD.open||window.__mgActive)return;const d=Math.hypot(player.position.x-BOARD[0],player.position.z-BOARD[1]);if(d<3.6)L.push([d*.4-2,'mg_board',mgUnlocked('escape')?'E · 미니게임 게시판 (장군이 대탈출)':'E · 🔒 미니게임 게시판']);}
function mgAct(n){if(n[1]!=='mg_board')return false;
  if(!mgUnlocked('escape')){dialogue([{who:'narr',text:'(게시판에 "장군이 대탈출" 공지가 붙어 있지만, 아직 잠겨 있다.)'},{who:'narr',text:'🔒 해금 조건: 춘자 할망의 퀘스트 「사라진 장군이」를 완료하세요.'}]);return true;}
  const es=QS.mg.escape,hv=MGREG.harvest,hvOpen=hv&&es.wins>0;
  dialogue([{who:'narr',text:`📌 미니게임 게시판 — 도전할 게임을 고르세요.${es.plays?` (장군이 대탈출: ${es.wins}승 / ${es.plays}회 도전)`:''}`,choices:[
    {label:'🐐 장군이 대탈출 — 울타리 틈으로 도망가는 장군이를 잡아라!',run:()=>mgBegin('escape')},
    {label:hvOpen?'🍊 감귤 수확 챌린지 — (준비 중이에요)':'🔒 ??? — 장군이 대탈출을 성공하면 열려요',run:()=>toast(hvOpen?'🍊 아직 만드는 중이에요. 다음 업데이트를 기다려 주세요!':'🔒 아직 잠겨 있어요.',2600)},
    {label:'다음에 할게요',run:()=>{}}]}]);return true;}
/* 미니게임 중에는 허브 입력 방지 */
addEventListener('keydown',e=>{if(window.__mgActive&&(e.key==='Escape'))e.preventDefault();});
function mgHubTick(dt,t){boardMark.visible=!window.__mgActive&&mgUnlocked('escape')&&QS.mg.escape.wins===0;boardMark.position.set(BOARD[0],boardG.position.y+3.6+Math.abs(Math.sin(t*3))*.25,BOARD[1]);mgUpdate(dt,t);}
window.__mg={MG,MGREG,mgBegin,mgFinish,QS};
