/* =====================================================================
   제2장 미니게임 · 할아버지 감귤나무 감귤 받기 (8단계)
   - 나무 곁에서 「🌳 흔들기」 → 감귤이 떨어짐 (바닥의 노란 원 = 떨어질 자리)
   - 떨어지는 감귤 밑으로 가면 바구니에 쏙! 땅에 떨어진 감귤도 지나가면 주워 담음
   - 12개를 모으면 마지막에 황금 감귤이 떨어짐 → 받으면 끝 (실패 없음)
   ===================================================================== */
const ORC_C=[-420,0],ORC_R=11,ORC_GOAL=12;
const ORC={on:false};
const ORCH={id:'orchard',title:'감귤 받기',icon:'🍊',
  enter(api){const cx=ORC_C[0],cz=ORC_C[1],G=new THREE.Group();ORC.G=G;scene.add(G);
    const gt=grassTex.clone();gt.repeat.set(10,10);gt.needsUpdate=true;
    const ground=new THREE.Mesh(new THREE.BoxGeometry(70,1,70),new THREE.MeshStandardMaterial({color:0x8fc25a,map:gt,roughness:1}));ground.position.set(cx,-.5,cz);ground.receiveShadow=true;G.add(ground);
    /* 돌담 둘레 + 바깥 감귤나무들 */
    const stoneM=new THREE.MeshStandardMaterial({color:0x3a3a40,roughness:.95});
    for(let i=0;i<44;i++){const a=i/44*Math.PI*2,r=ORC_R+.8;const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.55,0),stoneM);s.position.set(cx+Math.cos(a)*r,.4,cz+Math.sin(a)*r);s.rotation.set(i,i*2,0);s.castShadow=true;G.add(s);}
    for(let i=0;i<12;i++){const a=(i+.5)/12*Math.PI*2,t=makeOldTree();t.scale.setScalar(.7);t.position.set(cx+Math.cos(a)*(ORC_R+5),0,cz+Math.sin(a)*(ORC_R+5));G.add(t);}
    const big=makeOldTree();big.scale.setScalar(1.35);big.position.set(cx,0,cz);G.add(big);ORC.tree=big;
    /* 바구니 (주인공이 들고 다님) */
    const bas=new THREE.Group(),bm=new THREE.MeshStandardMaterial({color:0xb5874a,roughness:.9});const bb=new THREE.Mesh(new THREE.CylinderGeometry(.42,.3,.38,14,1,true),bm);bb.material.side=THREE.DoubleSide;bas.add(bb);
    const bh=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,6,18,Math.PI),bm);bh.position.y=.18;bas.add(bh);ORC.basket=bas;scene.add(bas);
    ORC.fr=[];ORC.marks=[];ORC.n=0;ORC.gold=false;ORC.goldDone=false;ORC.shakeCd=0;ORC.t=0;ORC.over=false;ORC.on=true;ORC.cx=cx;ORC.cz=cz;ORC.wob=0;ORC.tip=0;
    api.setFloor(0);api.setBlocked((nx,nz)=>Math.hypot(nx-cx,nz-cz)>ORC_R-.3||Math.hypot(nx-cx,nz-cz)<1.4);
    api.placePlayer(cx,cz+6,Math.PI);api.setCamera({yaw:0,pitch:.95,dist:touchOn()?18:20});
    orcBtn.style.display='flex';orcUpd();},
  update(dt,t,api){if(!ORC.on)return;ORC.t+=dt;const p=player.position,cx=ORC.cx,cz=ORC.cz;
    ORC.basket.position.set(p.x+Math.sin(player.rotation.y)*.55,p.y+1.05,p.z+Math.cos(player.rotation.y)*.55);ORC.basket.rotation.y=player.rotation.y;
    ORC.shakeCd-=dt;if(ORC.wob>0){ORC.wob-=dt;ORC.tree.rotation.z=Math.sin(t*38)*.05*ORC.wob;ORC.tree.rotation.x=Math.cos(t*31)*.03*ORC.wob;}else{ORC.tree.rotation.z=0;ORC.tree.rotation.x=0;}
    const nearTree=Math.hypot(p.x-cx,p.z-cz)<3.4;orcBtn.classList.toggle('ready',nearTree&&ORC.shakeCd<=0&&!ORC.over);
    /* 감귤 움직임 */
    for(let i=ORC.fr.length-1;i>=0;i--){const f=ORC.fr[i];
      if(f.wait>0){f.wait-=dt;continue;}
      if(f.st==='fall'){f.vy-=14*dt;f.y+=f.vy*dt;f.m.position.set(f.x,f.y,f.z);f.mk.material.opacity=.35+.5*(1-f.y/6);
        if(f.y<2.1&&f.y>.2&&Math.hypot(p.x-f.x,p.z-f.z)<1.35){orcGot(f,i,true);continue;}
        if(f.y<=.18){f.y=.18;f.st='ground';f.life=6;f.m.position.y=.18;scene.remove(f.mk);}}
      else if(f.st==='ground'){if(f.gold){f.wt=(f.wt||0)+dt;if(f.wt>9){const k=Math.min(1,dt*2.5);f.x+=(p.x-f.x)*k;f.z+=(p.z-f.z)*k;f.m.position.set(f.x,.4+Math.abs(Math.sin(t*6))*.3,f.z);}/* 9초 넘게 못 주우면 스스로 굴러옴 → 반드시 끝남 */}else f.life-=dt;/* 황금 감귤은 주울 때까지 사라지지 않음 */f.m.visible=f.life>1.5||Math.sin(t*20)>0;if(Math.hypot(p.x-f.x,p.z-f.z)<1.1){orcGot(f,i,false);continue;}if(f.life<=0){scene.remove(f.m);ORC.fr.splice(i,1);}}}
    if(ORC.goldM){ORC.goldM.rotation.y+=dt*3;}
    ORC.tip-=dt;if(ORC.tip<=0){ORC.tip=1;const falling=ORC.fr.length>0;
      api.hint(ORC.over?'🎉 황금 감귤을 받았다!':ORC.gold?'✨ 반짝이는 황금 감귤에 다가가면 끝! (사라지지 않아요)':!falling?(nearTree?'「🌳 흔들기」를 눌러 나무를 흔들어요!':'가운데 큰 나무 곁으로 가서 「🌳 흔들기」를 눌러요'):'🟡 노란 원 = 감귤이 떨어질 곳! 그 위에 서 있으면 바구니에 쏙!');}
    api.hud(`<div style="font-weight:800;color:#ffd35a;font-size:16px">🍊 할아버지 감귤나무 수확</div><div style="font-size:15px">🧺 바구니 <b style="color:#ffe08a;font-size:18px">${Math.min(ORC.n,ORC_GOAL)}</b> / ${ORC_GOAL}${ORC.n>=ORC_GOAL?` · <span style="color:#ffd35a">✨ 황금 감귤까지 ${ORC.goldM?Math.round(Math.hypot(p.x-ORC.goldM.position.x,p.z-ORC.goldM.position.z)):0}m</span>`:''}</div>`);},
  exit(){ORC.on=false;orcBtn.style.display='none';for(const f of ORC.fr){scene.remove(f.m);if(f.mk)scene.remove(f.mk);}ORC.fr=[];if(ORC.basket)scene.remove(ORC.basket);if(ORC.G)scene.remove(ORC.G);ORC.G=null;ORC.goldM=null;}};
