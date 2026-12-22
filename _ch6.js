/* =====================================================================
   제6장 · 바다가 기억하는 이야기 (12단계)
   QS.c6 : 0 할망 → 1 해녀 순덕 삼춘(동쪽 바닷가) → 2 바다 모험 → 3 할망에게 알리기 → 4 완료
   바다 맵(QS.c6cp 중간 저장): 0 낚시 3마리 → 1 갯벌 채집 6개 → 2 말하는 조개 찾기(신호) → 3 장군이와 바닷길(파도 때 바위 위) → 4 조개 노래 퍼즐 → 신화 조각
   해금: 낚싯대(순덕 삼춘에게 말 걸면 자유 낚시), 물고기 팔기, 조개 왕관(염소 꾸미기)
   ===================================================================== */
QS.c6=QS.c6||0;QS.c6cp=QS.c6cp||0;
const H6='📜 제6장 · 바다가 기억하는 이야기';
function c6On(){return c5On()&&QS.c5>=5;}
function c6Active(){return c6On()&&QS.c6<4;}
const V6={built:false};
function c6Objective(){const c=QS.c6;
  if(c===0)return{head:H6,obj:'춘자 할망에게 말 걸기 → 제6장 시작',hint:'',go:true};
  if(c===1)return{head:H6,obj:'동쪽 바닷가 순덕 삼춘 만나기',hint:'',go:true};
  if(c===2)return{head:H6,obj:'순덕 삼춘과 함께 바다로 나가기',hint:'',go:true};
  if(c===3)return{head:H6,obj:'춘자 할망에게 바다의 이야기 전하기',hint:'',go:true};
  return{head:'🎉 제6장까지 모두 완료!',obj:'다음 이야기: 제7장 지도에 없는 오름 (준비 중)',hint:'순덕 삼춘에게 말을 걸면 낚시를 할 수 있어요',go:false};}
function c6Guide(){if(!c6On())return undefined;c6Build();const c=QS.c6;if(!V6.built||c>=4)return null;
  if(c===1||c===2)return{key:'c6s',name:'해녀 순덕 삼춘',place:'동쪽 바닷가',x:V6.P[0],z:V6.P[1],radius:2.8};
  return{key:'c6h'+c,name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};}
function c6Go(){const c=QS.c6;if(c===0||c===3){goHalmang();return true;}goSunduk();return true;}
function goSunduk(){c6Build();const[sx,sz]=openSpot(V6.P[0]-1.8,V6.P[1]+1.2,.5),fc=Math.atan2(V6.P[0]-sx,V6.P[1]-sz);mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;V6.in=1;},()=>setTimeout(()=>{if(!QD.open)c6Sun();},150));}
function ch6Steps(){const on=c6On(),c=QS.c6,st=i=>!on?'lock':c>i?'done':c===i?'active':'lock',lk='🔒 5장 「용암동굴의 심장」을 완료하면 열려요.',q=(t,d,i)=>({ch:6,t,d,s:st(i),go:true,lockMsg:lk});
  return[q('바다에서 온 소문','춘자 할망에게 순덕 삼춘 이야기를 듣는다.',0),q('해녀 순덕 삼춘','동쪽 바닷가에서 순덕 삼춘을 만난다.',1),q('바다가 기억하는 이야기','낚시와 채집을 배우고, 말하는 조개를 찾아 장군이와 바닷길을 건넌다.',2),q('돌아온 이야기','춘자 할망에게 바다에서 들은 이야기를 전한다.',3)];}
/* ---- 해녀 순덕 삼춘 ---- */
function makeHaenyeo(){const g=new THREE.Group(),M=(c,r=.6)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),suit=M(0x26303c,.45),skin=M(0xeebf98,.55),org=M(0xff7a2a,.6),hair=M(0x3a3230,.8),dark=M(0x1a1210,.4),glass=new THREE.MeshStandardMaterial({color:0x9fe0f0,roughness:.1,metalness:.3});
  const sp=(p,rx,ry,rz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,26,18),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
  sp(g,.46,.5,.4,suit,0,.5,0);sp(g,.45,.62,.39,suit,0,1,0);sp(g,.47,.1,.41,org,0,.82,0);
  for(const s of[-1,1]){sp(g,.17,.08,.32,org,s*.2,.07,.14);const a=new THREE.Group();a.position.set(s*.42,1.28,0);a.rotation.z=s*.35;g.add(a);const m=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.3,6,14),suit);m.position.y=-.25;m.castShadow=true;a.add(m);sp(a,.11,.11,.11,skin,0,-.52,0);}
  const h=new THREE.Group();h.position.set(0,1.72,0);g.add(h);g.head=h;sp(h,.35,.36,.33,skin,0,0,0);sp(h,.385,.37,.36,suit,0,.06,-.06);sp(h,.3,.2,.12,hair,0,.2,.2);sp(h,.27,.14,.1,glass,0,.27,.27);
  for(const s of[-1,1]){sp(h,.045,.055,.03,dark,s*.12,.0,.31);const c=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshStandardMaterial({color:0xf08a78,transparent:true,opacity:.5}));c.scale.set(1,.6,.4);c.position.set(s*.2,-.11,.27);h.add(c);}
  const sm=new THREE.Mesh(new THREE.TorusGeometry(.09,.014,6,16,Math.PI),M(0xa2463e));sm.position.set(0,-.12,.31);sm.rotation.z=Math.PI;h.add(sm);
  /* 테왁 (주황 부표 + 그물) */
  const t=new THREE.Mesh(new THREE.SphereGeometry(.42,18,14),org);t.position.set(.95,.42,.1);t.castShadow=true;g.add(t);const n=new THREE.Mesh(new THREE.TorusGeometry(.45,.04,6,24),M(0xf3ead2));n.rotation.x=Math.PI/2;n.position.copy(t.position);g.add(n);return g;}
