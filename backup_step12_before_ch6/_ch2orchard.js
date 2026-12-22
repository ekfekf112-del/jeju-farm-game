/* =====================================================================
   제2장 · 감귤밭의 수상한 삼촌 (8단계)
   QS.ch2s : 0 할망에게 이야기 듣기 → 1 감귤밭 삼촌과 대화 → 2 할아버지 감귤나무에서 감귤 받기(미니게임, 황금 감귤)
            → 3·4 삼촌에게 오래된 지도 받기(수확이 끝나면 저절로 이어짐) → 완료(QS.ch2done=1)
   완료하면: 제3장(돌하르방) 열림, 할아버지 감귤나무에서 감귤 수확 가능, 오래된 지도(가방에서 보기)
   ===================================================================== */
QS.ch2s=QS.ch2s||0;
const OR={built:false,npc:null,tree:null,rock:null,mark:null,lastShake:0};
function orActive(){return QS.stage>=6&&QS.tut>=5&&!QS.ch2done;}
const H2O='📜 제2장 · 감귤밭의 수상한 삼촌';
/* ---- 감귤밭 삼촌 모델 (춘자 할망과 같은 동글동글 스타일) ---- */
function makeSamchon(){const g=new THREE.Group();const M=(c,r=.7)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
  const cloth=M(0x3f6e8c,.9),clothD=M(0x2e5068,.9),skin=M(0xe9b88e,.55),hair=M(0x2a2420,.8),dark=M(0x2a1a10,.4),cap=M(0xf08a1c,.7),capD=M(0xc96a10,.7),towel=M(0xffffff,.9);
  const sp=(p,rx,ry,rz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
  sp(g,.48,.5,.42,clothD,0,.5,0);sp(g,.46,.62,.4,cloth,0,1.0,0);
  for(const s of[-1,1]){sp(g,.15,.1,.24,M(0x3a2a1a),s*.2,.08,.08);const a=new THREE.Group();a.position.set(s*.42,1.28,0);a.rotation.z=s*.3;g.add(a);
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.3,6,14),cloth);arm.position.y=-.25;arm.castShadow=true;a.add(arm);sp(a,.11,.11,.11,skin,0,-.52,0);g[s>0?'armR':'armL']=a;}
  const tw=new THREE.Mesh(new THREE.TorusGeometry(.3,.06,8,24),towel);tw.rotation.x=Math.PI/2;tw.position.y=1.5;g.add(tw);
  const head=new THREE.Group();head.position.set(0,1.72,0);g.add(head);g.head=head;
  sp(head,.35,.36,.33,skin,0,0,0);sp(head,.36,.2,.34,hair,0,.12,-.05);
  sp(head,.37,.16,.37,cap,0,.22,0);const brim=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.04,20,1,false,0,Math.PI),capD);brim.rotation.y=-Math.PI/2;brim.position.set(0,.2,.3);head.add(brim);
  const leaf=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),M(0x3f9a3a));leaf.scale.set(1.4,.4,.8);leaf.position.set(.05,.4,0);head.add(leaf);
  for(const s of[-1,1]){sp(head,.05,.06,.03,dark,s*.12,.02,.3);const ch=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshStandardMaterial({color:0xe07a60,transparent:true,opacity:.45}));ch.scale.set(1,.6,.4);ch.position.set(s*.2,-.1,.26);head.add(ch);sp(head,.06,.06,.05,skin,s*.34,0,0);}
  const mus=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.16,4,8),hair);mus.rotation.z=Math.PI/2;mus.position.set(0,-.1,.32);head.add(mus);
  sp(head,.04,.035,.03,M(0xd08a6a),0,-.03,.34);
  g.scale.setScalar(1.08);return g;}
