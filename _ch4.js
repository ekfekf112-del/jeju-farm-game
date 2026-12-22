/* =====================================================================
   제4장 · 현무암 요정들의 소동 (10단계)
   QS.c4 : 0 할망에게 이야기 듣기(첫 장비 '감귤 등불') → 1 비밀 통로로 들어가기 → [돌요정의 밤 미니게임]
           → 2 할망에게 알리기 → 3 완료 (비밀 통로에서 다시 도전 가능)
   미니게임(어두운 새 맵):
     1) 빛나는 돌덩이들을 피해 다니며 기억 조각(마을 물건) 8개 모으기  — 점프로 뛰어넘기, 「번쩍!」으로 재우기
     2) 대장 까망이: 모아 둔 현무암 덩어리를 「던지기」(버튼·화면 클릭) → 체력 100 깎기, 어지러울 때 2배 (12단계)
     실패 없음: 하트를 다 잃어도 모은 조각은 그대로, 돌덩이가 조금씩 느려짐
   ===================================================================== */
QS.c4=QS.c4||0;
const H4='📜 제4장 · 현무암 요정들의 소동';
function c4On(){return c2Active()&&QS.c2>=7;}
function c4Active(){return c4On()&&QS.c4<3;}
/* ---- 할망에게 바로 가서 이야기하기 (장이 끝난 뒤 안내 버튼에서 사용) ---- */
function goHalmang(){if(MG.state!=='hub'||window.__frz)return;const[sx,sz]=openSpot(CH_POS[0]+1.6,CH_POS[1]+1.9,.5),fc=Math.atan2(CH_POS[0]-sx,CH_POS[1]-sz);
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;UX.inCh=true;},()=>setTimeout(()=>{if(!QD.open)talkChunja();},150));}
/* ---- 목표 / 안내 ---- */
function c4Objective(){const c=QS.c4;
  if(c===0)return{head:H4,obj:'춘자 할망에게 말 걸기',hint:'할망 곁에 가면 저절로 이야기가 시작돼요',go:true};
  if(c===1)return{head:H4,obj:'비밀 통로로 들어가 요정들 쫓아가기',hint:'북쪽 바위 문 안쪽',go:true};
  if(c===2)return{head:H4,obj:'춘자 할망에게 되찾은 물건 전하기',hint:'',go:true};
  return{head:'🎉 제4장까지 모두 완료!',obj:'다음 이야기: 제5장 용암동굴의 심장 (준비 중)',hint:'할망 가게 · 염소 꾸미기 · 비밀 통로에서 돌요정 다시 만나기',go:false};}
function c4Guide(){if(!c4On())return undefined;const c=QS.c4;if(c>=3)return null;
  if(c===1)return C2.D?{key:'c4p',name:'비밀 통로',place:'북쪽 바위 문 안쪽',x:C2.D[0],z:C2.D[1]-4,radius:2.2}:null;
  return{key:'c4h'+c,name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};}
function c4Go(){if(QS.c4===1){mgTransition('','',()=>{const x=C2.D[0],z=C2.D[1]+2.6;player.position.set(x,H(x,z),z);floorY=H(x,z);jy=0;vy=0;window.__v.facing=Math.PI;window.__v.yaw=0;},()=>toast('🚪 문 안쪽으로 걸어 들어가세요',2200));return true;}goHalmang();return true;}
function ch4Steps(){const on=c4On(),c=QS.c4,st=i=>!on?'lock':c>i?'done':c===i?'active':'lock',lk='🔒 3장 「밤마다 움직이는 돌하르방」을 완료하면 열려요.';
  return[{ch:4,t:'사라지는 물건들',d:'춘자 할망에게 마을 물건이 사라진 이야기를 듣고, 첫 장비 「감귤 등불」을 받는다.',s:st(0),go:true,lockMsg:lk},
   {ch:4,t:'돌요정의 밤',d:'비밀 통로로 들어가 빛나는 돌덩이들을 피하며 기억 조각 8개를 찾고, 대장 까망이를 만난다.',s:st(1),go:true,lockMsg:lk},
   {ch:4,t:'요정들의 진심',d:'춘자 할망에게 되찾은 물건을 전한다.',s:st(2),go:true,lockMsg:lk}];}
/* ---- 대화 ---- */
function c4Talk(){if(!c4Active())return false;const c=QS.c4;
  if(c===0){dialogue([{who:'halmang',text:'아가, 큰일이다. 요즘 마을 사람들 물건이 하나둘씩 사라지고 있단다. 내 비녀도 없어졌어.'},{who:'hero',text:'할망! 비밀 공간 바닥에 작은 돌 발자국이랑 마을 물건이 떨어져 있었어요.'},
      {who:'halmang',text:'작은 돌 발자국이라… 옛날이야기에 나오는 현무암 요정들인지도 모르겠구나.'},{who:'halmang',text:'그 통로 안쪽은 아주 캄캄할 게야. 이 감귤 등불을 가져가렴. 돌요정은 갑자기 밝은 빛을 보면 깜짝 놀라 잠이 든다더라.',
        choices:[{label:'✅ 수락 · 요정들을 쫓아가 볼게요!',run:()=>{SFX.accept();QS.items.lamp=1;QS.c4=1;qsave();renderQHud();toast('🏮 첫 장비 「감귤 등불」을 얻었어요!',2800);}},{label:'조금 이따가요',run:()=>{}}]}]);return true;}
  if(c===1){halmangHint('북쪽 바위 문 안쪽, 그 비밀 통로로 들어가 보렴. 등불은 잘 챙겼지?');return true;}
  if(c===2){dialogue([{who:'hero',text:'할망, 물건들 찾아왔어요! 비녀도 여기 있어요.'},{who:'halmang',text:'아이고, 내 비녀! …그런데 이걸 쥐니 시집오던 날이 어제처럼 떠오르는구나. 한동안 잊고 있었는데.'},
      {who:'hero',text:'요정들이 훔친 게 아니었어요. 물건에 담긴 기억이 사라지지 않게 지켜 주고 있었대요.'},{who:'halmang',text:'…그랬구나. 고마운 아이들이네. 그런데 기억이 왜 사라지고 있을까?'},{who:'hero',text:'까망이 말로는, 용암동굴 깊은 곳에 있는 "제주의 심장"이 약해지고 있대요.'},{who:'halmang',text:'제주의 심장이라… 큰일이구나. 우선 이걸 받고 푹 쉬거라, 아가.'}],payC4);return true;}
  return false;}