function c6Build(){if(V6.built)return;V6.built=true;V6.P=openSpot(88,7.5,.8);const n=V6.n=makeHaenyeo();n.position.set(V6.P[0],H(V6.P[0],V6.P[1]),V6.P[1]);scene.add(n);solids.push({x:V6.P[0],z:V6.P[1],r:.8});V6.tg=mkTag('해녀 순덕 삼춘');scene.add(V6.tg);
  V6.mk=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('❗'),transparent:true,depthTest:false}));V6.mk.scale.set(.9,.9,1);V6.mk.renderOrder=30;scene.add(V6.mk);
  /* 순덕 삼춘 앞을 가리는 덤불만 치움 (바닷가 공터) */
  try{const m=new THREE.Matrix4(),q=new THREE.Vector3();scene.children.forEach(o=>{if(!o.isInstancedMesh||o.count!==1700)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);q.setFromMatrixPosition(m);if(Math.hypot(q.x-V6.P[0]+4,q.z-V6.P[1])<12)o.setMatrixAt(i,m.makeScale(0,0,0).setPosition(q.x,-50,q.z));}o.instanceMatrix.needsUpdate=true;});}catch(e){console.warn(e);}}
function c6Tick(dt,t){if(GAME.phase!=='play')return;pzTick();if(!c6On()||window.__mgActive)return;c6Build();const p=player.position,c=QS.c6,y=H(V6.P[0],V6.P[1]),d=Math.hypot(p.x-V6.P[0],p.z-V6.P[1]);
  V6.tg.position.set(V6.P[0],y+2.75,V6.P[1]);V6.tg.scale.set(2.6,.65,1);if(d<9)V6.n.rotation.y=Math.atan2(p.x-V6.P[0],p.z-V6.P[1]);V6.n.head.rotation.y=Math.sin(t*.8)*.2;
  V6.mk.visible=c===1||c===2;V6.mk.position.set(V6.P[0],y+3.5+Math.sin(t*3)*.12,V6.P[1]);if(d>5)V6.in=0;if(d<3.1&&!V6.in&&(c===1||c===2)&&!uxBusy()){V6.in=1;c6Sun();}}
function c6Near(L){if(!c6On()||!V6.built||QD.open)return;const d=Math.hypot(player.position.x-V6.P[0],player.position.z-V6.P[1]);if(d<3.2)L.push([d*.4-2,'c6_sun','E · 순덕 삼춘과 이야기하기']);}
function c6Act(n){if(n[1]!=='c6_sun')return false;c6Sun();return true;}
/* ---- 이야기 ---- */
function c6Talk(){if(!c6Active())return false;const c=QS.c6;
  if(c===0){dialogue([{who:'halmang',text:'아가, 심장이 다시 뛰니 바다까지 들썩이나 보다. 해녀 순덕 삼춘이 아주 희한한 조개를 봤다는구나.'},{who:'hero',text:'희한한 조개요?'},{who:'halmang',text:'귀에 대면 파도 소리가 아니라 사람 목소리가 들린대. 그것도 오래전에 떠난 사람들 목소리가.'},{who:'goat',text:'"…바다. 심장 앞에서 들은 목소리가 바다라고 했다게."'},
      {who:'halmang',text:'순덕 삼춘은 동쪽 길 끝 바닷가에 있을 게다. 물때를 놓치지 말고 어서 가 보렴.',choices:[{label:'✅ 수락 · 순덕 삼춘에게 가 볼게요',run:()=>{SFX.accept();QS.c6=1;qsave();renderQHud();toast('📜 퀘스트 수락: 바다가 기억하는 이야기',2800);}},{label:'조금 이따가요',run:()=>{}}]}]);return true;}
  if(c===3){dialogue([{who:'hero',text:'할망, 바다가 기억을 품고 있었어요. 사람들이 잊은 이야기를 전부요.'},{who:'halmang',text:'그랬구나… 바다는 받은 것을 버리지 않는 법이지.'},{who:'hero',text:'그리고 목소리들이 장군이를 불렀어요. 이야기를 지켜 줘서 고맙다고요.'},{who:'halmang',text:'…이제는 말해 줄 때가 됐나 보다. 내 할머니가 들려준 이야기 속에, 설문대할망의 이야기를 지키는 검은 염소가 있었단다.'},{who:'goat',text:'"…!"'},
      {who:'halmang',text:'그 염소가 마지막으로 간 곳이, 이름 없는 오름이라고 했지. 신화 조각을 다 모았으니, 그 오래된 지도를 다시 펼쳐 볼 때가 온 것 같구나.'}],payC6);return true;}
  halmangHint('순덕 삼춘은 동쪽 길 끝 바닷가에 있단다. 주황색 테왁이 보이면 거기야.');return true;}
function c6Sun(){SFX.talk();const c=QS.c6;
  if(c===0){dialogue([{who:'sun',text:'어이, 바람이 좋수다! 춘자 할망이 찾던데, 먼저 들르고 옵서.'}]);return;}
  if(c===1){dialogue([{who:'sun',text:'너가 춘자 할망이 말한 아이구나! 나는 순덕이, 물질만 오십 년 한 해녀여.'},{who:'hero',text:'사람 목소리가 들리는 조개를 보셨다면서요?'},{who:'sun',text:'그래. 평생 본 적 없는 조개였지. 귀에 대니까 삼십 년 전에 바다로 떠난 우리 언니 목소리가 들리는 거라…'},{who:'sun',text:'놀라서 그만 놓쳐 버렸어. 다시 찾고 싶은데, 바다는 준비 안 된 사람한테 아무것도 안 줘.'},
      {who:'sun',text:'그러니 낚시랑 채집부터 배워. 바다랑 친해지면, 조개가 먼저 너를 부를 거여.',choices:[{label:'🌊 바다로 나가기',run:()=>{QS.c6=2;QS.items.rod=1;qsave();renderQHud();seaStart(false);}},{label:'잠깐만요',run:()=>{QS.c6=2;QS.items.rod=1;qsave();renderQHud();}}]}]);return;}
  if(c===2){dialogue([{who:'sun',text:QS.c6cp?'물때가 딱 좋아. 아까 하던 데서 이어서 하자!':'준비됐나? 바다가 기다린다!',choices:[{label:'🌊 바다로 나가기',run:()=>seaStart(false)},{label:'조금 이따가요',run:()=>{}}]}]);return;}
  const f=QS.items.fish||0,ch=[{label:'🎣 자유롭게 낚시하기',run:()=>seaStart(true)}];if(f)ch.push({label:`🐟 물고기 팔기 — ${f}마리 × 15코인`,run:()=>{QS.items.fish=0;QS.coins+=f*15;qsave();SFX.accept();toast(`🪙 ${f*15}코인을 받았어요!`,2000);setTimeout(c6Sun,60);}});
  if(!QS.items.shell)ch.push({label:'🐚 조개 왕관 (염소 꾸미기) — 물고기 5마리',run:()=>{if(f<5)toast('🐟 물고기가 5마리 필요해요',1800);else{QS.items.fish-=5;QS.items.shell=1;qsave();SFX.fanfare();toast('🐚 조개 왕관을 얻었어요! 염소 곁에서 「🎀 꾸미기」',2800);}setTimeout(c6Sun,60);}});ch.push({label:'다음에 올게요',run:()=>{}});
  dialogue([{who:'sun',text:c===3?'할망한테 어서 가 봐. 나는 언니 목소리 좀 더 듣다 갈란다.':`오늘도 바다가 부르지? (🐟 물고기 ${f}마리)`,choices:c===3?[{label:'네, 가 볼게요!',run:()=>{}}]:ch}]);}
