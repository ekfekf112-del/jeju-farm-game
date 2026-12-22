/* =====================================================================
   제5장 · 용암동굴의 심장 (11단계)
   QS.c5 : 0 할망 → 1 감귤밭 삼촌(감귤 도시락) → 2 돌돌이(현무암 곡괭이) → 3 까망이와 용암동굴로 → 4 할망에게 알리기 → 5 완료
   던전(용암 바다 위의 돌길): ① 용암 방울 5마리 → ② 무너진 길 우회(낙석·용암 틈 점프) → ③ 벽화 순서 발판 퍼즐 → ④ 현무암 수호자 → 제주의 심장
   QS.c5cp : 던전 중간 저장(0~3). 실패 없음 — 하트를 다 잃으면 도시락(1번), 그다음은 가까운 자리에서 다시
   보상: 심장의 부적(모험 하트 +2), 용암석(돌돌이에게 가져가면 제작), 신화 조각
   ===================================================================== */
QS.c5=QS.c5||0;QS.c5cp=QS.c5cp||0;
const H5='📜 제5장 · 용암동굴의 심장';
function c5On(){return c4On()&&QS.c4>=3;}
function c5Active(){return c5On()&&QS.c5<5;}
const V5={built:false};
function c5Objective(){const c=QS.c5;
  if(c===0)return{head:H5,obj:'춘자 할망에게 말 걸기',hint:'',go:true};
  if(c===1)return{head:H5,obj:'감귤밭 삼촌에게 도시락 부탁하기',hint:'',go:true};
  if(c===2)return{head:H5,obj:'마을 돌하르방 「돌돌이」에게 길 물어보기',hint:'',go:true};
  if(c===3)return{head:H5,obj:'비밀 통로 앞의 까망이와 용암동굴로 가기',hint:'',go:true};
  if(c===4)return{head:H5,obj:'춘자 할망에게 제주의 심장 이야기 전하기',hint:'',go:true};
  return{head:'🎉 제5장까지 모두 완료!',obj:'다음 이야기: 제6장 바다가 기억하는 이야기 (준비 중)',hint:'돌돌이에게 용암석을 가져가면 새 물건을 만들어 줘요',go:false};}
function c5Guide(){if(!c5On())return undefined;c5Build();const c=QS.c5;if(!V5.built||c>=5)return null;
  if(c===1){if(!OR.built)orBuild();return{key:'c5u',name:'감귤밭 삼촌',place:'감귤밭 입구',x:OR.P[0],z:OR.P[1],radius:3};}
  if(c===2)return{key:'c5d',name:'돌돌이',place:'마을 광장',x:V5.P[0],z:V5.P[1],radius:2.8};
  if(c===3)return{key:'c5k',name:'까망이',place:'북쪽 비밀 통로 앞',x:V5.K[0],z:V5.K[1],radius:2.8};
  return{key:'c5h'+c,name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};}
function c5Go(){const c=QS.c5;if(c===0||c===4){goHalmang();return true;}const g=c5Guide();if(!g)return true;const[sx,sz]=openSpot(g.x+1.7,g.z+1.7,.5),fc=Math.atan2(g.x-sx,g.z-sz);
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;V5.in=1;},()=>setTimeout(()=>{if(!QD.open)c5Meet();},150));return true;}
function c5Meet(){const c=QS.c5;if(c===1)c5Uncle();else if(c===2)c5Dol();else if(c===3)c5Kka();}
function ch5Steps(){const on=c5On(),c=QS.c5,st=i=>!on?'lock':c>i?'done':c===i?'active':'lock',lk='🔒 4장 「현무암 요정들의 소동」을 완료하면 열려요.',q=(t,d,i)=>({ch:5,t,d,s:st(i),go:true,lockMsg:lk});
  return[q('약해지는 심장 소리','춘자 할망과 제주의 심장 이야기를 나눈다.',0),q('든든한 감귤 도시락','감귤밭 삼촌에게 모험 도시락을 부탁한다.',1),q('돌돌이의 곡괭이','살아 있는 돌하르방 돌돌이에게 길을 묻고 곡괭이를 받는다.',2),q('용암동굴의 심장','까망이와 용암동굴에 들어가 심장을 되살린다.',3),q('할망의 이야기','춘자 할망에게 동굴에서 본 것을 전한다.',4)];}
/* ---- 마을에 돌돌이·까망이 세우기 ---- */
function c5Build(){if(V5.built||!C2.built)return;V5.built=true;V5.P=C2.S[1];V5.K=openSpot(C2.D[0]+3.2,C2.D[1]+2.6,.6);
  const m=C2.stat[1];m.position.set(V5.P[0],H(V5.P[0],V5.P[1]),V5.P[1]);m.rotation.set(0,Math.atan2(-V5.P[0],8-V5.P[1]),0);m.visible=true;solids.push({x:V5.P[0],z:V5.P[1],r:.8});
  V5.t1=mkTag('돌돌이');V5.t2=mkTag('까망이');scene.add(V5.t1,V5.t2);V5.k=makeFairy(0xff5ad0,.6);scene.add(V5.k,V5.k.halo);
  V5.mk=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('❗'),transparent:true,depthTest:false}));V5.mk.scale.set(.9,.9,1);V5.mk.renderOrder=30;scene.add(V5.mk);}
function c5Tick(dt,t){if(GAME.phase!=='play')return;const boots=QS.items.boots?1.2:1;CTRL.walk=6.5*boots;CTRL.run=16.2*(QS.items.boots?1.1:1);
  if(!c5On()||window.__mgActive)return;c5Build();if(!V5.built)return;const p=player.position,c=QS.c5,m=C2.stat[1],hy=H(V5.K[0],V5.K[1]);m.visible=true;
  const near=(x,z,r)=>Math.hypot(p.x-x,p.z-z)<r;if(near(V5.P[0],V5.P[1],9))m.rotation.y+=Math.atan2(Math.sin(Math.atan2(p.x-V5.P[0],p.z-V5.P[1])-m.rotation.y),Math.cos(Math.atan2(p.x-V5.P[0],p.z-V5.P[1])-m.rotation.y))*Math.min(1,dt*3);
  V5.t1.position.set(V5.P[0],H(V5.P[0],V5.P[1])+3.3,V5.P[1]);V5.t1.scale.set(1.8,.45,1);V5.t2.position.set(V5.K[0],hy+2.2,V5.K[1]);V5.t2.scale.set(1.8,.45,1);
  V5.k.position.set(V5.K[0],hy+.65+Math.abs(Math.sin(t*3))*.25,V5.K[1]);V5.k.halo.position.set(V5.K[0],hy+.08,V5.K[1]);V5.k.face.rotation.y=Math.atan2(p.x-V5.K[0],p.z-V5.K[1]);
  const g=c>=1&&c<=3?c5Guide():null;V5.mk.visible=!!g;if(!g)return;V5.mk.position.set(g.x,H(g.x,g.z)+(c===3?3:4)+Math.sin(t*3)*.12,g.z);
  const d=Math.hypot(p.x-g.x,p.z-g.z);if(d>5)V5.in=0;if(d<3.1&&!V5.in&&!uxBusy()){V5.in=1;c5Meet();}}