/* 흔들기 버튼 */
const orcBtn=el('div','position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:27;display:none;pointer-events:none');
orcBtn.id='orcBtn';orcBtn.innerHTML='<button id="orcB" style="pointer-events:auto;min-width:150px;min-height:62px;padding:8px 20px;border-radius:20px;border:3px solid #e09b1a;background:#fff3cf;color:#3a2410;font:800 19px Malgun Gothic,sans-serif;box-shadow:0 4px 0 #a86a1a;touch-action:manipulation">🌳 흔들기</button>';
{const st=document.createElement('style');st.textContent=`#orcB{opacity:.5}.ready #orcB{opacity:1;animation:orcP 1s ease-in-out infinite}@keyframes orcP{50%{transform:scale(1.08)}}html.port #orcBw{}`;document.head.appendChild(st);}
orcBtn.querySelector('#orcB').onclick=()=>orcShake();
addEventListener('keydown',e=>{if(ORC.on&&(e.key==='e'||e.key==='E'||e.key===' ')&&!e.repeat){orcShake();}});
function orcUpd(){}
function orcShake(){if(!ORC.on||ORC.over)return;const p=player.position;if(Math.hypot(p.x-ORC.cx,p.z-ORC.cz)>3.4){toast('🌳 가운데 큰 나무 곁으로 가세요',1400);return;}if(ORC.shakeCd>0)return;
  ORC.shakeCd=1.6;ORC.wob=1;SFX.found&&SFX.found();
  if(ORC.gold){toast('✨ 반짝이는 황금 감귤을 주우러 가요!',1500);return;}const want=5;for(let k=0;k<want;k++)orcDrop(false,k*.35+Math.random()*.25);
  }