function payC4(){if(QS.c4>=3)return;QS.c4=3;QS.coins+=250;QS.xp=(QS.xp||0)+250;QS.items.pebble=1;qsave();renderQHud();SFX.fanfare();
  clearCard({no:4,title:'현무암 요정들의 소동',rows:['🪙 코인 +250','🏮 감귤 등불 · 「번쩍!」 기술','💎 요정의 조약돌 <small>→ 까망이의 우정 선물</small>'],
    open:['할망 가게에 새 물건 「💎 빛나는 목걸이」','비밀 통로에서 돌요정과 다시 놀기 (코인 60)'],next:'약해지는 「제주의 심장」!<br>할망에게 한 번 더 말을 걸면 제5장이 시작돼요!',btn:'👵 바로 이어서 듣기',go:goHalmang});}
/* ---- 장 클리어 카드 (공통) : 다음에 할 일을 크게, 버튼 하나로 바로 이동 ---- */
function clearCard(o){const m=el('div','position:fixed;inset:0;z-index:55;display:flex;align-items:center;justify-content:center;background:radial-gradient(rgba(255,190,90,.35),rgba(15,10,28,.93));opacity:0;transition:opacity .5s');m.className='clearCard';
  m.innerHTML=`<div class="ccBox"><div class="ccA"><div style="font-size:13px;color:#b5651d;font-weight:800">🏆 제${o.no}장 완료!</div><div style="font-size:21px;font-weight:800;margin:0 0 6px;line-height:1.25">${o.title}</div>
   <div style="text-align:left;background:#fbe6b0;border-radius:14px;padding:7px 12px">${o.rows.join('<br>')}</div>
   ${o.open?`<div style="margin:6px 4px 0;text-align:left;font-size:13px"><b style="color:#2e7d32">🔓 새로 열린 것</b><br>${o.open.map(x=>'· '+x).join('<br>')}</div>`:''}</div>
   <div class="ccB"><div style="background:#d2302a;color:#fff;border-radius:14px;padding:8px 12px;font-weight:800;font-size:15.5px">👉 다음 할 일<br>${o.next}</div><div style="margin-top:6px;font-size:12.5px;color:#7a5a30">🛒 모은 코인은 「염소대장 아버님 상점」에서 쓸 수 있어요</div>
   <button class="ccGo" style="margin-top:10px;width:100%;min-height:50px;border:0;border-radius:16px;background:#e0641a;color:#fff;font:800 17px Malgun Gothic,sans-serif;cursor:pointer">${o.btn}</button>
   ${o.go?'<button class="ccNo" style="margin-top:4px;min-height:40px;border:0;background:none;color:#7a5a30;font:700 14px Malgun Gothic,sans-serif;text-decoration:underline;cursor:pointer">나중에 할게요</button>':''}</div></div>`;
  document.body.appendChild(m);requestAnimationFrame(()=>m.style.opacity='1');
  m.querySelector('.ccGo').onclick=()=>{m.remove();renderQHud();o.go&&o.go();};const n=m.querySelector('.ccNo');if(n)n.onclick=()=>{m.remove();renderQHud();};}
{const st=document.createElement('style');st.textContent=`.ccBox{width:min(470px,calc(var(--gw)*92));max-height:calc(var(--gh)*94);display:flex;flex-direction:column;box-sizing:border-box;background:#fff3cf;border:4px solid #e09b1a;border-radius:22px;padding:14px 18px;gap:10px;color:#3a2410;font:14.5px/1.6 Malgun Gothic,sans-serif;text-align:center}
.ccA{overflow:auto;min-height:0}.ccB{flex:none}html.land .ccBox{width:min(720px,calc(var(--gw)*94));flex-direction:row;align-items:center}html.land .ccA{flex:1.15;max-height:calc(var(--gh)*84)}html.land .ccB{flex:1}
body.mg #toast{top:calc(92px + env(safe-area-inset-top))!important}`;document.head.appendChild(st);}
/* ---- 다음 장을 아직 시작하지 않았으면 할망에게 가라고 가끔 다시 알려 줌 ---- */
let _nudgeT=8;
function nudgeTick(dt){let n=0;if(orActive()&&QS.ch2s===0)n=2;else if(!orActive()&&c2Active()&&QS.c2===0)n=3;else if(c4Active()&&QS.c4===0)n=4;else if(c5Active()&&QS.c5===0)n=5;else if(c6Active()&&QS.c6===0)n=6;else if(c7Active()&&QS.c7===0)n=7;else if(c8Active()&&QS.c8===0)n=8;
  if(!n||uxBusy()||document.querySelector('.clearCard')){_nudgeT=Math.max(_nudgeT,4);return;}
  if(Math.hypot(player.position.x-CH_POS[0],player.position.z-CH_POS[1])<6)return;
  _nudgeT-=dt;if(_nudgeT>0)return;_nudgeT=30;
  objBan.innerHTML=`<small>👵 다음 이야기가 기다려요</small>춘자 할망에게 다시 말을 걸면<br>제${n}장이 시작돼요!`;objBan.classList.add('on');setTimeout(()=>objBan.classList.remove('on'),4200);}