/* ---- 할아버지 감귤나무 + 나무 아래 현무암 ---- */
function makeOldTree(){const g=new THREE.Group();const trunk=new THREE.MeshStandardMaterial({color:0x6a4426,roughness:1}),leaf=new THREE.MeshStandardMaterial({color:0x2f7d38,roughness:.9}),fruit=new THREE.MeshStandardMaterial({color:0xff9a1c,roughness:.5,emissive:0x552200,emissiveIntensity:.25});
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.45,.7,2.6,10),trunk);t.position.y=1.3;t.castShadow=true;g.add(t);
  for(const[x,y,z,r]of[[0,3.6,0,2.2],[-1.3,3.1,.4,1.4],[1.3,3.2,-.3,1.5],[.2,4.4,-.2,1.4]]){const c=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),leaf);c.position.set(x,y,z);c.castShadow=true;g.add(c);}
  for(let i=0;i<22;i++){const a=i*2.4,y=2.6+((i*7)%10)*.18,r=1.7+((i*3)%5)*.12;const o=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),fruit);o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);g.add(o);}
  return g;}
function orBuild(){if(OR.built)return;OR.built=true;
  OR.P=openSpot(-22.5,24.5,1);OR.T=openSpot(-18.5,31.5,2.2);
  const n=makeSamchon();n.position.set(OR.P[0],H(OR.P[0],OR.P[1]),OR.P[1]);n.rotation.y=Math.atan2(4-OR.P[0],10-OR.P[1]);scene.add(n);OR.npc=n;solids.push({x:OR.P[0],z:OR.P[1],r:.8});
  OR.tag=mkTag('감귤밭 삼촌');scene.add(OR.tag);
  const tr=makeOldTree();tr.position.set(OR.T[0],H(OR.T[0],OR.T[1]),OR.T[1]);scene.add(tr);OR.tree=tr;solids.push({x:OR.T[0],z:OR.T[1],r:1});
  OR.ttag=mkTag('할아버지 감귤나무');scene.add(OR.ttag);
  const rk=new THREE.Mesh(new THREE.DodecahedronGeometry(.55,0),new THREE.MeshStandardMaterial({color:0x2c2c34,roughness:.8,emissive:0x3a6aff,emissiveIntensity:0}));rk.scale.set(1.2,.6,1);rk.position.set(OR.T[0]+1.1,H(OR.T[0]+1.1,OR.T[1]+1.1)+.25,OR.T[1]+1.1);rk.castShadow=true;scene.add(rk);OR.rock=rk;
  OR.glow=new THREE.PointLight(0x7fa8ff,0,7);OR.glow.position.set(rk.position.x,rk.position.y+.8,rk.position.z);scene.add(OR.glow);
  OR.mark=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('❗'),transparent:true,depthTest:false}));OR.mark.scale.set(.9,.9,1);OR.mark.renderOrder=30;scene.add(OR.mark);}
/* ---- 퀘스트 창 단계 ---- */
function orSteps(){const s=QS.ch2s,done=!!QS.ch2done,on=orActive(),st=i=>done?'done':!on?'lock':s>i?'done':s===i?'active':'lock';
  const lk=QS.stage<6?'🔒 1장 「사라진 장군이」를 완료하면 열려요.':'🔒 앞 단계를 마치면 열려요.';
  return[{ch:2,t:'할망의 부탁',d:'춘자 할망에게 장군이 이야기를 하고, 감귤밭 삼촌을 소개받는다.',s:st(0),go:true,lockMsg:lk},
   {ch:2,t:'감귤밭 삼촌과 대화',d:'감귤밭 입구의 삼촌을 만나 이야기를 듣는다.',s:st(1),go:true,lockMsg:lk},
   {ch:2,t:'할아버지 감귤나무 수확',d:'나무를 흔들고, 떨어지는 감귤을 바구니에 받는다. 황금 감귤도 찾는다.',s:st(2),go:true,lockMsg:lk},
   {ch:2,t:'오래된 지도',d:'삼촌이 숨기고 있던 오래된 제주 지도를 받는다.',s:done?'done':on&&s>=3?'active':'lock',go:true,lockMsg:lk}];}
