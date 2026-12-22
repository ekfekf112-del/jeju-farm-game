/* =====================================================================
   제2장 · 감귤밭의 수상한 삼촌 (8단계)
   QS.ch2s : 0 할망에게 이야기 듣기 → 1 감귤밭 삼촌과 대화 → 2 할아버지 감귤나무에서 감귤 받기(미니게임, 황금 감귤)
            → 3 나무 아래 빛나는 현무암 조사 → 4 삼촌에게 돌아가 오래된 지도 받기 → 완료(QS.ch2done=1)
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
   {ch:2,t:'나무 아래의 현무암',d:'나무 아래에서 빛나는 현무암을 조사한다.',s:st(3),go:true,lockMsg:lk},
   {ch:2,t:'오래된 지도',d:'삼촌에게 돌아가 오래된 제주 지도를 받는다.',s:st(4),go:true,lockMsg:lk}];}
function orObjective(){const s=QS.ch2s;
  if(s===0)return{head:H2O,obj:'춘자 할망에게 가서 이야기하기',hint:'할망 곁에 가면 저절로 이야기가 시작돼요',go:true};
  if(s===1)return{head:H2O,obj:'감귤밭 입구의 삼촌 만나기',hint:'삼촌 곁에 가면 저절로 이야기가 시작돼요',go:true};
  if(s===2)return{head:H2O,obj:'할아버지 감귤나무에서 감귤 받기',hint:'나무에 다가가면 시작돼요',go:true};
  if(s===3)return{head:H2O,obj:'나무 아래 빛나는 현무암 살펴보기',hint:'',go:true};
  return{head:H2O,obj:'감귤밭 삼촌에게 돌아가기',hint:'',go:true};}
function orGuide(){if(!orActive())return undefined;if(!OR.built)orBuild();const s=QS.ch2s;
  if(s===0)return{key:'or0',name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};
  if(s===1||s===4)return{key:'or'+s,name:'감귤밭 삼촌',place:'감귤밭 입구',x:OR.P[0],z:OR.P[1],radius:3};
  if(s===2)return{key:'or2',name:'할아버지 감귤나무',place:'감귤밭 입구 옆',x:OR.T[0],z:OR.T[1],radius:3.2};
  return{key:'or3',name:'빛나는 현무암',place:'할아버지 감귤나무 아래',x:OR.rock.position.x,z:OR.rock.position.z,radius:2};}
function orGo(){const g=guideInfo();if(!g)return true;const s=QS.ch2s;const[sx,sz]=openSpot(g.x+1.8,g.z+1.8,.6),fc=Math.atan2(g.x-sx,g.z-sz);
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;},()=>setTimeout(()=>{if(s===0)talkChunja();else if(s===1||s===4)orTalk();else if(s===2)orchardStart();else if(s===3)orRock();},150));return true;}
/* ---- 가까이 가면 ---- */
function orNear(L){if(!OR.built||QD.open)return;const px=player.position.x,pz=player.position.z,d=(x,z)=>Math.hypot(px-x,pz-z);
  const dn=d(OR.P[0],OR.P[1]);if(dn<3.2)L.push([dn*.4-2,'or_npc','E · 감귤밭 삼촌과 이야기하기']);
  const dt=d(OR.T[0],OR.T[1]);if(dt<3.4){if(orActive()&&QS.ch2s===2)L.push([dt*.4-2,'or_tree','E · 할아버지 감귤나무에서 감귤 받기']);else if(QS.ch2done)L.push([dt*.4-1.5,'or_harv','E · 🍊 감귤나무 흔들어 수확하기']);}
  if(orActive()&&QS.ch2s===3){const dr=d(OR.rock.position.x,OR.rock.position.z);if(dr<2.6)L.push([dr*.4-2.2,'or_rock','E · 빛나는 현무암 살펴보기']);}}
function orAct(n){const id=n[1];if(!id||!id.startsWith('or_'))return false;
  if(id==='or_npc'){orTalk();return true;}
  if(id==='or_tree'){orchardStart();return true;}
  if(id==='or_rock'){orRock();return true;}
  if(id==='or_harv'){orHarvest();return true;}
  return false;}