function c5Near(L){if(!c5On()||!V5.built||QD.open)return;const d=q=>Math.hypot(player.position.x-q[0],player.position.z-q[1]);const a=d(V5.P),b=d(V5.K);
  if(a<3.2)L.push([a*.4-2,'c5_dol','E · 돌돌이와 이야기하기']);if(b<3)L.push([b*.4-2.2,'c5_kka',QS.c5===3?'E · 까망이와 용암동굴로 가기':'E · 까망이와 이야기하기']);}
function c5Act(n){if(n[1]==='c5_dol'){c5Dol();return true;}if(n[1]==='c5_kka'){c5Kka();return true;}return false;}
/* ---- 이야기 ---- */
function c5Talk(){if(!c5Active())return false;const c=QS.c5;
  if(c===0){dialogue([{who:'halmang',text:'아가, 간밤에 땅이 웅웅 울리는 소리 들었니? 비녀에 담긴 기억도 자꾸 흐려지는구나.'},{who:'hero',text:'까망이가 말한 "제주의 심장"이 정말 약해지고 있나 봐요.'},{who:'halmang',text:'제주의 심장… 설문대할망이 섬을 만들 때, 모든 이야기를 품으라고 땅속 깊이 묻어 둔 불씨란다. 그게 꺼지면 우리 기억도 사라지겠지.'},
      {who:'goat',text:'"내가 갈 거라게. 왠지… 꼭 가야 할 것 같다게."'},{who:'halmang',text:'그래, 하지만 빈속으로는 못 보낸다. 먼저 감귤밭 삼촌한테 가서 도시락을 부탁하렴.',choices:[{label:'✅ 수락 · 삼촌에게 도시락을 부탁할게요',run:()=>{SFX.accept();QS.c5=1;qsave();renderQHud();toast('📜 퀘스트 수락: 용암동굴의 심장',2800);}},{label:'조금 이따가요',run:()=>{}}]}]);return true;}
  if(c===4){dialogue([{who:'hero',text:'할망! 제주의 심장이 다시 뛰기 시작했어요!'},{who:'halmang',text:'오냐, 나도 느꼈단다. 땅이 따뜻해지고, 잊었던 노랫가락까지 떠오르더구나.'},{who:'hero',text:'그런데 동굴의 수호자가 장군이한테 무릎을 꿇었어요. "돌아오셨군요"라고 하면서요.'},{who:'halmang',text:'…! 장군이가, 말이냐. (할망은 한참 동안 장군이를 바라본다.)'},
      {who:'goat',text:'"…메에~"'},{who:'halmang',text:'때가 되면 바다가 알려 줄 게다. 우선 이걸 받으렴. 큰일을 해냈으니 상을 줘야지.'}],payC5);return true;}
  halmangHint(['','감귤밭 삼촌한테 도시락을 부탁해 보렴. 서쪽 감귤밭 입구에 있을 거야.','광장의 돌하르방 돌돌이가 땅속 길을 안단다. 말을 걸어 보렴.','까망이가 북쪽 비밀 통로 앞에서 기다린다더구나. 조심히 다녀오렴.'][c]);return true;}
function c5Uncle(){if(!c5On()||QS.c5!==1)return false;dialogue([{who:'samchon',text:'용암동굴에 간다고?! 거긴 우리 할아버지도 못 들어가 본 곳인데.'},{who:'hero',text:'제주의 심장을 살려야 해요. 할망이 삼촌한테 도시락을 부탁하래요.'},{who:'samchon',text:'그럼 힘이 나는 걸로 싸 줘야지! 감귤 주먹밥에 감귤 장아찌, 후식은 감귤이다!'},{who:'goat',text:'"…전부 감귤이라게."'},
    {who:'samchon',text:'쓰러질 것 같을 때 먹어. 기운이 확 돌아올 거다. 그리고 땅속 길이라면 광장의 돌돌이한테 물어봐. 그 녀석, 요즘은 낮에도 말을 하더라니까.'}],()=>{QS.c5=2;QS.items.lunch=1;qsave();SFX.accept();renderQHud();toast('🍱 감귤 도시락을 받았다! (하트가 0이 되면 한 번 회복)',3000);});return true;}
function c5Dol(){SFX.talk();const c=QS.c5;
  if(c===2){dialogue([{who:'dol',text:'"……왔는가. 밤에 내 뒤를 졸졸 따라오던 아이."'},{who:'hero',text:'헉, 알고 있었어요?!'},{who:'dol',text:'"초록 풀을 밟는 소리가 다 들렸네. 허허. 나는 돌돌이. 수백 년간 땅속 길을 지켜 왔지."'},{who:'hero',text:'돌돌이님, 용암동굴로 가는 길을 알려 주세요!'},
      {who:'dol',text:'"비밀 통로 더 깊은 곳일세. 헌데 심장이 약해지니 용암 방울들이 날뛰고, 길도 무너졌네. 맨손으로는 안 돼. 이 현무암 곡괭이를 가져가게."'},{who:'dol',text:'"벽화를 잘 보게. 섬이 태어난 순서가 문을 여는 열쇠라네. 통로 앞에서 까망이가 기다리고 있을 걸세."'}],()=>{QS.c5=3;QS.items.pick=1;qsave();SFX.accept();renderQHud();toast('⛏️ 현무암 곡괭이를 얻었다!',2800);});return;}
  if(c>=5){craftMenu();return;}
  dialogue([{who:'dol',text:c<2?'"……나는 지금 돌이라네. 아주 평범한 돌. …할망 이야기를 먼저 듣고 오게."':c===3?'"까망이는 북쪽 비밀 통로 앞에 있네. 어서 가 보게."':'"땅의 울림이 고르게 돌아왔군. 고맙네. 할망에게도 알려 드리게."'}]);}