/* ---- 비밀 통로 입장 ---- */
let _c4In=false;
function c4Tick(dt){if(GAME.phase!=='play')return;nudgeTick(dt);if(!c4On()||!C2.D||window.__mgActive)return;
  const p=player.position,d=Math.hypot(p.x-C2.D[0],p.z-(C2.D[1]-4));if(d>4)_c4In=false;
  if(QS.c4===1&&d<2.4&&!_c4In&&!uxBusy()){_c4In=true;
    dialogue([{who:'narr',text:'(벽화 뒤에서 달그락달그락 소리가 난다. 벽 틈으로 알록달록한 빛이 새어 나온다.)'},{who:'goat',text:'"저 안이라게! 돌멩이 냄새가 난다게."'},{who:'hero',text:'등불 켜고… 들어가 보자!'}],()=>basaltStart(false));}}
function c4Near(L){if(QS.c4<3||!C2.D||QD.open)return;const d=Math.hypot(player.position.x-C2.D[0],player.position.z-(C2.D[1]-3.6));if(d<2)L.push([d*.4-1.6,'c4_re','E · 💎 돌요정과 다시 놀기']);}
function c4Act(n){if(n[1]!=='c4_re')return false;basaltStart(true);return true;}

/* =====================================================================
   미니게임 · 돌요정의 밤
   ===================================================================== */
const BA_C=[420,420],BA_R=18,BA_N=8;
const BA={on:false};
const BA_ITEM=[['📿','할망의 비녀'],['🧤','삼촌의 장갑'],['🐚','해녀의 조개'],['🧸','아이의 인형'],['🖼️','낡은 사진'],['🪕','할아버지의 악기'],['👒','이모의 모자'],['🎣','아저씨의 낚싯대']];
const BA_COL=[0x37e6ff,0xff4fc3,0xffc93a,0x5dff7a,0xff7a3a,0xa77bff,0x4f8bff];
/* 빛나는 돌덩이 요정 */
function makeFairy(col,r){const g=new THREE.Group(),core=new THREE.Group();g.add(core);g.core=core;
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),new THREE.MeshStandardMaterial({color:0x2a2833,roughness:.6,emissive:col,emissiveIntensity:.95,flatShading:true}));core.add(rock);g.rock=rock;
  for(let i=0;i<6;i++){const a=i*2.4,c=new THREE.Mesh(new THREE.OctahedronGeometry(r*.3,0),new THREE.MeshBasicMaterial({color:col,fog:false}));c.position.set(Math.cos(a)*r*.85,Math.sin(i*1.7)*r*.6,Math.sin(a)*r*.85);core.add(c);}
  const face=new THREE.Group();g.add(face);g.face=face;
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(r*.2,10,8),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));e.position.set(s*r*.33,r*.2,r*.92);face.add(e);const q=new THREE.Mesh(new THREE.SphereGeometry(r*.1,8,6),new THREE.MeshBasicMaterial({color:0x100818,fog:false}));q.position.set(s*r*.33,r*.2,r*1.1);face.add(q);}
  const halo=new THREE.Mesh(new THREE.CircleGeometry(r*2.1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.4,depthWrite:false,fog:false}));halo.position.y=.05;g.halo=halo;
  return g;}