/* ---- 대화 ---- */
function orHalmang(){if(!orActive())return false;const s=QS.ch2s;
  if(s===0){dialogue([{who:'halmang',text:'장군이는 밥 잘 먹고 있니? 다행이다. …그런데 요즘 마을에 이상한 소문이 자꾸 들리는구나.'},{who:'halmang',text:'감귤밭 삼촌네 할아버지 감귤나무가 밤마다 빛이 난다는 거야. 백 년도 넘은 나무인데 말이지.'},
      {who:'narr',text:'(장군이가 할망 몰래 당신 옷자락을 잡아당긴다. "…가 보자게." 하고 속삭인다.)'},
      {who:'halmang',text:'삼촌이 오래된 이야기를 많이 안단다. 수확 철이라 일손도 모자랄 테니, 가서 좀 도와주렴.',choices:[{label:'✅ 수락 · 감귤밭 삼촌에게 가 볼게요',run:()=>{SFX.accept&&SFX.accept();QS.ch2s=1;qsave();toast('📜 퀘스트 수락: 감귤밭의 수상한 삼촌',3000);renderQHud();}},{label:'조금 이따가요',run:()=>{}}]}]);return true;}
  halmangHint(['','감귤밭 입구에 삼촌이 있을 거야. 마을 광장에서 서쪽 길로 가면 돼.','할아버지 감귤나무 감귤이 아주 달다더라. 열심히 받아 보렴.','나무 아래 돌이 빛난다고? …조심해서 살펴보거라.','삼촌한테 다시 가 보렴. 뭔가 보여 줄 게 있다던데.'][s]||'');return true;}
function halmangHint(text){dialogue([{who:'halmang',text,choices:[{label:'🛒 할망 가게 구경하기',run:()=>setTimeout(()=>{try{shopMenu();}catch(e){}},60)},{label:'알겠어요',run:()=>{}}]}]);}
function orTalk(){SFX.talk&&SFX.talk();const s=QS.ch2s;
  if(!orActive()){if(QS.ch2done){dialogue([{who:'samchon',text:['감귤 많이 따 가라게. 할아버지 나무는 하루에도 몇 번씩 감귤을 내준다니까.','그 지도… 언젠가 그 오름을 찾으면 나한테도 알려 줘.','장군아, 오늘은 감귤 껍질 먹지 마라잉.'][(Math.random()*3)|0]}]);}else dialogue([{who:'samchon',text:'어서 와. 감귤 맛 좀 볼래? …아, 지금은 바쁘다고? 허허.'}]);return;}
  if(s===0){dialogue([{who:'samchon',text:'어서 와. 감귤밭은 처음이지? 춘자 할망한테 먼저 인사드리고 오라게.'}]);return;}
  if(s===1){dialogue([{who:'samchon',text:'오, 네가 새로 온 며늘아기농장 주인이구나. …그 검은 염소는 왜 날 그렇게 쳐다보냐?'},{who:'goat',text:'"삼촌, 감귤 냄새가 좋다게."'},{who:'samchon',text:'……!! 염소가… 말을 해?!'},{who:'goat',text:'"앗… 실수했다게. 삼촌, 할망한테는 비밀이라게."'},{who:'samchon',text:'…흠흠. 놀라지 않은 척하마. 비밀은 지킬게. 사실 요즘 이 동네에 이상한 일이 한둘이 아니거든.'},
    {who:'samchon',text:'저기 할아버지 감귤나무 보이지? 백 년도 넘은 나무인데, 요즘 밤마다 빛이 나고 감귤이 저절로 떨어져.'},{who:'samchon',text:'감귤 수확 좀 도와주면, 내가 아는 오래된 이야기를 들려주지. 나무를 흔들고, 떨어지는 감귤을 바구니로 받으면 돼!'},
    {who:'hero',text:'좋아요, 해 볼게요!'}],()=>{QS.ch2s=2;qsave();renderQHud();toast('🌳 할아버지 감귤나무에 다가가 보세요',2600);});return;}
  if(s===2){dialogue([{who:'samchon',text:'할아버지 감귤나무는 바로 옆이야. 다가가면 바구니를 줄게.'}]);return;}
  if(s===3){dialogue([{who:'samchon',text:'나무 아래 돌이 빛난다고? 그건… 나도 처음 보는데. 한번 살펴보라게.'}]);return;}
  if(s===4){dialogue([{who:'hero',text:'삼촌, 나무 아래 현무암이 빛나면서 목소리가 들렸어요. 설문대할망의 이야기 조각이래요.'},{who:'samchon',text:'…설문대할망. 우리 할아버지가 늘 하시던 이야기네. 잠깐 기다려 봐.'},
    {who:'narr',text:'(삼촌이 창고에서 누렇게 바랜 종이 한 장을 꺼내 온다.)'},{who:'samchon',text:'할아버지가 남기신 오래된 제주 지도야. 평생 이상하다고 하셨지. 여기 봐.'},
    {who:'narr',text:'(우리 농장이 있는 표선 가까이에, 지금의 어떤 지도에도 없는 오름 하나가 그려져 있다.)'},{who:'goat',text:'"…이 오름, 어디서 본 것 같다게. 머리가 지끈거린다게."'},
    {who:'samchon',text:'이 지도, 네가 가져가. 말하는 염소에, 빛나는 돌에… 아무래도 네가 찾아야 할 것 같다.'}],()=>{orShowMap(()=>payOr());});return;}}