function c5Kka(){SFX.talk();const c=QS.c5;
  if(c===3){dialogue([{who:'kkamang',text:QS.c5cp?'"왔구나! 아까 갔던 곳까지는 내가 길을 터놨어. 이어서 가자!"':'"왔구나! 들려? 쿵… 쿵… 심장 소리가 점점 작아지고 있어. 서두르자!"'},{who:'goat',text:'"곡괭이 있고, 도시락 있고. 준비 끝이라게!"',choices:[{label:'🌋 용암동굴로 들어가기',run:()=>lavaStart(false)},{label:'조금 이따가요',run:()=>{}}]}]);return;}
  if(c>=5){dialogue([{who:'kkamang',text:'"심심한데 용암 방울들이랑 한판 할래? 용암석도 주울 수 있어!"',choices:[{label:'🌋 용암동굴 다시 가기 (용암석 +3 · 코인 80)',run:()=>lavaStart(true)},{label:'다음에 할게',run:()=>{}}]}]);return;}
  dialogue([{who:'kkamang',text:c===4?'"심장 소리 들려? 쿵! 쿵! 아주 힘차! 고마워!"':'"용암동굴은 위험해. 할망이 하라는 준비부터 하고 와!"'}]);}
function payC5(){if(QS.c5>=5)return;QS.c5=5;QS.c5cp=0;QS.coins+=300;QS.xp=(QS.xp||0)+300;QS.items.charm=1;QS.items.lava=(QS.items.lava||0)+6;QS.items.myth=(QS.items.myth||0)+1;delete QS.items.lunch;qsave();renderQHud();SFX.fanfare();
  clearCard({no:5,title:'용암동굴의 심장',rows:[`🪙 코인 +300`,'🛡 희귀 장비 「심장의 부적」 <small>→ 모험할 때 하트 +2</small>','🔥 용암석 ×6 <small>→ 돌돌이에게 가져가면 제작</small>','🧩 신화 조각'],open:['광장 돌돌이의 제작소 (용암석으로 🥾 바람 장화 · 🔥 불꽃 뿔 장식)','용암동굴 다시 가기 (까망이에게 말 걸기)'],
    next:'순덕 삼춘의 신기한 조개 이야기!<br>할망에게 한 번 더 말을 걸면 제6장이 시작돼요!',btn:'👵 바로 이어서 듣기',go:goHalmang});}
/* ---- 돌돌이 제작소 ---- */
function craftMenu(){const n=QS.items.lava||0,ch=[],mk=(k,c,l,msg)=>{if(QS.items[k])return;ch.push({label:`${l} — 용암석 ${c}개`,run:()=>{if((QS.items.lava||0)<c)toast('🔥 용암석이 부족해요 (까망이와 용암동굴에서 얻어요)',2200);else{QS.items.lava-=c;QS.items[k]=1;qsave();SFX.fanfare();toast(msg,2800);}setTimeout(craftMenu,60);}});};
  mk('boots',4,'🥾 바람 장화 (더 빨리 걸어요)','🥾 바람 장화 완성! 걸음이 빨라졌어요');mk('flame',5,'🔥 불꽃 뿔 장식 (염소 꾸미기)','🔥 불꽃 뿔 장식 완성! 염소 곁에서 「🎀 꾸미기」');const all=!ch.length;ch.push({label:'그만 볼게요',run:()=>{}});
  dialogue([{who:'dol',text:all?'"만들 수 있는 건 다 만들었네. 훌륭한 손님이군."':`"용암석을 가져왔는가? 이 손으로 무엇이든 만들어 주지." (🔥 용암석 ${n}개)`,choices:ch}]);}

/* =====================================================================
   던전 · 용암동굴의 심장
   ===================================================================== */