const BASALT={id:'basalt',title:'돌요정의 밤',icon:'💎',
  enter(api){const cx=BA_C[0],cz=BA_C[1],G=new THREE.Group();BA.G=G;scene.add(G);BA.hour0=CLK.hour;CLK.hour=23.5;
    /* 어두운 동굴 하늘 + 검은 현무암 바닥 */
    G.add(Object.assign(new THREE.Mesh(new THREE.SphereGeometry(75,20,12),new THREE.MeshBasicMaterial({color:0x0a0716,side:THREE.BackSide,fog:false}))));G.children[0].position.set(cx,0,cz);
    const fl=new THREE.Mesh(new THREE.CircleGeometry(60,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x15121f,roughness:1}));fl.position.set(cx,0,cz);G.add(fl);
    const pl=new THREE.Mesh(new THREE.CircleGeometry(BA_R+.6,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x2c2740,roughness:.9}));pl.position.set(cx,.02,cz);pl.receiveShadow=true;G.add(pl);
    /* 육각 돌판 무늬 + 반짝이는 균열 */
    const hexG=new THREE.RingGeometry(1.02,1.14,6).rotateX(-Math.PI/2),hexM=[0x7a62d8,0x2fa6c8,0xc04fc0].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55,depthWrite:false,fog:false}));
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const x=i*1.78+(j%2?.89:0),z=j*1.54;if(Math.hypot(x,z)>BA_R-.8||(i*7+j*13)%3)continue;const h=new THREE.Mesh(hexG,hexM[Math.abs(i*3+j)%3]);h.position.set(cx+x*1.12,.04,cz+z*1.12);G.add(h);}
    /* 둘레: 주상절리 기둥 */
    const colM=new THREE.MeshStandardMaterial({color:0x231f30,roughness:.9,flatShading:true});
    for(let i=0;i<46;i++){const a=i/46*Math.PI*2,h=2+((i*37)%7)*.7,r=BA_R+1.4+(i%2)*.7;const c=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.2,h,6),colM);c.position.set(cx+Math.cos(a)*r,h/2,cz+Math.sin(a)*r);G.add(c);
      if(i%4===0){const k=BA_COL[(i/4)%7|0],cr=new THREE.Mesh(new THREE.OctahedronGeometry(.55,0),new THREE.MeshBasicMaterial({color:k,fog:false}));cr.scale.y=1.8;cr.position.set(cx+Math.cos(a)*(BA_R+.7),.7,cz+Math.sin(a)*(BA_R+.7));G.add(cr);}}
    /* 숨을 수 있는 낮은 기둥 */
    BA.obs=[];for(const[x,z,r]of[[-6,3,1.1],[6,3,1.1],[0,-4,1.2],[-10,-6,1],[10,-6,1],[-4,-11,1],[5,-11,1]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.05,1.5,6),new THREE.MeshStandardMaterial({color:0x3b3452,roughness:.85,flatShading:true}));c.position.set(cx+x,.75,cz+z);c.castShadow=true;G.add(c);BA.obs.push({x:cx+x,z:cz+z,r});}
    /* 등불 */
    const lamp=new THREE.PointLight(0xffc070,26,15,1.3);scene.add(lamp);BA.lamp=lamp;const lm=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),new THREE.MeshBasicMaterial({color:0xffb040,fog:false}));scene.add(lm);BA.lm=lm;
    const wave=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe9a0,transparent:true,opacity:0,depthWrite:false,fog:false,side:THREE.DoubleSide}));wave.position.y=.2;scene.add(wave);BA.wave=wave;BA.waveT=0;
    /* 돌덩이 요정들: 원을 그리며 도는 녀석 + 곧게 굴러다니며 튕기는 녀석 */
    BA.f=[];const add=(o,i)=>{const g=makeFairy(BA_COL[i%7],o.r);scene.add(g);scene.add(g.halo);BA.f.push({g,x:cx,z:cz,sleep:0,roll:0,...o});};
    [{k:'c',rad:5.2,w:.75,a:0,r:.8},{k:'c',rad:9.5,w:-.5,a:2,r:.9},{k:'c',rad:9.5,w:-.5,a:5.1,r:.9},{k:'c',rad:14.2,w:.36,a:1,r:1},{k:'b',vx:3.6,vz:2.6,r:.85,x:cx-8,z:cz-9},{k:'b',vx:-3,vz:3.4,r:.85,x:cx+9,z:cz-3},{k:'b',vx:2.4,vz:-3.8,r:.8,x:cx+2,z:cz-13},{k:'c',rad:12,w:.55,a:3.6,r:.75},{k:'b',vx:-3.4,vz:-2.4,r:.75,x:cx-12,z:cz+1}].forEach(add);
    /* 기억 조각 */
    BA.it=[];[[-12,2],[12,1],[-8,-11],[9,-11],[0,-8],[0,-15.5],[-14.5,-5],[14.5,-5]].forEach(([x,z],i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:icon(BA_ITEM[i][0]),transparent:true,fog:false}));s.scale.set(1.5,1.5,1);const b=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,7,14,1,true),new THREE.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide,fog:false}));b.position.set(cx+x,3.5,cz+z);s.position.set(cx+x,1.4,cz+z);scene.add(s,b);BA.it.push({s,b,x:cx+x,z:cz+z,i});});
    /* 가까운 조각을 가리키는 발밑 화살표 */
    const ar=new THREE.Mesh(arrowGeo,new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.95,depthWrite:false,fog:false,side:THREE.DoubleSide}));ar.renderOrder=7;scene.add(ar);BA.ar=ar;
    BA.ch=[];BA.sh=[];BA.am=0;for(let i=0;i<9;i++)baChunk();
    BA.n=0;BA.hp=lvMax();BA.inv=2;BA.cd=0;BA.t=0;BA.slow=1;BA.ph=1;BA.over=false;BA.boss=null;BA.tip=0;BA.on=true;
    api.setFloor(0);api.setBlocked((x,z)=>{if(Math.hypot(x-cx,z-cz)>BA_R-.4)return true;for(const o of BA.obs)if(Math.hypot(x-o.x,z-o.z)<o.r+.45)return true;return false;});
    api.placePlayer(cx,cz+15,Math.PI);api.setCamera({yaw:0,pitch:.92,dist:VH()>VW()?25:touchOn()?18:20});baBtn.style.display='block';
    setTimeout(()=>dialogue([{who:'narr',text:'(캄캄한 돌의 방. 알록달록 빛나는 돌덩이들이 데굴데굴 굴러다닌다!)'},{who:'goat',text:'"부딪히면 아프다게! 피해 다니면서 노란 빛기둥에 있는 물건을 찾으라게."'},{who:'goat',text:'"위험하면 「번쩍!」 버튼이라게. 빛을 보면 돌요정이 잠든다게!"'},{who:'goat',text:'"바닥에 반짝이는 작은 현무암 덩어리도 주워 두라게. 나중에 던질 수 있다게!"'}]),700);},
  update(dt,t,api){if(!BA.on)return;const p=player.position,cx=BA_C[0],cz=BA_C[1];CLK.hour=23.5;
    BA.lamp.position.set(p.x,p.y+2.4,p.z);BA.lm.position.set(p.x+Math.sin(player.rotation.y+.9)*.6,p.y+1,p.z+Math.cos(player.rotation.y+.9)*.6);
    for(const o of BA.it){o.s.position.y=1.4+Math.sin(t*3+o.i)*.18;}
    if(BA.waveT>0){BA.waveT-=dt;const k=1-BA.waveT/.45;BA.wave.scale.setScalar(.5+k*BA.waveR);BA.wave.material.opacity=Math.max(0,.9*(1-k));}else BA.wave.material.opacity=0;
    if(QD.open||BA.over){BA.ar.visible=false;player.visible=true;return;}
    BA.t+=dt;BA.cd=Math.max(0,BA.cd-dt);BA.inv=Math.max(0,BA.inv-dt);player.visible=BA.inv<=0||Math.sin(t*28)>-.2;
    if(BA.ph===1){baB.innerHTML=BA.cd>0?`🏮<br>${Math.ceil(BA.cd)}초`:'🏮<br>번쩍!';baB.style.opacity=BA.cd>0?.5:1;}else{baB.innerHTML=BA.am?`🪨 ${BA.am}<br>던지기`:'🪨 0<br>주워요';baB.style.opacity=BA.am?1:.55;}
    baChunks(dt,t);
    /* 돌덩이 움직임 */
    for(const f of BA.f){f.sleep=Math.max(0,f.sleep-dt);const ox=f.x,oz=f.z;
      if(f.sleep<=0&&BA.ph===1){if(f.k==='c'){f.a+=f.w*BA.slow*dt;f.x=cx+Math.cos(f.a)*f.rad;f.z=cz+Math.sin(f.a)*f.rad;}
        else{f.x+=f.vx*BA.slow*dt;f.z+=f.vz*BA.slow*dt;const dx=f.x-cx,dz=f.z-cz,d=Math.hypot(dx,dz);if(d>BA_R-f.r-.5){const nx=dx/d,nz=dz/d,v=f.vx*nx+f.vz*nz;if(v>0){f.vx-=2*v*nx;f.vz-=2*v*nz;}f.x=cx+nx*(BA_R-f.r-.5);f.z=cz+nz*(BA_R-f.r-.5);}
          for(const o of BA.obs){const ax=f.x-o.x,az=f.z-o.z,q=Math.hypot(ax,az)||1;if(q<o.r+f.r){const nx=ax/q,nz=az/q,v=f.vx*nx+f.vz*nz;if(v<0){f.vx-=2*v*nx;f.vz-=2*v*nz;}f.x=o.x+nx*(o.r+f.r);f.z=o.z+nz*(o.r+f.r);}}}}
      const mvx=f.x-ox,mvz=f.z-oz,mv=Math.hypot(mvx,mvz);if(mv>1e-4){f.g.face.rotation.y=Math.atan2(mvx,mvz);f.g.core.rotation.x+=mv/f.r;}
      f.g.position.set(f.x,f.r+(f.sleep>0?0:Math.abs(Math.sin(t*6+f.r*9))*.18),f.z);f.g.halo.position.set(f.x,.05,f.z);f.g.rock.material.emissiveIntensity=f.sleep>0?.12:1+Math.sin(t*4+f.r*7)*.2;f.g.halo.material.opacity=f.sleep>0?.08:.42;f.g.face.scale.y=f.sleep>0?.25:1;
      if(f.sleep<=0&&BA.ph===1&&jy<1&&Math.hypot(p.x-f.x,p.z-f.z)<f.r+.45)baHit();}
    /* 1단계: 기억 조각 모으기 */
    if(BA.ph===1){let b=null,bd=1e9;for(const o of BA.it.slice()){const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<1.5){scene.remove(o.s,o.b);BA.it.splice(BA.it.indexOf(o),1);BA.n++;SFX.found();toast(`${BA_ITEM[o.i][0]} ${BA_ITEM[o.i][1]}을(를) 찾았다! (${BA.n}/${BA_N})`,1500);continue;}if(d<bd){bd=d;b=o;}}
      if(b){const a=Math.atan2(b.x-p.x,b.z-p.z);BA.ar.visible=true;BA.ar.position.set(p.x+Math.sin(a)*1.7,.12,p.z+Math.cos(a)*1.7);BA.ar.rotation.y=a+Math.PI;}
      api.hud(`<div style="font-weight:800;color:#ffd35a;font-size:15px">💎 기억 조각 ${BA.n}/${BA_N} · 🪨 ${BA.am}${b?` · 가까운 조각 ${Math.round(bd)}m`:''}</div><div>${'❤️'.repeat(BA.hp)}${'🖤'.repeat(lvMax()-BA.hp)}</div>`);
      BA.tip-=dt;if(BA.tip<=0){BA.tip=5;BA.tk=(BA.tk||0)+1;api.hint(['노란 화살표를 따라가면 조각이 있어요','🪨 작은 현무암 덩어리를 주워 모아요 (까망이에게 던질 거예요)','빛나는 돌덩이는 피해요! 점프로 넘을 수도 있어요','위험하면 🏮 번쩍! → 돌요정이 잠들어요'][BA.tk%4]);}
      if(BA.n>=BA_N)baBoss();return;}
    /* 2단계: 대장 까망이 */
    const B=BA.boss,g=B.g,d=Math.hypot(p.x-B.x,p.z-B.z)||1;BA.ar.visible=false;B.t-=dt;
    if(B.st==='aim'){const a=Math.atan2(p.x-B.x,p.z-B.z);if(B.t>.45)B.a=a;g.face.rotation.y=B.a;B.line.visible=true;B.line.position.set(B.x+Math.sin(B.a)*8,.08,B.z+Math.cos(B.a)*8);B.line.rotation.y=B.a;B.line.material.opacity=.25+.3*Math.abs(Math.sin(t*10));if(B.t<=0){B.st='dash';B.t=1.25;B.line.visible=false;SFX.meh();}}
    else if(B.st==='dash'){const v=14.5*BA.slow;B.x+=Math.sin(B.a)*v*dt;B.z+=Math.cos(B.a)*v*dt;g.core.rotation.x+=v*dt/1.6;const q=Math.hypot(B.x-cx,B.z-cz);
      if(jy<1.6&&Math.hypot(p.x-B.x,p.z-B.z)<2.05)baHit();
      if(q>BA_R-2||B.t<=0){const k=Math.min(1,(BA_R-2)/(q||1));B.x=cx+(B.x-cx)*k;B.z=cz+(B.z-cz)*k;B.st='dizzy';B.t=3.6;toast('💫 까망이가 어지러워해요! 지금 던지면 두 배!',1800);}}
    else if(B.st==='dizzy'){g.face.rotation.y+=dt*4;if(B.t<=0){B.st='aim';B.t=1.5;}}
    g.position.set(B.x,1.6+(B.st==='dizzy'?0:Math.abs(Math.sin(t*5))*.15),B.z);g.halo.position.set(B.x,.05,B.z);B.star.visible=B.st==='dizzy';B.star.position.set(B.x,4.3,B.z);
    /* 던질 돌이 없으면 가까운 돌을 가리킴 */
    if(!BA.am){const c=BA.ch.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(c){const a=Math.atan2(c.x-p.x,c.z-p.z);BA.ar.visible=true;BA.ar.position.set(p.x+Math.sin(a)*1.7,.12,p.z+Math.cos(a)*1.7);BA.ar.rotation.y=a+Math.PI;}}
    B.fl=Math.max(0,(B.fl||0)-dt);g.rock.material.emissiveIntensity=B.fl>0?3:.95;
    api.hud(`<div style="font-weight:800;color:#ffd35a;font-size:15px">👑 대장 까망이 <span style="color:#fff">${Math.max(0,B.hp)}</span></div><div style="height:12px;width:190px;max-width:100%;margin:2px auto;border-radius:8px;background:#3a1420;border:2px solid #fff;overflow:hidden"><div style="height:100%;width:${Math.max(0,B.hp)}%;background:linear-gradient(90deg,#ff4a6a,#ff9ae0);transition:width .25s"></div></div><div>${'❤️'.repeat(BA.hp)}${'🖤'.repeat(lvMax()-BA.hp)}</div>`);
    api.hint(!BA.am?'🪨 노란 화살표를 따라가 현무암 덩어리를 주워요!':B.st==='dizzy'?'💫 지금 던지면 두 배! 🪨 던지기 클릭 클릭!':B.st==='aim'?'🔴 빨간 길에서 옆으로 비켜요!':'🪨 던지기 버튼이나 화면을 클릭해서 맞혀요!');},
  exit(){BA.on=false;for(const o of BA.ch||[])scene.remove(o.g);for(const o of BA.sh||[])scene.remove(o.m);BA.ch=[];BA.sh=[];player.visible=true;baBtn.style.display='none';CLK.hour=BA.hour0;for(const f of BA.f||[])scene.remove(f.g,f.g.halo);for(const o of BA.it||[])scene.remove(o.s,o.b);if(BA.boss)scene.remove(BA.boss.g,BA.boss.g.halo,BA.boss.line,BA.boss.star);scene.remove(BA.lamp,BA.lm,BA.wave,BA.ar);if(BA.G){scene.remove(BA.G);BA.G.traverse(o=>{if(o.geometry)o.geometry.dispose();});}BA.G=null;BA.f=[];BA.it=[];BA.boss=null;}};