function payC6(){if(QS.c6>=4)return;QS.c6=4;QS.c6cp=0;QS.coins+=350;QS.xp=(QS.xp||0)+350;QS.items.myth=(QS.items.myth||0)+1;QS.items.fish=(QS.items.fish||0)+3;qsave();renderQHud();SFX.fanfare();
  clearCard({no:6,title:'바다가 기억하는 이야기',rows:[`✨ 경험치 +350 (Lv.${1+Math.floor(QS.xp/100)}) · 🪙 코인 +350`,'🎣 낚싯대 · 🐟 물고기 ×3 <small>→ 순덕 삼춘에게 팔 수 있어요</small>','🧩 신화 조각 <small>(바다의 기억)</small>'],open:['동쪽 바닷가에서 자유 낚시','🐚 조개 왕관 (물고기 5마리와 교환)'],
    next:'순덕 삼춘에게 말을 걸어 낚시를 해 보세요!<br><small>제7장 「지도에 없는 오름」은 다음에 이어져요</small>',btn:'🎣 낚시하러 가기',go:goSunduk});}

/* =====================================================================
   바다 맵
   ===================================================================== */
const SE_C=[420,-420],SE={on:false};
const SE_REG=[['c',0,0,13],['r',9,25,-3,1.4],['r',-4,4,-14,-9],['c',0,-24,12.5],['r',-3.6,3.6,-82,-34],['c',0,-90,10.5]];
const SE_ROCK=[-37,-48,-59,-70,-80];   // 바닷길의 안전한 바위 (z)
const SE_CP=[[0,3],[0,-3],[0,-16],[0,-31],[0,-83]];
const SE_FISH=[['🐟','자리돔'],['🐠','벵에돔'],['🐡','복어'],['🦑','한치'],['🦐','새우']];
const SE_SH=[{c:0x4fb8ff,h:'#2f8fe0',f:392,n:'파랑'},{c:0xff7ab8,h:'#e0508f',f:494,n:'분홍'},{c:0xffd24a,h:'#d99a10',f:587,n:'노랑'},{c:0x6fe08a,h:'#2f9e52',f:784,n:'초록'}];
function seIn(x,z){for(let i=0;i<SE_REG.length;i++){if(i>=4&&!SE.path)break;const q=SE_REG[i];if(q[0]==='c'){if(Math.hypot(x-q[1],z-q[2])<q[3])return true;}else if(x>q[1]&&x<q[2]&&z>q[3]&&z<q[4])return true;}return false;}
function makeShell(col,s=1){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.12,roughness:.35,side:THREE.DoubleSide});for(let i=-3;i<=3;i++){const r=new THREE.Mesh(new THREE.CapsuleGeometry(.16,1.05-Math.abs(i)*.09,4,8),m);r.position.set(Math.sin(i*.27)*.62,.62*Math.cos(i*.27)+.12,-.1);r.rotation.z=-i*.27;r.castShadow=true;g.add(r);}
  const b=new THREE.Mesh(new THREE.SphereGeometry(.42,14,8),m);b.scale.set(1.2,.4,.7);b.position.y=.12;g.add(b);const p=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshBasicMaterial({color:0xfff6e0,fog:false}));p.position.set(0,.42,.22);g.add(p);g.m=m;g.scale.setScalar(s);return g;}
