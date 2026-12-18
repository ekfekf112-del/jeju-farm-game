/* ===== 미니게임 : 장군이 대탈출 =====
   목표: 제한 시간 안에 울타리 틈으로 도망치려는 장군이를 붙잡는다.
   성공: 장군이에게 가까이 붙어 잡기 / 실패: 장군이가 열린 틈으로 탈출하거나 시간 초과.
   도구: E 건초 더미로 틈 막기(2개) · F 감귤 던져 시선 끌기(3개) */
const ESC_C=[0,420],ESC_H=20,ESC_TIME=75;
const ESC_GAPS=[{id:'N',x:0,z:-ESC_H,dx:0,dz:-1,w:5.4,label:'북쪽'},{id:'E',x:ESC_H,z:-6,dx:1,dz:0,w:5.4,label:'동쪽'},{id:'W',x:-ESC_H,z:9,dx:-1,dz:0,w:5.4,label:'서쪽'}];
const ESC={on:false};
registerMinigame({id:'escape',title:'장군이 대탈출',icon:'🐐',tagline:'울타리 틈으로 도망가기 전에 장군이를 잡아라!',
  unlocks:['harvest'],unlock:()=>QS.stage>=6,
  enter(api){const cx=ESC_C[0],cz=ESC_C[1],G=new THREE.Group();ESC.G=G;scene.add(G);
    const W=(x,z)=>[cx+x,cz+z];
    /* 바닥 */
    const gt=grassTex.clone();gt.repeat.set(14,14);gt.needsUpdate=true;
    const ground=new THREE.Mesh(new THREE.BoxGeometry(70,1,70),new THREE.MeshStandardMaterial({color:0x8fbf55,map:gt,roughness:1}));ground.position.set(cx,-.5,cz);ground.receiveShadow=true;G.add(ground);
    const dirt=new THREE.Mesh(new THREE.CircleGeometry(7,32),new THREE.MeshStandardMaterial({color:0xb99668,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));dirt.rotation.x=-Math.PI/2;dirt.position.set(cx+3,.02,cz+2);dirt.receiveShadow=true;G.add(dirt);
    const wd=new THREE.MeshStandardMaterial({color:0xa8723f,roughness:.9});
    /* 울타리 (틈 3곳) */
    const gapAt=(side,t)=>ESC_GAPS.some(g=>(side==='N'&&g.id==='N'||side==='S'&&g.id==='S'||side==='E'&&g.id==='E'||side==='W'&&g.id==='W')&&Math.abs(t-(g.id==='N'||g.id==='S'?g.x:g.z))<g.w/2);
    const sides=[['N',t=>[t,-ESC_H],0],['S',t=>[t,ESC_H],0],['E',t=>[ESC_H,t],1],['W',t=>[-ESC_H,t],1]];
    for(const[sd,fn,vert]of sides){for(let t=-ESC_H;t<=ESC_H+.01;t+=2){if(gapAt(sd,t))continue;const[px,pz]=fn(t);G.add(mesh(new THREE.BoxGeometry(.28,1.5,.28),wd,cx+px,.75,cz+pz,true));
      if(t<ESC_H&&!gapAt(sd,t+2)&&!gapAt(sd,t+1)){for(const y of[.55,1.15]){const r=vert?mesh(new THREE.BoxGeometry(.12,.16,2),wd,cx+px,y,cz+pz+1,true):mesh(new THREE.BoxGeometry(2,.16,.12),wd,cx+px+1,y,cz+pz,true);G.add(r);}}}}
    /* 틈 표시 */
    ESC.gaps=ESC_GAPS.map(g=>{const o={...g,open:true,prog:0,wx:cx+g.x,wz:cz+g.z};
      const flag=new THREE.Group();for(const s of[-1,1]){const px=o.dx?0:s*(g.w/2);const pz=o.dx?s*(g.w/2):0;const pole=mesh(new THREE.CylinderGeometry(.1,.12,2.3,6),wd,o.wx+px,1.15,o.wz+pz,true);G.add(pole);const fl=mesh(new THREE.BoxGeometry(.7,.4,.05),new THREE.MeshStandardMaterial({color:0xe33a2a,emissive:0x661100,emissiveIntensity:.5}),o.wx+px,2.1,o.wz+pz,true);G.add(fl);}
      o.mark=qSprite('⚠️','#ff5a3a',1.3);o.mark.position.set(o.wx,3.3,o.wz);G.add(o.mark);G.remove(o.mark);scene.add(o.mark);o.bale=new THREE.Group();
      for(let i=0;i<3;i++){const b=mesh(new THREE.CylinderGeometry(.9,.9,1.3,14),hayMat,o.wx+(o.dx?0:(i-1)*1.8),.65+(i===1?0:0),o.wz+(o.dx?(i-1)*1.8:0),true);b.rotation.set(o.dx?0:Math.PI/2,0,o.dx?Math.PI/2:0);o.bale.add(b);}
      o.bale.visible=false;G.add(o.bale);return o;});
    /* 장애물: 축사, 건초 더미, 물통, 나무 */
    ESC.obs=[];const bx=cx-7,bz=cz+3;
    {const b=new THREE.Group();b.add(mesh(new THREE.BoxGeometry(9,3,6),plankMat,0,1.5,0,true));
     const r2=new THREE.Mesh(new THREE.CylinderGeometry(1,1,9.6,28,1,true,-Math.PI/2,Math.PI),thatchMat);r2.rotation.z=Math.PI/2;r2.scale.set(2.2,1,3.6);r2.position.y=3;r2.castShadow=true;b.add(r2);
     b.position.set(bx,0,bz);G.add(b);ESC.obs.push({t:'r',x:bx,z:bz,hw:4.5,hd:3});}
    for(const[x,z]of[[cx+8,cz-10],[cx-12,cz-11],[cx+11,cz+9],[cx+1,cz+11],[cx-3,cz-4]]){const b=mesh(new THREE.CylinderGeometry(1.1,1.1,1.4,16),hayMat,x,.7,z,true);b.rotation.z=Math.PI/2*0;G.add(b);ESC.obs.push({t:'c',x,z,r:1.25});}
    {const tx=cx+13,tz=cz-2;G.add(mesh(new THREE.BoxGeometry(3.2,.8,1.1),new THREE.MeshStandardMaterial({color:0x8a5a30,roughness:.9}),tx,.4,tz,true));ESC.obs.push({t:'r',x:tx,z:tz,hw:1.7,hd:.7});}
    for(const[x,z]of[[cx-15,cz+16],[cx+16,cz+15],[cx+15,cz-15]]){G.add(mesh(new THREE.CylinderGeometry(.3,.4,2.4,8),new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:1}),x,1.2,z,true));
      const cn=mesh(new THREE.IcosahedronGeometry(2.1,2),new THREE.MeshStandardMaterial({color:0x4f9a3a,roughness:1}),x,3.6,z,true);G.add(cn);ESC.obs.push({t:'c',x,z,r:.8});}
    /* 장군이 */
    const g=makeGoat({body:0x151416,snout:0x3a3036},1.5);g.position.set(cx+4,0,cz-4);g.scale.setScalar(1);G.add(g);
    ESC.goat={g,x:cx+4,z:cz-4,vy:0,y:0,st:'roam',eatT:0,stam:6,tired:0,wob:0,hopT:2,tag:mkTag('장군이'),bub:null,tx:0,tz:0,dirx:0,dirz:1,fruit:null,sayT:3};scene.add(ESC.goat.tag);
    ESC.bub=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('💦'),transparent:true,depthTest:false}));ESC.bub.scale.set(1,1,1);ESC.bub.renderOrder=40;scene.add(ESC.bub);
    ESC.sayS=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));ESC.sayS.renderOrder=41;ESC.sayS.visible=false;scene.add(ESC.sayS);
    /* 플레이어 · 조작 */
    ESC.cx=cx;ESC.cz=cz;ESC.time=ESC_TIME;ESC.hay=2;ESC.food=3;ESC.closing=null;ESC.proj=[];ESC.elapsed=0;ESC.closed=0;ESC.thrown=0;ESC.hits=0;ESC.caught=false;ESC.over=false;ESC.on=true;
    api.setFloor(0);api.setBlocked((nx,nz)=>{if(Math.abs(nx-cx)>ESC_H-.6||Math.abs(nz-cz)>ESC_H-.6)return true;for(const o of ESC.obs){if(o.t==='c'&&Math.hypot(nx-o.x,nz-o.z)<o.r+.45)return true;if(o.t==='r'&&Math.abs(nx-o.x)<o.hw+.45&&Math.abs(nz-o.z)<o.hd+.45)return true;}return false;});
    api.placePlayer(cx-3,cz+15,Math.PI);api.setCamera({yaw:0,pitch:.85,dist:19});
    api.hint('WASD/방향키 이동 · Shift 달리기 · E 건초로 틈 막기 · F 감귤 던지기 · 장군이에게 바짝 붙으면 잡기!');
    ESC.keyfn=e=>{if(!ESC.on||ESC.over)return;const k=e.key.toLowerCase();if(k==='e')escClose();else if(k==='f')escThrow();};addEventListener('keydown',ESC.keyfn);
    ESC.sayT=1.5;escSay('🐐 "잡을 수 있으면 잡아 보라게~"',3);
  },
  update(dt,t,api){if(!ESC.on)return;const E=ESC,gt=E.goat,p=player.position;
    if(E.over)return;E.time-=dt;E.elapsed+=dt;
    /* 틈 막기 진행 */
    if(E.closing){const c=E.closing;if(Math.hypot(p.x-c.wx,p.z-c.wz)>4.6){E.closing=null;toast('틈에서 너무 멀어졌어요!',1500);}else{c.prog+=dt/.9;if(c.prog>=1){c.open=false;c.bale.visible=true;c.mark.visible=false;E.closed++;E.closing=null;SFX.found();toast(`🚧 ${c.label} 틈을 건초로 막았다! (남은 건초 ${E.hay})`,1800);}}}
    /* 장군이 AI */
    const gx=gt.x,gz=gt.z;let sp=0,dirx=0,dirz=0,ic='';
    const pdx=gx-p.x,pdz=gz-p.z,pd=Math.hypot(pdx,pdz);
    if(gt.st==='eat'){gt.eatT-=dt;ic='🍽️';if(gt.fruit){const fx=gt.fruit.x-gx,fz=gt.fruit.z-gz,fd=Math.hypot(fx,fz);if(fd>.9){sp=3.2;dirx=fx/fd;dirz=fz/fd;}}if(gt.eatT<=0){gt.st='roam';if(gt.fruitMesh){scene.remove(gt.fruitMesh);gt.fruitMesh=null;}gt.fruit=null;}}
    else{
      /* 목표: 열린 틈 중 가장 가까운 곳 */
      let tg=null,bd=1e9;for(const gp of E.gaps){if(!gp.open)continue;const d=Math.hypot(gp.wx-gx,gp.wz-gz)+Math.random()*.01;if(d<bd){bd=d;tg=gp;}}
      if(!tg){tg={wx:E.cx+3,wz:E.cz-3};}
      let tx=tg.wx-gx,tz=tg.wz-gz;const td=Math.hypot(tx,tz)||1;tx/=td;tz/=td;
      const danger=pd<9?Math.min(1,(9-pd)/9):0;
      let ax=pdx/(pd||1),az=pdz/(pd||1);
      const sgn=Math.sin(E.elapsed*.7+gt.wob)>0?1:-1;
      let dx=tx*(1-danger*.75)+ax*danger*1.7+(-az)*sgn*danger*.55,dz=tz*(1-danger*.75)+az*danger*1.7+ax*sgn*danger*.55;
      /* 장애물/울타리 회피 */
      for(const o of E.obs){const ox=gx-o.x,oz=gz-o.z;let d,nx,nz;if(o.t==='c'){d=Math.hypot(ox,oz)-o.r;nx=ox;nz=oz;}else{const qx=Math.max(-o.hw,Math.min(o.hw,ox)),qz=Math.max(-o.hd,Math.min(o.hd,oz));nx=ox-qx;nz=oz-qz;d=Math.hypot(nx,nz);}if(d<2.4){const m=Math.hypot(nx,nz)||1;const w=(2.4-d)/2.4*2.2;dx+=nx/m*w;dz+=nz/m*w;}}
      const mx=gx-E.cx,mz2=gz-E.cz,lim=ESC_H-1.6;
      const inGap=gp=>(gp.dx?Math.abs(gz-gp.wz)<gp.w/2-.3:Math.abs(gx-gp.wx)<gp.w/2-.3);
      const nearOpenGap=E.gaps.some(gp=>gp.open&&inGap(gp)&&Math.hypot(gx-gp.wx,gz-gp.wz)<6);
      if(!nearOpenGap||danger>.5){if(mx>lim)dx-=(mx-lim)*.9;if(mx<-lim)dx+=(-lim-mx)*.9;if(mz2>lim)dz-=(mz2-lim)*.9;if(mz2<-lim)dz+=(-lim-mz2)*.9;}
      const dm=Math.hypot(dx,dz)||1;dirx=dx/dm;dirz=dz/dm;
      /* 속도 / 체력 */
      if(gt.tired>0){gt.tired-=dt;sp=2.4;ic='💦';}
      else{sp=danger>.15?5.7:3.6;if(danger>.15){gt.stam-=dt;if(gt.stam<=0){gt.tired=2.6;gt.stam=6.5;toast('😮‍💨 장군이가 숨이 차서 느려졌다! 지금이 기회!',1400);}}else gt.stam=Math.min(6.5,gt.stam+dt*.8);ic=danger>.15?'💨':'';}
    }
    if(sp>0){gt.dirx=dirx;gt.dirz=dirz;const nx=gx+dirx*sp*dt,nz=gz+dirz*sp*dt;
      /* 열린 틈이면 울타리를 통과, 아니면 경계 안쪽 */
      let out=null;for(const gp of E.gaps){if(!gp.open)continue;if(gp.dx?(Math.abs(nz-gp.wz)<gp.w/2-.2&&(gp.dx>0?nx>E.cx+ESC_H+.2:nx<E.cx-ESC_H-.2)):(Math.abs(nx-gp.wx)<gp.w/2-.2&&(gp.dz>0?nz>E.cz+ESC_H+.2:nz<E.cz-ESC_H-.2)))out=gp;}
      if(out){gt.x=nx;gt.z=nz;escLose(`장군이가 ${out.label} 틈으로 탈출했다!`);return;}
      const lim=ESC_H-.5;gt.x=Math.max(E.cx-lim,Math.min(E.cx+lim,nx));gt.z=Math.max(E.cz-lim,Math.min(E.cz+lim,nz));
      /* 열린 틈 쪽으로는 경계를 넘을 수 있게 */
      for(const gp of E.gaps){if(!gp.open)continue;if(gp.dx?(Math.abs(nz-gp.wz)<gp.w/2-.2):(Math.abs(nx-gp.wx)<gp.w/2-.2)){gt.x=nx;gt.z=nz;}}
      for(const o of E.obs){const ox=gt.x-o.x,oz=gt.z-o.z;if(o.t==='c'){const d=Math.hypot(ox,oz),r=o.r+.9;if(d<r){gt.x=o.x+ox/d*r;gt.z=o.z+oz/d*r;}}else{const qx=Math.max(-o.hw,Math.min(o.hw,ox)),qz=Math.max(-o.hd,Math.min(o.hd,oz));const nx2=ox-qx,nz2=oz-qz,d=Math.hypot(nx2,nz2);if(d<.9){if(d>.001){gt.x=o.x+qx+nx2/d*.9;gt.z=o.z+qz+nz2/d*.9;}else{gt.x+=.5;}}}}
      let da=Math.atan2(dirx,dirz)-gt.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));gt.g.rotation.y+=da*Math.min(1,dt*9);}
    /* 폴짝 */
    gt.hopT-=dt;if(sp>4&&gt.hopT<=0&&gt.y<=0.01){gt.vy=3.6;gt.hopT=.9+Math.random()*1.6;}
    if(gt.vy!==0||gt.y>0){gt.vy-=16*dt;gt.y=Math.max(0,gt.y+gt.vy*dt);if(gt.y<=0&&gt.vy<0){gt.vy=0;gt.y=0;}}
    gt.g.position.set(gt.x,gt.y+(sp>0&&gt.y===0?Math.abs(Math.sin(E.elapsed*10))*.08:0),gt.z);
    gt.g.userData.legs.forEach((l,i)=>l.rotation.x=sp>0?Math.sin(E.elapsed*(sp>4?18:11)+i*1.6)*.7:0);gt.g.rotation.x+=(((gt.st==='eat')?.42:0)-gt.g.rotation.x)*Math.min(1,dt*8);
    gt.tag.position.set(gt.x,gt.y+3.3,gt.z);gt.tag.scale.set(1.9,.475,1);ESC.bub.position.set(gt.x,gt.y+4.1,gt.z);if(ic){if(gt._ic!==ic){gt._ic=ic;ESC.bub.material.map=icon(ic);ESC.bub.material.needsUpdate=true;}ESC.bub.visible=true;}else ESC.bub.visible=false;
    /* 말풍선 대사 */
    gt.sayT-=dt;if(gt.sayT<=0){gt.sayT=7+Math.random()*5;const L=gt.st==='eat'?['"음~ 감귤은 못 참는다게!"']:gt.tired>0?['"헉헉… 잠깐만 쉬자게…"']:pd<7?['"못 잡는다게~"','"여기까지 와 봐라게!"','"에헤헤, 느리다게!"']:['"문이 저기 보인다게~"','"슬슬 나갈 시간이라게."'];escSay('🐐 '+L[(Math.random()*L.length)|0],2.8);}
    if(E.sayLeft>0){E.sayLeft-=dt;if(E.sayLeft<=0)ESC.sayS.visible=false;else ESC.sayS.position.set(gt.x,gt.y+5,gt.z);}
    /* 틈 마크 */
    for(const gp of E.gaps){if(gp.open){gp.mark.visible=true;gp.mark.position.set(gp.wx,3.3+Math.abs(Math.sin(E.elapsed*3))*.3,gp.wz);}}
    /* 던진 감귤 */
    for(let i=E.proj.length-1;i>=0;i--){const q=E.proj[i];q.t+=dt;const k=Math.min(1,q.t/.55);q.m.position.set(q.sx+(q.ex-q.sx)*k,q.sy+(q.ey-q.sy)*k+Math.sin(k*Math.PI)*2.2,q.sz+(q.ez-q.sz)*k);
      if(k>=1){const d=Math.hypot(q.ex-gt.x,q.ez-gt.z);if(d<3.2&&gt.st!=='eat'){gt.st='eat';gt.eatT=3.6;gt.fruit={x:q.ex,z:q.ez};gt.fruitMesh=q.m;E.hits++;SFX.found();toast('🍊 명중! 장군이가 감귤에 정신이 팔렸다!',1600);escSay('🐐 "오! 감귤! 잠깐만 먹고!"',2.5);}else{toast('빗나갔다…',1000);scene.remove(q.m);}E.proj.splice(i,1);}}
    /* 잡기 판정 */
    if(!E.over&&pd<1.9&&Math.abs(p.y-gt.y)<1.4){escWin();return;}
    /* HUD */
    const left=Math.max(0,E.time);const bar=`<div style="height:9px;background:rgba(255,255,255,.2);border-radius:6px;overflow:hidden;margin:4px 0"><div style="width:${left/ESC_TIME*100}%;height:100%;background:${left<15?'#e5604a':'#ffd35a'}"></div></div>`;
    api.hud(`<div style="font-weight:700;color:#ffd35a">🐐 장군이 대탈출 · ⏱ ${Math.ceil(left)}초</div>${bar}<div style="font-size:13px">🚧 건초 ${E.hay}개 · 🍊 감귤 ${E.food}개 · 열린 틈 ${E.gaps.filter(g=>g.open).length}/3 · ${gt.tired>0?'<span style="color:#a9e0a0">장군이 지침!</span>':gt.st==='eat'?'<span style="color:#a9e0a0">감귤 먹는 중!</span>':pd<9?'<span style="color:#ff9a8a">장군이 도망 중</span>':'장군이 틈 노리는 중'}</div>`);
    const nearGap=E.gaps.find(g=>g.open&&Math.hypot(p.x-g.wx,p.z-g.wz)<4);api.hint(E.closing?`🚧 건초를 쌓는 중… ${Math.floor(E.closing.prog*100)}%`:nearGap&&E.hay>0?`E 를 눌러 ${nearGap.label} 틈을 건초로 막기 (남은 ${E.hay}개)`:'WASD 이동 · Shift 달리기 · E 건초로 틈 막기 · F 감귤 던지기 · 장군이에게 바짝 붙으면 잡기!');
    if(E.time<=0){escLose('시간 초과! 장군이가 느긋하게 풀을 뜯고 있다…');}
  },
  exit(api){ESC.on=false;removeEventListener('keydown',ESC.keyfn);const G=ESC.G;if(G){scene.remove(G);G.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
    for(const o of[ESC.goat&&ESC.goat.tag,ESC.bub,ESC.sayS])o&&scene.remove(o);if(ESC.gaps)for(const g of ESC.gaps)scene.remove(g.mark);for(const q of ESC.proj||[])scene.remove(q.m);if(ESC.goat&&ESC.goat.fruitMesh)scene.remove(ESC.goat.fruitMesh);ESC.G=null;}});
