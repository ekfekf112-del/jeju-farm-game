/* =====================================================================
   제3장 — 밤마다 움직이는 돌하르방  (파일명·저장 키 QS.c2 는 기존 저장 호환을 위해 그대로 둠)
   (1) 춘자 할망 수락 → (2) 돌하르방 3개 조사 → (3) 밤 전환 → (4) 거리 유지 추적 → (5) 흔적 3개
   → (6) 석상 퍼즐 → (7) 숨겨진 문/비밀 공간 → (8) 보고 → (9) 보상 → (10) 다음 이야기 안내
   상태: QS.c2 (0 대기 · 1 조사 · 2 추적 · 3 흔적 · 4 퍼즐 · 5 비밀공간 · 6 보고 · 7 완료)
   ===================================================================== */
QS.c2=QS.c2||0;QS.hr=QS.hr||[0,0,0];QS.cl=QS.cl||[0,0,0];QS.pz=QS.pz||[2,2,2];QS.c2chest=QS.c2chest||0;QS.c2inner=QS.c2inner||0;
const C2={built:false,S:[],stat:[],D:null,clues:[],pil:[],door:null,inner:null,chest:null,chase:null,chamber:null,bar:null,pts:null};
const C2_WANT=[1,3,0];                    // 정답: ☀️ 동쪽 · 🌙 서쪽 · ⭐ 북쪽
const C2_ICON=['☀️','🌙','⭐'],DIRN=['북쪽','동쪽','남쪽','서쪽'];
const C2_CLUE=['해가 뜨는 쪽 — 동쪽을 가리키는 ☀️ 문양','달이 지는 쪽 — 서쪽을 가리키는 🌙 문양','북극성이 있는 쪽 — 북쪽을 가리키는 ⭐ 문양'];
function c2Active(){return QS.stage>=6&&QS.tut>=5&&ch2Cleared();}   // 1장 완료(+2장 완료) 후 시작 · 다른 모듈이 로드 시점에 부르므로 함수 선언(호이스팅)

function makeHareubang(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x585553,roughness:.95,flatShading:false}),d=new THREE.MeshStandardMaterial({color:0x1d1b1b,roughness:.8});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.5,.66,1.35,16),m);body.position.y=.68;body.castShadow=true;g.add(body);
  const belly=new THREE.Mesh(new THREE.SphereGeometry(.52,16,12),m);belly.scale.set(1,.9,.8);belly.position.set(0,1.0,.1);g.add(belly);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.52,18,14),m);head.position.y=1.78;head.castShadow=true;g.add(head);
  const hat=new THREE.Mesh(new THREE.SphereGeometry(.6,18,10,0,Math.PI*2,0,Math.PI/2),m);hat.scale.set(1,.7,1);hat.position.y=2.02;g.add(hat);
  const brim=new THREE.Mesh(new THREE.CylinderGeometry(.74,.74,.1,20),m);brim.position.y=2.0;g.add(brim);
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),d);e.position.set(s*.2,1.82,.46);g.add(e);const h=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.38,8),m);h.position.set(s*.3,1.08,.52);h.rotation.x=Math.PI/2.4;h.rotation.z=-s*.5;g.add(h);}
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),m);nose.position.set(0,1.7,.52);nose.scale.set(1,.9,1.1);g.add(nose);
  const mouth=new THREE.Mesh(new THREE.BoxGeometry(.2,.03,.04),d);mouth.position.set(0,1.56,.5);g.add(mouth);
  g.scale.setScalar(1.15);return g;}