const SEA6={id:'sea',title:'바다가 기억하는 이야기',icon:'🌊',
  enter(api){const[cx,cz]=SE_C,G=new THREE.Group();SE.G=G;scene.add(G);SE.hour0=CLK.hour;SE.ex=[];const add=o=>{G.add(o);return o;};
    /* 노을 바다 */
    const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.fillStyle='#3a82b4';x.fillRect(0,0,256,256);x.lineCap='round';for(let i=0;i<46;i++){const a=(i*83)%256,b=(i*47)%256,l=18+(i*13)%34;x.strokeStyle=i%3?'rgba(255,190,130,.55)':'rgba(255,228,180,.8)';x.lineWidth=2+(i%3);for(const ox of[-256,0,256]){x.beginPath();x.moveTo(a+ox,b);x.quadraticCurveTo(a+ox+l/2,b-6,a+ox+l,b);x.stroke();}}
    SE.tex=new THREE.CanvasTexture(cv);SE.tex.colorSpace=THREE.SRGBColorSpace;SE.tex.wrapS=SE.tex.wrapT=THREE.RepeatWrapping;SE.tex.repeat.set(34,34);const sea=add(new THREE.Mesh(new THREE.PlaneGeometry(520,520).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:SE.tex})));sea.position.set(cx,-.55,cz-60);sea.material.color.set(0xffdcc8);
    /* 노을 하늘 */
    {const k=document.createElement('canvas');k.width=8;k.height=256;const q=k.getContext('2d'),gr=q.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#6f86c8');gr.addColorStop(.3,'#c79ac4');gr.addColorStop(.43,'#ffb08a');gr.addColorStop(.5,'#ffd9a0');gr.addColorStop(1,'#ffd9a0');q.fillStyle=gr;q.fillRect(0,0,8,256);const tx=new THREE.CanvasTexture(k);tx.colorSpace=THREE.SRGBColorSpace;const sk=add(new THREE.Mesh(new THREE.SphereGeometry(225,32,24),new THREE.MeshBasicMaterial({map:tx,side:THREE.BackSide,fog:false,depthWrite:false})));sk.position.set(cx,-2,cz-60);const su=add(new THREE.Mesh(new THREE.CircleGeometry(17,40),new THREE.MeshBasicMaterial({color:0xfff0c0,fog:false})));su.position.set(cx,13,cz-270);}
    const sand=new THREE.MeshStandardMaterial({color:0xf0d9a4,roughness:1}),wet=new THREE.MeshStandardMaterial({color:0x8d8a86,roughness:.7}),foam=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false});
    const disc=(q,m,i)=>{const g=new THREE.Mesh(new THREE.CylinderGeometry(q[3]+.6,q[3]+2,1.1,40),m);g.position.set(cx+q[1],-.55+i*.002,cz+q[2]);g.receiveShadow=true;add(g);const f=add(new THREE.Mesh(new THREE.RingGeometry(q[3]+1,q[3]+2.1,48).rotateX(-Math.PI/2),foam));f.position.set(cx+q[1],-.5,cz+q[2]);return g;};
    disc(SE_REG[0],sand,1);disc(SE_REG[3],wet,0);const lk=add(new THREE.Mesh(new THREE.BoxGeometry(9,1.1,8),sand));lk.position.set(cx,-.552,cz-11.5);
    /* 방파제 */
    const wood=new THREE.MeshStandardMaterial({color:0x9a6a3c,roughness:.9});for(let i=0;i<14;i++){const b=add(new THREE.Mesh(new THREE.BoxGeometry(1.08,.22,5),wood));b.position.set(cx+11+i*1.14,.0,cz-.8);b.castShadow=true;}for(let i=0;i<4;i++)for(const s of[-1,1]){const p=add(new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,2.2,8),wood));p.position.set(cx+12+i*4.2,-.1,cz-.8+s*2.4);}
    /* 갯바위 · 파라솔 대신 테왁과 그물 */
    const rm=new THREE.MeshStandardMaterial({color:0x3a3840,roughness:.95,flatShading:true});for(let i=0;i<22;i++){const a=i*2.39,r=(i%2?14.6:13.8),o=i<11?[0,0]:[0,-24];const X=o[0]+Math.cos(a)*r,Z=o[1]+Math.sin(a)*r;if(Math.abs(X)<5.5||(X>8&&Z>-5&&Z<4))continue;const k=add(new THREE.Mesh(new THREE.DodecahedronGeometry(.8+(i%4)*.35,0),rm));k.position.set(cx+X,0,cz+Z);k.castShadow=true;}
    const sun=makeHaenyeo();sun.position.set(cx-5,0,cz+3);sun.rotation.y=.9;add(sun);SE.sun=sun;
    /* 장군이 */
    const gt=SE.goat=makeGoat({body:0x151416,snout:0x3a3036},1.35);gt.position.set(cx-2,0,cz+5);scene.add(gt);SE.ex.push(gt);
    /* 바닷길 */
    SE.road=new THREE.Group();const rd=new THREE.Mesh(new THREE.BoxGeometry(8,1,50),new THREE.MeshStandardMaterial({color:0xd8c79c,roughness:1,emissive:0x2a6a80,emissiveIntensity:.25}));rd.position.set(cx,-.46,cz-58);rd.receiveShadow=true;SE.road.add(rd);const al=new THREE.Mesh(new THREE.CylinderGeometry(11,12.5,1.1,44),new THREE.MeshStandardMaterial({color:0xe7dcc0,roughness:.9}));al.position.set(cx,-.545,cz-90);al.receiveShadow=true;SE.road.add(al);
    for(const z of SE_ROCK){const k=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.7,.5,7),new THREE.MeshStandardMaterial({color:0x4a4652,roughness:.9,flatShading:true}));k.position.set(cx,-.02,cz+z);SE.road.add(k);const r=new THREE.Mesh(new THREE.RingGeometry(2,2.35,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.85,depthWrite:false,fog:false}));r.position.set(cx,.27,cz+z);SE.road.add(r);}
    SE.sh=SE_SH.map((s,i)=>{const g=makeShell(s.c,2);g.position.set(cx+(i-1.5)*4,0,cz-95+Math.abs(i-1.5)*1.1);SE.road.add(g);return g;});SE.pearl=new THREE.Mesh(new THREE.SphereGeometry(1.3,24,18),new THREE.MeshBasicMaterial({color:0xbfefff,fog:false}));SE.pearl.position.set(cx,-3,cz-91);SE.road.add(SE.pearl);G.add(SE.road);
    /* 파도 */
    SE.wave=new THREE.Mesh(new THREE.BoxGeometry(2.2,2,52),new THREE.MeshStandardMaterial({color:0x4fc4e0,transparent:true,opacity:.82,roughness:.2,emissive:0x1a6a88,emissiveIntensity:.5}));SE.wave.position.set(cx-22,.4,cz-58);SE.wave.visible=false;scene.add(SE.wave);SE.ex.push(SE.wave);
    /* 발밑 화살표 */
    const ar=SE.ar=new THREE.Mesh(arrowGeo,new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.95,depthWrite:false,fog:false,side:THREE.DoubleSide}));ar.renderOrder=7;scene.add(ar);SE.ex.push(ar);
    SE.fl=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),new THREE.MeshBasicMaterial({color:0xff4a2a,fog:false}));SE.fl.visible=false;scene.add(SE.fl);SE.ex.push(SE.fl);
    SE.jf=[];SE.it=[];SE.md=[];SE.hp=lvMax();SE.inv=1;SE.over=false;SE.fish=0;SE.fs=null;SE.n=0;SE.path=false;SE.wt=3;SE.ws='';SE.si=null;SE.easy=0;SE.on=true;SE.cp=-1;SE.pk='';
    seSet(SE.free?0:QS.c6cp,true);const s=SE_CP[SE.cp];
    api.setFloor(0);api.setBlocked((x,z)=>!seIn(x-cx,z-cz)||Math.hypot(x-cx+5,z-cz-3)<.8);api.placePlayer(cx+s[0],cz+s[1],Math.PI);api.setCamera({yaw:0,pitch:.72,dist:VH()>VW()?24:touchOn()?17:19});seBtn.style.display='none';seOut.style.display=SE.free?'block':'none';
    if(SE.free){api.placePlayer(cx+12,cz-.8,Math.PI/2);toast('🎣 방파제 끝에서 낚시해요!',1800);}else if(!SE.cp)setTimeout(()=>dialogue([{who:'sun',text:'자, 첫 번째는 낚시! 오른쪽 방파제 끝으로 가 보라게.'},{who:'sun',text:'「던지기」를 누르고 기다렸다가, 물고기가 물면 움직이는 표시가 초록 칸에 올 때 「당기기」를 클릭하는 거여!'}]),700);},
  update(dt,t,api){if(!SE.on)return;const p=player.position,[cx,cz]=SE_C,lx=p.x-cx,lz=p.z-cz;CLK.hour=17.9;SE.tex.offset.set(t*.006,Math.sin(t*.25)*.03+t*.004);
    /* 장군이가 따라옴 */
    {const g=SE.goat,dx=p.x-g.position.x,dz=p.z-g.position.z,d=Math.hypot(dx,dz);let sp=0;if(d>2.6){sp=Math.min(17,(d-2.2)*4);g.position.x+=dx/d*sp*dt;g.position.z+=dz/d*sp*dt;g.rotation.y=Math.atan2(dx,dz);}g.userData.legs.forEach((l,i)=>l.rotation.x=sp>.5?Math.sin(t*14+i*1.6)*.6:0);}
    SE.sun.head.rotation.y=Math.sin(t*.8)*.25;for(const o of SE.it)o.s.position.y=1+Math.sin(t*3+o.x)*.15;for(const o of SE.jf){o.g.position.y=.7+Math.sin(t*2.4+o.s)*.25;}
    if(SE.path&&SE.road.position.y<0)SE.road.position.y=Math.min(0,SE.road.position.y+dt*1.6);
    if(QD.open||SE.over){SE.ar.visible=false;player.visible=true;return;}
    SE.inv=Math.max(0,SE.inv-dt);player.visible=SE.inv<=0||Math.sin(t*28)>-.2;let tg=null,hud='',hint='',bt='';
    if(SE.cp===0){const at=lx>19.5;tg=at?null:[cx+22,cz-.8];hud=SE.free?`🎣 자유 낚시 · 잡은 물고기 ${SE.fish}`:`🎣 낚시 배우기 ${SE.fish}/3`;hint=at?'':'화살표를 따라 방파제 끝으로 가요';seFish(dt,t,at);if(at){bt=!SE.fs?'🎣<br>던지기':SE.fs.st==='wait'?'⏳<br>기다려요':'❗<br>당기기';hint=!SE.fs?'「던지기」를 눌러요!':SE.fs.st==='wait'?'찌가 흔들릴 때까지 기다려요…':'표시가 초록 칸에 올 때 「당기기」 클릭!';}}
    else if(SE.cp===1){let b=null,bd=1e9;for(const o of SE.it.slice()){const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<1.4){scene.remove(o.s,o.r);SE.it.splice(SE.it.indexOf(o),1);SE.n++;SFX.found();toast(`${o.k[0]} ${o.k[1]} 채집! (${SE.n}/6)`,1100);if(SE.n>=6)seSet(2);continue;}if(d<bd){bd=d;b=o;}}tg=b&&[b.x,b.z];hud=`🧺 해안 채집 ${SE.n}/6`;hint='노란 빛이 나는 해산물을 주워요';}
    else if(SE.cp===2){const M=SE.md.find(m=>m.real),d=Math.hypot(p.x-M.x,p.z-M.z),lv=Math.max(1,Math.min(5,6-Math.ceil(d/4)));hud=`📡 조개의 신호 <span style="color:#7df0ff">${'▮'.repeat(lv)}</span><span style="opacity:.35">${'▮'.repeat(5-lv)}</span>`;hint=lv>=5?'💙 아주 가까워요! 모래 더미로 다가가요':lv>=3?'💛 따뜻해요! 신호가 커지고 있어요':'🤍 신호가 약해요. 다른 쪽으로 걸어가 봐요';
      SE.bp=(SE.bp||0)-dt;if(SE.bp<=0){SE.bp=1.5-lv*.24;qBeep([[380+lv*90,.07]],'sine',.05);}SE.ht=(SE.ht||0)+dt;if(SE.ht>35)tg=[M.x,M.z];
      for(const m of SE.md.slice()){m.g.children[1].material.opacity=.35+Math.sin(t*4+m.x)*.2;if(Math.hypot(p.x-m.x,p.z-m.z)<1.5){SE.md.splice(SE.md.indexOf(m),1);scene.remove(m.g);if(m.real){seVoice();return;}SFX.meh();toast('🦀 빈 조개였어요! 신호가 커지는 쪽으로 가요',1500);}}}
    else if(SE.cp===3)[tg,hud,hint]=sePath(dt,t,lx,lz);
    else{if(!SE.si){tg=[cx,cz-89];hud='🐚 조개 제단';hint='제단 가운데로 가요';if(lz<-86)seSong();}else{hud=`🎵 조개 노래 ${SE.si.r+1}/3`;hint=SE.si.play?'👂 어느 조개가 빛나는지 잘 봐요…':'👆 같은 순서로 조개 버튼을 클릭해요!';seSongTick(dt);}}
    SE.ar.visible=!!tg;if(tg){const a=Math.atan2(tg[0]-p.x,tg[1]-p.z);SE.ar.position.set(p.x+Math.sin(a)*1.8,.14,p.z+Math.cos(a)*1.8);SE.ar.rotation.y=a+Math.PI;}
    if(bt!==SE.pk){SE.pk=bt;seBtn.style.display=bt?'block':'none';if(bt)seBtn.querySelector('button').innerHTML=bt;}
    api.hud(`<div style="font-weight:800;color:#ffd35a;font-size:15px">${hud}</div>${SE.cp===3?`<div>${'❤️'.repeat(Math.max(0,SE.hp))}${'🖤'.repeat(Math.max(0,lvMax()-SE.hp))}</div>`:''}`);api.hint(hint);mgHint.style.visibility=hint&&SE.cp!==4||(SE.cp===4&&!SE.si)?'visible':'hidden';},
  exit(){SE.on=false;player.visible=true;mgHint.style.visibility='';for(const e of[seBtn,seOut,fiBox,siBox])e.style.display='none';CLK.hour=SE.hour0;for(const o of SE.it)scene.remove(o.s,o.r);for(const o of SE.md)scene.remove(o.g);for(const o of SE.jf)scene.remove(o.g);for(const o of SE.ex)scene.remove(o);if(SE.G){scene.remove(SE.G);SE.G.traverse(o=>{if(o.geometry)o.geometry.dispose();});}SE.tex.dispose();SE.G=null;SE.it=[];SE.md=[];SE.jf=[];SE.ex=[];}};
