/* =====================================================================
   8단계 — 보상이 실제로 쓰이게: 춘자 할망 가게 · 염소 꾸미기 · 레벨 해금
   - 할망 가게: 사료, 감귤 팔기, 꾸미기 아이템(레벨이 오르면 하나씩 열림)
   - 염소 곁의 「🎀 꾸미기」 버튼: 산 아이템을 씌우기/벗기기, 감귤 간식 주기
   - 레벨이 오르면 축하 배너 + 새로 열린 가게 물건 안내
   ===================================================================== */
QS.acc=QS.acc||{};
const ACC=[{k:'ribbon',ic:'🎀',n:'빨간 리본',lv:1,coin:80,d:'목에 묶는 리본'},
  {k:'hat',ic:'🍊',n:'감귤 모자',lv:2,gold:1,d:'황금 감귤 1개와 교환'},
  {k:'wreath',ic:'🌼',n:'유채꽃 화관',lv:3,coin:150,d:'머리에 쓰는 노란 꽃 화관'},
  {k:'bell',ic:'🔔',n:'염소 방울',lv:4,coin:200,d:'걸을 때 딸랑딸랑'},
  {k:'glow',ic:'💎',n:'빛나는 목걸이',lv:6,coin:250,d:'돌요정들이 만든 목걸이'},
  {k:'flame',ic:'🔥',n:'불꽃 뿔 장식',craft:1,d:'돌돌이 제작소'},
  {k:'shell',ic:'🐚',n:'조개 왕관',craft:1,d:'순덕 삼춘과 교환'}];
const lvNow=()=>1+Math.floor((QS.xp||0)/100);
/* ---- 가게 ---- */
function openShop(){const lv=lvNow(),ch=[];
  ch.push({label:'🌾 사료 사기 — 30코인 (먹이 +3)',run:()=>{buy(30,()=>{F.feed=Math.min(12,F.feed+3);},'🌾 먹이 +3');setTimeout(openShop,60);}});
  if(QS.items.tang>0)ch.push({label:`🍊 감귤 팔기 — ${QS.items.tang}개 × 5코인`,run:()=>{const n=QS.items.tang;QS.items.tang=0;QS.coins+=n*5;qsave();SFX.accept&&SFX.accept();toast(`🪙 감귤 ${n}개를 팔아 ${n*5}코인!`,2000);setTimeout(openShop,60);}});
  for(const a of ACC){if(QS.items[a.k]||a.craft)continue;
    if(lv<a.lv){ch.push({label:`🔒 ${a.ic} ${a.n} — Lv.${a.lv}에 열려요`,run:()=>{toast(`✨ 퀘스트를 깨서 Lv.${a.lv}이 되면 살 수 있어요`,2200);setTimeout(openShop,60);}});continue;}
    const price=a.gold?`🍊 황금 감귤 ${a.gold}개`:`${a.coin}코인`;
    ch.push({label:`${a.ic} ${a.n} — ${price}`,run:()=>{if(a.gold){if((QS.items.golden||0)<a.gold){toast('🍊 황금 감귤이 부족해요',1800);setTimeout(openShop,60);return;}QS.items.golden-=a.gold;QS.items[a.k]=1;qsave();SFX.fanfare&&SFX.fanfare();toast(`${a.ic} ${a.n}을(를) 얻었어요! 염소 곁에서 「🎀 꾸미기」`,2800);}
      else buy(a.coin,()=>{QS.items[a.k]=1;},`${a.ic} ${a.n}을(를) 샀어요! 염소 곁에서 「🎀 꾸미기」`);setTimeout(openShop,60);}});}
  ch.push({label:'그만 볼게요',run:()=>{}});
  dialogue([{who:'halmang',text:`뭐 필요한 거 있수과? (🪙 ${QS.coins} · Lv.${lv})`,choices:ch}]);}