function openSpot(x,z,r){const ok=(a,b)=>![[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(o=>blocked(a+o[0],b+o[1]));if(ok(x,z))return[x,z];for(let rad=1;rad<14;rad+=.75)for(let a=0;a<6.28;a+=.4){const px=x+Math.cos(a)*rad,pz=z+Math.sin(a)*rad;if(ok(px,pz))return[px,pz];}return[x,z];}
function areaFree(cx,cz,x0,x1,z0,z1){const h0=H(cx,cz);for(let x=cx+x0;x<=cx+x1;x+=1.5)for(let z=cz+z0;z<=cz+z1;z+=1.5){if(blocked(x,z)||Math.abs(H(x,z)-h0)>1.4)return false;}return true;}
function slab(w,h,d,x,y,z,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function c2Init(){if(C2.built)return;C2.built=true;if(!GRID.blk)gridBuild();
  /* 마을 돌하르방 3개 */
  const want=[[-9,6],[8,7],[-6,-10]];C2.S=want.map(w=>openSpot(w[0],w[1],1.3));
  C2.S.forEach((p,i)=>{const m=makeHareubang();m.position.set(p[0],H(p[0],p[1]),p[1]);m.rotation.y=Math.atan2(-p[0],8-p[1]);scene.add(m);C2.stat.push(m);C2.sol=C2.sol||[];const so={x:p[0],z:p[1],r:.8};C2.sol[i]=so;solids.push(so);});
  /* 비밀 장소 위치 (북쪽 바깥, 평평하고 비어 있는 곳) */
  const seeds=[[-14,-42],[-30,-42],[6,-44],[-42,-34],[-24,-48]];let D=null;
  for(const s of seeds){const sp=openSpot(s[0],s[1],1);if(areaFree(sp[0],sp[1],-9,9,-9,16)){const p=findPath(C2.S[1][0],C2.S[1][1],sp[0],sp[1]+6);if(p){D=sp;break;}}}
  C2.D=D||openSpot(-14,-42,1);const[dx,dz]=C2.D,gy=H(dx,dz);
  const rm=rockMat;
  /* 바위 벽 + 문 + 방 */
  C2.chamber={x:dx,z:dz-5.2};
  const wall=(w,d,x,z,h=3.6)=>{const m=slab(w,h,d,x,gy+h/2,z,rm);rects.push({x,z,hw:w/2,hd:d/2,rot:0});return m;};
  C2.front=[wall(3.2,1,dx-3.4,dz),wall(3.2,1,dx+3.4,dz)];C2.frontMat=new THREE.MeshStandardMaterial({color:0x6a6a70,roughness:.95,transparent:true,opacity:.28,depthWrite:false});                  // 문 양옆 (문 폭 3.6)
  wall(1,9,dx-4.9,dz-4.5);wall(1,9,dx+4.9,dz-4.5);wall(10.8,1,dx,dz-9);   // 방 옆/뒤
  C2.roof=slab(10.8,.8,10.2,dx,gy+3.9,dz-4.5,rm);                 // 지붕 (돌무지) — 안에 들어가면 숨김(8단계)
  const fl=slab(8.8,.15,8.4,dx,gy+.06,dz-4.5,new THREE.MeshStandardMaterial({color:0x6a5c4c,roughness:1}));fl.castShadow=false;
  C2.door=slab(3.6,3.4,.9,dx,gy+1.7,dz,new THREE.MeshStandardMaterial({color:0x3a3a40,roughness:.8,emissive:0x1a2a55,emissiveIntensity:.35}));C2.doorRect={x:dx,z:dz,hw:1.8,hd:.5,rot:0};if(QS.c2<5)rects.push(C2.doorRect);else C2.door.position.y=gy-2.4;
  const rune=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('🗿'),transparent:true,depthTest:true}));rune.scale.set(1.3,1.3,1);rune.position.set(dx,gy+2.2,dz+.55);scene.add(rune);C2.rune=rune;
  /* 안쪽(잠긴) 문 + 보물함 */
  C2.inner=slab(3.2,3,.6,dx,gy+1.5,dz-6.6,new THREE.MeshStandardMaterial({color:0x2f2c2a,roughness:.7,emissive:0x553311,emissiveIntensity:.3}));C2.innerRect={x:dx,z:dz-6.6,hw:1.6,hd:.4,rot:0};if(!QS.c2inner)rects.push(C2.innerRect);else C2.inner.position.y=gy-2.4;
  const key=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('🗝'),transparent:true}));key.scale.set(.9,.9,1);key.position.set(dx,gy+2.0,dz-6.2);scene.add(key);C2.keyS=key;
  C2.chest=new THREE.Mesh(new THREE.BoxGeometry(1.1,.7,.8),new THREE.MeshStandardMaterial({color:0x7a4f2b,roughness:.7,emissive:0x442200,emissiveIntensity:.4}));C2.chest.position.set(dx,gy+.4,dz-8.1);scene.add(C2.chest);
  const lamp=new THREE.PointLight(0x8fb0ff,1.6,12);lamp.position.set(dx,gy+2.6,dz-4.5);scene.add(lamp);C2.lamp=lamp;
  const warm=new THREE.PointLight(0xffd9a0,0,16);warm.position.set(dx,gy+3.2,dz-3.5);scene.add(warm);C2.warm=warm;   /* 안에 들어가면 켜지는 따뜻한 등 */
  /* 석상 퍼즐 (문 앞) */
  const px=[-3.2,0,3.2];px.forEach((o,i)=>{const x=dx+o,z=dz+5.2,g=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(.55,.7,1.2,10),rm);base.position.y=.6;base.castShadow=true;g.add(base);
    const ar=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,3),new THREE.MeshStandardMaterial({color:0xffd35a,emissive:0xaa7a10,emissiveIntensity:.6}));ar.rotation.x=Math.PI/2;ar.position.set(0,1.45,0);const pv=new THREE.Group();pv.add(ar);pv.position.y=0;g.add(pv);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:icon(C2_ICON[i]),transparent:true,depthTest:false}));sp.scale.set(.9,.9,1);sp.position.y=2.4;sp.renderOrder=20;g.add(sp);g.position.set(x,H(x,z),z);scene.add(g);solids.push({x,z,r:.6});C2.pil.push({g,pv,x,z});});
  /* 흔적(단서) 3개 */
  const cs=[[-7.5,10],[7.5,12],[0,14]];C2.clues=cs.map((o,i)=>{const p=openSpot(dx+o[0],dz+o[1],.8),g=new THREE.Group();const st=new THREE.Mesh(new THREE.DodecahedronGeometry(.55,0),new THREE.MeshStandardMaterial({color:0x3b3f4a,roughness:.8,emissive:0x2255ff,emissiveIntensity:.8}));st.position.y=.45;g.add(st);
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('✨'),transparent:true,depthTest:false}));gl.scale.set(1,1,1);gl.position.y=1.6;gl.renderOrder=20;g.add(gl);g.position.set(p[0],H(p[0],p[1]),p[1]);g.visible=false;scene.add(g);return{g,p,gl};});
  /* 추적용 흔적 안내 바 */
  C2.bar=el('div','position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);padding:8px 16px;border-radius:16px;background:rgba(20,20,40,.82);border:2px solid #8fb0ff;color:#fff;font:700 14px Malgun Gothic,sans-serif;z-index:7;display:none;text-align:center');
  C2.bar.id='c2bar';
  c2Sync();}
