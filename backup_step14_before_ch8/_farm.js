/* ===== STEP 2 : 살아 움직이는 흑염소 농장 ===== */
const FEEDER=[27,-7.6];
const PAS={x0:21,x1:43,z0:-23,z1:-5},BARN_IN=[26,-33],GATE=[26,-27.2],TROUGH=[34,-7.5];
const phaseOf=h=>h<11?['아침','graze']:h<15?['한낮','rest']:h<19?['오후','play']:h<22?['저녁','home']:['밤','sleep'];
const PERS={
  '의젓함':{hungerRate:.8,shy:0,curious:.2,play:.1,desc:'차분하고 믿음직'},
  '먹보':{hungerRate:1.7,shy:0,curious:.5,play:.15,desc:'먹을 것만 보면 달려옴'},
  '겁쟁이':{hungerRate:.8,shy:1,curious:0,play:.1,desc:'낯을 가림, 친해지기 전엔 도망'},
  '장난꾸러기':{hungerRate:1,shy:0,curious:.4,play:1,desc:'폴짝폴짝 장난 대장'},
  '호기심쟁이':{hungerRate:.9,shy:.2,curious:1,play:.4,desc:'사람 곁을 맴돌며 킁킁'}};
const GD=[['먹물이','의젓함',0,0x1d1a1c],['콩이','먹보',0,0x211b1a],['쌀이','겁쟁이',0,0x1a1a1f],['보리','장난꾸러기',0,0x241c1a],['감귤이','호기심쟁이',0,0x1f1a1a],['호두','겁쟁이',1,0x573328],['칠백이','의젓함',0,0x2a1f1b,1.2],['대박이','먹보',0,0x3a2a22],['복길이','호기심쟁이',0,0x1a1a1c],['블초','겁쟁이',0,0x30221d],['장군이','장난꾸러기',0,0x151416,1.32],['팔팔이','장난꾸러기',1,0x3d2a22]];
/* 말풍선 아이콘 */
const _ic={};function icon(ch){if(_ic[ch])return _ic[ch];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.font='64px Segoe UI Emoji, Apple Color Emoji, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,48,52);return _ic[ch]=new THREE.CanvasTexture(c);}
function mkTag(n){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='700 34px Malgun Gothic, sans-serif';x.textAlign='center';x.textBaseline='middle';const w=Math.min(244,x.measureText(n).width+40);x.fillStyle='rgba(60,38,20,.86)';x.beginPath();x.roundRect(128-w/2,8,w,48,22);x.fill();x.strokeStyle='#e8c27a';x.lineWidth=3;x.stroke();x.fillStyle='#fff3d0';x.fillText(n,128,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.scale.set(1.5,.375,1);s.renderOrder=29;scene.add(s);return s;}
function mkBubble(){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('🌿'),transparent:true,depthTest:false}));s.scale.set(.8,.8,1);s.renderOrder=30;s.visible=false;scene.add(s);return s;}
goats.length=0;
GD.forEach((d,i)=>{const[n,p,kid,col,big]=d;const sc=kid?.62:1.1*(big||1);const g=makeGoat({body:col,snout:0x3a3036},sc);const gx=PAS.x0+2+R()*(PAS.x1-PAS.x0-4),gz=PAS.z0+2+R()*(PAS.z1-PAS.z0-4);g.position.set(gx,H(gx,gz),gz);scene.add(g);
  goats.push({n,p,kid,sc,g,hunger:20+R()*30,bond:p==='겁쟁이'?0:(i===0?15:5),st:'graze',tm:R()*4,tx:g.position.x,tz:g.position.z,hop:0,vy:0,bub:mkBubble(),tag:mkTag(n),eatT:0,run:0,toFeeder:false,pet:0,lost:false,mood:0,partner:null});});
/* 물통 / 먹이 상자 */
const troughG=new THREE.Group();{const wd2=new THREE.MeshStandardMaterial({color:0x8a5a30,roughness:.9});
  troughG.add(mesh(new THREE.BoxGeometry(3,.7,1),wd2,0,.35,0,true));troughG.add(mesh(new THREE.BoxGeometry(2.6,.1,.65),new THREE.MeshStandardMaterial({color:0x3a2a1a}),0,.62,0));
  const wtr=mesh(new THREE.BoxGeometry(2.6,.08,.65),new THREE.MeshStandardMaterial({color:0x4aa8e8,roughness:.1,metalness:.2,transparent:true,opacity:.9}),0,.35,0);troughG.userData.water=wtr;troughG.add(wtr);
  troughG.position.set(TROUGH[0],H(TROUGH[0],TROUGH[1]),TROUGH[1]);scene.add(troughG);solids.push({x:TROUGH[0],z:TROUGH[1],r:1.7});}
const feederG=new THREE.Group();{const wd2=new THREE.MeshStandardMaterial({color:0x7a4f2b,roughness:.9});
  feederG.add(mesh(new THREE.BoxGeometry(3.2,.8,1.1),wd2,0,.4,0,true));feederG.add(mesh(new THREE.BoxGeometry(2.8,.12,.75),new THREE.MeshStandardMaterial({color:0x2a1c10}),0,.76,0));
  const heap=mesh(new THREE.SphereGeometry(1.3,14,8),new THREE.MeshStandardMaterial({color:0xe0b64a,roughness:1}),0,.74,0,true);heap.scale.set(1,.0001,.35);feederG.userData.heap=heap;feederG.add(heap);
  for(const s of[-1,1])feederG.add(mesh(new THREE.BoxGeometry(.2,.8,.2),wd2,s*1.5,.4,.62,true));
  feederG.position.set(FEEDER[0],H(FEEDER[0],FEEDER[1]),FEEDER[1]);scene.add(feederG);solids.push({x:FEEDER[0],z:FEEDER[1],r:1.7});}