const LV_C=[-420,-420],LV={on:false};
/* 걸을 수 있는 돌길: c=원[x,z,r] · r=사각형[x0,x1,z0,z1] (LV_C 기준) */
const LV_REG=[['c',0,0,7],['r',-2.6,2.6,-14,-5],['c',0,-24,12],['r',-2.6,2.6,-44,-34],['c',0,-48,6],['r',-22,-4,-50.6,-45.4],['r',-22,-16.4,-68,-46],['r',-22,-6,-68,-62.4],['c',0,-66,8.5],['r',-2.6,2.6,-84,-73],['c',0,-97,15]];
const LV_LAVA=[[-22.4,-16,-55.4,-53.8],[-22.4,-16,-60.4,-58.8]];         // 뛰어넘을 용암 틈
const LV_CP=[[0,3],[0,-45],[-3,-65],[0,-80]];
const LV_RUNE=[['🌋',-5,-63],['🌊',5,-69],['🌱',5,-63],['🐐',-5,-69]];  // 정답 순서 = 배열 순서: 불 → 바다 → 풀 → 생명
function lvMax(){return QS.items.charm?7:5;}
function lvIn(x,z){for(const q of LV_REG){if(q[0]==='c'){if(Math.hypot(x-q[1],z-q[2])<q[3])return true;}else if(x>q[1]&&x<q[2]&&z>q[3]&&z<q[4])return true;}return false;}
/* 검게 식은 껍질 사이로 주황빛 용암이 비치는 무늬 (이어 붙여도 티 안 나게) */
function lavaTex(){const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),P=[];for(let i=0;i<20;i++)P.push([(i*97+(i*i*31)%53)%N,(i*151+(i*i*17)%71)%N]);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=1e9,b=1e9;for(const p of P){let dx=Math.abs(i-p[0]),dy=Math.abs(j-p[1]);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d;}else if(d<b)b=d;}
    const e=Math.max(0,1-(b-a)/13),g=e*e,k=(j*N+i)*4;im.data[k]=52+203*Math.min(1,g*1.5+e*.35);im.data[k+1]=14+170*g;im.data[k+2]=12+40*g*g;im.data[k+3]=255;}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function makeBlob(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.75,16,12),new THREE.MeshStandardMaterial({color:0xff6a1c,emissive:0xff3c00,emissiveIntensity:.8,roughness:.4}));b.scale.y=.85;b.position.y=.62;g.add(b);g.b=b;
  for(let i=0;i<5;i++){const a=i*1.26,r=new THREE.Mesh(new THREE.DodecahedronGeometry(.24,0),new THREE.MeshStandardMaterial({color:0x2a2020,roughness:.9}));r.position.set(Math.cos(a)*.45,1.05,Math.sin(a)*.45);g.add(r);}
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),new THREE.MeshBasicMaterial({color:0xfff6d0,fog:false}));e.position.set(s*.26,.75,.6);g.add(e);const q=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:0x200800,fog:false}));q.position.set(s*.26,.75,.73);g.add(q);}return g;}
function makeGuardian(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x4a4452,roughness:.85,flatShading:true}),gl=new THREE.MeshBasicMaterial({color:0xff8a2a,fog:false}),hx=(r,h,x,y,z,p=g)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.08,h,6),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
  for(const s of[-1,1]){hx(.7,1.4,s*.95,.7,0);const a=new THREE.Group();a.position.set(s*2,3.9,0);g.add(a);hx(.55,1.7,s*.2,-.8,0,a);hx(.85,1.1,s*.25,-2,.1,a);g[s>0?'aR':'aL']=a;}
  hx(1.7,2.2,0,2.5,0);hx(2,1,0,3.8,0);hx(.95,1.3,0,4.95,.1);for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.1),gl);e.position.set(s*.36,5.05,1.02);g.add(e);}
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(.62,0),new THREE.MeshBasicMaterial({color:0xffa030,fog:false}));core.position.set(0,2.7,1.65);g.add(core);g.core=core;return g;}
const LAVA={id:'lava',title:'용암동굴의 심장',icon:'🌋',
  enter(api){const[cx,cz]=LV_C,G=new THREE.Group();LV.G=G;scene.add(G);LV.hour0=CLK.hour;CLK.hour=23.5;LV.ex=[];
    const add=o=>{G.add(o);return o;},dome=add(new THREE.Mesh(new THREE.SphereGeometry(125,20,12),new THREE.MeshBasicMaterial({color:0x160507,side:THREE.BackSide,fog:false})));dome.position.set(cx,0,cz-52);
    LV.tex=lavaTex();LV.tex.repeat.set(11,11);const sea=add(new THREE.Mesh(new THREE.PlaneGeometry(230,230).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:LV.tex,fog:false})));sea.position.set(cx,-1.1,cz-52);
    /* 돌길 */
    const top=new THREE.MeshStandardMaterial({color:0x5a5062,roughness:.95}),side=new THREE.MeshStandardMaterial({color:0x2a2028,roughness:1,emissive:0x7a1c00,emissiveIntensity:.5}),W=.55;
    LV_REG.forEach((q,i)=>{let m;if(q[0]==='c'){m=new THREE.Mesh(new THREE.CylinderGeometry(q[3]+W,q[3]+W+.4,1.3,36),[side,top,side]);m.position.set(cx+q[1],-.65+i*.002,cz+q[2]);}else{m=new THREE.Mesh(new THREE.BoxGeometry(q[2]-q[1]+W*2,1.3,q[4]-q[3]+W*2),[side,side,top,side,side,side]);m.position.set(cx+(q[1]+q[2])/2,-.65+i*.002,cz+(q[3]+q[4])/2);}m.receiveShadow=true;add(m);});
    const hexM=new THREE.MeshBasicMaterial({color:0xff7a30,transparent:true,opacity:.28,depthWrite:false,fog:false}),hexG=new THREE.RingGeometry(.92,1.02,6).rotateX(-Math.PI/2);for(let x=-22;x<=14;x+=2.3)for(let z=-110;z<=6;z+=2.3)if(((x*7+z*3)|0)%4===0&&lvIn(x,z)&&lvIn(x+1,z)&&lvIn(x-1,z)){const h=add(new THREE.Mesh(hexG,hexM));h.position.set(cx+x,.05,cz+z);}
    /* 용암 틈 */
    for(const q of LV_LAVA){const m=add(new THREE.Mesh(new THREE.PlaneGeometry(q[1]-q[0],q[3]-q[2]).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff7a1c,fog:false})));m.position.set(cx+(q[0]+q[1])/2,.07,cz+(q[2]+q[3])/2);}
    /* 기둥·수정 (돌길 바깥) */
    const colM=new THREE.MeshStandardMaterial({color:0x4a3a48,roughness:.95,emissive:0x3a1208,emissiveIntensity:.7,flatShading:true});for(let i=0;i<70;i++){const x=((i*37)%74)-41,z=-((i*53)%124)+10,h=1.5+((i*29)%8);if([0,2.4,-2.4].some(a=>[0,2.4,-2.4].some(b=>lvIn(x+a,z+b)))||(z>-1&&Math.abs(x)<16)||(Math.abs(x)<12&&h>4))continue;const c=add(new THREE.Mesh(new THREE.CylinderGeometry(1,1.25,h,6),colM));c.position.set(cx+x,h/2-1.2,cz+z);if(i%3===0){const k=add(new THREE.Mesh(new THREE.OctahedronGeometry(.6,0),new THREE.MeshBasicMaterial({color:[0xffc93a,0xff4f8a,0x37e6ff][i%9/3|0],fog:false})));k.scale.y=1.7;k.position.set(cx+x,h-.6,cz+z);}}
    /* 무너진 길 */
    for(let i=0;i<9;i++){const r=add(new THREE.Mesh(new THREE.DodecahedronGeometry(.7+(i%3)*.35,0),colM));r.position.set(cx-3+i*.8,.5+(i%2)*.8,cz-54.4-(i%3)*.5);r.castShadow=true;}
    /* 문 두 개 */
    LV.gate=[-37,-76].map(z=>{const g=new THREE.Group();for(let i=-2;i<=2;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,3.4,6),new THREE.MeshStandardMaterial({color:0x3c3444,emissive:0xff5a10,emissiveIntensity:.35,flatShading:true}));b.position.set(i*1.15,1.7,0);g.add(b);}g.position.set(cx,0,cz+z);add(g);return{g,z:cz+z,open:false};});
    /* 벽화 + 발판 */
    const cv=document.createElement('canvas');cv.width=512;cv.height=170;const x=cv.getContext('2d');x.fillStyle='#2c2430';x.fillRect(0,0,512,170);x.strokeStyle='#ffb050';x.lineWidth=8;x.strokeRect(6,6,500,158);x.textAlign='center';x.fillStyle='#ffd9a0';x.font='700 26px Malgun Gothic,sans-serif';x.fillText('섬이 태어난 순서',256,42);x.font='58px sans-serif';LV_RUNE.forEach((r,i)=>x.fillText(r[0],80+i*118,122));x.font='700 34px sans-serif';for(let i=0;i<3;i++)x.fillText('▶',139+i*118,114);
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const mu=add(new THREE.Mesh(new THREE.PlaneGeometry(7.2,2.4),new THREE.MeshBasicMaterial({map:tx,fog:false,side:THREE.DoubleSide})));mu.position.set(cx,.09,cz-66);mu.rotation.set(-Math.PI/2,0,0);
    LV.rune=LV_RUNE.map(r=>{const p=add(new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.45,.16,6),new THREE.MeshStandardMaterial({color:0x4a3f58,emissive:0x37a6ff,emissiveIntensity:.15})));p.position.set(cx+r[1],.1,cz+r[2]);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:icon(r[0]),transparent:true,fog:false}));s.scale.set(1.3,1.3,1);s.position.set(cx+r[1],1.3,cz+r[2]);add(s);return{p,s,x:cx+r[1],z:cz+r[2],in:false};});
    /* 제주의 심장 */
    const ht=LV.heart=new THREE.Group();const hm=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,0),new THREE.MeshBasicMaterial({color:0x6a2020,fog:false}));ht.add(hm);ht.m=hm;for(let i=0;i<8;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.4,0),new THREE.MeshBasicMaterial({color:0x8a3a20,fog:false}));const a=i/8*6.283;c.position.set(Math.cos(a)*2.3,Math.sin(a*2)*.4,Math.sin(a)*2.3);ht.add(c);}ht.position.set(cx,3.2,cz-108.5);add(ht);
    /* 빛 */
    const amb=new THREE.AmbientLight(0xff9a70,.75);scene.add(amb);const lamp=new THREE.PointLight(0xffc88a,24,16,1.3);scene.add(lamp);LV.lamp=lamp;LV.ex.push(amb,lamp);
    /* 불티 */
    const N=90,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=((i*37)%44)-22;pos[i*3+1]=(i*13)%9;pos[i*3+2]=((i*29)%40)-22;}LV.emb=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pos,3)),new THREE.PointsMaterial({color:0xffb050,size:.16,transparent:true,opacity:.9,depthWrite:false,fog:false}));LV.emb.frustumCulled=false;scene.add(LV.emb);LV.ex.push(LV.emb);
    /* 곡괭이 + 발밑 화살표 */
    const pk=LV.pick=new THREE.Group(),hd=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,1.1,8),new THREE.MeshStandardMaterial({color:0x8a5a2a}));hd.position.y=.45;pk.add(hd);const bl=new THREE.Mesh(new THREE.ConeGeometry(.13,.95,6),new THREE.MeshStandardMaterial({color:0x5a5468,emissive:0xff8030,emissiveIntensity:.4}));bl.rotation.x=Math.PI/2;bl.position.set(0,1,.2);pk.add(bl);scene.add(pk);LV.ex.push(pk);
    const ar=LV.ar=new THREE.Mesh(arrowGeo,new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.95,depthWrite:false,fog:false,side:THREE.DoubleSide}));ar.renderOrder=7;scene.add(ar);LV.ex.push(ar);
    LV.cp=LV.replay?0:QS.c5cp;LV.mob=[];LV.rk=[];LV.rkT=2;LV.seq=0;LV.bad=0;LV.boss=null;LV.over=false;LV.lunch=1;LV.hp=lvMax();LV.inv=1.5;LV.cd=0;LV.sw=0;LV.slow=1;LV.kill=0;LV.t=0;LV.msg='';LV.on=true;
    if(LV.cp>=1)lvOpen(0,true);else for(const[a,b]of[[-6,-22],[6,-22],[0,-30],[-7,-29],[7,-29]])lvMob(cx+a,cz+b);if(LV.cp>=3)lvOpen(1,true);
    api.setFloor(0);api.setBlocked((x,z)=>{if(!lvIn(x-cx,z-cz))return true;for(const g of LV.gate)if(!g.open&&Math.abs(z-g.z)<.9&&Math.abs(x-cx)<4)return true;if(LV.boss&&Math.hypot(x-LV.boss.x,z-LV.boss.z)<2)return true;return false;});
    const s=LV_CP[LV.cp];api.placePlayer(cx+s[0],cz+s[1],Math.PI);LV.safe=[cx+s[0],cz+s[1]];api.setCamera({yaw:0,pitch:.86,dist:VH()>VW()?25:touchOn()?18:20});lvBtn.style.display='block';
    if(!LV.replay&&!LV.cp)setTimeout(()=>dialogue([{who:'narr',text:'(후끈한 바람이 불어온다. 붉은 용암 바다 위로 검은 돌길이 이어져 있다.)'},{who:'kkamang',text:'"저 앞에 용암 방울들이 길을 막고 있어! 「⛏️ 치기」로 식혀 줘!"'},{who:'goat',text:'"발밑의 노란 화살표를 따라가면 된다게."'}]),700);},
  update(dt,t,api){if(!LV.on)return;const p=player.position,[cx,cz]=LV_C,lx=p.x-cx,lz=p.z-cz;CLK.hour=23.5;
    LV.tex.offset.set(t*.012,Math.sin(t*.1)*.05);LV.lamp.position.set(p.x,p.y+3,p.z);LV.emb.position.set(p.x,((t*1.2)%3)-1,p.z);LV.heart.rotation.y+=dt*.4;const beat=1+Math.max(0,Math.sin(t*(LV.live?5:2)))*.12;LV.heart.m.scale.setScalar(beat);
    const ry=player.rotation.y;LV.sw=Math.max(0,LV.sw-dt);LV.pick.position.set(p.x+Math.sin(ry+1.1)*.6,p.y+.75,p.z+Math.cos(ry+1.1)*.6);LV.pick.rotation.set(LV.sw>0?Math.sin((.28-LV.sw)/.28*Math.PI)*1.7:-.25,ry,0,'YXZ');
    for(const g of LV.gate)if(g.open&&g.g.position.y>-5)g.g.position.y-=dt*3;
    if(QD.open||LV.over){LV.ar.visible=false;player.visible=true;return;}
    LV.t+=dt;LV.cd=Math.max(0,LV.cd-dt);LV.inv=Math.max(0,LV.inv-dt);player.visible=LV.inv<=0||Math.sin(t*28)>-.2;
    /* 용암 틈 */
    let onL=false;for(const q of LV_LAVA)if(lx>q[0]&&lx<q[1]&&lz>q[2]&&lz<q[3])onL=true;
    if(onL&&jy<.12){lvHurt('🔥 앗 뜨거! 점프로 넘어요',true);}else if(!onL&&jy<.05&&!LV_LAVA.some(q=>lz>q[2]-1&&lz<q[3]+1&&lx<-15))LV.safe=[p.x,p.z];
    /* 용암 방울 */
    for(const m of LV.mob.slice()){m.hit=Math.max(0,m.hit-dt);const dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz)||1;let vx=0,vz=0;if(m.kb>0){m.kb-=dt;vx=-m.kx*9;vz=-m.kz*9;}else if(d<11&&lz<-11){vx=dx/d*2.9*LV.slow;vz=dz/d*2.9*LV.slow;}else{vx=Math.sin(t*.7+m.s)*1;vz=Math.cos(t*.6+m.s)*1;}
      for(const o of LV.mob)if(o!==m){const a=m.x-o.x,b=m.z-o.z,q=Math.hypot(a,b)||1;if(q<1.7){vx+=a/q*2;vz+=b/q*2;}}
      const nx=m.x+vx*dt,nz=m.z+vz*dt;if(Math.hypot(nx-cx,nz-cz+24)<11){m.x=nx;m.z=nz;}const hop=Math.abs(Math.sin(t*5+m.s));m.g.position.set(m.x,hop*.5,m.z);m.g.scale.set(1+(1-hop)*.12,1-(1-hop)*.16,1+(1-hop)*.12);m.g.rotation.y=Math.atan2(dx,dz);m.g.b.material.emissiveIntensity=m.hit>0?2.5:.8;
      if(d<1.35&&jy<.9&&m.kb<=0)lvHurt('💥 용암 방울이에요! 「치기」로 식혀요');}
    /* 떨어지는 돌: 빨간 동그라미 = 떨어질 자리 */
    const zoneB=lx<-5&&lz<-44&&lz>-69;LV.rkT-=dt*LV.slow;if(LV.rkT<=0&&(zoneB||(LV.boss&&LV.boss.st!=='open'))){LV.rkT=zoneB?1.15:1.7;const a=Math.random()*6.283,r=Math.random()*4;lvRock(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r);if(zoneB)lvRock(p.x,p.z);}
    for(const r of LV.rk.slice()){r.t-=dt;r.s.material.opacity=.25+.4*(1-r.t/1.3);r.s.scale.setScalar(1.15-.3*r.t/1.3);r.m.position.y=Math.max(.5,r.t*13);r.m.rotation.x+=dt*4;if(r.t<=0){if(Math.hypot(p.x-r.x,p.z-r.z)<1.5)lvHurt('🪨 빨간 동그라미를 피해요!');scene.remove(r.m,r.s);LV.rk.splice(LV.rk.indexOf(r),1);}}
    /* 구역 진행 */
    let tg=null,hud='',hint='';
    if(!LV.gate[0].open){const m=LV.mob.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];tg=m&&[m.x,m.z];hud=`🔥 용암 방울 식히기 ${LV.kill}/5`;hint='가까이 가서 「⛏️ 치기」! 두 번 치면 식어요';}
    else if(LV.cp<2&&!(lx>-6.5&&lz<-57)){const w=lz>-43?[0,-47]:lx>-17&&lz>-52?[-19,-48]:lz>-63.5?[-19,-65.3]:[-3,-65.3];tg=[cx+w[0],cz+w[1]];hud='🪨 무너진 길 돌아가기';hint=lx<-15&&lz<-49&&lz>-61?'🟠 용암 틈은 「점프」로 넘어요!':'앞길이 무너졌어요! 왼쪽으로 돌아가요 · 빨간 동그라미는 피해요';}
    else if(!LV.gate[1].open){if(LV.cp<2)lvCp(2);hud=`🗿 벽화 순서대로 발판 밟기 ${LV.seq}/4`;hint=LV.bad>1?'순서: '+LV_RUNE.map(r=>r[0]).join(' ▶ '):'바닥 벽화를 봐요: 섬이 태어난 순서대로 밟아요!';if(LV.bad>1)tg=[LV.rune[LV.seq].x,LV.rune[LV.seq].z];
      LV.rune.forEach((r,i)=>{const on=Math.hypot(p.x-r.x,p.z-r.z)<1.35&&jy<.2;r.s.position.y=1.3+Math.sin(t*3+i)*.1;if(on&&!r.in){if(i===LV.seq){LV.seq++;SFX.found();r.p.material.emissive.setHex(0x5dff8a);r.p.material.emissiveIntensity=1.2;if(LV.seq>=4){lvOpen(1);toast('✨ 문이 열렸다!',1800);}}else if(i>LV.seq){LV.seq=0;LV.bad++;SFX.meh();toast('순서가 달라요. 처음부터 다시!',1500);LV.rune.forEach(q=>{q.p.material.emissive.setHex(0x37a6ff);q.p.material.emissiveIntensity=.15;});}}r.in=on;});}
    else if(!LV.boss){tg=[cx,cz-90];hud='🌋 가장 깊은 곳으로';hint='열린 문을 지나 심장 소리를 따라가요';if(lz<-79&&LV.cp<3)lvCp(3);if(lz<-86)lvBoss();}
    else{const B=LV.boss,dx=p.x-B.x,dz=p.z-B.z,d=Math.hypot(dx,dz)||1;B.t-=dt;hud='';let arm=0;twTick(dt,t);if(LV.over)return;
      if(B.st==='walk'){if(d>3.4){const nx=B.x+dx/d*2.6*dt,nz=B.z+dz/d*2.6*dt;if(Math.hypot(nx-cx,nz-cz+97)<11){B.x=nx;B.z=nz;}}B.g.rotation.y=Math.atan2(dx,dz);arm=Math.sin(t*5)*.3;hint=TW.am?'🪨 던지기 버튼이나 화면을 클릭 클릭!':'🪨 화살표를 따라가 현무암을 주워요!';if(B.t<=0){B.st='warn';B.t=1.5;}}
      else if(B.st==='warn'){arm=-2.6;hint='🔴 빨간 원 밖으로 도망가요!';B.ring.visible=true;B.ring.position.set(B.x,.09,B.z);B.ring.material.opacity=.3+.25*Math.sin(t*14);if(B.t<=0){B.ring.visible=false;B.st='open';B.t=5.5;B.n=0;SFX.meh();if(d<6&&jy<.6)lvHurt('💥 쿵! 빨간 원 밖으로 피해요');toast('💠 가슴의 돌이 빛난다! 지금 던지면 두 배!',1700);}}
      else{arm=.9;hint='💠 지금 던지면 두 배! 클릭 클릭!';if(B.t<=0){B.st='walk';B.t=2.2;}}
      for(const a of[B.g.aL,B.g.aR])a.rotation.x+=(arm-a.rotation.x)*Math.min(1,dt*8);B.g.position.set(B.x,B.st==='open'?-.5:Math.abs(Math.sin(t*4))*.08,B.z);B.g.core.material.color.setHex(B.st==='open'?0x7df0ff:0x8a4a20);B.g.core.scale.setScalar(B.st==='open'?1.35+Math.sin(t*9)*.2:.8);
      if(Math.hypot(p.x-B.x,p.z-B.z)<2.1){const a=Math.atan2(dx,dz);const nx=B.x+Math.sin(a)*2.2,nz=B.z+Math.cos(a)*2.2;if(lvIn(nx-cx,nz-cz)){p.x=nx;p.z=nz;}}}
    if(LV.boss){LV.pick.visible=false;if(!TW.am){const c=twNear();if(c)tg=[c.x,c.z];}const k=`🪨 ${TW.am}<br>던지기`;if(LV.bk!==k){LV.bk=k;lvBtn.querySelector('#lvB').innerHTML=k;}}
    LV.ar.visible=!!tg;if(tg){const a=Math.atan2(tg[0]-p.x,tg[1]-p.z);LV.ar.position.set(p.x+Math.sin(a)*1.8,.13,p.z+Math.cos(a)*1.8);LV.ar.rotation.y=a+Math.PI;}
    api.hud(`${LV.boss?hpBar('🗿 현무암 수호자',LV.boss.hp):`<div style="font-weight:800;color:#ffd35a;font-size:15px">${hud}</div>`}<div>${'❤️'.repeat(Math.max(0,LV.hp))}${'🖤'.repeat(Math.max(0,lvMax()-LV.hp))}${LV.lunch?' 🍱':''}</div>`);api.hint(hint);},
  exit(){LV.on=false;twStop();LV.bk='';lvBtn.querySelector('#lvB').innerHTML='⛏️<br>치기';player.visible=true;lvBtn.style.display='none';CLK.hour=LV.hour0;for(const m of LV.mob)scene.remove(m.g);for(const r of LV.rk)scene.remove(r.m,r.s);for(const o of LV.ex)scene.remove(o);if(LV.boss)scene.remove(LV.boss.g,LV.boss.ring);if(LV.G){scene.remove(LV.G);LV.G.traverse(o=>{if(o.geometry)o.geometry.dispose();});}LV.tex&&LV.tex.dispose();LV.G=null;LV.mob=[];LV.rk=[];LV.ex=[];LV.boss=null;LV.live=false;}};
