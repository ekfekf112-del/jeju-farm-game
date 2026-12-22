/* =====================================================================
   제1장 · 숲속에서 장군이를 찾다 — 장군이 잡기 (7단계)
   흐름: 숲 입구 도착 → 바위 뒤 장군이에게 다가감 → 장군이가 숲속으로 달아남
        → 화면 전환 → 숲속 빈터에서 장군이를 따라가 붙잡기 → 화면 전환
        → 숲 입구로 돌아와 '말하는 흑염소' 장면 → (5단계) 할망에게 데려가기
   - 실패 없음: 오래 걸리면 장군이가 점점 느려져서 누구나 끝낼 수 있음
   - 미니게임 틀(_mg_core.js)의 화면 전환·아레나 이동 기능을 그대로 사용
   ===================================================================== */
const FOR_C=[0,-420],FOR_R=16;
const FOR={on:false};
const FOREST={id:'forest',title:'숲속에서 장군이 잡기',icon:'🌲',
  enter(api){const cx=FOR_C[0],cz=FOR_C[1],G=new THREE.Group();FOR.G=G;scene.add(G);
    /* 숲 바닥 + 빈터 */
    const gt=grassTex.clone();gt.repeat.set(12,12);gt.needsUpdate=true;
    const ground=new THREE.Mesh(new THREE.BoxGeometry(80,1,80),new THREE.MeshStandardMaterial({color:0x5f9a45,map:gt,roughness:1}));ground.position.set(cx,-.5,cz);ground.receiveShadow=true;G.add(ground);
    const moss=new THREE.Mesh(new THREE.CircleGeometry(FOR_R+.5,40),new THREE.MeshStandardMaterial({color:0x7fb257,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));moss.rotation.x=-Math.PI/2;moss.position.set(cx,.02,cz);moss.receiveShadow=true;G.add(moss);
    const trunkM=new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:1}),leafA=new THREE.MeshStandardMaterial({color:0x2f7a35,roughness:1}),leafB=new THREE.MeshStandardMaterial({color:0x3f8f3a,roughness:1});
    const tree=(x,z,s)=>{G.add(mesh(new THREE.CylinderGeometry(.35*s,.5*s,3*s,8),trunkM,x,1.5*s,z,true));G.add(mesh(new THREE.IcosahedronGeometry(2.2*s,1),(x+z)%2>0?leafA:leafB,x,3.9*s,z,true));};
    /* 빈터를 둘러싼 나무 울타리 (빽빽한 두 겹) */
    for(let i=0;i<34;i++){const a=i/34*Math.PI*2;tree(cx+Math.cos(a)*(FOR_R+2.2),cz+Math.sin(a)*(FOR_R+2.2),1+((i*7)%5)*.08);}
    for(let i=0;i<26;i++){const a=(i+.5)/26*Math.PI*2;tree(cx+Math.cos(a)*(FOR_R+6),cz+Math.sin(a)*(FOR_R+6),1.25);}
    /* 빈터 안의 장애물: 바위·덤불 (돌아서 쫓아가야 함) */
    FOR.obs=[];const rockM=new THREE.MeshStandardMaterial({color:0x4a4a50,roughness:.95}),bushM=new THREE.MeshStandardMaterial({color:0x3d8a3a,roughness:1});
    for(const[ox,oz,r,k]of[[-6,-4,1.4,'r'],[5,-7,1.2,'b'],[7,4,1.5,'r'],[-4,7,1.3,'b'],[0,-1,1.0,'b'],[-10,1,1.1,'r'],[10,-2,1.0,'b']]){const x=cx+ox,z=cz+oz;
      const m=mesh(new THREE.IcosahedronGeometry(r,k==='r'?0:1),k==='r'?rockM:bushM,x,r*.55,z,true);m.scale.y=k==='r'?.75:.85;G.add(m);FOR.obs.push({x,z,r});}
    /* 버섯·꽃 장식 */
    const capM=new THREE.MeshStandardMaterial({color:0xe2503a,roughness:.7}),stemM=new THREE.MeshStandardMaterial({color:0xf3ead2,roughness:.9});
    for(let i=0;i<14;i++){const a=i*2.39,r=3+((i*37)%11);const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;G.add(mesh(new THREE.CylinderGeometry(.07,.09,.3,6),stemM,x,.15,z,false));G.add(mesh(new THREE.SphereGeometry(.2,8,6,0,Math.PI*2,0,Math.PI/2),capM,x,.28,z,false));}
    /* 숲 분위기: 빛 기둥 */
    const glow=new THREE.Mesh(new THREE.CylinderGeometry(3,5,14,20,1,true),new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide,fog:false}));glow.position.set(cx,7,cz);G.add(glow);
    /* 장군이 */
    const g=makeGoat({body:0x151416,snout:0x3a3036},1.5);G.add(g);
    FOR.goat={g,x:cx,z:cz-6,y:0,vy:0,st:'idle',stam:5.5,tired:0,dodge:0,dodgeCd:1.5,dx:0,dz:1,hopT:1,sayT:2,tag:mkTag('장군이')};scene.add(FOR.goat.tag);
    FOR.bub=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('💨'),transparent:true,depthTest:false}));FOR.bub.scale.set(1,1,1);FOR.bub.renderOrder=40;scene.add(FOR.bub);
    FOR.ring=new THREE.Mesh(new THREE.RingGeometry(1.5,1.9,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.85,depthWrite:false,fog:false}));FOR.ring.position.y=.06;scene.add(FOR.ring);
    FOR.cx=cx;FOR.cz=cz;FOR.t=0;FOR.over=false;FOR.on=true;FOR.ease=1;FOR._tip=0;
    api.setFloor(0);api.setBlocked((nx,nz)=>{if(Math.hypot(nx-cx,nz-cz)>FOR_R-.4)return true;for(const o of FOR.obs)if(Math.hypot(nx-o.x,nz-o.z)<o.r+.45)return true;return false;});
    api.placePlayer(cx,cz+10,Math.PI);api.setCamera({yaw:0,pitch:.9,dist:touchOn()?17:19});
    api.hint(touchOn()?'방향키로 따라가요 · 「달리기」를 켜면 빨라요 · 장군이에게 닿으면 잡혀요!':'방향키/WASD로 따라가요 · Shift 달리기 · 장군이에게 닿으면 잡혀요!');
    try{if(touchOn()&&!TOUCH.run){TOUCH.run=true;window.__runSync&&window.__runSync();}}catch(e){}
    forSay('🐐 "메에~ 잡아 보라게!"');},
  update(dt,t,api){if(!FOR.on)return;if(FOR.over){forBasaltTick(dt,t,api);return;}const F2=FOR,gt=F2.goat,p=player.position;F2.t+=dt;
    /* 오래 걸리면 점점 쉬워짐 (20초마다 10%씩 느려짐, 최대 45%) */
    F2.ease=Math.max(.55,1-Math.floor(F2.t/20)*.1);
    const pdx=gt.x-p.x,pdz=gt.z-p.z,pd=Math.hypot(pdx,pdz)||.001;
    let sp=0,dx=0,dz=0,ic='';
    if(gt.dodge>0){gt.dodge-=dt;sp=13*F2.ease;dx=gt.dx;dz=gt.dz;ic='💨';}
    else if(gt.tired>0){gt.tired-=dt;sp=1.6;dx=pdx/pd;dz=pdz/pd;ic='💦';if(gt.tired<=0){gt.stam=5.5;}}
    else if(pd<9.5){gt.st='flee';ic='💨';
      /* 16방향 중 '플레이어와 멀어지고, 나무 울타리·바위에 막히지 않는' 방향을 고름 → 빈터를 빙글빙글 돌며 도망 */
      let best=-1e9,bx=pdx/pd,bz=pdz/pd;
      for(let k=0;k<16;k++){const a=k/16*Math.PI*2,cx2=Math.sin(a),cz2=Math.cos(a),qx=gt.x+cx2*3.2,qz=gt.z+cz2*3.2;
        const od=Math.hypot(qx-F2.cx,qz-F2.cz);let sc=Math.hypot(qx-p.x,qz-p.z);
        if(od>FOR_R-2.5)sc-=(od-(FOR_R-2.5))*4;for(const o of F2.obs){const d=Math.hypot(qx-o.x,qz-o.z)-o.r;if(d<1.4)sc-=(1.4-d)*3;}
        sc+=(cx2*(gt.dx||0)+cz2*(gt.dz||0))*1.2;if(sc>best){best=sc;bx=cx2;bz=cz2;}}
      dx=bx;dz=bz;
      const m=Math.hypot(dx,dz)||1;dx/=m;dz/=m;sp=12.8*F2.ease;
      gt.stam-=dt;if(gt.stam<=0){gt.tired=2.6;toast('😮‍💨 장군이가 지쳤다! 지금 잡으세요!',1500);forSay('🐐 "헉헉… 잠깐만…"');}
      /* 바짝 붙으면 옆으로 휙 피함 */
      gt.dodgeCd-=dt;if(pd<3&&gt.dodgeCd<=0){const s=Math.random()<.5?1:-1;gt.dx=-dz*s;gt.dz=dx*s;gt.dodge=.38;gt.dodgeCd=1.7/F2.ease;gt.vy=4;forSay('🐐 "휙~!"');}}
    else{gt.st='idle';gt.stam=Math.min(5.5,gt.stam+dt);const wa=Math.sin(F2.t*.6)*1.4;dx=Math.sin(wa);dz=Math.cos(wa);sp=1.2;ic='';}
    if(sp>0){gt.dx=gt.dodge>0?gt.dx:dx;gt.dz=gt.dodge>0?gt.dz:dz;let nx=gt.x+dx*sp*dt,nz=gt.z+dz*sp*dt;
      const ox=nx-F2.cx,oz=nz-F2.cz,od=Math.hypot(ox,oz);if(od>FOR_R-1){nx=F2.cx+ox/od*(FOR_R-1);nz=F2.cz+oz/od*(FOR_R-1);}
      for(const o of F2.obs){const ax=nx-o.x,az=nz-o.z,d=Math.hypot(ax,az),r=o.r+.8;if(d<r){nx=o.x+ax/d*r;nz=o.z+az/d*r;}}
      gt.x=nx;gt.z=nz;let da=Math.atan2(dx,dz)-gt.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));gt.g.rotation.y+=da*Math.min(1,dt*10);}
    gt.hopT-=dt;if(sp>5&&gt.hopT<=0&&gt.y<=.01){gt.vy=3.4;gt.hopT=.8+Math.random()*1.2;}
    if(gt.vy!==0||gt.y>0){gt.vy-=16*dt;gt.y=Math.max(0,gt.y+gt.vy*dt);if(gt.y<=0&&gt.vy<0){gt.vy=0;gt.y=0;}}
    gt.g.position.set(gt.x,gt.y,gt.z);gt.g.userData.legs.forEach((l,i)=>l.rotation.x=sp>0?Math.sin(F2.t*(sp>4?18:9)+i*1.6)*.7:0);
    gt.tag.position.set(gt.x,gt.y+3.3,gt.z);gt.tag.scale.set(1.9,.475,1);
    FOR.bub.position.set(gt.x,gt.y+4.1,gt.z);if(ic){if(gt._ic!==ic){gt._ic=ic;FOR.bub.material.map=icon(ic);FOR.bub.material.needsUpdate=true;}FOR.bub.visible=true;}else FOR.bub.visible=false;
    FOR.ring.position.set(gt.x,.06,gt.z);FOR.ring.material.color.setHex(gt.tired>0?0x7dff8a:0xffe14a);FOR.ring.scale.setScalar(1+Math.sin(F2.t*6)*.08);
    if(FOR.sayLeft>0){FOR.sayLeft-=dt;if(FOR.sayLeft<=0)FOR.sayS.visible=false;else FOR.sayS.position.set(gt.x,gt.y+5,gt.z);}
    gt.sayT-=dt;if(gt.sayT<=0&&gt.dodge<=0&&gt.tired<=0){gt.sayT=6+Math.random()*4;const L=pd<9.5?['"못 잡는다게~"','"여기라게, 여기!"','"에헤헤, 느리다게!"']:['"냠냠, 숲 풀이 맛있다게."','"안 오나? 심심하다게~"'];forSay('🐐 '+L[(Math.random()*L.length)|0]);}
    /* 잡기 */
    if(pd<1.8&&Math.abs(p.y-gt.y)<1.4){forestWin();return;}
    /* 안내 */
    const runOn=(typeof keys!=='undefined'&&keys.shift)||TOUCH.run;
    api.hud(`<div style="font-weight:800;color:#ffd35a;font-size:16px">🌲 숲속에서 장군이를 잡아라!</div><div style="font-size:14px">장군이까지 <b style="color:${pd<4?'#9dffb0':'#fff'}">${Math.round(pd)}m</b> · ${gt.tired>0?'<span style="color:#9dffb0">💦 지쳤다! 지금이 기회!</span>':pd<9.5?'<span style="color:#ffb3a8">💨 도망가는 중</span>':'풀을 뜯는 중'}</div>`);
    F2._tip-=dt;if(F2._tip<=0){F2._tip=1;api.hint(!runOn?(touchOn()?'💡 「달리기」 버튼을 켜면 훨씬 빨라요!':'💡 Shift 를 누르면 달릴 수 있어요!'):gt.tired>0?'💦 지금! 장군이에게 닿으면 잡혀요!':'장군이는 잠시 뛰다 지쳐요 · 💦 표시가 뜨면 바짝 붙으세요!');}},
  exit(api){FOR.on=false;const G=FOR.G;if(G){scene.remove(G);G.traverse(o=>{if(o.geometry)o.geometry.dispose();});}for(const o of[FOR.goat&&FOR.goat.tag,FOR.bub,FOR.sayS,FOR.ring])o&&scene.remove(o);FOR.G=null;}};