/* ---- 나무 아래 현무암 ---- */
function orRock(){if(QS.ch2s!==3)return;SFX.found&&SFX.found();
  dialogue([{who:'narr',text:'(나무뿌리 사이, 현무암 하나가 푸르게 빛나고 있다. 손을 대자 따뜻한 기운이 퍼진다.)'},{who:'narr',text:'(…아주 먼 곳에서 커다란 목소리가 들려온다.)'},
    {who:'voice',text:'"…나는 이 섬을 치마폭에 흙을 담아 만들었단다. 오름 하나하나에 이야기를 묻어 두었지…"'},{who:'voice',text:'"…그런데 한 오름은 아직 이름이 없구나. 그 이야기를 찾아 주렴…"'},
    {who:'goat',text:'"…할망 목소리라게. 설문대할망. 이건 할망이 남긴 이야기 조각이라게!"'}],()=>{QS.items.myth=(QS.items.myth||0)+1;QS.ch2s=4;qsave();renderQHud();toast('🧩 신화 조각을 얻었다! (2개째)',2800);});}
/* ---- 오래된 지도 보기 ---- */
function orShowMap(after){const m=el('div','position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,6,2,.72)');
  m.innerHTML=`<div style="width:min(420px,calc(var(--gw)*92));max-height:calc(var(--gh)*94);overflow:auto;background:#f3e2b8;border:4px solid #8a5a2a;border-radius:14px;padding:14px;color:#4a2c10;font:15px/1.6 Malgun Gothic,sans-serif;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.6)">
   <div style="font-weight:800;font-size:18px;margin-bottom:6px">🗺 할아버지의 오래된 제주 지도</div><canvas id="omc" width="380" height="250" style="width:100%;max-height:calc(var(--gh)*52);object-fit:contain;border-radius:8px;background:#e9d29c"></canvas>
   <div style="margin-top:6px">우리 농장이 있는 표선 가까이, <b style="color:#b0301a">지금은 없는 오름</b> 하나가 그려져 있다.</div><button id="omx" style="margin-top:10px;min-height:44px;padding:8px 22px;border:0;border-radius:14px;background:#8a5a2a;color:#fff;font:700 15px Malgun Gothic,sans-serif">닫기</button></div>`;
  document.body.appendChild(m);const c=m.querySelector('#omc'),x=c.getContext('2d');
  x.fillStyle='#e9d29c';x.fillRect(0,0,380,250);x.fillStyle='#7fb0c8';x.fillRect(0,0,380,250);x.fillStyle='#d9c08a';x.beginPath();x.ellipse(190,125,165,88,0,0,6.3);x.fill();x.strokeStyle='#8a5a2a';x.lineWidth=2;x.stroke();
  x.fillStyle='#8aa45a';x.beginPath();x.ellipse(190,118,34,26,0,0,6.3);x.fill();x.fillStyle='#4a2c10';x.font='bold 12px Malgun Gothic';x.textAlign='center';x.fillText('한라산',190,122);
  for(const[ox,oz,nm]of[[110,150,'오름'],[260,90,'오름'],[300,150,'성산'],[80,100,'오름']]){x.fillStyle='#a8b86a';x.beginPath();x.arc(ox,oz,9,0,6.3);x.fill();x.fillStyle='#4a2c10';x.font='10px Malgun Gothic';x.fillText(nm,ox,oz+20);}
  x.fillStyle='#ffcf5a';x.beginPath();x.arc(235,170,12,0,6.3);x.fill();x.strokeStyle='#b0301a';x.lineWidth=3;x.beginPath();x.arc(235,170,18,0,6.3);x.stroke();x.fillStyle='#b0301a';x.font='bold 13px Malgun Gothic';x.fillText('??? 오름',235,200);
  x.fillStyle='#4a2c10';x.font='10px Malgun Gothic';x.fillText('표선',300,190);
  m.querySelector('#omx').onclick=()=>{m.remove();after&&after();};}