function lvMob(x,z){const g=makeBlob();g.position.set(x,0,z);scene.add(g);LV.mob.push({g,x,z,hp:2,hit:0,kb:0,kx:0,kz:0,s:x*3+z});}
function lvRock(x,z){if(!lvIn(x-LV_C[0],z-LV_C[1])||LV.rk.length>7)return;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.75,0),new THREE.MeshStandardMaterial({color:0x4a3a40,emissive:0x8a2a00,emissiveIntensity:.5,flatShading:true}));m.position.set(x,17,z);const s=new THREE.Mesh(new THREE.CircleGeometry(1.45,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:.3,depthWrite:false,fog:false}));s.position.set(x,.1,z);scene.add(m,s);LV.rk.push({m,s,x,z,t:1.3});}
function lvOpen(i,q){const g=LV.gate[i];if(g.open)return;g.open=true;if(q)g.g.position.y=-6;else SFX.fanfare();}
function lvCp(n){LV.cp=n;if(!LV.replay){QS.c5cp=Math.max(QS.c5cp,n);qsave();}toast('🚩 여기까지 저장됐어요',1300);}
function lvHurt(msg,back){if(LV.over||LV.inv>0&&!back)return;const p=player.position;if(LV.inv<=0){LV.hp--;SFX.meh();toast(msg,1200);}LV.inv=2;
  if(back){p.x=LV.safe[0];p.z=LV.safe[1];pvx=pvz=0;}
  if(LV.hp>0)return;LV.hp=lvMax();LV.inv=3;if(LV.lunch){LV.lunch=0;toast('🍱 감귤 도시락을 먹고 힘이 솟았다!',2400);return;}
  LV.slow=Math.max(.55,LV.slow-.15);const s=LV_CP[LV.cp];MGAPI.placePlayer(LV_C[0]+s[0],LV_C[1]+s[1],Math.PI);LV.safe=[p.x,p.z];if(LV.boss){LV.boss.st='walk';LV.boss.t=2.5;}toast('💫 조금 쉬고 다시! (진행은 그대로예요)',2400);}