function forSay(text){if(!FOR.sayS){FOR.sayS=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));FOR.sayS.renderOrder=41;}if(!FOR.sayS.parent)scene.add(FOR.sayS);
  const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.font='700 36px Malgun Gothic,sans-serif';x.textAlign='center';x.textBaseline='middle';const w=Math.min(500,x.measureText(text).width+44);x.fillStyle='rgba(255,252,240,.96)';x.strokeStyle='#5a3a1a';x.lineWidth=4;x.beginPath();x.roundRect(256-w/2,6,w,70,24);x.fill();x.stroke();x.fillStyle='#3a2208';x.fillText(text,256,42);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;if(FOR.sayS.material.map)FOR.sayS.material.map.dispose();FOR.sayS.material.map=tx;FOR.sayS.material.needsUpdate=true;FOR.sayS.scale.set(6.4,1.2,1);FOR.sayS.visible=true;FOR.sayLeft=2.8;}
/* ----- 시작 / 끝 ----- */
function forestStart(){if(MG.state!=='hub'||QS.stage!==4)return;MG.state='starting';MG.ret={x:player.position.x,z:player.position.z,rot:player.rotation.y};SFX.found&&SFX.found();
  mgTransition('🌲 수상한 숲 속','도망친 장군이를 따라가 붙잡아요!',()=>{window.__mgActive=true;hubHud(false);mgBox.style.display='block';mgHint.style.display='block';MG.state='play';MG.active=FOREST;FOREST.enter(MGAPI);},null);}