function c2Sync(){if(!C2.built)return;QS.cl.forEach((v,i)=>{});C2.clues.forEach((c,i)=>{c.g.visible=QS.c2>=3&&QS.c2<=5&&!QS.cl[i];});C2.pil.forEach((p,i)=>{p.pv.rotation.y=-QS.pz[i]*Math.PI/2;});
  C2.stat[1].visible=QS.c2<3||!!(C2.chase&&C2.chase.on);if(QS.c2>=2&&C2.sol&&C2.sol[1]){const k=solids.indexOf(C2.sol[1]);if(k>=0)solids.splice(k,1);}C2.keyS.visible=!QS.c2inner;C2.rune.visible=QS.c2<5;C2.lamp.visible=QS.c2>=5;}

/* ---- 밤/아침 전환 ---- */
function toNight(cb){fadeTo(1,600);setTimeout(()=>{CLK.hour=22.4;ENV.tFreeze=true;setWeather('clear');cb&&cb();fadeTo(0,900);},700);}
function toMorning(cb){fadeTo(1,600);setTimeout(()=>{CLK.day++;CLK.hour=7.3;ENV.tFreeze=false;cb&&cb();fadeTo(0,900);},700);}

/* ---- 추적 ---- */
function chaseStart(from=0){const S=C2.S[1];
  if(!from||!C2.pts)C2.pts=findPath(S[0],S[1],C2.D[0],C2.D[1]+3.2)||[[S[0],S[1]],[C2.D[0],C2.D[1]+3.2]];
  const pts=C2.pts,i0=Math.min(from,pts.length-2),P=pts[i0];C2.fails=C2.fails||0;
  C2.chase={on:true,state:'ready',cd:3.2,i:i0,pause:0,fail:0,sink:0,t:0,look:[.25,.5,.75].filter(k=>k*pts.length>i0+4),seen:0,cp:i0};
  const m=C2.stat[1];m.visible=true;m.position.set(P[0],H(P[0],P[1]),P[1]);m.scale.setScalar(1.15);m.traverse(o=>{if(o.isMesh&&o.material.emissive&&o.material.color.r>.05){o.material.emissive.setHex(0x5a7fc0);o.material.emissiveIntensity=.55;}});   /* 밤에도 잘 보이게 은은한 빛 */
  let px,pz;if(i0>18){[px,pz]=openSpot(pts[i0-18][0],pts[i0-18][1],.5);}else[px,pz]=openSpot(S[0]-1,S[1]+9,1);
  player.position.set(px,H(px,pz),pz);floorY=H(px,pz);jy=0;vy=0;const fc=Math.atan2(P[0]-px,P[1]-pz);window.__v.facing=fc;window.__v.yaw=fc+Math.PI;
  if(!C2.ring){const mk=(a,b,c,o)=>{const r=new THREE.Mesh(new THREE.RingGeometry(a,b,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false}));scene.add(r);return r;};C2.ring=mk(CHASE_MIN-.3,CHASE_MIN,0xff3a3a,.75);C2.spot=mk(.9,1.5,0x5dff8a,.9);C2.eye=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('👀'),transparent:true,depthTest:false}));C2.eye.scale.set(1.7,1.7,1);scene.add(C2.eye);}
  toast(from?'🌙 여기서부터 다시 따라가요!':'🌙 한밤중… 돌하르방이 움직이기 시작한다!',2600);C2.bar.style.display='block';renderQHud();}