function orObjective(){const s=QS.ch2s;
  if(s===0)return{head:H2O,obj:'춘자 할망에게 다시 말 걸기 → 제2장 시작',hint:'할망 곁에 가면 저절로 이야기가 시작돼요',go:true};
  if(s===1)return{head:H2O,obj:'감귤밭 입구의 삼촌 만나기',hint:'삼촌 곁에 가면 저절로 이야기가 시작돼요',go:true};
  if(s===2)return{head:H2O,obj:'할아버지 감귤나무에서 감귤 받기',hint:'나무에 다가가면 시작돼요',go:true};
  return{head:H2O,obj:'감귤밭 삼촌에게 숨긴 것이 뭔지 듣기',hint:'',go:true};}
function orGuide(){if(!orActive())return undefined;if(!OR.built)orBuild();const s=QS.ch2s;
  if(s===0)return{key:'or0',name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};
  if(s===1||s>=3)return{key:'or'+s,name:'감귤밭 삼촌',place:'감귤밭 입구',x:OR.P[0],z:OR.P[1],radius:3};
  if(s===2)return{key:'or2',name:'할아버지 감귤나무',place:'감귤밭 입구 옆',x:OR.T[0],z:OR.T[1],radius:3.2};
  return null;}
function orGo(){const g=guideInfo();if(!g)return true;const s=QS.ch2s;const[sx,sz]=openSpot(g.x+1.8,g.z+1.8,.6),fc=Math.atan2(g.x-sx,g.z-sz);
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;},()=>setTimeout(()=>{if(QD.open)return;if(s===0)talkChunja();else if(s===2)orchardStart();else orTalk();},150));return true;}
/* ---- 가까이 가면 ---- */
function orNear(L){if(!OR.built||QD.open)return;const px=player.position.x,pz=player.position.z,d=(x,z)=>Math.hypot(px-x,pz-z);
  const dn=d(OR.P[0],OR.P[1]);if(dn<3.2)L.push([dn*.4-2,'or_npc','E · 감귤밭 삼촌과 이야기하기']);
  const dt=d(OR.T[0],OR.T[1]);if(dt<3.4){if(orActive()&&QS.ch2s===2)L.push([dt*.4-2,'or_tree','E · 할아버지 감귤나무에서 감귤 받기']);else if(QS.ch2done)L.push([dt*.4-1.5,'or_harv','E · 🍊 감귤나무 흔들어 수확하기']);}
}
function orAct(n){const id=n[1];if(!id||!id.startsWith('or_'))return false;
  if(id==='or_npc'){orTalk();return true;}
  if(id==='or_tree'){orchardStart();return true;}
  if(id==='or_harv'){orHarvest();return true;}
  return false;}
/* ---- 대화 ---- */
function orHalmang(){if(!orActive())return false;const s=QS.ch2s;
  if(s===0){dialogue([{who:'halmang',text:'장군이는 밥 잘 먹고 있니? 다행이다. …그런데 요즘 마을에 이상한 소문이 자꾸 들리는구나.'},{who:'halmang',text:'감귤밭 삼촌네 할아버지 감귤나무가 밤마다 빛이 난다는 거야. 백 년도 넘은 나무인데 말이지.'},
      {who:'narr',text:'(장군이가 할망 몰래 당신 옷자락을 잡아당긴다. "…가 보자게." 하고 속삭인다.)'},
      {who:'hero',text:'할망, 숲에서 이런 빛나는 현무암 조각도 주웠어요.'},{who:'halmang',text:'오, 신기한 돌이구나. 옛이야기를 잘 아는 삼촌한테 그 돌을 보여 주렴. 수확 일도 좀 도와주고.',choices:[{label:'✅ 수락 · 감귤밭 삼촌에게 가 볼게요',run:()=>{SFX.accept&&SFX.accept();QS.ch2s=1;qsave();toast('📜 퀘스트 수락: 감귤밭의 수상한 삼촌',3000);renderQHud();}},{label:'조금 이따가요',run:()=>{}}]}]);return true;}
  halmangHint(['','감귤밭 입구에 삼촌이 있을 거야. 마을 광장에서 서쪽 길로 가면 돼.','할아버지 감귤나무 감귤이 아주 달다더라. 열심히 받아 보렴.','삼촌이 뭔가 숨기고 있었다고? 가서 들어 보렴.','삼촌한테 다시 가 보렴. 뭔가 보여 줄 게 있다던데.','삼촌한테 가 보렴.'][s]||'');return true;}