/* 치기 버튼 */
const lvBtn=el('div','position:fixed;right:calc(170px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));z-index:27;display:none');lvBtn.id='lvBtn';
lvBtn.innerHTML='<button id="lvB" style="width:84px;height:84px;border-radius:50%;border:3px solid #fff3cf;background:radial-gradient(#ffd08a,#d2502a);color:#3a1408;font:800 17px/1.25 Malgun Gothic,sans-serif;box-shadow:0 0 22px rgba(255,110,40,.8);touch-action:manipulation;padding:0">⛏️<br>치기</button>';
{const st=document.createElement('style');st.textContent='html.port body.touch #lvBtn{right:18px!important;bottom:calc(var(--js) * 1.12 + 112px + env(safe-area-inset-bottom))!important}';document.head.appendChild(st);const b=lvBtn.querySelector('#lvB');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();lvHit();});b.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)lvHit();});}
addEventListener('keydown',e=>{if(LV.on&&(e.key==='e'||e.key==='E')&&!e.repeat&&!QD.open)lvHit();});
function lvHit(){if(LV.on&&LV.boss){twThrow();return;}if(!LV.on||LV.over||QD.open||LV.cd>0)return;LV.cd=.38;LV.sw=.28;const p=player.position;let hit=false;
  const m=LV.mob.filter(m=>m.hit<=0).map(m=>[Math.hypot(m.x-p.x,m.z-p.z),m]).filter(a=>a[0]<3.2).sort((a,b)=>a[0]-b[0])[0];
  if(m){hit=true;const o=m[1],d=m[0]||1;o.hp--;o.hit=.3;o.kb=.28;o.kx=(p.x-o.x)/d;o.kz=(p.z-o.z)/d;window.__v.facing=Math.atan2(o.x-p.x,o.z-p.z);SFX.found();if(o.hp<=0){scene.remove(o.g);LV.mob.splice(LV.mob.indexOf(o),1);LV.kill++;toast(`🪨 식었다! (${LV.kill}/5)`,900);if(!LV.mob.length){lvOpen(0);lvCp(1);LV.hp=lvMax();toast('🚪 길이 열렸다!',1800);}}}
  if(!hit)SFX.talk();}