function forestWin(){if(FOR.over)return;FOR.over=true;FOR.goat.g.userData.legs.forEach(l=>l.rotation.x=0);forSay('🐐 "으악! 잡혔다게!"');SFX.fanfare&&SFX.fanfare();toast('🎉 장군이를 붙잡았다!',2200);
  try{if(touchOn()){TOUCH.run=false;window.__runSync&&window.__runSync();}}catch(e){}
  /* 빛나는 현무암: 장군이가 숨어 있던 자리에서 푸르게 빛남 */
  const gt=FOR.goat,bx=gt.x+Math.sin(gt.g.rotation.y)*-1.8,bz=gt.z+Math.cos(gt.g.rotation.y)*-1.8;
  const rk=new THREE.Mesh(new THREE.DodecahedronGeometry(.6,0),new THREE.MeshStandardMaterial({color:0x2c2c34,roughness:.8,emissive:0x3a6aff,emissiveIntensity:1.2}));rk.scale.set(1.2,.65,1);rk.position.set(bx,.3,bz);rk.castShadow=true;FOR.G.add(rk);FOR.rock=rk;
  FOR.rl=new THREE.PointLight(0x7fa8ff,2.2,8);FOR.rl.position.set(bx,1.2,bz);FOR.G.add(FOR.rl);FOR.bDone=false;FOR.bT=0;
  setTimeout(()=>{forSay('🐐 "헉헉… 저기, 저 돌… 빛난다게…"');MGAPI.hint('💡 장군이 옆에서 무언가 파랗게 빛나요! 가까이 가 보세요');},900);}