function orcDrop(gold,wait){const a=Math.random()*Math.PI*2,r=2.6+Math.random()*(gold?3:5.5),x=ORC.cx+Math.cos(a)*r,z=ORC.cz+Math.sin(a)*r;
  const m=new THREE.Mesh(new THREE.SphereGeometry(gold?.32:.22,14,10),new THREE.MeshStandardMaterial({color:gold?0xffd23a:0xff9a1c,roughness:.4,emissive:gold?0xffaa00:0x552200,emissiveIntensity:gold?.9:.2,metalness:gold?.4:0}));m.position.set(x,6,z);m.castShadow=true;scene.add(m);
  const mk=new THREE.Mesh(new THREE.RingGeometry(.75,1.05,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:gold?0xffe14a:0xffd35a,transparent:true,opacity:.4,depthWrite:false,fog:false}));mk.position.set(x,.05,z);scene.add(mk);
  ORC.fr.push({m,mk,x,z,y:6,vy:0,st:'fall',wait,gold});if(gold)ORC.goldM=m;}
function orcGot(f,i,air){scene.remove(f.m);if(f.mk)scene.remove(f.mk);ORC.fr.splice(i,1);
  if(f.gold){ORC.over=true;SFX.fanfare&&SFX.fanfare();toast('✨ 황금 감귤을 받았다!',2200);QS.items.golden=(QS.items.golden||0)+1;qsave();setTimeout(orcDoneCard,900);return;}
  ORC.n++;SFX.coin?SFX.coin():(SFX.accept&&SFX.accept());if(air&&ORC.n%3===0)toast('🍊 나이스 캐치!',800);
  if(ORC.n>=ORC_GOAL&&!ORC.gold){ORC.gold=true;ORC.wob=1;orcDrop(true,1);toast('🧺 바구니가 가득! ✨ 황금 감귤이 떨어진다!',2400);}}
function orchardStart(){if(MG.state!=='hub'||!orActive()||QS.ch2s!==2)return;MG.state='starting';SFX.found&&SFX.found();
  dialogue([{who:'samchon',text:'자, 바구니 받아! 나무를 흔들면 감귤이 떨어진다. 바닥에 노란 원이 생기는 곳으로 떨어지니까, 그 위에서 받으라게.'},{who:'samchon',text:'감귤 12개를 모으면… 글쎄, 뭔가 특별한 게 떨어질지도 모르지.'}],
    ()=>mgTransition('🍊 할아버지 감귤나무','나무를 흔들고 떨어지는 감귤을 받아요!',()=>{window.__mgActive=true;hubHud(false);mgBox.style.display='block';mgHint.style.display='block';MG.state='play';MG.active=ORCH;ORCH.enter(MGAPI);},null));
  setTimeout(()=>{if(MG.state==='starting'&&!QD.open&&!window.__mgActive)MG.state='hub';},15000);}
/* 완료 화면: 버튼을 누르거나 6초가 지나면 저절로 밖으로 */
function orcDoneCard(){const m=el('div','position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(20,10,0,.55)');
  m.innerHTML='<div style="background:#fff3cf;border:4px solid #e09b1a;border-radius:22px;padding:16px 26px;text-align:center;color:#3a2410;font:16px/1.6 Malgun Gothic,sans-serif"><div style="font-size:26px;font-weight:800;color:#d2302a">🎉 수확 완료!</div>🧺 감귤 12개 · ✨ 황금 감귤을 얻었어요<br><button id="orcOut" style="margin-top:10px;min-height:50px;padding:8px 26px;border:0;border-radius:16px;background:#e0641a;color:#fff;font:800 17px Malgun Gothic,sans-serif;cursor:pointer">🚪 밖으로 나가 삼촌 만나기</button></div>';
  document.body.appendChild(m);let done=false;const go=()=>{if(done)return;done=true;m.remove();orcWin();};m.querySelector('#orcOut').onclick=go;setTimeout(go,6000);}
function orcWin(){if(MG.active!==ORCH)return;mgTransition('🍊 수확 완료!','감귤밭 삼촌에게 돌아가요…',()=>{try{ORCH.exit(MGAPI);}catch(e){}hubBack();
    const[sx,sz]=openSpot(OR.P[0]+1.7,OR.P[1]+1.7,.5),fc=Math.atan2(OR.P[0]-sx,OR.P[1]-sz);player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;_orAutoIn=true;
    QS.ch2s=4;qsave();renderQHud();},()=>setTimeout(orReveal,250));}
window.__orc={ORC,ORCH,orchardStart,orcShake,orcWin};