function halmangHint(text){dialogue([{who:'halmang',text,choices:[{label:'🛒 할망 가게 구경하기',run:()=>setTimeout(()=>{try{shopMenu();}catch(e){}},60)},{label:'알겠어요',run:()=>{}}]}]);}
function orTalk(){SFX.talk&&SFX.talk();if(c5Uncle())return;const s=QS.ch2s;
  if(!orActive()){if(QS.ch2done){dialogue([{who:'samchon',text:['감귤 많이 따 가라게. 할아버지 나무는 하루에도 몇 번씩 감귤을 내준다니까.','그 지도… 언젠가 그 오름을 찾으면 나한테도 알려 줘.','장군아, 오늘은 감귤 껍질 먹지 마라잉.'][(Math.random()*3)|0]}]);}else dialogue([{who:'samchon',text:'어서 와. 감귤 맛 좀 볼래? …아, 지금은 바쁘다고? 허허.'}]);return;}
  if(s===0){dialogue([{who:'samchon',text:'어서 와. 감귤밭은 처음이지? 춘자 할망한테 먼저 인사드리고 오라게.'}]);return;}
  if(s===1){dialogue([{who:'samchon',text:'오, 네가 새로 온 며늘아기농장 주인이구나. 어쩐 일이야?'},{who:'hero',text:'삼촌, 숲에서 주운 돌인데요. 혹시 이게 뭔지 아세요?'},{who:'narr',text:'(빛나는 현무암을 보여 주자, 삼촌의 얼굴이 하얗게 질린다. 그러더니 뭔가를 황급히 등 뒤로 숨긴다.)'},
    {who:'samchon',text:'그, 그 돌은…! 흠흠. 모, 모르는 돌인데?'},{who:'goat',text:'"거짓말이라게. 등 뒤에 종이 숨겼다게."'},{who:'samchon',text:'……!! 염소가 말을 해?!'},{who:'samchon',text:'…휴, 어쩔 수 없지. 우리 할아버지 감귤나무 수확을 도와주면 다 말해 주마. 나무를 흔들고, 떨어지는 감귤을 바구니로 받으면 돼!'},
    {who:'hero',text:'좋아요, 해 볼게요!'}],()=>{QS.ch2s=2;qsave();renderQHud();toast('🌳 할아버지 감귤나무에 다가가 보세요',2600);});return;}
  if(s===2){dialogue([{who:'samchon',text:'할아버지 감귤나무는 바로 옆이야. 다가가면 바구니를 줄게.'}]);return;}
  if(s>=3){orReveal();return;}}
/* ---- 수확이 끝나면: 삼촌이 숨긴 것 = 오래된 지도 ---- */
function orReveal(){dialogue([{who:'samchon',text:'허허, 솜씨 좋네! 황금 감귤까지 받다니. …약속했으니 말해 줘야겠지.'},{who:'narr',text:'(그때, 황금 감귤 옆에 둔 현무암 조각이 푸르게 빛나기 시작한다. 먼 곳에서 목소리가 들려온다.)'},
    {who:'voice',text:'"…오름 하나하나에 이야기를 묻어 두었지. 그런데 한 오름은 아직 이름이 없구나. 그 이야기를 찾아 주렴…"'},{who:'goat',text:'"…설문대할망 목소리라게."'},
    {who:'samchon',text:'역시 그 돌이 진짜였어. 사실 내가 숨긴 건 이거야. 할아버지가 남기신 오래된 제주 지도.'},{who:'narr',text:'(우리 농장이 있는 표선 가까이에, 지금의 어떤 지도에도 없는 오름 하나가 그려져 있다. 그 옆에는 돌하르방 문양이 찍혀 있다.)'},
    {who:'samchon',text:'이 돌하르방 문양이 뭔지는 나도 몰라. 춘자 할망이라면 아실 거다. 할망에게 가 보라게!'}],()=>orShowMap(()=>payOr()));}