function forBasaltTick(dt,t,api){if(!FOR.rock||FOR.bDone)return;FOR.bT+=dt;FOR.rock.material.emissiveIntensity=1+Math.sin(t*3)*.4;FOR.rl.intensity=1.8+Math.sin(t*3)*.6;
  if(FOR.sayLeft>0){FOR.sayLeft-=dt;if(FOR.sayLeft<=0)FOR.sayS.visible=false;}
  const p=player.position,d=Math.hypot(p.x-FOR.rock.position.x,p.z-FOR.rock.position.z);
  api.hud(`<div style="font-weight:800;color:#ffd35a;font-size:16px">🐐 장군이를 잡았다!</div><div style="font-size:14px">💠 빛나는 현무암까지 <b>${Math.round(d)}m</b></div>`);
  if(d<2.3&&!QD.open){FOR.bDone=true;SFX.found&&SFX.found();
    dialogue([{who:'narr',text:'(장군이가 숨어 있던 바위 밑에서, 현무암 하나가 푸르게 빛나고 있다. 손을 대자 따뜻한 기운이 퍼진다.)'},{who:'voice',text:'"…아가, 내 이야기를 기억해 주렴. 이 섬 곳곳에 조각조각 남겨 두었단다…"'},
      {who:'narr',text:'(빛이 사그라들고, 손바닥 위에 작은 돌 조각 하나가 남았다.)'}],()=>{QS.items.myth=(QS.items.myth||0)+1;qsave();toast('🧩 신화 조각을 얻었다! (가방에서 볼 수 있어요)',2600);setTimeout(forestLeave,900);});}}