const CHASE_MIN=3.6,CHASE_MAX=24;
/* 따라갈 자리: 돌하르방이 지나간 길 위, 7m 뒤 */
function chaseSpot(){const ch=C2.chase,pts=C2.pts;return pts[Math.max(0,Math.min(pts.length-1,ch.i-14))];}
function chaseBar(a,b,c){C2.bar.innerHTML=`<span style="color:${c||'#fff'}">${a}</span><br><span style="font-size:13px;font-weight:400">${b}</span>`;}
{const st=document.createElement('style');st.textContent='body.chasing .tbar{display:none!important}html.port body.touch #c2bar{top:auto!important;bottom:calc(var(--js) * 1.12 + 44px + env(safe-area-inset-bottom));width:max-content;max-width:88%}';document.head.appendChild(st);}
function chaseVis(on){document.body.classList.toggle('chasing',on);if(!C2.ring)return;C2.ring.visible=C2.spot.visible=on;if(!on)C2.eye.visible=false;}
function chaseTick(dt,t){const ch=C2.chase;if(!ch||!ch.on)return;const m=C2.stat[1],px=player.position.x,pz=player.position.z,d=Math.hypot(px-m.position.x,pz-m.position.z);
  C2.bar.style.display='block';chaseVis(true);
  C2.ring.position.set(m.position.x,H(m.position.x,m.position.z)+.15,m.position.z);{const s=chaseSpot();C2.spot.position.set(s[0],H(s[0],s[1])+.16,s[1]);C2.spot.scale.setScalar(1+Math.sin(t*5)*.12);}
  C2.eye.position.set(m.position.x,m.position.y+3.7,m.position.z);C2.eye.visible=ch.state==='run'&&ch.pause>0;
  if(ch.state==='ready'){ch.cd-=dt;chaseBar(`🗿 곧 움직여요 · ${Math.max(1,Math.ceil(ch.cd))}`,'빨간 화살표와 초록 원을 따라가요<br>👀 표시가 뜨면 멈춰요!');if(ch.cd<=0)ch.state='run';return;}
  if(ch.state==='run'){const pts=C2.pts;
    if(ch.pause>0){ch.pause-=dt;const face=Math.atan2(px-m.position.x,pz-m.position.z);let da=face-m.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));m.rotation.y+=da*Math.min(1,dt*(ch.pause<2.2?7:.6));
      if(ch.pause<2&&Math.hypot(pvx,pvz)>1.5&&d<15){ch.seen+=dt;if(ch.seen>.6){chaseFail('들켰다! 👀 표시가 뜨면 멈춰 서요');return;}}
      chaseBar(ch.pause>2?'✋ 돌아본다! 멈춰요!':'👀 쉿… 움직이지 마세요','가만히 있으면 다시 걸어가요','#ffb36b');if(ch.pause<=0)ch.seen=0;}
    else{const sp=5.2*(1-.1*Math.min(3,C2.fails));let adv=sp*dt;while(adv>0&&ch.i<pts.length-1){const A=pts[ch.i],B=pts[ch.i+1],dd=Math.hypot(B[0]-A[0],B[1]-A[1]),cur=Math.hypot(m.position.x-A[0],m.position.z-A[1]);const rem=dd-cur;if(adv>=rem){ch.i++;m.position.x=B[0];m.position.z=B[1];adv-=rem;}else{const k=(cur+adv)/dd;m.position.x=A[0]+(B[0]-A[0])*k;m.position.z=A[1]+(B[1]-A[1])*k;adv=0;}}
      const A=pts[Math.min(ch.i,pts.length-2)],B=pts[Math.min(ch.i+1,pts.length-1)];m.rotation.y=Math.atan2(B[0]-A[0],B[1]-A[1]);
      if(ch.look.length&&ch.i/pts.length>ch.look[0]){ch.look.shift();ch.pause=3.4;ch.seen=0;ch.cp=ch.i;SFX.talk();}
      const near=d<CHASE_MIN+2,far=d>CHASE_MAX-7;chaseBar(near?'⚠️ 너무 가까워요!':far?'🏃 멀어지고 있어요!':'🗿 좋아요, 그대로 따라가요',near?'조금 천천히 가요':'초록 원 근처로 따라가면 안전해요 · '+Math.round(d)+'m',near||far?'#ffb36b':'#9dffb0');}
    m.position.y=H(m.position.x,m.position.z)+Math.abs(Math.sin(t*7))*.14*(ch.pause>0?0:1);m.rotation.z=ch.pause>0?0:Math.sin(t*7)*.05;
    if(d<CHASE_MIN){chaseFail('너무 가까워서 들켰다! 빨간 원 밖에서 따라가요');return;}
    if(d>CHASE_MAX){chaseFail('놓쳤다! 초록 원 가까이 따라가요');return;}
    if(ch.i>=pts.length-1){ch.state='sink';ch.t=0;}}
  if(ch.state==='sink'){ch.t+=dt;m.position.y-=dt*.9;m.rotation.y+=dt*.6;if(ch.t>1.7){ch.on=false;C2.bar.style.display='none';m.visible=false;chaseVis(false);chaseDone();}}}
function chaseFail(msg){const ch=C2.chase;if(!ch||ch.state==='fail')return;ch.state='fail';C2.fails++;const cp=ch.cp;toast('❌ '+msg,3200);fadeTo(1,400);setTimeout(()=>{C2.chase.on=false;chaseStart(cp);fadeTo(0,700);},700);}
function chaseDone(){C2.chase=null;QS.c2=3;qsave();c2Sync();SFX.ding();renderQHud();
  dialogue([{who:'narr',text:'(돌하르방은 바위 벽 앞에서 멈추더니, 땅속으로 스며들듯 사라졌다.)'},{who:'hero',text:'여기가 목적지였구나… 벽에 이상한 문양이 있어. 근처에 흔적이 남아 있을지도 몰라.'}]);}

/* ---- 상호작용 ---- */
function ch2Near(L){if(!C2.built||!c2Active()||QD.open)return;const px=player.position.x,pz=player.position.z,d=(x,z)=>Math.hypot(px-x,pz-z),c=QS.c2;
  if(c===1)C2.S.forEach((p,i)=>{if(QS.hr[i])return;const dd=d(p[0],p[1]);if(dd<3.4)L.push([dd*.4-2,'c2_hr','E · 돌하르방 살펴보기',i]);});
  if(c===3)C2.clues.forEach((o,i)=>{if(QS.cl[i])return;const dd=d(o.p[0],o.p[1]);if(dd<3)L.push([dd*.4-2,'c2_cl','E · 이상한 흔적 살펴보기',i]);});
  if(c===4)C2.pil.forEach((p,i)=>{const dd=d(p.x,p.z);if(dd<2.8)L.push([dd*.4-2,'c2_pil',`E · ${C2_ICON[i]} 석상 돌리기 (지금: ${DIRN[QS.pz[i]]})`,i]);});
  if(c>=5){const dd=d(C2.D[0],C2.D[1]-6.0);if(c===7&&!QS.c2inner&&dd<3.2)L.push([dd*.4-2,'c2_in',(QS.items.key>0)?'E · 현무암 열쇠로 안쪽 문 열기':'E · 안쪽 문 살펴보기 (🗝 열쇠 필요)']);
    if(QS.c2inner&&!QS.c2chest){const ch=d(C2.chest.position.x,C2.chest.position.z);if(ch<3)L.push([ch*.4-2,'c2_chest','E · 보물함 열기']);}
    else if(c>=5&&!QS.c2inner&&c<7){const dd2=d(C2.D[0],C2.D[1]-6.0);if(dd2<3.2)L.push([dd2*.4-2,'c2_in','E · 안쪽 문 살펴보기']);}}}