/* ---- 염소 꾸미기 (3D 장식) ---- */
function accMesh(k){const g=new THREE.Group(),M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
  if(k==='ribbon'){const red=M(0xe0302a);for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.ConeGeometry(.13,.24,10),red);w.rotation.z=s*Math.PI/2;w.position.set(s*.14,0,0);g.add(w);}g.add(new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),red));const band=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,6,20),red);band.rotation.x=Math.PI/2.4;band.position.set(0,.03,-.18);g.add(band);g.position.set(0,1.1,.68);}
  else if(k==='hat'){const o=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),M(0xff9a1c));o.scale.y=.8;g.add(o);const lf=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),M(0x3f9a3a));lf.scale.set(1.6,.35,.8);lf.position.set(.06,.17,0);g.add(lf);g.position.set(0,1.7,.82);}
  else if(k==='wreath'){const r=new THREE.Mesh(new THREE.TorusGeometry(.27,.045,8,24),M(0x4f9a3a));r.rotation.x=Math.PI/2;g.add(r);for(let i=0;i<9;i++){const a=i/9*Math.PI*2,f=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),M(0xffe14a,{emissive:0x553300,emissiveIntensity:.2}));f.position.set(Math.cos(a)*.27,.03,Math.sin(a)*.27);g.add(f);}g.position.set(0,1.62,.86);}
  else if(k==='bell'){const b=new THREE.Mesh(new THREE.SphereGeometry(.1,12,10),M(0xffc93a,{metalness:.7,roughness:.3}));g.add(b);const st=new THREE.Mesh(new THREE.TorusGeometry(.22,.03,6,20),M(0xb0301a));st.rotation.x=Math.PI/2.3;st.position.set(0,.12,-.14);g.add(st);g.position.set(0,.98,.74);}
  else if(k==='shell'){for(let i=0;i<5;i++){const s=makeShell([0x4fb8ff,0xff7ab8,0xffd24a,0x6fe08a,0xc79aff][i],.22),a=(i-2)*.5;s.position.set(Math.sin(a)*.27,0,Math.cos(a)*.27-.1);s.rotation.y=a;g.add(s);}g.position.set(0,1.6,.86);}
  else if(k==='flame'){for(const s of[-1,1])for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.1-i*.02,.34-i*.06,8),new THREE.MeshBasicMaterial({color:[0xff4a1c,0xff9a2a,0xffe05a][i]}));c.position.set(s*.15,i*.1,i*.02);g.add(c);}g.position.set(0,1.92,.68);}
  else if(k==='glow'){for(let i=0;i<5;i++){const a=(i-2)*.38,c=new THREE.Mesh(new THREE.OctahedronGeometry(.085,0),new THREE.MeshBasicMaterial({color:[0x37e6ff,0xff4fc3,0xffc93a,0x5dff7a,0xa77bff][i]}));c.position.set(Math.sin(a)*.3,-Math.cos(a)*.1,Math.cos(a)*.12);g.add(c);}g.position.set(0,1.02,.72);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
function accApply(gt){if(!gt||!gt.g)return;const old=gt.g.userData.acc;if(old){gt.g.remove(old);gt.g.userData.acc=null;}const k=QS.acc[gt.n];if(!k)return;const m=accMesh(k);gt.g.add(m);gt.g.userData.acc=m;}
function accAll(){try{for(const gt of goats)accApply(gt);}catch(e){}}
function goatDeco(gt){if(!gt)return;const own=ACC.filter(a=>QS.items[a.k]),ch=[];
  if(QS.items.tang>0)ch.push({label:`🍊 감귤 간식 주기 (친밀도 +5) · ${QS.items.tang}개`,run:()=>{QS.items.tang--;gt.bond=Math.min(100,gt.bond+5);gt.hunger=Math.max(0,gt.hunger-10);qsave();SFX.accept&&SFX.accept();toast(`🍊 ${gt.n}가 감귤을 맛있게 먹었어요! ♥+5`,1800);}});
  for(const a of own){const on=QS.acc[gt.n]===a.k;ch.push({label:on?`✅ ${a.ic} ${a.n} (쓰고 있음)`:`${a.ic} ${a.n} 씌워 주기`,run:()=>{if(on)return;for(const n in QS.acc)if(QS.acc[n]===a.k)delete QS.acc[n];QS.acc[gt.n]=a.k;qsave();accAll();SFX.found&&SFX.found();toast(`${a.ic} ${gt.n}에게 ${a.n}을(를) 씌워 줬어요!`,2000);}});}
  if(QS.acc[gt.n])ch.push({label:'👋 벗기기',run:()=>{delete QS.acc[gt.n];qsave();accAll();}});
  if(!own.length&&!(QS.items.tang>0)){toast('🎀 꾸미기 아이템은 춘자 할망 가게에서 살 수 있어요',2400);return;}
  ch.push({label:'닫기',run:()=>{}});
  dialogue([{who:'narr',text:`🎀 ${gt.n}를 어떻게 꾸며 줄까요?${own.length?'':' (꾸미기 아이템은 할망 가게에서 살 수 있어요)'}`,choices:ch}]);}
/* 염소 행동 버튼 줄에 「꾸미기」 추가 */
{const b=document.createElement('button');b.dataset.a='deco';b.style.cssText=gbB.firstElementChild.style.cssText;b.innerHTML='<div style="font-size:20px;line-height:1.1">🎀</div>꾸미기';b.onclick=()=>{const gt=UX.goat;b.blur();if(gt)goatDeco(gt);};b.onkeydown=e=>e.preventDefault();gbB.appendChild(b);}
/* ---- 가방: 이름 + 오래된 지도 보기 ---- */
const ITEM_NAME={golden:'🍊 황금 감귤',key:'🗝 현무암 열쇠',myth:'🧩 신화 조각',map:'🗺 오래된 지도',tang:'🍊 감귤',ribbon:'🎀 빨간 리본',hat:'🍊 감귤 모자',wreath:'🌼 유채꽃 화관',bell:'🔔 염소 방울',glow:'💎 빛나는 목걸이',lamp:'🏮 감귤 등불',pebble:'💎 요정의 조약돌',lunch:'🍱 감귤 도시락',pick:'⛏️ 현무암 곡괭이',charm:'🛡 심장의 부적',lava:'🔥 용암석',boots:'🥾 바람 장화',flame:'🔥 불꽃 뿔 장식',rod:'🎣 낚싯대',fish:'🐟 물고기',shell:'🐚 조개 왕관'};
/* ---- 레벨 업 알림 ---- */
let _lvSeen=null;
function shopTick(){if(GAME.phase!=='play')return;const lv=lvNow();if(_lvSeen===null){_lvSeen=QS.lvSeen||lv;}
  if(lv>_lvSeen){_lvSeen=lv;QS.lvSeen=lv;qsave();const nw=ACC.filter(a=>a.lv===lv).map(a=>a.ic+' '+a.n).join(', ');
    try{objBan.innerHTML=`<small>🎉 레벨 업!</small>Lv.${lv}${nw?`<div style="font-size:14px;margin-top:2px">할망 가게에 새 물건: ${nw}</div>`:''}`;objBan.classList.add('on');setTimeout(()=>objBan.classList.remove('on'),3400);}catch(e){}SFX.fanfare&&SFX.fanfare();}
  if(!shopTick._acc){shopTick._acc=1;setTimeout(accAll,500);}}
window.__shop={openShop,goatDeco,accAll,accApply,ACC,lvNow};