function escSay(text,dur){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.font='700 36px Malgun Gothic,sans-serif';x.textAlign='center';x.textBaseline='middle';const w=Math.min(500,x.measureText(text).width+44);x.fillStyle='rgba(255,252,240,.96)';x.strokeStyle='#5a3a1a';x.lineWidth=4;x.beginPath();x.roundRect(256-w/2,6,w,70,24);x.fill();x.stroke();x.fillStyle='#3a2208';x.fillText(text,256,42);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;ESC.sayS.material.map=t;ESC.sayS.material.needsUpdate=true;ESC.sayS.scale.set(6.4,1.2,1);ESC.sayS.visible=true;ESC.sayLeft=dur;}
function escClose(){const E=ESC;if(E.closing||E.over)return;const p=player.position;const g=E.gaps.find(g=>g.open&&Math.hypot(p.x-g.wx,p.z-g.wz)<4);if(!g){toast('열린 틈 가까이에서 E를 눌러요!',1400);return;}if(E.hay<=0){toast('건초 더미가 없어요!',1400);return;}E.hay--;E.closing=g;g.prog=0;SFX.talk();}
function escThrow(){const E=ESC;if(E.over)return;if(E.food<=0){toast('감귤이 없어요!',1200);return;}const gt=E.goat,p=player.position;const d=Math.hypot(gt.x-p.x,gt.z-p.z);if(d>17){toast('장군이가 너무 멀어요! (17m 안에서)',1200);return;}
  E.food--;E.thrown++;const m=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshStandardMaterial({color:0xff8c12,roughness:.5,emissive:0x6a2a00,emissiveIntensity:.3}));scene.add(m);
  const lead=gt.tired>0||gt.st==='eat'?0:.5;E.proj.push({m,t:0,sx:p.x,sy:p.y+1.4,sz:p.z,ex:gt.x+(gt.dirx||0)*5.2*lead*1.2,ey:.3,ez:gt.z+(gt.dirz||0)*5.2*lead*1.2});SFX.talk();}