/* ---- 오래된 지도 보기 ---- */
function orShowMap(after){const m=el('div','position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,6,2,.72)');
  m.innerHTML=`<div style="width:min(420px,calc(var(--gw)*92));max-height:calc(var(--gh)*94);overflow:auto;background:#f3e2b8;border:4px solid #8a5a2a;border-radius:14px;padding:14px;color:#4a2c10;font:15px/1.6 Malgun Gothic,sans-serif;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)">
   <div style="font-weight:800;font-size:18px;margin-bottom:6px">🗺 할아버지의 오래된 제주 지도</div><canvas id="omc" width="380" height="250" style="width:100%;max-height:calc(var(--gh)*52);object-fit:contain;border-radius:8px;background:#e9d29c"></canvas>
   <div style="margin-top:6px">우리 농장이 있는 표선 가까이, <b style="color:#b0301a">지금은 없는 오름</b> 하나와 <b>돌하르방 문양</b>이 있다.</div><button id="omx" style="margin-top:10px;min-height:44px;padding:8px 22px;border:0;border-radius:14px;background:#8a5a2a;color:#fff;font:700 15px Malgun Gothic,sans-serif">닫기</button></div>`;
  document.body.appendChild(m);const c=m.querySelector('#omc'),x=c.getContext('2d');
  x.fillStyle='#e9d29c';x.fillRect(0,0,380,250);x.fillStyle='#7fb0c8';x.fillRect(0,0,380,250);x.fillStyle='#d9c08a';x.beginPath();x.ellipse(190,125,165,88,0,0,6.3);x.fill();x.strokeStyle='#8a5a2a';x.lineWidth=2;x.stroke();
  x.fillStyle='#8aa45a';x.beginPath();x.ellipse(190,118,34,26,0,0,6.3);x.fill();x.fillStyle='#4a2c10';x.font='bold 12px Malgun Gothic';x.textAlign='center';x.fillText('한라산',190,122);
  for(const[ox,oz,nm]of[[110,150,'오름'],[260,90,'오름'],[300,150,'성산'],[80,100,'오름']]){x.fillStyle='#a8b86a';x.beginPath();x.arc(ox,oz,9,0,6.3);x.fill();x.fillStyle='#4a2c10';x.font='10px Malgun Gothic';x.fillText(nm,ox,oz+20);}
  x.fillStyle='#ffcf5a';x.beginPath();x.arc(235,170,12,0,6.3);x.fill();x.strokeStyle='#b0301a';x.lineWidth=3;x.beginPath();x.arc(235,170,18,0,6.3);x.stroke();x.fillStyle='#b0301a';x.font='bold 13px Malgun Gothic';x.fillText('??? 오름',235,200);
  x.fillStyle='#4a2c10';x.font='10px Malgun Gothic';x.fillText('표선',300,190);x.font='26px serif';x.fillText('🗿',204,178);
  m.querySelector('#omx').onclick=()=>{m.remove();after&&after();};}