/* 부딪힘: 하트 -1, 잠깐 무적. 다 잃으면 시작 자리로(조각은 그대로) + 돌덩이가 느려짐 */
function baHit(){if(BA.inv>0||BA.over)return;BA.hp--;BA.inv=2;SFX.meh();
  if(BA.hp<=0){BA.hp=lvMax();BA.inv=3;BA.slow=Math.max(.5,BA.slow-.15);MGAPI.placePlayer(BA_C[0],BA_C[1]+15,Math.PI);toast('💫 정신이 번쩍! 처음 자리에서 다시 (모은 조각은 그대로예요)',2600);}
  else toast('💥 쿵! 돌덩이를 피해요',900);}
/* 번쩍! */
const baBtn=el('div','position:fixed;right:calc(170px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));z-index:27;display:none');baBtn.id='baBtn';
baBtn.innerHTML='<button id="baB" style="width:84px;height:84px;border-radius:50%;border:3px solid #fff3cf;background:radial-gradient(#ffe27a,#f08a1c);color:#3a2410;font:800 17px/1.25 Malgun Gothic,sans-serif;box-shadow:0 0 22px rgba(255,190,60,.8);touch-action:manipulation;padding:0">🏮<br>번쩍!</button>';
const baB=baBtn.querySelector('#baB');{const st=document.createElement('style');st.textContent='html.port body.touch #baBtn{right:18px!important;bottom:calc(var(--js) * 1.12 + 112px + env(safe-area-inset-bottom))!important}';document.head.appendChild(st);}
baB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();baFlash();});baB.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)baFlash();});
addEventListener('keydown',e=>{if(BA.on&&(e.key==='e'||e.key==='E')&&!e.repeat&&!QD.open)baFlash();});
function baFlash(){if(BA.on&&BA.ph===2){baThrow();return;}if(!BA.on||BA.over||QD.open||BA.cd>0)return;const p=player.position;BA.waveR=6.5;BA.waveT=.45;BA.wave.position.set(p.x,.2,p.z);SFX.ding();
  if(BA.ph===1){BA.cd=5;for(const f of BA.f)if(Math.hypot(p.x-f.x,p.z-f.z)<6.8)f.sleep=3.5;return;}
}
/* ---- 작은 현무암 덩어리: 줍기 · 던지기 ---- */
function baChunk(){const cx=BA_C[0],cz=BA_C[1];for(let k=0;k<20;k++){const a=Math.random()*6.283,r=3+Math.random()*(BA_R-5),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(BA.obs.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+1)||BA.ch.some(o=>Math.hypot(x-o.x,z-o.z)<2.5))continue;
  const g=new THREE.Group();for(const[dx,dy,dz,q]of[[-.18,.2,0,.27],[.2,.18,.1,.24],[0,.42,-.05,.22]]){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(q,0),new THREE.MeshStandardMaterial({color:0x8a8496,emissive:0x7fd8ff,emissiveIntensity:.35,roughness:.6,flatShading:true}));m.position.set(dx,dy,dz);g.add(m);}
  const h=new THREE.Mesh(new THREE.RingGeometry(.55,.75,22).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.7,depthWrite:false,fog:false}));h.position.y=.07;g.add(h);g.position.set(x,0,z);scene.add(g);BA.ch.push({g,x,z});return;}}