function forestLeave(){{mgTransition('🐐 장군이를 붙잡았다!','숲 입구로 돌아가요…',()=>{try{FOREST.exit(MGAPI);}catch(e){}window.__mgBlocked=null;window.__mgFloor=undefined;window.__mgActive=false;MG.state='hub';MG.active=null;hubHud(true);mgBox.style.display='none';mgHint.style.display='none';
      /* 숲 입구, 바위 앞에 장군이와 나란히 */
      const[sx,sz]=frontSpot(GOAT_HIDE[0],GOAT_HIDE[1],2.6),fc=Math.atan2(GOAT_HIDE[0]-sx,GOAT_HIDE[1]-sz);player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc;MGAPI.setCamera({pitch:.5,dist:11});
      gj.away=false;gj.hideTag=false;gj.g.visible=true;gj.g.position.set(GOAT_HIDE[0],H(GOAT_HIDE[0],GOAT_HIDE[1]),GOAT_HIDE[1]);gj.g.rotation.y=Math.atan2(sx-GOAT_HIDE[0],sz-GOAT_HIDE[1]);renderQHud();},
    ()=>setTimeout(talkingGoat,250));}}
/* 장군이가 말을 하는 장면 → 5단계(할망에게 데려가기) */
function talkingGoat(){dialogue([{who:'narr',text:'(장군이가 숨을 몰아쉬며 풀썩 주저앉는다. 그러더니 당신을 빤히 쳐다본다.)'},{who:'goat',text:'"아이고, 다리 아프다게. 너 생각보다 빠르다게?"'},{who:'hero',text:'……?! 방금… 말한 거 너야?!'},{who:'goat',text:'"응, 나라게. 그 빛나는 돌… 저게 날 숲으로 불렀다게. 할망… 아니, 아주 오래된 할망 냄새가 났다게."'},{who:'goat',text:'"쉿! 목소리 낮추라게. 일단 배고프니까 집에 가자게. 설명은 그다음이라."'},{who:'narr',text:'(장군이는 아무 일 없다는 듯 당신 옆에 와서 선다.)'},{who:'hero',text:'(정말로 염소가 말을 했어…) 일단 할망이 걱정하시니까 같이 돌아가자.'}],
  ()=>{gj.away=false;gj.hideTag=false;gj.follow=true;gj.bond=Math.max(gj.bond,75);gj.st='follow';gj.g.visible=true;qStage(5);toast('🐐 장군이가 따라와요! 춘자 할망에게 데려가세요',3200);});}
window.__for={FOR,FOREST,forestStart,forestWin,talkingGoat};