const binPos=[21.6,-33.2];{const b=new THREE.Group();b.add(mesh(new THREE.BoxGeometry(1.2,.9,.9),new THREE.MeshStandardMaterial({color:0x9a6a3a,roughness:.9}),0,.45,0,true));const grain=mesh(new THREE.SphereGeometry(.55,12,8),new THREE.MeshStandardMaterial({color:0xd8b04a,roughness:1}),0,.95,0,true);grain.scale.set(1,.45,.8);b.add(grain);b.position.set(binPos[0],H(binPos[0],binPos[1])+.14,binPos[1]);scene.add(b);solids.push({x:binPos[0],z:binPos[1],r:.8});}
/* 상태 */
function farmM3(){return typeof QS!=='undefined'&&QS.stage>=5;}
const F={veg:0,grain:0,water:0,trough:0,feed:0,found:false,m1:false,m2:false,m3:false,lostN:null};
const bucketHud=()=>`${F.veg?`🥬채소 ${F.veg}`:''} ${F.water?'🪣물':''} ${F.feed?`🌾먹이 ${F.feed}`:''}`;
/* HUD */
const mbox=el('div','position:fixed;right:18px;top:318px;width:250px;background:rgba(70,45,25,.86);border:2px solid #e8c27a;border-radius:14px;padding:10px 14px;font-size:13.5px;line-height:1.7;color:#fff7e6;text-shadow:0 1px 3px #000');
function hudFarm(){const[ph]=phaseOf(CLK.hour),hh=Math.floor(CLK.hour),mm=Math.floor((CLK.hour%1)*60/10)*10,ap=hh<12?'오전':'오후';
  const row=(d,t)=>`<div style="${d?'color:#a9e0a0;text-decoration:line-through':''}">${d?'☑':'☐'} ${t}</div>`;
  const fol=goats.filter(g=>g.follow).length;
  mbox.innerHTML=`<div style="color:#ffd77a;font-weight:700">🕒 ${ap} ${hh%12||12}:${String(mm).padStart(2,'0')} · ${WORD(CLK.hour)}</div><div style="font-size:12px;color:#bfe3ff">${envLabel()}</div><div style="font-size:12px;color:#e8c27a;margin-bottom:3px">🐐 따라오는 염소 ${fol}/3 ${bucketHud()}</div>`+
   row(F.m1,'물통 채우기 (우물 → 목장 물통)')+row(F.m2,'먹이 준비하기 (축사 먹이 상자)')+row(farmM3(),farmM3()?'염소 찾기 — 장군이를 찾았어요!':(typeof QS!=='undefined'&&QS.stage>=1)?'염소 찾기 — 장군이가 안 보여요':'염소 찾기 (춘자 할망에게 사정을 들어 보세요)')+(F.m1&&F.m2&&farmM3()?'<div style="margin-top:4px;color:#ffe08a">🌟 오늘 농장 일과 끝!</div>':'');}
/* 염소 행동 */
const clampP=(v,a,b)=>Math.max(a,Math.min(b,v));
function pickT(gt){gt.toFeeder=false;gt.run=Math.random()<.55?1:0;
  if(F.grain>0&&gt.hunger>35&&Math.random()<.8){gt.toFeeder=true;gt.tx=FEEDER[0]+(Math.random()-.5)*2.4;gt.tz=FEEDER[1]+(Math.random()<.5?-1.6:1.6);return;}
  gt.tx=PAS.x0+R()*(PAS.x1-PAS.x0);gt.tz=PAS.z0+R()*(PAS.z1-PAS.z0);}
function setIcon(gt,ch){if(gt._ic!==ch){gt._ic=ch;gt.bub.material.map=icon(ch);gt.bub.material.needsUpdate=true;}}
function goatLabel(gt){const hl=gt.hunger>75?'배고픔!':gt.hunger>45?'출출':'배부름';return `E 쓰다듬기 · F 먹이(${F.feed}) — ${gt.n} (${gt.p}) · ${hl} · ♥${Math.floor(gt.bond)}${gt.follow?' · 따라오는 중':''}`;}