function baChunks(dt,t){const p=player.position;
  for(const o of BA.ch.slice()){o.g.rotation.y+=dt;if(Math.hypot(p.x-o.x,p.z-o.z)<1.35){scene.remove(o.g);BA.ch.splice(BA.ch.indexOf(o),1);const n=BA.ph===2?3:2;BA.am=Math.min(30,BA.am+n);SFX.found();toast(`🪨 현무암 덩어리 +${n} (모은 돌 ${BA.am}개)`,900);}}
  BA.chT=(BA.chT||0)-dt;if(BA.chT<=0){BA.chT=1.2;if(BA.ch.length<(BA.ph===2?7:5))baChunk();}
  const B=BA.boss;for(const s of BA.sh.slice()){s.l-=dt;const tx=B?B.x:s.m.position.x,tz=B?B.z:0,dx=tx-s.m.position.x,dy=1.7-s.m.position.y,dz=tz-s.m.position.z,d=Math.hypot(dx,dy,dz)||1;s.m.position.x+=dx/d*24*dt;s.m.position.y+=dy/d*24*dt;s.m.position.z+=dz/d*24*dt;s.m.rotation.x+=dt*14;
    if(d<1.9||s.l<=0){scene.remove(s.m);BA.sh.splice(BA.sh.indexOf(s),1);if(B&&!BA.over&&s.l>0){const dm=B.st==='dizzy'?10:5;B.hp-=dm;B.fl=.15;baPop('-'+dm,B.x,B.z,dm>10);SFX.ding();if(B.hp<=0)baWin();}}}}