/* ---- 단계 준비 ---- */
function seSet(n,first){SE.cp=n;const[cx,cz]=SE_C;if(!SE.free&&n>QS.c6cp){QS.c6cp=n;qsave();}if(!first&&!SE.free)toast('🚩 여기까지 저장됐어요',1300);
  if(n===1){const K=[['🐚','소라'],['🦪','전복'],['🌿','미역'],['🐚','보말'],['🦪','조개'],['🌿','톳']];[[-7,-19],[6,-18],[-3,-26],[8,-27],[-8,-30],[2,-33]].forEach(([x,z],i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:icon(K[i][0]),transparent:true,fog:false}));s.scale.set(1.2,1.2,1);s.position.set(cx+x,1,cz+z);const r=new THREE.Mesh(new THREE.RingGeometry(.8,1.1,26).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.8,depthWrite:false,fog:false}));r.position.set(cx+x,.08,cz+z);scene.add(s,r);SE.it.push({s,r,x:cx+x,z:cz+z,k:K[i]});});if(!first)dialogue([{who:'sun',text:'제법인데! 이번엔 채집이여. 물 빠진 갯바위에서 소라랑 전복, 미역을 여섯 개만 주워 와.'}]);}
  if(n===2){const P=[[-8,-20],[8,-21],[-4,-32],[7,-31],[-8,4],[7,8]],r=Math.floor(Math.random()*4);P.forEach(([x,z],i)=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.SphereGeometry(.95,16,10),new THREE.MeshStandardMaterial({color:0xd9bd84,roughness:1}));m.scale.y=.45;g.add(m);const h=new THREE.Mesh(new THREE.RingGeometry(1.05,1.3,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x7df0ff,transparent:true,opacity:.5,depthWrite:false,fog:false}));h.position.y=.07;g.add(h);g.position.set(cx+x,0,cz+z);scene.add(g);SE.md.push({g,x:cx+x,z:cz+z,real:i===r});});SE.ht=0;
    setTimeout(()=>dialogue([{who:'narr',text:'(어디선가 희미하게 "뚜… 뚜…" 하는 소리가 들린다.)'},{who:'sun',text:'저 소리! 그 조개가 부르는 소리여! 모래 더미 어딘가에 숨어 있을 거여.'},{who:'goat',text:'"가까이 갈수록 소리가 빨라진다게. 위쪽 신호 막대를 보라게!"'}]),first?800:200);}
  if(n>=3){SE.path=true;SE.road.position.y=first?0:-2.4;[-42.5,-53.5,-64.5].forEach((z,i)=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:[0xff9ae0,0xb79aff,0xffb37a][i],transparent:true,opacity:.75,fog:false}),b=new THREE.Mesh(new THREE.SphereGeometry(.65,18,12,0,6.283,0,1.7),m);g.add(b);for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.6,3,6),m);l.position.set(Math.cos(k)*.35,-.4,Math.sin(k)*.35);g.add(l);}scene.add(g);SE.jf.push({g,z:cz+z,s:i*2,x:cx});});}else SE.road.position.y=-4;}