const HR_TXT=[
 [{who:'narr',text:'(돌하르방의 발밑에 새 흙이 묻어 있다. 어제까지 없던 자국이다.)'},{who:'hero',text:'누가 옮긴 걸까… 아니면 스스로 움직인 걸까?'}],
 [{who:'narr',text:'(이 돌하르방만 발밑이 촉촉이 젖어 있고, 눈이 내 쪽을 따라오는 것 같다.)'},{who:'hero',text:'…방금 눈이 움직인 것 같은데. 기분 탓이겠지?'}],
 [{who:'narr',text:'(이끼가 한쪽만 벗겨져 있다. 마치 누군가 방금까지 기대어 있던 것처럼.)'},{who:'hero',text:'세 개 다 조금씩 이상해. 밤에 직접 확인해 봐야겠어.'}]];
function ch2Act(n){const id=n[1];
  if(id==='c2_hr'){const i=n[3];if(QS.hr[i])return true;QS.hr[i]=1;qsave();SFX.found();const c=QS.hr.reduce((a,b)=>a+b,0);toast(`🗿 돌하르방 조사 (${c}/3)`,2200);renderQHud();
    dialogue(HR_TXT[i],()=>{if(c>=3){QS.c2=2;qsave();C2.starting=true;dialogue([{who:'narr',text:'(해가 저물고 마을에 어둠이 내려앉는다.)'},{who:'hero',text:'오늘 밤 직접 지켜보자.'},{who:'goat',text:'"초록 원을 밟으며 따라가라게. 돌하르방이 돌아보면 꼼짝 말라게!"'}],()=>toNight(()=>{C2.starting=false;chaseStart();}));}});return true;}
  if(id==='c2_cl'){const i=n[3];if(QS.cl[i])return true;QS.cl[i]=1;qsave();SFX.found();const c=QS.cl.reduce((a,b)=>a+b,0);toast(`✨ 흔적 발견 (${c}/3)`,2200);c2Sync();renderQHud();
    dialogue([{who:'narr',text:`(희미하게 빛나는 돌에 문양이 새겨져 있다. ${C2_CLUE[i]})`}],()=>{if(c>=3){QS.c2=4;qsave();c2Sync();renderQHud();toast('🗿 문 앞의 석상 세 개를 올바른 방향으로 돌려 보자',3200);}});return true;}
  if(id==='c2_pil'){const i=n[3];QS.pz[i]=(QS.pz[i]+1)%4;qsave();SFX.accept&&SFX.accept();c2Sync();renderQHud();
    const ok=QS.pz.every((v,k)=>v===C2_WANT[k]);if(ok)puzzleSolved();else{const c=QS.pz.filter((v,k)=>v===C2_WANT[k]).length;toast(`${C2_ICON[i]} → ${DIRN[QS.pz[i]]}  (맞은 석상 ${c}/3)`,1600);}return true;}
  if(id==='c2_in'){if(QS.c2<7){dialogue([{who:'narr',text:'(안쪽에는 현무암으로 만든 또 하나의 문이 있다. 열쇠 구멍이 보인다.)'},{who:'hero',text:'열쇠가 있어야 열리겠어. 일단 할망에게 보고하러 가자.'}]);return true;}
    if(QS.items.key>0){QS.items.key--;QS.c2inner=1;qsave();C2.inner.position.y=H(C2.D[0],C2.D[1])-2.4;rects.splice(rects.indexOf(C2.innerRect),1);c2Sync();SFX.fanfare&&SFX.fanfare();
      dialogue([{who:'narr',text:'(현무암 열쇠가 딸깍, 하고 돌아가며 안쪽 문이 아래로 스르르 내려갔다.)'},{who:'hero',text:'안쪽에 보물함이 있어!'}]);}
    else dialogue([{who:'narr',text:'(열쇠 구멍에 맞는 현무암 열쇠가 필요하다.)'}]);return true;}
  if(id==='c2_chest'){if(QS.c2chest)return true;QS.c2chest=1;QS.coins+=50;F.feed=Math.min(12,F.feed+6);qsave();SFX.fanfare&&SFX.fanfare();toast('🎁 보물함: 🪙 코인 50 · 🌾 먹이 +6',3200);
    dialogue([{who:'narr',text:'(보물함 안에는 코인과 염소 먹이가 들어 있었다. 뚜껑 안쪽에 작은 돌 손자국이 찍혀 있다.)'},{who:'hero',text:'여기도 돌 손자국이… 이 통로에 누가 살고 있는 게 분명해.'}]);return true;}
  return false;}