/* ---- 보상 + 클리어 ---- */
function payOr(){if(QS.ch2done)return;QS.ch2done=1;QS.ch2s=5;QS.coins+=200;QS.xp=(QS.xp||0)+150;QS.items.map=1;QS.items.tang=(QS.items.tang||0)+12;qsave();renderQHud();SFX.fanfare&&SFX.fanfare();
  const m=el('div','position:fixed;inset:0;z-index:55;display:flex;align-items:center;justify-content:center;background:radial-gradient(rgba(255,190,90,.35),rgba(15,10,28,.93));opacity:0;transition:opacity .6s');
  m.innerHTML=`<div style="width:min(440px,calc(var(--gw)*92));max-height:calc(var(--gh)*92);overflow:auto;background:#fff3cf;border:4px solid #e09b1a;border-radius:22px;padding:20px 22px;color:#3a2410;font:15px/1.75 Malgun Gothic,sans-serif;text-align:center">
   <div style="font-size:13px;letter-spacing:4px;color:#b5651d;font-weight:800">CHAPTER 2 CLEAR</div><div style="font-size:26px;font-weight:800;margin:4px 0 10px">감귤밭의 수상한 삼촌</div>
   <div style="text-align:left;background:#fbe6b0;border-radius:14px;padding:10px 14px">✨ 경험치 +150 (Lv.${1+Math.floor(QS.xp/100)})<br>🪙 코인 +200<br>🍊 감귤 ×12 <span style="font-size:12px">→ 할망 가게에서 팔거나 염소 간식으로</span><br>🧩 신화 조각 · 🗺 오래된 지도 <span style="font-size:12px">→ 가방에서 다시 보기</span></div>
   <div style="margin:10px 0 2px;text-align:left"><b style="color:#2e7d32">🔓 새로 열린 것</b><br>· 할아버지 감귤나무에서 감귤 수확<br>· 제3장 「밤마다 움직이는 돌하르방」 — 춘자 할망에게 가 보세요</div>
   <button id="orOk" style="margin-top:12px;min-height:48px;padding:10px 26px;border:0;border-radius:16px;background:#e0641a;color:#fff;font:800 16px Malgun Gothic,sans-serif">계속 플레이하기</button></div>`;
  document.body.appendChild(m);requestAnimationFrame(()=>m.style.opacity='1');m.querySelector('#orOk').onclick=()=>{m.remove();renderQHud();};}
/* ---- 1장 이후: 감귤 수확 ---- */
function orHarvest(){const now=performance.now();if(now-OR.lastShake<20000){toast('🌳 잠시 뒤에 다시 흔들어 보세요',1600);return;}OR.lastShake=now;OR.shakeT=.8;const n=2+((Math.random()*3)|0);QS.items.tang=(QS.items.tang||0)+n;qsave();SFX.found&&SFX.found();toast(`🍊 감귤 ${n}개를 수확했어요! (가진 감귤 ${QS.items.tang}개)`,2200);}
/* ---- 매 프레임 ---- */
let _orAutoIn=false;
function orTick(dt,t){if(GAME.phase!=='play')return;if(QS.stage>=6&&!OR.built)orBuild();if(!OR.built)return;
  const s=QS.ch2s,act=orActive();
  OR.tag.position.set(OR.P[0],H(OR.P[0],OR.P[1])+2.75,OR.P[1]);OR.tag.scale.set(2.3,.575,1);OR.ttag.position.set(OR.T[0],H(OR.T[0],OR.T[1])+5.6,OR.T[1]);OR.ttag.scale.set(2.8,.7,1);
  OR.mark.visible=act&&(s===1||s===4);OR.mark.position.set(OR.P[0],H(OR.P[0],OR.P[1])+3.5+Math.sin(t*3)*.12,OR.P[1]);
  const glowOn=act&&s===3;OR.rock.material.emissiveIntensity+=((glowOn?1.2+Math.sin(t*3)*.4:0)-OR.rock.material.emissiveIntensity)*Math.min(1,dt*3);OR.glow.intensity=OR.rock.material.emissiveIntensity*1.6;
  if(OR.shakeT>0){OR.shakeT-=dt;OR.tree.rotation.z=Math.sin(t*40)*.03*OR.shakeT;}else OR.tree.rotation.z=0;
  if(OR.npc.head)OR.npc.head.rotation.y=Math.sin(t*.7)*.25;
  /* 삼촌 곁에 가면 (할 이야기가 있을 때) 저절로 대화 */
  if(!act||QD.open||window.__frz||window.__mgActive)return;const p=player.position,d=Math.hypot(p.x-OR.P[0],p.z-OR.P[1]);
  if(d>5)_orAutoIn=false;if(d<3.2&&!_orAutoIn){_orAutoIn=true;if(s===1||s===4)orTalk();}}
/* ---- 지도에 표시 ---- */
function orMapDraw(x){if(!OR.built)return;x.save();x.font='bold 8.5px Malgun Gothic,sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.9)';x.fillStyle='#3a2410';
  const X=mx(OR.P[0]),Z=mz(OR.P[1]);x.fillStyle='#f08a1c';x.beginPath();x.arc(X,Z,3.6,0,6.3);x.fill();x.fillStyle='#3a2410';x.strokeText('삼촌',X,Z-6);x.fillText('삼촌',X,Z-6);x.restore();}
window.__or={OR,orBuild,orTalk,orRock,orHarvest,payOr,orShowMap,orGuide,orObjective};