function baThrow(){if(!BA.on||BA.ph!==2||BA.over||QD.open||BA.tcd>performance.now())return;if(!BA.am){toast('🪨 돌이 없어요! 바닥의 현무암 덩어리를 주워요',1200);BA.tcd=performance.now()+500;return;}BA.tcd=performance.now()+260;BA.am--;const p=player.position,B=BA.boss;window.__v.facing=Math.atan2(B.x-p.x,B.z-p.z);
  const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.32,0),new THREE.MeshStandardMaterial({color:0x8a8496,emissive:0x7fd8ff,emissiveIntensity:.8,flatShading:true}));m.position.set(p.x,p.y+1.6,p.z);scene.add(m);BA.sh.push({m,l:2.5});SFX.talk();}
/* 떠오르는 숫자 */
function baPop(tx,x,z,big,y){const c=document.createElement('canvas');c.width=128;c.height=64;const k=c.getContext('2d');k.font='900 46px Malgun Gothic,sans-serif';k.textAlign='center';k.lineWidth=8;k.strokeStyle='#2a0a14';k.strokeText(tx,64,48);k.fillStyle=big?'#ffe14a':'#fff';k.fillText(tx,64,48);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,fog:false}));s.scale.set(big?3.4:2.4,big?1.7:1.2,1);s.renderOrder=45;s.position.set(x+(Math.random()-.5)*1.5,y||3.8,z);scene.add(s);let n=0;const iv=setInterval(()=>{s.position.y+=.09;s.material.opacity=1-n/14;if(++n>14){clearInterval(iv);scene.remove(s);s.material.map.dispose();}},45);}
renderer.domElement.addEventListener('pointerdown',()=>{if(BA.on&&BA.ph===2)baThrow();});
function baBoss(){BA.ph=2;BA.hp=lvMax();BA.inv=2;BA.cd=0;for(const f of BA.f)f.sleep=9999;
  const cx=BA_C[0],cz=BA_C[1],g=makeFairy(0xff5ad0,1.6);const cr=new THREE.Mesh(new THREE.CylinderGeometry(.85,.7,.6,7,1,true),new THREE.MeshBasicMaterial({color:0xffd23a,side:THREE.DoubleSide,fog:false}));cr.position.y=1.65;g.add(cr);scene.add(g,g.halo);
  const line=new THREE.Mesh(new THREE.PlaneGeometry(2.6,16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.4,depthWrite:false,fog:false}));line.visible=false;scene.add(line);
  const star=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('💫'),transparent:true,depthTest:false}));star.scale.set(1.8,1.8,1);star.visible=false;scene.add(star);
  const far=player.position.z<cz;BA.boss={g,line,star,x:cx,z:cz+(far?9:-9),st:'aim',t:2,a:0,hp:100};BA.am=Math.max(6,BA.am);g.position.set(cx,1.6,BA.boss.z);
  dialogue([{who:'kkamang',text:'"멈춰! 그 물건들은 못 가져가! 나는 돌요정 대장 까망이다!"'},{who:'goat',text:'"온다게! 모아 둔 현무암 덩어리를 던지라게! 「던지기」 버튼을 클릭 클릭! 빨간 길이 보이면 옆으로 피하고!"'}]);}