function puzzleSolved(){QS.c2=5;qsave();SFX.fanfare&&SFX.fanfare();toast('🔓 석상이 빛나며 바위 문이 열린다!',3200);C2.openT=0;C2.opening=true;{const i=rects.indexOf(C2.doorRect);if(i>=0)rects.splice(i,1);}c2Sync();renderQHud();}

/* ---- 보고 / 보상 / 가게 ---- */
function ch2Talk(){if(!c2Active())return false;const c=QS.c2;
  if(c===0){const acc=()=>{SFX.accept();QS.c2=1;qsave();toast('📜 퀘스트 수락: 밤마다 움직이는 돌하르방',3000);c2Sync();renderQHud();dialogue([{who:'halmang',text:'마을 광장 쪽에 있는 돌하르방 셋을 하나씩 살펴보렴. 어딘가 달라진 데가 있을 거야.'},{who:'halmang',text:'단서가 모이면 밤에 직접 확인해 보고. 조심하거라, 아가.'}]);};
    dialogue([{who:'halmang',text:'삼촌이 준 지도에 돌하르방 문양이 있다고? …어디 보자. 이건 우리 마을 돌하르방이구나!'},{who:'halmang',text:'안 그래도 이상한 소문이 돈단다. 밤마다 마을 돌하르방이 자리를 옮긴다는 거야.'},{who:'halmang',text:'지도에 없는 오름과 무슨 관계가 있을지도 모르지. 네가 한번 조사해 주겠니?',quest:{name:'밤마다 움직이는 돌하르방',goal:'마을의 돌하르방 3개 조사하기',reward:'🪙 코인 150 · ✨ 경험치 200 · 🍊 황금 감귤 ×1 · 🗝 현무암 열쇠 ×1 (챕터를 끝낸 뒤 받아요)<br>사용처: 코인=할망 가게에서 사료 구입 · 황금 감귤=염소에게 선물 · 열쇠=비밀 공간 안쪽 문',choices:0},choices:[{label:'수락',run:acc},{label:'나중에',run:()=>dialogue([{who:'halmang',text:'그래, 준비되면 다시 오렴.'}])}]}]);return true;}
  if(c>=1&&c<=5){halmangHint(['','돌하르방 셋을 차근차근 살펴보렴. 이상한 점이 하나쯤은 있을 거야.','밤에는 조심하고, 놓치지 말고 따라가 보거라.','북쪽 바깥에서 뭔가 찾았다고? 흔적을 더 살펴보거라.','돌에 새겨진 문양이 방향을 알려 주지 않을까?','비밀 장소를 찾았구나! 어서 안을 보고 와서 알려다오.'][c]);return true;}
  if(c===6){dialogue([{who:'hero',text:'할망, 북쪽 바깥 바위 속에 숨겨진 문이 있었어요. 돌하르방이 거기로 사라졌고요.'},{who:'hero',text:'안에는 작은 돌 발자국이랑, 마을 사람들 물건도 떨어져 있었어요.'},{who:'halmang',text:'…그랬구나. 그곳은 옛날 마을 사람들이 소중한 걸 감춰 두던 곳이란다.'},{who:'halmang',text:'수고했다, 아가. 이건 약속한 보상이다. 현무암 열쇠로 그 안쪽 문을 열 수 있을 게야.'}],payC2);return true;}
  if(c===7){shopMenu();return true;}
  return false;}
function payC2(){if(QS.c2>=7)return;QS.c2=7;QS.coins+=150;QS.xp=(QS.xp||0)+200;QS.items.golden=(QS.items.golden||0)+1;QS.items.key=(QS.items.key||0)+1;qsave();c2Sync();renderQHud();SFX.fanfare&&SFX.fanfare();chapterDone();}
function chapterDone(){clearCard({no:3,title:'밤마다 움직이는 돌하르방',rows:[`✨ 경험치 +200 (Lv.${1+Math.floor(QS.xp/100)}) · 🪙 코인 +150`,'🍊 황금 감귤 ×1','🗝 현무암 열쇠 <small>→ 비밀 공간 안쪽 문과 보물함</small>'],
  next:'사라진 마을 물건 이야기!<br>할망에게 한 번 더 말을 걸면 제4장이 시작돼요!',btn:'👵 바로 이어서 듣기',go:goHalmang});}
function warpFront(x,z,tx,tz){mgTransition('','',()=>{const[sx,sz]=openSpot(x,z,.8),fc=Math.atan2(tx-sx,tz-sz);player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;});}
function buy(cost,fn,msg){if(QS.coins<cost){toast('🪙 코인이 부족해요',1800);return;}QS.coins-=cost;fn();qsave();SFX.accept&&SFX.accept();toast(msg,2200);}
function shopMenu(){openShop();}   /* 8단계: 가게는 _shop.js 의 openShop() (꾸미기·레벨 해금 포함) */