function lvBoss(){const[cx,cz]=LV_C,g=makeGuardian();scene.add(g);const ring=new THREE.Mesh(new THREE.CircleGeometry(6,44).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:.35,depthWrite:false,fog:false}));ring.visible=false;scene.add(ring);LV.boss={g,ring,x:cx,z:cz-101,st:'walk',t:2.5,hp:100};LV.cd=0;{const B=LV.boss;twStart({center:[cx,cz-97],r:14,inside:(x,z)=>lvIn(x-cx,z-cz)&&z-cz<-85&&Math.hypot(x-cx,z-cz+97)<13,kind:'rock',max:7,ammo:6,target:()=>LV.boss&&!LV.over?{x:B.x,y:2.8,z:B.z,dbl:B.st==='open'}:null,hit:d=>{B.hp-=d;if(B.hp<=0)lvWin();}});}g.position.set(cx,0,cz-101);LV.hp=lvMax();MGAPI.setCamera({pitch:1.02,dist:VH()>VW()?30:26});
  dialogue(LV.replay?[{who:'guard',text:'"또 왔는가. 좋다, 몸을 풀어 보자!"'}]:[{who:'guard',text:'"누구냐… 제주의 기억에 손대려는 자가!"'},{who:'hero',text:'아니에요! 심장을 살리러 왔어요!'},{who:'guard',text:'"말로는 믿을 수 없다. 네 용기를 증명해 보아라!"'},{who:'kkamang',text:'"가까이 가지 말고, 바닥의 현무암을 주워서 던져! 팔을 들면 멀리 피하고!"'}]);}