function baWin(){if(BA.over)return;BA.over=true;const B=BA.boss;B.line.visible=false;SFX.fanfare();
  if(BA.replay){toast('🎉 까망이: "졌다 졌어! 또 놀러 와!"',2200);setTimeout(()=>baLeave(()=>{QS.coins+=60;QS.xp+=30;qsave();renderQHud();toast('🪙 코인 +60',2400);}),1400);return;}
  setTimeout(()=>dialogue([{who:'kkamang',text:'"으으… 그만, 그만! 아야야, 돌 좀 그만 던져! 제발 그 물건들을 가져가지 마…"'},{who:'hero',text:'왜 마을 사람들 물건을 훔쳤어?'},{who:'kkamang',text:'"훔친 게 아니야! 요즘 물건에 담긴 기억이 자꾸 사라져. 그래서 우리가 품고 지키고 있었어."'},
    {who:'narr',text:'(까망이가 비녀를 살며시 쥐자, 젊은 날의 할망이 환하게 웃는 모습이 빛 속에 떠올랐다.)'},{who:'hero',text:'…도둑이 아니라, 기억을 지켜 주고 있었구나. 오해해서 미안해.'},{who:'goat',text:'"나도… 기억을 잃어버렸다게. 까망아, 내 기억도 본 적 있냐게?"'},
    {who:'kkamang',text:'"어? 너는… 설마. …아니야. 용암동굴 깊은 곳, 제주의 심장이 약해지고 있어. 그래서 기억이 사라지는 거야. 답은 거기 있을 거야."'},{who:'kkamang',text:'"이 물건들은 돌려줄게. 주인 손에 있어야 기억도 오래 가니까. 자, 이건 친구라는 표시야!"'}],
    ()=>baLeave(()=>{QS.c4=2;qsave();renderQHud();toast('👵 춘자 할망에게 물건을 전해 주세요',2800);})),900);}
function baLeave(after){mgTransition('💎 돌요정의 밤 완료!','비밀 통로 밖으로 나가요…',()=>{try{BASALT.exit();}catch(e){console.warn(e);}hubBack();const x=C2.D[0],z=C2.D[1]+2.8;player.position.set(x,H(x,z),z);floorY=H(x,z);jy=0;vy=0;window.__v.facing=0;window.__v.yaw=Math.PI;_c4In=true;},after);}
/* 미니게임 → 마을 공통 정리 */
function hubBack(){window.__mgBlocked=null;window.__mgFloor=undefined;window.__mgActive=false;MG.state='hub';MG.active=null;hubHud(true);mgBox.style.display='none';mgHint.style.display='none';MGAPI.setCamera({pitch:.5,dist:11});try{if(touchOn()){TOUCH.run=false;window.__runSync&&window.__runSync();}}catch(e){}}
function basaltStart(replay){if(MG.state!=='hub')return;MG.state='starting';BA.replay=!!replay;
  mgTransition('💎 돌요정의 밤','캄캄한 돌의 방… 등불을 켜고 들어가요',()=>{window.__mgActive=true;hubHud(false);mgBox.style.display='block';mgHint.style.display='block';MG.state='play';MG.active=BASALT;BASALT.enter(MGAPI);},null);}
window.__ba={BA,baBoss,BASALT,basaltStart,baFlash,baHit,c4Objective,c4Guide,goHalmang,clearCard};