/* ---- 지도에 돌하르방/비밀 장소 표시 ---- */
function c2MapDraw(x){if(!C2.built||!c2Active())return;x.save();x.font='bold 8.5px Malgun Gothic,sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.9)';x.fillStyle='#3a2410';
  if(QS.c2>=1){C2.S.forEach((p,i)=>{const m=C2.stat[i];const X=mx(m.position.x),Z=mz(m.position.z);if(!m.visible)return;x.fillStyle='#6b6b70';x.beginPath();x.arc(X,Z,3.2,0,6.3);x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.stroke();x.lineWidth=3;x.fillStyle='#3a2410';if(i!==1||QS.c2<2){x.strokeText('돌하르방',X,Z+11);x.fillText('돌하르방',X,Z+11);}});}
  if(QS.c2>=3){const X=mx(C2.D[0]),Z=mz(C2.D[1]);x.fillStyle='#5560ff';x.beginPath();x.arc(X,Z,3.8,0,6.3);x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.stroke();x.lineWidth=3;x.fillStyle='#3a2410';x.strokeText('비밀 공간',X,Z+11);x.fillText('비밀 공간',X,Z+11);}
  x.restore();}

/* ---- 목표/안내/바로가기 ---- */
function c2Guide(){if(!c2Active()||!C2.built)return undefined;const c=QS.c2;if(c>=7)return null;const px=player.position.x,pz=player.position.z;
  const near=(arr,done)=>{let b=null,bd=1e9;arr.forEach((p,i)=>{if(done[i])return;const d=Math.hypot(p[0]-px,p[1]-pz);if(d<bd){bd=d;b=[p,i];}});return b;};
  if(c===0||c===6)return{key:'c2s'+c,name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};
  if(c===1){const b=near(C2.S,QS.hr);return b?{key:'c2h'+b[1],name:'돌하르방',place:'마을 광장 일대',x:b[0][0],z:b[0][1],radius:2.4}:null;}
  if(c===2){const m=C2.stat[1];if(!C2.chase||!C2.chase.on)return null;const s=chaseSpot();return{key:'c2c',name:'초록 원 따라가기',place:'돌하르방 뒤쪽',x:s[0],z:s[1],radius:1.6};}
  if(c===3){const b=near(C2.clues.map(o=>o.p),QS.cl);return b?{key:'c2k'+b[1],name:'이상한 흔적',place:'북쪽 바위 벽 근처 (수색 지역)',x:b[0][0],z:b[0][1],radius:2.2,search:true}:null;}
  if(c===4){const p=C2.pil[1];return{key:'c2p',name:'세 개의 석상',place:'북쪽 바위 문 앞',x:p.x,z:p.z,radius:3};}
  if(c===5)return{key:'c2r',name:'비밀 공간',place:'북쪽 바위 문 안쪽',x:C2.D[0],z:C2.D[1]-4,radius:2.6};
  return null;}
function c2Objective(){const c=QS.c2,H2='📜 제3장 · 밤마다 움직이는 돌하르방',n=a=>a.reduce((x,y)=>x+y,0);
  if(c===0)return{head:H2,obj:'춘자 할망에게 말 걸기 → 제3장 시작',hint:'우물가의 노란 ! 표시',go:true};
  if(c===1)return{head:H2,obj:`마을의 돌하르방 조사하기 (${n(QS.hr)}/3)`,hint:'광장 근처의 돌하르방 앞에서 상호작용',go:true};
  if(c===2)return{head:H2,obj:'움직이는 돌하르방을 들키지 않게 따라가기',hint:'초록 원을 따라가고, 👀 가 뜨면 멈추기',go:false};
  if(c===3)return{head:H2,obj:`돌하르방이 남긴 흔적 찾기 (${n(QS.cl)}/3)`,hint:'✨ 빛나는 돌을 살펴보세요',go:true};
  if(c===4){const f=QS.cl.map((v,i)=>v?C2_ICON[i]+DIRN[C2_WANT[i]]:'').filter(Boolean).join(' · ');return{head:H2,obj:'석상 3개를 단서대로 돌리기',hint:`단서: ${f}`,go:true};}
  if(c===5)return{head:H2,obj:'열린 문 안쪽의 비밀 공간 들어가기',hint:'',go:true};
  if(c===6)return{head:H2,obj:'춘자 할망에게 보고하기',hint:'',go:true};
  return{head:'📜 제3장 완료 ✅',obj:'다음 이야기: 숲 안쪽 길 (준비 중)',hint:'춘자 할망 가게 · 비밀 공간 보물함 이용 가능',go:false};}
function c2Go(){const g=guideInfo();if(!g)return true;if(QS.c2===2){toast('추적 중에는 이동할 수 없어요',1600);return true;}
  const[sx,sz]=openSpot(g.x+Math.sin(0.4)*2.4,g.z+Math.cos(0.4)*2.4,.6),fc=Math.atan2(g.x-sx,g.z-sz),c=QS.c2;
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;toast('📍 목표 앞으로 이동했어요',1800);},()=>{
    if(c===0||c===6)setTimeout(()=>talkChunja(),150);else if(c===1){const b=C2.S.map((p,i)=>[p,i]).filter(a=>!QS.hr[a[1]]).sort((a,b)=>Math.hypot(a[0][0]-sx,a[0][1]-sz)-Math.hypot(b[0][0]-sx,b[0][1]-sz))[0];if(b)setTimeout(()=>ch2Act([0,'c2_hr','',b[1]]),150);}
    else if(c===3){const b=C2.clues.map((o,i)=>[o,i]).filter(a=>!QS.cl[a[1]]).sort((a,b)=>Math.hypot(a[0].p[0]-sx,a[0].p[1]-sz)-Math.hypot(b[0].p[0]-sx,b[0].p[1]-sz))[0];if(b)setTimeout(()=>ch2Act([0,'c2_cl','',b[1]]),150);}});return true;}