function lvWin(){if(LV.over)return;LV.over=true;twStop();lvBtn.style.display='none';LV.boss.ring.visible=false;SFX.fanfare();
  if(LV.replay){toast('🗿 "훌륭하다! 또 오거라."',2000);setTimeout(()=>lvLeave(()=>{QS.coins+=80;QS.xp+=40;QS.items.lava=(QS.items.lava||0)+3;qsave();renderQHud();toast('🔥 용암석 +3 · 🪙 코인 +80',2600);}),1400);return;}
  setTimeout(()=>dialogue([{who:'guard',text:'"…강하구나. 그런데 네 눈에는 욕심이 없다. 그리고 네 옆에… 잠깐."'},{who:'narr',text:'(수호자가 장군이를 뚫어지게 바라보더니, 쿵 하고 무릎을 꿇는다.)'},{who:'guard',text:'"……돌아오셨군요. 이야기의 수호자시여."'},{who:'goat',text:'"나… 나 말이냐게? 나는 그냥 염소라게."'},{who:'guard',text:'"기억을 잃으셨군요. 심장이 약해진 것도 그 때문입니다. 부디, 심장에 손을 얹어 주십시오."'},
    {who:'narr',text:'(당신과 장군이가 심장에 손을 얹자, 모아 온 신화 조각들이 떠올라 빛나기 시작한다.)'}],()=>{fadeTo(1,400);window.__frz=1;
      /* 심장 앞으로 다가가서, 심장이 보이는 낮은 시점으로 */
      setTimeout(()=>{const[cx,cz]=LV_C,B=LV.boss;MGAPI.placePlayer(cx+1.4,cz-102.6,Math.PI);B.g.position.set(cx-6,-.6,cz-104);B.g.rotation.y=.9;const gt=makeGoat({body:0x151416,snout:0x3a3036},1.5);gt.position.set(cx-1.5,0,cz-102.8);gt.rotation.y=Math.PI;scene.add(gt);LV.ex.push(gt);mgBox.style.display=mgHint.style.display=lvBtn.style.display='none';LV.heart.position.y=4;LV.heart.scale.setScalar(1.25);MGAPI.setCamera({yaw:0,pitch:.2,dist:VH()>VW()?17:13});fadeTo(0,800);},500);
      setTimeout(()=>{LV.live=true;LV.heart.children.forEach((c,i)=>c.material.color.setHex(i?0xffd35a:0xff4a3a));LV.lamp.intensity=60;SFX.fanfare();},2100);
      setTimeout(()=>dialogue([{who:'narr',text:'(쿵! 쿵! 심장이 힘차게 뛴다. 동굴 가득 따뜻한 빛이 번진다.)'},{who:'voice',text:'"…고맙다, 아가. 그리고 나의 오랜 벗아. 너의 이야기는 아직 바다에, 그리고 이름 없는 오름에 남아 있단다…"'},{who:'goat',text:'"…할망. 이 목소리, 정말 그립다게. 왜 눈물이 나냐게?"'},{who:'kkamang',text:'"심장이 살아났어! 어서 춘자 할망한테도 알려 주자!"'}],()=>lvLeave(()=>{QS.c5=4;QS.c5cp=0;qsave();renderQHud();toast('👵 춘자 할망에게 이야기를 전해 주세요',2800);})),3600);}),900);}
function lvLeave(after){mgTransition('🌋 용암동굴 완료!','비밀 통로 앞으로 나가요…',()=>{try{LAVA.exit();}catch(e){console.warn(e);}hubBack();const[x,z]=openSpot(V5.K[0]+.5,V5.K[1]+2.6,.4);player.position.set(x,H(x,z),z);floorY=H(x,z);jy=0;vy=0;window.__v.facing=0;window.__v.yaw=Math.PI;V5.in=1;},after);}
function lavaStart(rep){if(MG.state!=='hub')return;MG.state='starting';LV.replay=!!rep;mgTransition('🌋 용암동굴의 심장','땅속 깊은 곳으로 내려가요…',()=>{window.__mgActive=true;hubHud(false);mgBox.style.display='block';mgHint.style.display='block';MG.state='play';MG.active=LAVA;LAVA.enter(MGAPI);},null);}
window.__lv={LV,LAVA,lavaStart,lvHit,lvIn,LV_C,LV_LAVA,V5,c5Objective,c5Go,craftMenu};