/* ---- 낚시 ---- */
const seBtn=el('div','position:fixed;right:calc(170px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));z-index:27;display:none');seBtn.id='seBtn';seBtn.innerHTML='<button style="width:92px;height:92px;border-radius:50%;border:3px solid #fff3cf;background:radial-gradient(#c9f4ff,#2a9bd6);color:#08324a;font:800 16px/1.25 Malgun Gothic,sans-serif;box-shadow:0 0 22px rgba(80,190,255,.8);touch-action:manipulation;padding:0"></button>';
const seOut=el('div','position:fixed;right:calc(14px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));z-index:27;display:none');seOut.id='seOut';seOut.innerHTML='<button style="min-height:46px;padding:8px 16px;border-radius:16px;border:3px solid #e09b1a;background:#fff3cf;color:#3a2410;font:800 15px Malgun Gothic,sans-serif">🏠 그만하기</button>';seOut.firstChild.onclick=()=>{if(SE.over)return;SE.over=true;seLeave(()=>toast(`🐟 물고기 ${SE.fish}마리를 잡았어요!`,2200));};
const fiBox=el('div','position:fixed;left:50%;top:34%;transform:translateX(-50%);z-index:27;display:none;width:min(360px,calc(var(--gw)*70));background:rgba(8,40,60,.92);border:3px solid #fff;border-radius:16px;padding:10px 14px;color:#fff;font:800 15px Malgun Gothic,sans-serif;text-align:center;box-sizing:border-box');
fiBox.innerHTML='❗ 물었다! 초록 칸에서 클릭!<div style="position:relative;height:26px;margin-top:8px;border-radius:13px;background:#c0392b;overflow:hidden"><div id="fiG" style="position:absolute;top:0;bottom:0;background:#43d668"></div><div id="fiC" style="position:absolute;top:-2px;bottom:-2px;width:8px;margin-left:-4px;background:#fff;border-radius:4px;box-shadow:0 0 8px #000"></div></div>';
{const st=document.createElement('style');st.textContent='html.port #seOut{top:calc(72px + env(safe-area-inset-top))!important}html.port body.touch #seBtn{right:18px!important;bottom:calc(var(--js) * 1.12 + 112px + env(safe-area-inset-bottom))!important}html.port body.touch #siBox{bottom:calc(var(--js) * 1.12 + 40px + env(safe-area-inset-bottom))!important}';document.head.appendChild(st);const b=seBtn.firstChild;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sePress();});b.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)sePress();});}
fiBox.addEventListener('pointerdown',e=>{e.preventDefault();sePress();});
addEventListener('keydown',e=>{if(SE.on&&(e.key==='e'||e.key==='E')&&!e.repeat&&!QD.open)sePress();});
function seFish(dt,t,at){const f=SE.fs,[cx,cz]=SE_C;if(!at&&f){SE.fs=null;fiBox.style.display='none';SE.fl.visible=false;return;}if(!f)return;SE.fl.visible=true;SE.fl.position.set(cx+28,-.35+Math.sin(t*(f.st==='bite'?16:2.5))*(f.st==='bite'?.22:.07),cz-1.4);
  if(f.st==='wait'){f.t-=dt;if(f.t<=0){f.st='bite';f.c=.2+Math.random()*.6;f.w=.13+SE.easy*.04;f.k=0;SFX.found();fiBox.style.display='block';const g=fiBox.querySelector('#fiG');g.style.left=(f.c-f.w)*100+'%';g.style.width=f.w*200+'%';}}
  else{f.k+=dt*1.9;f.p=(1-Math.cos(f.k))/2;fiBox.querySelector('#fiC').style.left=f.p*100+'%';}}