/* ---- 매 프레임 ---- */
function ch2Tick(dt,t){if(GAME.phase!=='play'||!c2Active()){if(C2.bar&&GAME.phase!=='play')C2.bar.style.display='none';return;}
  if(!C2.built)c2Init();
  if(QS.c2===2&&!C2.chase&&!C2.starting&&!QD.open&&!window.__frz){C2.starting=true;toNight(()=>{C2.starting=false;chaseStart();});}   // 이어하기로 돌아온 경우 추적 처음부터
  chaseTick(dt,t);
  if(C2.roof){const p=player.position,inside=QS.c2>=5&&Math.abs(p.x-C2.D[0])<4.6&&p.z<C2.D[1]+.6&&p.z>C2.D[1]-9;
    if(inside!==C2._in){C2._in=inside;C2.roof.visible=!inside;{const v=window.__v;if(inside){C2._cam=[v.pitch,v.dist,v.cPitch,v.cDist];v.pitch=1.05;v.dist=9;v.cPitch=.85;v.cDist=7;}else if(C2._cam){v.pitch=C2._cam[0];v.dist=C2._cam[1];v.cPitch=C2._cam[2];v.cDist=C2._cam[3];C2._cam=null;}}C2.front.forEach(m=>{if(!m.userData.m0)m.userData.m0=m.material;m.material=inside?C2.frontMat:m.userData.m0;m.castShadow=!inside;});}
    C2.warm.intensity+=((inside?3.2:0)-C2.warm.intensity)*Math.min(1,dt*4);}
  if(C2.opening){C2.openT+=dt;const gy=H(C2.D[0],C2.D[1]);C2.door.position.y=gy+1.7-Math.min(1,C2.openT/2.2)*4.1;if(C2.openT>2.2){C2.opening=false;const i=rects.indexOf(C2.doorRect);if(i>=0)rects.splice(i,1);}}
  /* 비밀 공간 입장 */
  if(QS.c2===5&&!C2.opening&&Math.hypot(player.position.x-C2.D[0],player.position.z-(C2.D[1]-4.5))<2.6&&!QD.open){QS.c2=6;qsave();c2Sync();renderQHud();SFX.found&&SFX.found();
    dialogue([{who:'narr',text:'(좁은 방 한가운데, 푸른 불빛이 감도는 벽화가 있다. 돌하르방들이 지하 통로를 지키고 선 그림이다.)'},{who:'hero',text:'어? 바닥에 작은 돌 발자국이 잔뜩 있어. 그리고 이건… 마을 사람들 물건이잖아?'},{who:'goat',text:'"돌멩이 냄새가 난다게. 누가 여기를 드나든다게."'},{who:'narr',text:'(어느새 창밖으로 푸른 새벽빛이 스며든다.)'}],()=>toMorning(()=>{renderQHud();}));}
  /* 아침이 되었는데도 밤이 고정된 상태 방지 (이어하기) */
  if(QS.c2>=6&&ENV.tFreeze&&!window.__frz&&C2.built&&GAME.phase==='play'&&!QD.open&&CLK.hour<7)ENV.tFreeze=false;
  C2.stat.forEach((m,i)=>{if(!(C2.chase&&C2.chase.on&&i===1)&&m.visible){m.position.y=H(m.position.x,m.position.z);}});}
/* ---- 퀘스트 창(Q) 메인 탭: 제3장 단계 ---- */
function ch3Steps(){const on=c2Active(),c=QS.c2,st=(i)=>!on?'lock':c>i?'done':c===i?'active':'lock';
  const lk=QS.stage<6?'🔒 1장 「사라진 장군이」를 완료하면 열려요.':'🔒 앞 단계를 마치면 열려요.';
  return[
   {ch:3,t:'할망의 이상한 소문',d:'우물가의 춘자 할망에게 돌하르방 이야기를 듣고 퀘스트를 받는다.',s:st(0),go:true,lockMsg:lk},
   {ch:3,t:'마을의 돌하르방 조사',d:'마을의 돌하르방 3개를 하나씩 살펴본다.',s:st(1),go:true,lockMsg:lk},
   {ch:3,t:'밤의 추적',d:'밤에 움직이는 돌하르방을 들키지 않게 따라간다. 실패하면 다시 도전할 수 있다.',s:st(2),lockMsg:lk},
   {ch:3,t:'남겨진 흔적',d:'돌하르방이 사라진 곳 근처에서 빛나는 흔적 3개를 찾는다.',s:st(3),go:true,lockMsg:lk},
   {ch:3,t:'석상 퍼즐',d:'흔적의 문양대로 석상 3개의 방향을 맞춘다.',s:st(4),go:true,lockMsg:lk},
   {ch:3,t:'숨겨진 비밀 공간',d:'열린 바위 문 안쪽으로 들어가 본다.',s:st(5),go:true,lockMsg:lk},
   {ch:3,t:'할망에게 보고',d:'춘자 할망에게 알리고 보상을 받는다.',s:st(6),go:true,lockMsg:lk}];}
window.__c2={C2,QS,ch2Act,c2Guide,c2Objective,chaseStart,chaseTick,payC2,puzzleSolved,c2Init};