/* ---- 보상 + 클리어 ---- */
function payOr(){if(QS.ch2done)return;QS.ch2done=1;QS.ch2s=5;QS.coins+=200;QS.xp=(QS.xp||0)+150;QS.items.map=1;QS.items.myth=Math.max(2,(QS.items.myth||0)+1);QS.items.tang=(QS.items.tang||0)+12;qsave();renderQHud();SFX.fanfare&&SFX.fanfare();
  clearCard({no:2,title:'감귤밭의 수상한 삼촌',rows:[`✨ 경험치 +150 (Lv.${1+Math.floor(QS.xp/100)}) · 🪙 코인 +200`,'🍊 황금 감귤 · 감귤 ×12 <small>→ 가게에서 팔거나 염소 간식으로</small>','🗺 오래된 지도 · 🧩 신화 조각 <small>→ 가방에서 보기</small>'],open:['할아버지 감귤나무에서 감귤 수확'],
    next:'지도의 돌하르방 문양을 들고<br>춘자 할망에게 가면 제3장이 시작돼요!',btn:'👵 할망에게 가기',go:goHalmang});}
/* ---- 1장 이후: 감귤 수확 ---- */
function orHarvest(){const now=performance.now();if(now-OR.lastShake<20000){toast('🌳 잠시 뒤에 다시 흔들어 보세요',1600);return;}OR.lastShake=now;OR.shakeT=.8;const n=2+((Math.random()*3)|0);QS.items.tang=(QS.items.tang||0)+n;qsave();SFX.found&&SFX.found();toast(`🍊 감귤 ${n}개를 수확했어요! (가진 감귤 ${QS.items.tang}개)`,2200);}
/* ---- 매 프레임 ---- */
let _orAutoIn=false;
function orTick(dt,t){if(GAME.phase!=='play')return;if(QS.stage>=6&&!OR.built)orBuild();if(!OR.built)return;
  const s=QS.ch2s,act=orActive();
  OR.tag.position.set(OR.P[0],H(OR.P[0],OR.P[1])+2.75,OR.P[1]);OR.tag.scale.set(2.3,.575,1);OR.ttag.position.set(OR.T[0],H(OR.T[0],OR.T[1])+5.6,OR.T[1]);OR.ttag.scale.set(2.8,.7,1);
  OR.mark.visible=act&&(s===1||s>=3);OR.mark.position.set(OR.P[0],H(OR.P[0],OR.P[1])+3.5+Math.sin(t*3)*.12,OR.P[1]);
  const glowOn=false;OR.rock.material.emissiveIntensity+=((glowOn?1.2+Math.sin(t*3)*.4:0)-OR.rock.material.emissiveIntensity)*Math.min(1,dt*3);OR.glow.intensity=OR.rock.material.emissiveIntensity*1.6;
  if(OR.shakeT>0){OR.shakeT-=dt;OR.tree.rotation.z=Math.sin(t*40)*.03*OR.shakeT;}else OR.tree.rotation.z=0;
  if(OR.npc.head)OR.npc.head.rotation.y=Math.sin(t*.7)*.25;
  /* 삼촌 곁에 가면 (할 이야기가 있을 때) 저절로 대화 */
  if(!act||QD.open||window.__frz||window.__mgActive)return;const p=player.position,d=Math.hypot(p.x-OR.P[0],p.z-OR.P[1]);
  if(d>5)_orAutoIn=false;if(d<3.2&&!_orAutoIn){_orAutoIn=true;if(s===1||s>=3)orTalk();}}
/* ---- 지도에 표시 ---- */
function orMapDraw(x){if(!OR.built)return;x.save();x.font='bold 8.5px Malgun Gothic,sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.9)';x.fillStyle='#3a2410';
  const X=mx(OR.P[0]),Z=mz(OR.P[1]);x.fillStyle='#f08a1c';x.beginPath();x.arc(X,Z,3.6,0,6.3);x.fill();x.fillStyle='#3a2410';x.strokeText('삼촌',X,Z-6);x.fillText('삼촌',X,Z-6);x.restore();}
window.__or={OR,orBuild,orTalk,orReveal,orHarvest,payOr,orShowMap,orGuide,orObjective};