function sePress(){if(!SE.on||SE.over||QD.open||SE.cp!==0||player.position.x-SE_C[0]<19.5)return;const f=SE.fs;window.__v.facing=Math.PI/2;
  if(!f){SE.fs={st:'wait',t:1.2+Math.random()*1.6};SFX.talk();return;}if(f.st==='wait'){toast('⏳ 아직이에요! 찌가 크게 흔들리면 당겨요',1100);return;}
  const ok=Math.abs(f.p-f.c)<=f.w+.015;SE.fs=null;fiBox.style.display='none';SE.fl.visible=false;if(!ok){SE.easy=Math.min(5,SE.easy+1);SFX.meh();toast('💦 놓쳤다! 초록 칸이 더 넓어졌어요',1400);return;}
  const k=SE_FISH[(Math.random()*SE_FISH.length)|0];SE.fish++;SFX.ding();toast(`🎣 잡았다! ${k[0]} ${k[1]}`,1500);if(SE.free){QS.items.fish=(QS.items.fish||0)+1;qsave();}else if(SE.fish>=3){SE.pk='';seBtn.style.display='none';seSet(1);}}
/* ---- 말하는 조개 ---- */
function seVoice(){for(const m of SE.md)scene.remove(m.g);SE.md=[];SFX.fanfare();dialogue([{who:'narr',text:'(모래 속에서 진주빛 조개가 떠오른다. 귀에 대자… 수많은 목소리가 파도처럼 밀려온다.)'},{who:'voice',text:'"…순덕아. 밥은 먹고 다니니. 물질할 때 너무 깊이 들어가지 말고…"'},{who:'sun',text:'…언니. 우리 언니 목소리여. (순덕 삼춘이 눈가를 훔친다.)'},{who:'voice',text:'"…장군아. 장군아. 이야기를 품은 아이야. 바닷길로 오렴…"'},{who:'goat',text:'"…나를 부른다게. 저 바다 건너에서."'},
    {who:'narr',text:'(장군이가 바다를 향해 앞발을 구르자, 물이 천천히 갈라지며 하얀 모랫길이 드러난다!)'},{who:'sun',text:'살다 살다 이런 건 처음 보네! 조심해라, 파도가 오면 꼭 노란 바위 위에 서 있어!'}],()=>{seSet(3);});}
/* ---- 장군이와 바닷길: 파도가 올 땐 바위 위 ---- */
function sePath(dt,t,lx,lz){const p=player.position,[cx,cz]=SE_C;if(lz<-83){seSet(4);SE.wave.visible=false;return[null,'',''];}
  const nx=SE_ROCK.find(z=>z<lz-2.2),safe=SE_ROCK.some(z=>Math.hypot(lx,lz-z)<2.5)||lz>-35;SE.wt-=dt;let hint;
  if(SE.ws==='go'){SE.wx+=dt*20;SE.wave.position.x=cx+SE.wx;SE.wave.position.y=.4+Math.sin(t*8)*.12;if(!SE.whit&&Math.abs(SE.wx-lx)<1.6){SE.whit=1;if(!safe)seHurt('🌊 철썩! 파도가 올 땐 노란 바위 위로!');}if(SE.wx>22){SE.ws='';SE.wave.visible=false;SE.wt=3.4;}hint='🌊 바위 위에서 꼼짝 말아요!';}
  else if(SE.wt<1.9){if(SE.ws!=='warn'){SE.ws='warn';SFX.talk();SE.wave.visible=true;SE.whit=0;}SE.wx=-22;SE.wave.position.x=cx-22+Math.sin(t*20)*.2;hint=safe?'✋ 좋아요! 파도가 지나갈 때까지 기다려요':'🌊 파도가 와요! 노란 바위 위로!!';if(SE.wt<=0)SE.ws='go';}
  else hint='🏃 지금이에요! 다음 노란 바위까지 달려요';
  for(const j of SE.jf){j.x=cx+Math.sin(t*.9+j.s)*2.9;j.g.position.x=j.x;j.g.position.z=j.z;if(jy<1&&Math.hypot(p.x-j.x,p.z-j.z)<1.05)seHurt('🪼 해파리예요! 피해 가요');}
  return[[cx,cz+(nx===undefined?-88:nx)],'🌊 장군이와 바닷길 '+SE_ROCK.filter(z=>lz<z+2.5).length+'/5',hint];}
