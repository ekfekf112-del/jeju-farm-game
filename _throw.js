/* =====================================================================
   던지기 공통 부품 (13단계) — 5장 현무암 수호자, 7장 백록이 함께 씀
   twStart({center:[x,z],inside(x,z),floor(z),kind:'rock'|'flower',max,ammo,target()->{x,y,z,dbl}|null,hit(dm)}) → 매 프레임 twTick(dt,t) → twStop()
   바닥의 덩어리를 밟으면 +3, twThrow() 로 던지면 자동으로 날아감 (기본 5, 약점일 때 10)
   ===================================================================== */
const TW={on:false,ch:[],sh:[],am:0};
function twMesh(kind,big){const g=new THREE.Group(),fl=kind==='flower',L=big?[[0,0,0,.34]]:[[-.18,.2,0,.27],[.2,.18,.1,.24],[0,.42,-.05,.22]];
  for(const[x,y,z,r]of L){if(fl){for(let i=0;i<5;i++){const a=i*1.2566,o=new THREE.Mesh(new THREE.SphereGeometry(r*.5,10,8),new THREE.MeshStandardMaterial({color:0xffdf2a,emissive:0xffb800,emissiveIntensity:big?.9:.55,roughness:.6}));o.position.set(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,z);g.add(o);}const c=new THREE.Mesh(new THREE.SphereGeometry(r*.32,8,6),new THREE.MeshBasicMaterial({color:0xfff7d0,fog:false}));c.position.set(x,y,z+r*.3);g.add(c);}
    else{const o=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),new THREE.MeshStandardMaterial({color:0x8a8496,emissive:0x7fd8ff,emissiveIntensity:big?.8:.4,roughness:.6,flatShading:true}));o.position.set(x,y,z);g.add(o);}}
  return g;}
function twStart(o){twStop();TW.o=o;TW.on=true;TW.am=o.ammo||6;TW.t=0;TW.cd=0;for(let i=0;i<4;i++)twSpawn();}
function twSpawn(){const o=TW.o,[cx,cz]=o.center;for(let k=0;k<24;k++){const a=Math.random()*6.283,r=3+Math.random()*(o.r-4),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(!o.inside(x,z)||TW.ch.some(q=>Math.hypot(x-q.x,z-q.z)<3)||(Math.hypot(x-player.position.x,z-player.position.z)<2.5&&k<20))continue;
  const g=twMesh(o.kind);const h=new THREE.Mesh(new THREE.RingGeometry(.6,.82,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:o.kind==='flower'?0xfff08a:0x9fe8ff,transparent:true,opacity:.85,depthWrite:false,fog:false}));h.position.y=.09;g.add(h);g.position.set(x,o.floor?o.floor(z):0,z);scene.add(g);TW.ch.push({g,x,z});return;}}
function twTick(dt,t){if(!TW.on)return;const o=TW.o,p=player.position,nm=o.kind==='flower'?'🌼 빛나는 유채꽃':'🪨 현무암';
  for(const c of TW.ch.slice()){c.g.rotation.y+=dt;if(Math.hypot(p.x-c.x,p.z-c.z)<1.45){scene.remove(c.g);TW.ch.splice(TW.ch.indexOf(c),1);TW.am=Math.min(30,TW.am+3);SFX.found();toast(`${nm} +3 (${TW.am}개)`,900);}}
  TW.t-=dt;if(TW.t<=0){TW.t=1.1;if(TW.ch.length<(o.max||7))twSpawn();}
  const q=o.target();for(const s of TW.sh.slice()){s.l-=dt;let d=9;if(q){const dx=q.x-s.m.position.x,dy=q.y-s.m.position.y,dz=q.z-s.m.position.z;d=Math.hypot(dx,dy,dz)||1;const v=Math.min(1,26*dt/d);s.m.position.x+=dx*v;s.m.position.y+=dy*v;s.m.position.z+=dz*v;}s.m.rotation.x+=dt*14;
    if(!q||d<1.7||s.l<=0){scene.remove(s.m);TW.sh.splice(TW.sh.indexOf(s),1);if(q&&s.l>0){const dm=q.dbl?10:5;baPop('-'+dm,q.x,q.z,q.dbl,q.y+2.2);SFX.ding();o.hit(dm);if(!TW.on)return;}}}}
function twThrow(){if(!TW.on||QD.open||TW.cd>performance.now())return;const q=TW.o.target();if(!q)return;if(!TW.am){toast(TW.o.kind==='flower'?'🌼 꽃이 없어요! 바닥에서 빛나는 유채꽃을 주워요':'🪨 돌이 없어요! 바닥에서 빛나는 현무암을 주워요',1300);TW.cd=performance.now()+500;return;}
  TW.cd=performance.now()+260;TW.am--;const p=player.position;window.__v.facing=Math.atan2(q.x-p.x,q.z-p.z);const m=twMesh(TW.o.kind,true);m.position.set(p.x,p.y+1.6,p.z);scene.add(m);TW.sh.push({m,l:2.5});SFX.talk();}
function twStop(){for(const c of TW.ch)scene.remove(c.g);for(const s of TW.sh)scene.remove(s.m);TW.ch=[];TW.sh=[];TW.on=false;}
function twNear(){const p=player.position;return TW.ch.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];}
const hpBar=(name,hp)=>`<div style="font-weight:800;color:#ffd35a;font-size:15px">${name} <span style="color:#fff">${Math.max(0,hp)}</span></div><div style="height:12px;width:190px;max-width:100%;margin:2px auto;border:2px solid #fff;border-radius:8px;background:#3a1020;overflow:hidden;box-sizing:border-box"><div style="height:100%;width:${Math.max(0,hp)}%;background:linear-gradient(90deg,#ff4a6a,#ffb03a)"></div></div>`;
renderer.domElement.addEventListener('pointerdown',()=>{if(TW.on)twThrow();});
window.__tw={TW,twThrow,twNear};