function escWin(){const E=ESC;if(E.over)return;E.over=true;const left=Math.ceil(E.time),bonus=Math.max(0,left);
  E.goat.g.userData.legs.forEach(l=>l.rotation.x=0);escSay('🐐 "으악! 잡혔다게!"',2.5);
  const coins=120+bonus*2+(E.closed===0?40:0),xp=60+Math.floor(bonus/3);
  setTimeout(()=>mgFinish({win:true,score:left,coins,xp,feed:3,bond:8,items:left>=35?{golden:1}:{},summary:`장군이를 붙잡았다! 남은 시간 ${left}초`,stats:[`⏱ 걸린 시간 ${Math.round(ESC_TIME-E.time)}초`,`🚧 막은 틈 ${E.closed}곳 · 🍊 던진 감귤 ${E.thrown}개 (명중 ${E.hits})`,left>=35?'🌟 빠른 클리어 보너스: 황금 감귤!':'🌟 35초 이상 남기면 황금 감귤 보너스!']}),900);}
function escLose(msg){const E=ESC;if(E.over)return;E.over=true;escSay('🐐 "바이바이~ 다음에 보자게!"',2.5);
  setTimeout(()=>mgFinish({win:false,coins:15,xp:20,summary:msg,stats:[`⏱ 버틴 시간 ${Math.round(ESC_TIME-Math.max(0,E.time))}초`,`🚧 막은 틈 ${E.closed}곳 · 🍊 던진 감귤 ${E.thrown}개`,'💡 팁: 건초는 2개뿐! 마지막 틈 앞에서 기다리며 감귤로 시선을 끌어 보세요.']}),900);}
registerMinigame({id:'harvest',title:'감귤 수확 챌린지',icon:'🍊',tagline:'준비 중',unlock:()=>QS.mg.escape&&QS.mg.escape.wins>0,enter(api){api.finish({win:false,summary:'아직 준비 중인 미니게임이에요.'});},update(){}});

window.__esc=ESC;