function seHurt(m){if(SE.inv>0||SE.over)return;SE.hp--;SE.inv=2;SFX.meh();toast(m,1300);const p=player.position,[cx,cz]=SE_C,lz=p.z-cz;const b=[-33,...SE_ROCK].filter(z=>z>=lz-2).pop();if(SE.ws==='go'){p.x=cx;p.z=cz+(b===undefined?-33:b);pvx=pvz=0;}if(SE.hp<=0){SE.hp=lvMax();SE.wt=5;SE.ws='';SE.wave.visible=false;toast('🐐 장군이가 등을 밀어 줬어요! 힘내서 다시!',2000);}}
/* ---- 조개 노래 (순서 기억) ---- */
const siBox=el('div','position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:27;display:none;text-align:center;font:800 14px Malgun Gothic,sans-serif;color:#fff');siBox.id='siBox';
siBox.innerHTML='<div id="siT" style="display:inline-block;background:rgba(40,28,16,.88);border:2px solid #ffd35a;border-radius:14px;padding:4px 14px;margin-bottom:7px"></div><div style="display:flex;gap:8px;justify-content:center">'+SE_SH.map((s,i)=>`<button data-i="${i}" style="width:78px;height:74px;border-radius:18px;border:4px solid #fff;background:${s.h};color:#fff;font:800 14px Malgun Gothic,sans-serif;touch-action:manipulation;transition:transform .1s,filter .1s"><div style="font-size:26px;line-height:1.1">🐚</div>${s.n}</button>`).join('')+'</div>';
const siB=[...siBox.querySelectorAll('button')];siB.forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sePick(i);});b.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)sePick(i);});});
function seLit(i,on){siB[i].style.transform=on?'scale(1.16)':'';siB[i].style.filter=on?'brightness(1.6)':'';siB[i].style.boxShadow=on?'0 0 22px 6px #fff':'';if(SE.sh)SE.sh[i].m.emissiveIntensity=on?1.4:.12;}
function seNote(i){seLit(i,true);qBeep([[SE_SH[i].f,.32]],'sine',.14);setTimeout(()=>seLit(i,false),360);}
function seSong(){SE.si={r:0,seq:[],k:0,play:true,q:0,t:1,bad:0};seNew();dialogue([{who:'narr',text:'(제단에 커다란 조개 네 개가 놓여 있다. 말하는 조개를 가까이 대자, 조개들이 노래하기 시작한다.)'},{who:'goat',text:'"이 노래, 안다게. 빛나는 순서대로 따라 부르면 된다게!"'}],()=>{siBox.style.display='block';});}
function seNew(){const S=SE.si;S.seq=[];for(let i=0;i<3+S.r;i++){let v;do v=(Math.random()*4)|0;while(i&&v===S.seq[i-1]);S.seq.push(v);}S.play=true;S.q=0;S.t=1;S.k=0;S.bad=0;}
function seSongTick(dt){const S=SE.si;document.getElementById('siT').textContent=S.play?'👂 잘 보고 기억해요…':`👆 따라 클릭! (${S.k}/${S.seq.length})`;if(S.play){S.t-=dt;if(S.t<=0){if(S.q<S.seq.length){seNote(S.seq[S.q++]);S.t=.72+S.bad*.12;}else{S.play=false;S.t=0;}}}else if(S.bad>=2){const i=S.seq[S.k];siB[i].style.boxShadow=Math.sin(performance.now()/130)>0?'0 0 18px 5px #ffe14a':'';}}
function sePick(i){const S=SE.si;if(!S||S.play||SE.over||QD.open)return;seNote(i);if(i!==S.seq[S.k]){S.bad++;S.k=0;S.q=0;S.play=true;S.t=1.3;SFX.meh();toast(S.bad>=2?'괜찮아요! 이제 반짝이는 조개를 따라 눌러요':'순서가 달라요. 다시 들려줄게요!',1500);return;}
  S.k++;if(S.k<S.seq.length)return;S.r++;if(S.r<3){toast(`🎵 맞았어요! (${S.r}/3)`,1200);seNew();}else seWin();}
function seWin(){if(SE.over)return;SE.over=true;siBox.style.display='none';SFX.fanfare();const[cx,cz]=SE_C;MGAPI.placePlayer(cx+1.2,cz-86.5,Math.PI);SE.goat.position.set(cx-1.4,0,cz-86.8);SE.goat.rotation.y=Math.PI;MGAPI.setCamera({yaw:0,pitch:.3,dist:VH()>VW()?17:13});SE.sh.forEach(s=>s.m.emissiveIntensity=.9);
  let n=0;const iv=setInterval(()=>{SE.pearl.position.y+=.13;if(++n>66){clearInterval(iv);}},30);
  setTimeout(()=>dialogue([{who:'narr',text:'(제단 가운데에서 커다란 진주가 떠오른다. 그 안에 오래전 제주의 모습이 비친다.)'},{who:'narr',text:'(커다란 할망 곁에, 작은 검은 염소 한 마리가 앉아 이야기를 듣고 있다.)'},{who:'voice',text:'"…장군아. 사람들은 언젠가 이야기를 잊을 거란다. 그때를 위해, 네가 기억을 나누어 숨겨 주렴…"'},{who:'goat',text:'"…그래서였구나. 나는 기억을 잃어버린 게 아니라게. 지키려고… 바다에 맡겨 둔 거라게."'},{who:'hero',text:'장군아… 네가 이 이야기들의 수호자였던 거야.'},
    {who:'voice',text:'"…마지막 이야기는 이름 없는 오름에 있단다. 기다리고 있으마…"'},{who:'narr',text:'(진주가 빛나는 신화 조각이 되어 손바닥 위로 내려앉았다.)'}],()=>seLeave(()=>dialogue([{who:'sun',text:'무사했구나! 바닷길이 닫히기 전에 와서 다행이여.'},{who:'hero',text:'삼춘, 이 조개는 삼춘이 가지세요. 언니 목소리가 들어 있잖아요.'},{who:'sun',text:'…고맙다. 이제 물에 들어갈 때 외롭지 않겠어. 낚싯대는 네가 가져라. 언제든 와서 던져!'},{who:'sun',text:'어서 춘자 할망한테 가 봐. 그 염소 이야기라면 할망이 뭔가 알고 있을 거여.'}],()=>{QS.c6=3;QS.c6cp=0;qsave();renderQHud();}))),1700);}
function seLeave(after){mgTransition(SE.free?'🎣 낚시 끝!':'🌊 바다가 기억하는 이야기','바닷가로 돌아가요…',()=>{try{SEA6.exit();}catch(e){console.warn(e);}hubBack();const[x,z]=openSpot(V6.P[0]-1.9,V6.P[1]+1.2,.5),fc=Math.atan2(V6.P[0]-x,V6.P[1]-z);player.position.set(x,H(x,z),z);floorY=H(x,z);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;V6.in=1;},()=>setTimeout(after,200));}
function seaStart(free){if(MG.state!=='hub')return;MG.state='starting';SE.free=!!free;mgTransition(free?'🎣 자유 낚시':'🌊 바다가 기억하는 이야기','노을 지는 표선 바다로…',()=>{window.__mgActive=true;hubHud(false);mgBox.style.display='block';mgHint.style.display='block';MG.state='play';MG.active=SEA6;SEA6.enter(MGAPI);},null);}
window.__se={SE,SEA6,seaStart,sePress,sePick,SE_C,SE_ROCK,V6,c6Objective,c6Sun,goSunduk};