/* ===== 염소 돌보기 화면 ===== */
let panelG=null;
const pbox=el('div','position:fixed;left:50%;bottom:78px;transform:translateX(-50%);width:min(460px,calc(var(--gw)*92));display:none;background:rgba(48,32,18,.95);border:2px solid #e8c27a;border-radius:18px;padding:14px 18px;color:#fff7e6;box-shadow:0 8px 30px rgba(0,0,0,.5)');
function bar(label,val,col){return `<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin:3px 0"><span style="width:56px">${label}</span><div style="flex:1;height:10px;background:rgba(255,255,255,.18);border-radius:6px;overflow:hidden"><div style="width:${Math.max(0,Math.min(100,val))}%;height:100%;background:${col}"></div></div><span style="width:30px;text-align:right">${Math.floor(val)}</span></div>`;}
const SPEAK={'의젓함':['음, 오늘도 풀이 맛있구나.','네가 왔구나. 든든하다.','배고프다… 하지만 참을 수 있어.'],'먹보':['뭐 먹을 거 없어요? 😋','킁킁, 간식 냄새가 나는데!','배고파요오… 안아주지 말고 먹이 주세요!'],'겁쟁이':['…가까이 와도 돼요?','(몸을 웅크리고 쳐다본다)','배가 고픈데… 말은 못 하겠어요…'],'장난꾸러기':['놀자놀자! 폴짝폴짝!','나 잡아 봐라~ 메에!','배고프면 심심해요! 놀아 주세요!'],'호기심쟁이':['그건 뭐예요? 냄새 맡아 봐도 돼요?','오늘은 어디 가요? 따라가고 싶어요!','배고파요… 주머니에서 좋은 냄새가 나요.']};
function speech(gt){const L=SPEAK[gt.p];if(gt.hunger>70)return L[2];if(gt.bond>=60)return '😊 '+L[1];return gt.bond>=25?L[1]:L[0];}
function renderPanel(){const gt=panelG;if(!gt)return;const hungry=gt.hunger>70;
  const btn=(k,ic,t,sub,on)=>`<button data-a="${k}" style="flex:1;min-width:84px;padding:8px 4px;background:${on?'#ffd36a':'rgba(255,224,138,.18)'};color:${on?'#3a2410':'#fff7e6'};border:1px solid #e8c27a;border-radius:12px;cursor:pointer;font:700 13px Malgun Gothic,sans-serif"><div style="font-size:20px">${ic}</div>${t}<div style="font-size:10.5px;font-weight:400;opacity:.85">${sub}</div></button>`;
  pbox.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:baseline"><div><b style="font-size:18px;color:#ffd77a">🐐 ${gt.n}</b> <span style="font-size:12px;color:#e8c27a">${gt.kid?'아기 · ':''}${gt.p} — ${PERS[gt.p].desc}</span></div><button data-a="close" style="background:none;border:0;color:#e8c27a;font-size:18px;cursor:pointer">✕</button></div>
  <div style="background:rgba(0,0,0,.25);border-radius:10px;padding:6px 10px;margin:6px 0;font-size:14px">💬 ${hungry?'<span style="color:#ff9a9a">':'<span>'}${gt.hugT>0?'(품에 안겨 눈을 감는다) 따뜻해요…':gt.playT>0?'메에에~ 신난다! 🎵':speech(gt)}</span></div>
  ${bar('🍽 배고픔',gt.hunger,gt.hunger>70?'#e5604a':'#e8b04a')}${bar('♥ 친밀도',gt.bond,'#f07aa8')}
  <div style="display:flex;gap:6px;margin-top:8px">${btn('pet','🤚','쓰다듬기','1 · 친밀도 +',false)}${btn('hug','🤗','안아주기','2 · 달래기',hungry)}${btn('play','🎾','놀아주기','3 · 같이 뛰기',gt.p==='장난꾸러기')}${btn('feed','🌾',`먹이 주기`,`4 / F · ${F.feed}개`,hungry)}${(QS.items&&QS.items.golden>0)?btn('gold','🍊','황금 감귤','선물 · '+QS.items.golden+'개',true):''}</div>`;
  pbox.querySelectorAll('button').forEach(b=>b.onclick=()=>doAct(b.dataset.a));}
function openPanel(gt){if((gt.lost&&!F.found)||gt.away)return;panelG=gt;pbox.style.display='block';window.__frz=1;gt.st=gt.st==='flee'?'graze':gt.st;renderPanel();}
function closePanel(){panelG=null;pbox.style.display='none';if(!dlgOpen&&!nameOpen)window.__frz=0;}
function doAct(a){const gt=panelG;if(!gt)return;
  if(a==='close')return closePanel();
  if(a==='gold'){if(!(QS.items.golden>0))return;QS.items.golden--;gt.bond=Math.min(100,gt.bond+25);gt.hunger=Math.max(0,gt.hunger-30);qsave();SFX.fanfare&&SFX.fanfare();toast(`🍊 ${gt.n}에게 황금 감귤을 선물했어요! 친밀도 +25`,2600);renderPanel();return;}
  if(a==='pet'){petGoat(gt,true);}
  else if(a==='hug'){if(gt.hugT>0)return;if(gt.p==='겁쟁이'&&gt.bond<30){gt.bond+=1;toast(`${gt.n}가 품에서 버둥거리다 빠져나갔다… (먼저 먹이로 친해지세요)`,2800);gt.st='flee';gt.tm=2;closePanel();return;}
    gt.hugT=3;gt.bond=Math.min(100,gt.bond+(gt.hunger>70?9:6));gt.hunger=Math.max(0,gt.hunger-(gt.hunger>70?8:2));gt.mood=3;toast(`🤗 ${gt.n}를 꼭 안아 주었다 (친밀도 ${Math.floor(gt.bond)})`,2200);checkFollow(gt);}
  else if(a==='play'){if(gt.playT>0)return;if(gt.hunger>88){toast(`${gt.n}가 배가 너무 고파 놀 기운이 없다… 먼저 먹이를!`,2600);}else{gt.playT=5;gt.bond=Math.min(100,gt.bond+(gt.p==='장난꾸러기'?12:7));gt.hunger=Math.min(100,gt.hunger+9);gt.mood=4;toast(`🎾 ${gt.n}와 신나게 놀았다! (친밀도 ${Math.floor(gt.bond)})`,2400);checkFollow(gt);closePanel();return;}}
  else if(a==='feed')feedGoat(gt);
  renderPanel();}
addEventListener('keydown',e=>{if(!panelG)return;if(e.key==='Escape'){closePanel();return;}const m={'1':'pet','2':'hug','3':'play','4':'feed'}[e.key];if(m)doAct(m);});
setInterval(()=>{if(panelG){if(Math.hypot(panelG.g.position.x-player.position.x,panelG.g.position.z-player.position.z)>6)closePanel();else renderPanel();}},400);
function petGoat(gt,fromPanel){if(gt.lost&&!F.found)return;
  if(gt.p==='겁쟁이'&&gt.bond<20&&gt.pet<=0){gt.st='flee';gt.tm=3;gt.bond+=1.5;toast(`🐐 ${gt.n}가 깜짝 놀라 도망쳤다! (겁쟁이는 먹이로 친해지세요)`,3000);gt.pet=1.2;return;}
  if(gt.pet>0&&!fromPanel){toast(`${gt.n}가 아직 쑥스러워한다…`,1200);return;}
  gt.pet=1.0;gt.bond=Math.min(100,gt.bond+(gt.p==='의젓함'?7:5));gt.mood=2.5;gt.hop=gt.kid?1:0;toast(`❤️ ${gt.n}를 쓰다듬었다 (친밀도 ${Math.floor(gt.bond)})`,1800);checkFollow(gt);}
const fxs=[];
function hayBundle(sc=1){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0xe4c15a,roughness:1});for(let i=0;i<9;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.012,.02,.62*sc,5),m);c.position.set((Math.random()-.5)*.16*sc,0,(Math.random()-.5)*.12*sc);c.rotation.set((Math.random()-.5)*.4,0,(Math.random()-.5)*.4);g.add(c);}
  const band=new THREE.Mesh(new THREE.TorusGeometry(.085*sc,.015*sc,5,12),new THREE.MeshStandardMaterial({color:0x8a5a30}));band.rotation.x=Math.PI/2;g.add(band);return g;}
const handHay=hayBundle(1);handHay.position.set(0,-.7,.12);handHay.rotation.x=.5;handHay.visible=false;player.userData.arms[1].add(handHay);
function goatMouth(gt){const v=new THREE.Vector3(0,1.15*gt.sc/1.1*1.0,1.05*gt.sc/1.1);return gt.g.localToWorld(v);}
function spawnHay(gt){const m=hayBundle(1.2);m.userData.start=new THREE.Vector3(player.position.x+Math.sin(player.rotation.y)*.4,player.position.y+1.2,player.position.z+Math.cos(player.rotation.y)*.4);scene.add(m);fxs.push({m,t:0,gt,kind:'hay'});}
function spawnGrain(){for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.05,5,4),new THREE.MeshStandardMaterial({color:0xe0b64a,roughness:1}));m.position.set(player.position.x+Math.sin(player.rotation.y)*.5,player.position.y+1.3,player.position.z+Math.cos(player.rotation.y)*.5);scene.add(m);fxs.push({m,t:-i*.04,kind:'grain',v:new THREE.Vector3((Math.random()-.5)*.8,2+Math.random(),(Math.random()-.5)*.8)});}}
function updateFx(dt){for(let i=fxs.length-1;i>=0;i--){const o=fxs[i];o.t+=dt;if(o.t<0){o.m.visible=false;continue;}o.m.visible=true;
  if(o.kind==='hay'){const to=goatMouth(o.gt);if(o.t<.4){const k=o.t/.4;o.m.position.lerpVectors(o.m.userData.start,to,k);o.m.position.y+=Math.sin(k*Math.PI)*.5;}else o.m.position.copy(to);o.m.rotation.y+=dt*2;const s=o.t<.5?1:Math.max(.05,1-(o.t-.5)/2.3);o.m.scale.setScalar(s);if(o.t>2.9){scene.remove(o.m);fxs.splice(i,1);}}
  else{o.v.y-=9*dt;o.m.position.addScaledVector(o.v,dt);const ty=feederG.position.y+.75;if(o.m.position.y<ty&&o.t>.15){scene.remove(o.m);fxs.splice(i,1);}else if(o.t>2){scene.remove(o.m);fxs.splice(i,1);}}}}
function feedGoat(gt){if(!F.feed){toast('🌾 먹이가 없다. 축사 먹이 상자에서 먹이를 준비하세요!',2600);return;}
  if(gt.hunger<12){toast(`${gt.n}는 배불러서 고개를 돌린다.`,1800);return;}
  F.feed--;spawnHay(gt);gt.eatT=2.8;gt.hunger=Math.max(0,gt.hunger-55);gt.bond=Math.min(100,gt.bond+(gt.p==='먹보'?16:10));gt.mood=3;gt.st=gt.st==='flee'?'graze':gt.st;toast(`🍊 ${gt.n}가 와작와작! (친밀도 ${Math.floor(gt.bond)} · 남은 먹이 ${F.feed})`,2200);checkFollow(gt);
  if(F.feed===0&&!F.m2){}}
function checkFollow(gt){if(gt.bond>=60&&!gt.follow){if(goats.filter(g=>g.follow).length>=3){toast(`${gt.n}도 친해졌지만 이미 3마리가 따라다닌다.`,2600);return;}gt.follow=true;gt.st='follow';toast(`💛 ${gt.n}가 이제 당신을 졸졸 따라다닙니다! (배고프면 다시 무리로 돌아가니 먹이를 챙겨 주세요)`,4200);}}
addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='f'||dlgOpen||nameOpen||window.__mgActive)return;if(panelG){feedGoat(panelG);renderPanel();return;}let b=null,bd=3.2;for(const g of goats){if((g.lost&&!F.found)||g.away)continue;const d=Math.hypot(g.g.position.x-player.position.x,g.g.position.z-player.position.z);if(d<bd){bd=d;b=g;}}if(b)feedGoat(b);else toast('가까이 있는 염소가 없다. (염소 곁에서 F)',1600);});
/* 상호작용 확장 */
function nearCrop(){const C=window.__crops;if(!C)return null;const px=player.position.x,pz=player.position.z;if(px<14||px>33||pz<9||pz>20)return null;let b=null,bd=1.7;for(const c of C.CR){if(!c.on)continue;const d=Math.hypot(px-c.x,pz-c.z);if(d<bd){bd=d;b={c,d};}}return b;}
function cropTick(dt){const C=window.__crops;if(!C)return;let ch=false;for(const c of C.CR){if(c.on)continue;c.t+=dt;if(c.t>45){c.on=true;const M=new THREE.Matrix4().makeScale(c.lettuce?1.2:1,c.lettuce?.5:.75,c.lettuce?1.2:1);M.setPosition(c.x,.35,c.z);C.cab.setMatrixAt(c.i,M);ch=true;}}if(ch)C.cab.instanceMatrix.needsUpdate=true;}
function farmNear(L){
  {const cr=nearCrop();if(cr)L.push([cr.d,'f_crop',`E · ${cr.c.lettuce?'상추':'양배추'} 뜯기 (염소 사료용 · 들고 있는 채소 ${F.veg})`]);}
  {const dd=Math.hypot(player.position.x-FEEDER[0],player.position.z-FEEDER[1]);if(dd<3.4)L.push([dd,'f_feeder',(F.feed||F.veg)?'E · 사료통에 사료·채소 붓기':F.grain>0.2?'E · 사료통 (사료가 남아 있어요)':'E · 사료통이 비어 있다 (먼저 먹이 준비!)']);}const px=player.position.x,pz=player.position.z,d=(x,z)=>Math.hypot(px-x,pz-z);
  if(d(TROUGH[0],TROUGH[1])<3.2)L.push([d(TROUGH[0],TROUGH[1]),'f_trough',F.water?'E · 물통에 물 붓기':F.trough?'E · 물통 물이 가득하다':'E · 물통 살펴보기']);
  if(d(binPos[0],binPos[1])<2.8)L.push([d(binPos[0],binPos[1]),'f_bin',F.feed>=6?'E · 먹이가 가득하다':'E · 먹이 준비하기 (곡식·감귤 껍질)']);
}
function wellLabel(){return F.water?'E · 우물 (양동이에 물이 가득)':'E · 우물에서 물 긷기';}
function farmAct(n){
  if(n[1]==='goat'){if(panelG)closePanel();else openPanel(n[3]);return true;}
  if(n[1]==='well'){if(F.water){toast('🪣 이미 물을 길었다. 목장 물통으로 가져가자!',2600);}else{F.water=1;toast('💧 두레박으로 물을 길었다. 목장의 물통으로 가져가자!',3200);}hudFarm();return true;}
  if(n[1]==='f_crop'){const cr=nearCrop();if(cr){if(F.veg>=8){toast('🥬 더 못 들어요! 사료통에 먼저 부어 주세요.',2000);return true;}const c=cr.c,C=window.__crops;c.on=false;c.t=0;F.veg++;const M=new THREE.Matrix4().makeScale(.001,.001,.001);M.setPosition(c.x,.35,c.z);C.cab.setMatrixAt(c.i,M);C.cab.instanceMatrix.needsUpdate=true;SFX.found&&SFX.found();toast(`🥬 ${c.lettuce?'상추':'양배추'}를 뜯었다! (${F.veg}개) 사료통에 넣어 주세요.`,2200);hudFarm();}return true;}
  if(n[1]==='f_feeder'&&F.veg>0&&!F.feed){F.grain=Math.min(8,F.grain+F.veg*1.3);toast(`🥬 채소 ${F.veg}개를 사료통에 넣었다! 염소들이 몰려옵니다.`,3200);F.veg=0;spawnGrain();hudFarm();return true;}
  if(n[1]==='f_feeder'){if(F.veg>0){F.grain=Math.min(8,F.grain+F.veg*1.3);F.veg=0;}if(F.feed>0){F.feed--;F.grain=Math.min(8,F.grain+2.5);spawnGrain();toast('🌾 사료통에 사료를 쏟아부었다! 배고픈 염소들이 몰려옵니다.',3200);}else toast('들고 있는 먹이가 없다. 축사 먹이 상자에서 먹이를 준비하세요!',2600);hudFarm();return true;}
  if(n[1]==='f_trough'){if(F.water){F.water=0;F.trough=1;F.m1=true;troughG.userData.water.position.y=.58;toast('✅ 물통에 물을 가득 채웠다! (미션 완료)',3200);}else if(F.trough)toast('물통은 이미 가득 차 있다.',1800);else toast('물통이 비어 있다. 우물에서 물을 길어 오자!',2600);hudFarm();return true;}
  if(n[1]==='f_bin'){if(F.feed>=6)toast('먹이 주머니가 가득 찼다.',1800);else{F.feed=6;F.m2=true;toast('✅ 먹이를 6인분 준비했다! 염소 곁에서 F로 먹이를 주세요.',3400);}hudFarm();return true;}
  return false;}
/* 길 잃은 염소 : 감귤밭 근처 */
let _hudT=0;
var farmUpdate=function(dt,t){if(window.__mgActive)return;
  CLK.hour+=dt*24/720*ENV.speed*(ENV.tFreeze?0:1);if(CLK.hour>=24){CLK.hour-=24;CLK.day++;}
  let[,ph]=phaseOf(CLK.hour);if((ENV.weather==='rain'||ENV.weather==='snow')&&(ph==='graze'||ph==='rest'||ph==='play'))ph='home';const px=player.position.x,pz=player.position.z;
  _hudT-=dt;if(_hudT<=0){_hudT=.5;hudFarm();}
  handHay.visible=F.feed>0;feederG.userData.heap.scale.set(1,Math.max(.0001,Math.min(.4,F.grain/8*.42)),.35);updateFx(dt);
  let fi=0;
  for(const gt of goats){if(gt.away)continue;const g=gt.g,p=g.position;gt.pet-=dt;gt.mood-=dt;gt.hunger=Math.min(100,gt.hunger+dt*.45*PERS[gt.p].hungerRate);
    const P=PERS[gt.p];const dx=px-p.x,dz=pz-p.z,d=Math.hypot(dx,dz);let sp=0,tx=null,tz=null,ic='',ang=null;
    if(gt.lost){gt.st='lost';ic=(Math.sin(t*2)>.2)?'❓':'💦';setIcon(gt,ic);gt.bub.visible=d<28;gt.bub.position.set(p.x,p.y+(gt.sc>1?2.95:2.1),p.z);p.y=H(p.x,p.z);g.rotation.y+=Math.sin(t*1.3)*dt*.8;continue;}
    if(gt.eatT>0){gt.eatT-=dt;let da=Math.atan2(px-p.x,pz-p.z)-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*5);p.y=H(p.x,p.z);g.rotation.x+=(.38-g.rotation.x)*Math.min(1,dt*8);g.userData.legs.forEach(l=>l.rotation.x=0);setIcon(gt,'🍽️');gt.bub.visible=true;gt.bub.position.set(p.x,p.y+(gt.sc>1?2.95:2.1),p.z);continue;}
    if(gt.hugT>0){gt.hugT-=dt;const a=player.rotation.y;p.x=px+Math.sin(a)*.75;p.z=pz+Math.cos(a)*.75;p.y=player.position.y+.95;g.rotation.y=a+Math.PI;g.userData.legs.forEach(l=>l.rotation.x=.3);setIcon(gt,'🤗');gt.bub.visible=true;gt.bub.position.set(p.x,p.y+(gt.sc>1?2.0:1.6),p.z);continue;}
    if(gt.playT>0){gt.playT-=dt;gt.ang=(gt.ang||0)+dt*2.6;const R2=2.3;p.x=px+Math.cos(gt.ang)*R2;p.z=pz+Math.sin(gt.ang)*R2;g.rotation.y=-gt.ang+Math.PI;const hh=Math.abs(Math.sin(t*7+gt.ang*2))*.55;p.y=H(p.x,p.z)+hh;g.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*16+i*1.6)*.6);setIcon(gt,'🎵');gt.bub.visible=true;gt.bub.position.set(p.x,p.y+(gt.sc>1?2.95:2.1),p.z);continue;}
    /* 우선순위 1: 따라다니기 */
    if(gt.follow){gt.st='follow';const off=(fi++)*1.7+2.4,ba=player.rotation.y+Math.PI+(fi%2?.7:-.7);tx=px+Math.sin(ba)*off;tz=pz+Math.cos(ba)*off;const dd=Math.hypot(tx-p.x,tz-p.z);if(dd>28){p.x=tx;p.z=tz;p.y=H(tx,tz);}if(dd>.5){sp=dd>6?6:2.8;ang=Math.atan2(tx-p.x,tz-p.z);}ic=gt.hunger>75?'❗':(gt.mood>0?'💛':'');
      if(gt.hunger>90&&gt.bond>0)gt.bond=Math.max(0,gt.bond-dt*.3);if(gt.bond<45){gt.follow=false;gt.st='graze';toast(`${gt.n}가 배가 고파 다시 무리로 돌아갔다…`,2600);}}
    else{
      /* 플레이어 반응 : 성격별 */
      if(d<6.5&&gt.st!=='flee'){
        if(P.shy>.8&&gt.bond<35){gt.st='flee';gt.tm=2.5;}
        else if(P.curious>.8&&gt.bond>=10&&d>2.4){gt.st='curious';gt.tm=2;}
        else if(gt.p==='먹보'&&gt.hunger>45&&d>2.2){gt.st='curious';gt.tm=2;}
        else if(P.play>.8&&d<4&&gt.tm<=0){gt.hop=1;gt.tm=3;}}
      if(gt.st==='flee'){sp=3.4;ang=Math.atan2(-dx,-dz);ic='💦';if(d>9||(gt.tm-=dt)<=0){gt.st='graze';gt.tm=2;}}
      else if(gt.st==='curious'){ic=gt.p==='먹보'?'🍽️':'👀';if(d>2.3){sp=2.4;ang=Math.atan2(dx,dz);}else{ang=Math.atan2(dx,dz);}if((gt.tm-=dt)<=0)gt.st='graze';}
      else{
        /* 시간대별 일과 */
        if(ph==='home'||ph==='sleep'){const inside=Math.hypot(p.x-BARN_IN[0],p.z-BARN_IN[1])<5;
          if(!gt.homeT){gt.homeT=[BARN_IN[0]-3.5+R()*7,BARN_IN[1]-1.5+R()*2.5];}
          const stage=(p.z>-26.5&&!inside)?GATE:gt.homeT;const dd=Math.hypot(stage[0]-p.x,stage[1]-p.z);
          if(dd>.7){sp=1.9;ang=Math.atan2(stage[0]-p.x,stage[1]-p.z);if(stage===GATE&&dd<1)p.z-=.01;}else if(stage===gt.homeT){gt.st='sleep';ic='💤';}
          if(inside&&dd<=.7)gt.st='sleep';else gt.st='home';}
        else{gt.homeT=null;
          const here=p.x>PAS.x0&&p.x<PAS.x1&&p.z>PAS.z0&&p.z<PAS.z1;
          if(!here&&gt.st!=='graze_walk'){gt.st='graze_walk';pickT(gt);}
          if(gt.st==='home'||gt.st==='sleep'){gt.st='graze_walk';gt.tm=0;}
          gt.tm-=dt;
          if(gt.st==='graze_walk'||gt.st==='walk'){const dd=Math.hypot(gt.tx-p.x,gt.tz-p.z);if(dd>.6){sp=(gt.kid?3.4:2.4)*(gt.run?1.85:1);ang=Math.atan2(gt.tx-p.x,gt.tz-p.z);if(gt.run&&gt.vy===0&&p.y<=H(p.x,p.z)+.05&&R()<dt*1.4)gt.hop=1;}else if(gt.toFeeder){gt.toFeeder=false;gt.st='eatfeeder';gt.tm=5+R()*4;}else{gt.st=ph==='rest'?(R()<.4?'rest':'graze'):(ph==='play'||R()<(gt.kid?.6:.35)?'play':'graze');gt.tm=1.2+R()*3.2;}}
          else if(gt.st==='graze'){ic='🌿';gt.hunger=Math.max(0,gt.hunger-dt*3.4);if(gt.tm<=0){gt.st='graze_walk';pickT(gt);}}
          else if(gt.st==='eatfeeder'){ic='🍽️';ang=Math.atan2(FEEDER[0]-p.x,FEEDER[1]-p.z);gt.hunger=Math.max(0,gt.hunger-dt*9);F.grain=Math.max(0,F.grain-dt*.09);if(F.grain<=0||gt.hunger<4||gt.tm<=0){gt.st='graze_walk';pickT(gt);}}
          else if(gt.st==='rest'){ic='💤';if(gt.tm<=0){gt.st='graze_walk';pickT(gt);}if(ph!=='rest'&&gt.tm<2)gt.tm=0;}
          else if(gt.st==='play'){/* 아기 염소: 폴짝 + 다른 염소에게 장난 */
            if(!gt.partner||R()<dt*.05)gt.partner=goats[(Math.random()*goats.length)|0];const q=gt.partner;if(q===gt||q.lost||q.follow)gt.partner=null;
            else{const ddx=q.g.position.x-p.x,ddz=q.g.position.z-p.z,dd=Math.hypot(ddx,ddz);ang=Math.atan2(ddx,ddz);if(dd>1.8){sp=gt.kid?5:4.2;if(gt.vy===0&&R()<dt*1.5)gt.hop=1;}else if(gt.hop<=0&&p.y<=H(p.x,p.z)+.05){gt.hop=1;q.mood=1.5;q.hop=1;if(q.st!=='eatfeeder'&&!q.lost){q.st='graze_walk';q.run=1;q.toFeeder=false;const a=Math.random()*6.28;q.tx=clampP(p.x+Math.cos(a)*10,PAS.x0,PAS.x1);q.tz=clampP(p.z+Math.sin(a)*10,PAS.z0,PAS.z1);}gt.partner=null;gt.st='graze_walk';gt.run=1;pickT(gt);}}
            ic='🎵';if(gt.tm<=0)gt.st='graze_walk',pickT(gt);}
          else{gt.st='graze_walk';pickT(gt);}
          if(gt.hop<=0&&gt.vy===0&&gt.st!=='rest'&&R()<dt*(gt.kid?.9:.35))gt.hop=1;                       // 틈틈이 폴짝
          if(gt.hunger>78&&!ic)ic='❗';}}}
    /* 이동·애니메이션 */
    if(ang!==null){let da=ang-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*7);}
    if(sp>0){const nx=p.x+Math.sin(g.rotation.y)*sp*dt,nz=p.z+Math.cos(g.rotation.y)*sp*dt;if(!(gt.follow&&blocked(nx,nz))){p.x=nx;p.z=nz;}}
    const gy=H(p.x,p.z)+(gt.homeT&&Math.hypot(p.x-BARN_IN[0],p.z-BARN_IN[1])<6?.14:0);
    if(gt.hop>0){gt.vy=gt.kid?4.8:3.2;gt.hop=0;}
    if(gt.vy!==0||p.y>gy+.01){gt.vy-=16*dt;p.y+=gt.vy*dt;if(p.y<=gy){p.y=gy;gt.vy=0;}}else p.y=gy+(sp>0?Math.abs(Math.sin(t*9+gt.tm))*.07:0);
    const rest=gt.st==='rest'||gt.st==='sleep';
    gt.g.userData.legs.forEach((l,i)=>l.rotation.x=sp>0?Math.sin(t*(gt.kid?14:10)+i*1.6)*.65:rest?(i%2?1.2:-1.2):0);
    g.rotation.x+=(((gt.st==='graze')?.28:0)-g.rotation.x)*Math.min(1,dt*6);
    g.scale.y+=((rest?.82:1)-g.scale.y)*Math.min(1,dt*5);
    if(gt.mood>0&&!ic)ic='❤️';setIcon(gt,ic||'🌿');gt.bub.visible=!!ic&&d<26;gt.bub.position.set(p.x,p.y+(gt.sc>1?2.95:2.1)*(rest?.9:1),p.z);}
}

/* ===== 미니맵 + 돌아가기 버튼 ===== */
const MW=230,MH=146,MX0=-58,MX1=102,MZ0=-52,MZ1=50,mx=x=>(x-MX0)/(MX1-MX0)*MW,mz=z=>(z-MZ0)/(MZ1-MZ0)*MH;
const mwrap=el('div','position:fixed;right:18px;top:12px;width:'+MW+'px;background:rgba(40,28,16,.88);border:2px solid #e8c27a;border-radius:14px;padding:6px;color:#fff7e6;font-size:12px;user-select:none');
mwrap.innerHTML='<div style="text-align:center;color:#ffd77a;font-weight:700;margin-bottom:3px">🗺️ 표선 며늘아기농장 지도</div>';
const mc=document.createElement('canvas');mc.width=MW;mc.height=MH;mc.style.cssText='display:block;border-radius:8px;cursor:pointer';mwrap.appendChild(mc);
const mbtn=document.createElement('div');mbtn.style.cssText='display:flex;gap:6px;margin-top:6px';
const mkb=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='flex:1;padding:6px 4px;font:700 12.5px Malgun Gothic,sans-serif;background:#ffd36a;border:0;border-radius:16px;cursor:pointer;color:#3a2410';b.onclick=e=>{fn();b.blur();};b.onkeydown=e=>e.preventDefault();mbtn.appendChild(b);};
mwrap.appendChild(mbtn);
function goTo(x,z,yw,msg){if(typeof tutBlock==='function'&&tutBlock()){toast('먼저 안내를 따라가 보세요 🙂',1600);return;}player.position.x=x;player.position.z=z;player.position.y=H(x,z);floorY=H(x,z);jy=0;vy=0;yaw=yw;facing=yw+Math.PI;toast(msg,2400);}
mkb('🏠 목장으로 돌아가기',()=>goTo(30,-.3,0,'🏠 며늘아기농장 입구로 돌아왔어요!'));
mkb('⛲ 마을 광장으로',()=>goTo(0,8,Math.PI,'⛲ 마을 광장으로 이동했어요!'));
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='h'&&!dlgOpen&&!nameOpen)goTo(30,-.3,0,'🏠 며늘아기농장 입구로 돌아왔어요! (H)');});
mc.onclick=e=>{if(typeof menuToggle==='function'&&!(/[?&]dev=1/.test(location.search))){menuToggle('map',true);return;}const r=mc.getBoundingClientRect();if(typeof npcMapClick==='function'&&npcMapClick(e,r))return;const x=MX0+(e.clientX-r.left)/r.width*(MX1-MX0),z=MZ0+(e.clientY-r.top)/r.height*(MZ1-MZ0);if(!blocked(x,z))goTo(x,z,yaw,'📍 지도에서 고른 곳으로 이동했어요!');else toast('그곳은 갈 수 없는 곳이에요 (벽·나무·바다)',1800);};
/* 정적 배경 한 번만 그리기 */
const LANDMARKS=[['마을 광장',0,-4],['초가마을',-17,-12],['마을 우물',11.8,-5.5],['축사',26,-38],['흑염소 방목장',32,-21],['🛒 아버님 상점',32.5,-10.4],['텃밭',24,14],['감귤밭',-36,28],['숲 입구',54,-44],['농장 입구',30,2],['바다',92,-12]];
function makeBg(k){const bgc=document.createElement('canvas');bgc.width=MW*k;bgc.height=MH*k;
{const x=bgc.getContext('2d');x.scale(k,k);
 for(let py=0;py<MH;py+=4)for(let px=0;px<MW;px+=4){const wx=MX0+px/MW*(MX1-MX0),wz=MZ0+py/MH*(MZ1-MZ0),hh=H(wx,wz);x.fillStyle=hh<SEA+1.3?'#3b97cf':hh>14?'#9a9078':`hsl(${96+Math.min(20,hh*2)},${46}%,${42+Math.min(16,hh*1.4)}%)`;x.fillRect(px,py,4,4);}
 x.fillStyle='#d9c7a0';for(const s of pathSamples){x.beginPath();x.arc(mx(s[0]),mz(s[1]),Math.max(1.6,s[2]*MW/(MX1-MX0)),0,6.3);x.fill();}
 x.fillStyle='rgba(255,230,120,.28)';x.fillRect(mx(PAS.x0),mz(PAS.z0),mx(PAS.x1)-mx(PAS.x0),mz(PAS.z1)-mz(PAS.z0));x.strokeStyle='#8a5a30';x.lineWidth=1;x.strokeRect(mx(PAS.x0),mz(PAS.z0),mx(PAS.x1)-mx(PAS.x0),mz(PAS.z1)-mz(PAS.z0));
 x.fillStyle='rgba(255,150,40,.35)';x.fillRect(mx(-46),mz(19),mx(-26)-mx(-46),mz(38)-mz(19));
 x.fillStyle='rgba(120,200,90,.45)';x.fillRect(mx(14),mz(8),mx(34)-mx(14),mz(20)-mz(8));
 x.fillStyle='#9a9a94';x.beginPath();x.arc(mx(0),mz(0),5,0,6.3);x.fill();
 for(const hh of houses){x.save();x.translate(mx(hh.x),mz(hh.z));x.rotate(-hh.rot);x.fillStyle=hh.barn?'#b0753a':'#e0b25a';x.strokeStyle='#3a2410';const w=(hh.barn?12:8)*hh.s*MW/(MX1-MX0),d=(hh.barn?8:4.4)*hh.s*MW/(MX1-MX0);x.fillRect(-w/2,-d/2,w,d);x.strokeRect(-w/2,-d/2,w,d);x.restore();}
 x.fillStyle='#4aa8e8';x.fillRect(mx(TROUGH[0])-3,mz(TROUGH[1])-1.5,6,3);
 x.font='bold 10px Malgun Gothic,sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.85)';x.fillStyle='#3a2410';

 x.font='bold '+(k>1?9.5:8.5)+'px Malgun Gothic,sans-serif';for(const[t,wx,wz]of LANDMARKS){x.strokeText(t,mx(wx),mz(wz));x.fillText(t,mx(wx),mz(wz));}}
return bgc;}
const bgc=makeBg(1);let bgBig=null;
const mctx=mc.getContext('2d');let _mT=0;
function drawMap(x=mctx,k=1,bg=bgc){x.save();x.clearRect(0,0,MW*k,MH*k);x.drawImage(bg,0,0);x.scale(k,k);
 for(const g of goats){x.fillStyle=g.follow?'#ffd23a':g.lost?'#ff5a5a':'#222';x.beginPath();x.arc(mx(g.g.position.x),mz(g.g.position.z),g.kid?2.2:3,0,6.3);x.fill();x.strokeStyle='#fff';x.lineWidth=.8;x.stroke();}
 x.fillStyle='#ffe14a';x.beginPath();x.arc(mx(BARN_IN[0]),mz(BARN_IN[1]),0,0,6.3);x.fill();
 if(typeof questMapMarks==='function')questMapMarks(x,mx,mz);
 if(typeof c2MapDraw==='function')c2MapDraw(x);if(typeof orMapDraw==='function')orMapDraw(x);
 if(typeof guideMapDraw==='function')guideMapDraw(x);
 const px=mx(player.position.x),pz=mz(player.position.z),a=player.rotation.y;x.save();x.translate(px,pz);x.rotate(-a+Math.PI);x.fillStyle='#ffffff';x.strokeStyle='#1f63d6';x.lineWidth=2;x.beginPath();x.moveTo(0,-8);x.lineTo(5.5,6);x.lineTo(0,3);x.lineTo(-5.5,6);x.closePath();x.fill();x.stroke();x.restore();
 x.fillStyle='#fff';x.font='bold 10px Malgun Gothic,sans-serif';x.textAlign='left';x.strokeStyle='rgba(0,0,0,.7)';x.lineWidth=3;x.strokeText('나',px+9,pz-7);x.fillText('나',px+9,pz-7);x.restore();}
const _fu=farmUpdate;farmUpdate=function(dt,t){if(window.__mgActive||window.__cineFreeze)return;cropTick(dt);_fu(dt,t);for(const gt of goats){const p=gt.g.position,d=Math.hypot(p.x-player.position.x,p.z-player.position.z),k=Math.max(1,Math.min(3.2,d/11));gt.tag.visible=d<45&&!(gt.lost&&d>30)&&!gt.away;gt.tag.scale.set(1.5*k,.375*k,1);gt.tag.position.set(p.x,p.y+(gt.sc>1.25?2.35:gt.sc>1?2.15:1.45)*(gt.st==='rest'||gt.st==='sleep'?.88:1),p.z);}if(typeof questUpdate==='function')questUpdate(dt,t);_mT-=dt;if(_mT<=0){_mT=.08;drawMap();}};

window.__f={goats,F,CLK};

/* ===== 며늘아기농장 간판 대문 ===== */
{const SX=30,SZ=-3.9,gy=H(SX,SZ),wood=new THREE.MeshStandardMaterial({color:0x6b4423,roughness:.9}),G=new THREE.Group();
 const c=document.createElement('canvas');c.width=768;c.height=200;const x=c.getContext('2d');
 const bg=x.createLinearGradient(0,0,0,200);bg.addColorStop(0,'#8a5a2c');bg.addColorStop(1,'#6a4220');x.fillStyle=bg;x.beginPath();x.roundRect(6,6,756,188,28);x.fill();
 for(let i=0;i<60;i++){x.fillStyle='rgba(40,20,5,.14)';x.fillRect(10,10+Math.random()*180,748,1+Math.random()*2);}
 x.strokeStyle='#f1d28a';x.lineWidth=7;x.beginPath();x.roundRect(18,18,732,164,20);x.stroke();
 x.textAlign='center';x.textBaseline='middle';x.font='700 104px Malgun Gothic, Apple SD Gothic Neo, sans-serif';x.lineWidth=10;x.strokeStyle='#3a2208';x.strokeText('며늘아기농장',384,108);x.fillStyle='#ffeab0';x.fillText('며늘아기농장',384,108);
 x.font='70px Segoe UI Emoji, Apple Color Emoji, sans-serif';x.fillText('🐐',80,104);x.fillText('🍊',688,104);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const bm=new THREE.MeshStandardMaterial({map:tex,roughness:.8});
 for(const s of[-1,1]){const post=mesh(new THREE.CylinderGeometry(.2,.26,4.6,10),wood,s*3.4,2.3,0,true);G.add(post);const rk=mesh(new THREE.DodecahedronGeometry(.62,1),rockMat,s*3.4,.25,0,true);rk.scale.set(1.2,.7,1.2);G.add(rk);
   const rope=mesh(new THREE.CylinderGeometry(.03,.03,.7,5),new THREE.MeshStandardMaterial({color:0xb08a50}),s*2.9,3.55,0);G.add(rope);
   const lan=mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:0xffb347,emissive:0xff8a1a,emissiveIntensity:1.1}),s*3.4,4.9,.1);lan.scale.y=1.25;G.add(lan);}
 G.add(mesh(new THREE.BoxGeometry(7.6,.3,.34),wood,0,4.6,0,true));
 const board=mesh(new THREE.BoxGeometry(5.6,1.46,.2),wood,0,3.55-.05,0,true);G.add(board);
 const pf=new THREE.Mesh(new THREE.PlaneGeometry(5.4,1.4),bm);pf.position.set(0,3.5,.11);G.add(pf);const pb=pf.clone();pb.position.z=-.11;pb.rotation.y=Math.PI;G.add(pb);
 for(const s of[-1,1])G.add(mesh(new THREE.CylinderGeometry(.03,.03,.8,5),new THREE.MeshStandardMaterial({color:0xb08a50}),s*2.4,4.28,0));
 G.position.set(SX,gy,SZ);scene.add(G);solids.push({x:SX-3.4,z:SZ,r:.55},{x:SX+3.4,z:SZ,r:.55});}
