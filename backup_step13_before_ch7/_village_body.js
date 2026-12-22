/* ================= 제주 마을 v2 : 걸어 들어가는 3D 공간 ================= */
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const R=rng(2025);
const SEA=-3;
const r01=()=>R();
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=8;return t;}
/* ----- 바람 흔들림 셰이더 ----- */
const terrainU={uSnow:{value:0},uTint:{value:new THREE.Color(1,1,1)}};
const swayT={value:0},windU={value:1},swayMats=[];
function sway(mat,h,amp){mat.userData.base=mat.color.clone();swayMats.push(mat);mat.onBeforeCompile=sh=>{sh.uniforms.uT=swayT;sh.uniforms.uWind=windU;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform float uWind;').replace('#include <begin_vertex>',`#include <begin_vertex>
  float sf=clamp(position.y/${h.toFixed(2)},0.,1.);sf*=sf;
  vec3 ip=vec3(0.);
  #ifdef USE_INSTANCING
  ip=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);
  #endif
  transformed.x+=sin(uT*1.7+ip.x*.35+ip.z*.21)*${amp.toFixed(2)}*sf*uWind;
  transformed.z+=cos(uT*1.3+ip.z*.31+ip.x*.17)*${(amp*.6).toFixed(2)}*sf*uWind;`);};
  mat.customProgramCacheKey=()=>'sway'+h+'_'+amp;return mat;}

/* ----- 텍스처 (직접 그림) ----- */
function noiseDots(x,w,h,n,cols,rmin,rmax){for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.beginPath();x.arc(r01()*w,r01()*h,rmin+r01()*(rmax-rmin),0,7);x.fill();}}
const rockTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#2f2e31';x.fillRect(0,0,w,h);
  noiseDots(x,w,h,260,['rgba(70,68,72,.35)','rgba(20,19,22,.35)','rgba(95,92,96,.25)'],6,22);
  for(let i=0;i<420;i++){const px=r01()*w,py=r01()*h,r=1+r01()*3.2;x.fillStyle='#0d0c0e';x.beginPath();x.arc(px,py,r,0,7);x.fill();x.strokeStyle='rgba(150,148,150,.35)';x.lineWidth=.8;x.beginPath();x.arc(px+.6,py+.6,r+.4,.2,2.4);x.stroke();}   // 기공(구멍)
  for(let i=0;i<90;i++){x.fillStyle=r01()<.6?'rgba(170,180,140,.22)':'rgba(210,205,190,.2)';x.beginPath();x.ellipse(r01()*w,r01()*h,6+r01()*14,3+r01()*7,r01()*3,0,7);x.fill();} // 지의류
  noiseDots(x,w,h,500,['rgba(255,255,255,.08)','rgba(0,0,0,.12)'],.5,1.4);});
const rockBump=ctex(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);noiseDots(x,w,h,200,['#9a9a9a','#6a6a6a'],6,20);for(let i=0;i<420;i++){x.fillStyle='#000';x.beginPath();x.arc(r01()*w,r01()*h,1+r01()*3.2,0,7);x.fill();}});
rockTex.repeat.set(1,1);
const cobbleTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#3a3836';x.fillRect(0,0,w,h);
  for(let i=0;i<130;i++){const px=r01()*w,py=r01()*h,rx=22+r01()*22,ry=16+r01()*15,rot=r01()*3,l=44+r01()*20;
    for(const ox of[-w,0,w])for(const oy of[-h,0,h]){x.save();x.translate(px+ox,py+oy);x.rotate(rot);x.beginPath();x.ellipse(0,0,rx,ry,0,0,7);x.fillStyle=`hsl(${240+r01()*30},${3+r01()*4}%,${l}%)`;x.fill();x.lineWidth=3.5;x.strokeStyle='#1c1b1a';x.stroke();
      for(let k=0;k<9;k++){x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc((r01()-.5)*rx,(r01()-.5)*ry,.8+r01()*1.6,0,7);x.fill();}x.restore();}}
  for(let i=0;i<700;i++){x.fillStyle=`rgba(${r01()<.5?'255,255,255':'0,0,0'},.05)`;x.fillRect(r01()*w,r01()*h,2+r01()*3,2);}
  for(let i=0;i<40;i++){x.fillStyle='rgba(90,130,60,.5)';x.beginPath();x.ellipse(r01()*w,r01()*h,5+r01()*8,2+r01()*3,0,0,7);x.fill();}});  // 틈새 이끼
const thatchTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#b98c4a';x.fillRect(0,0,w,h);
  const cols=['#d9b46a','#a67c3c','#e6c887','#8f6a30','#c79a50'];
  for(let i=0;i<5000;i++){x.strokeStyle=cols[i%5];x.lineWidth=1+r01()*1.6;x.beginPath();const px=r01()*w,py=r01()*h,l=18+r01()*50;x.moveTo(px,py);x.lineTo(px+(r01()-.5)*6,py+l);x.stroke();}
  x.lineCap='round';for(let k=-h;k<w;k+=64){for(const[a,b,c,d]of[[k,0,k+h,h],[k,h,k+h,0]]){x.strokeStyle='#6e4f22';x.lineWidth=5;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.strokeStyle='#d2a860';x.lineWidth=1.6;x.beginPath();x.moveTo(a-1,b-1);x.lineTo(c-1,d-1);x.stroke();}}},[5,3]);
const latticeTex=ctex(128,128,(x,w,h)=>{x.fillStyle='#f0e4c4';x.fillRect(0,0,w,h);x.strokeStyle='#7a5230';x.lineWidth=5;for(let i=0;i<=w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}x.lineWidth=10;x.strokeRect(0,0,w,h);});
const plankTex=ctex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(${28+r01()*6},${40+r01()*10}%,${40+r01()*10}%)`;x.fillRect(0,i*32,w,32);x.strokeStyle='rgba(60,30,10,.5)';x.lineWidth=2;x.strokeRect(0,i*32,w,32);for(let k=0;k<12;k++){x.strokeStyle='rgba(70,40,15,.25)';x.beginPath();x.moveTo(r01()*w,i*32+r01()*32);x.lineTo(r01()*w,i*32+r01()*32);x.stroke();}}},[2,2]);
const grassTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#f4f4f0';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.strokeStyle=['#d6e4b8','#ffffff','#c9d8a8','#e8e0c0'][i%4];x.globalAlpha=.5;x.lineWidth=1;x.beginPath();const px=r01()*w,py=r01()*h;x.moveTo(px,py);x.lineTo(px+(r01()-.5)*6,py-3-r01()*7);x.stroke();}x.globalAlpha=1;noiseDots(x,w,h,160,['rgba(120,100,70,.12)'],1,3);},[90,90]);
const skyTex=ctex(8,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f7fdc');g.addColorStop(.5,'#7ab8ee');g.addColorStop(.85,'#d6ebf7');g.addColorStop(1,'#eaf4f4');x.fillStyle=g;x.fillRect(0,0,w,h);});
const cloudTex=ctex(256,128,(x,w,h)=>{for(let i=0;i<14;i++){const px=40+r01()*176,py=50+r01()*40,r=22+r01()*26,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}});

/* ----- 하늘 / 빛 ----- */
scene.background=new THREE.Color(0xbfe0f5);scene.fog=new THREE.Fog(0xcfe5f0,150,580);
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(650,24,16),new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false}));skyDome.renderOrder=-10;scene.add(skyDome);
const clouds=[];for(let i=0;i<22;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,fog:false,opacity:.95,depthWrite:false}));const a=R()*Math.PI*2,d=320+R()*200;s.position.set(Math.cos(a)*d,90+R()*90,Math.sin(a)*d);s.scale.set(150+R()*120,60+R()*40,1);scene.add(s);clouds.push(s);}
const sun=new THREE.DirectionalLight(0xfff0d2,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:260});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x6f7f48,.85);scene.add(hemi);

/* ----- 지형 ----- */
const FLAT=[[0,0,11],[-17,-5,8],[-1,-21,8],[11,-17,8],[23,15,13],[32,-14,16],[38,-32,7],[26,-33,10]];
function flatW(x,z){let w=0;for(const[a,b,r]of FLAT)w=Math.max(w,1-sm(r,r+8,Math.hypot(x-a,z-b)));return w;}
function H(x,z){const r=Math.hypot(x,z);
  const und=1.5*Math.sin(x*.075+1)*Math.cos(z*.065)+.8*Math.sin(x*.18+z*.14)+.4*Math.cos(z*.22-x*.1);
  let h=und*(1-flatW(x,z))*(.5+.5*sm(8,30,r));
  h+=sm(36,100,r)*(9+6*Math.sin(x*.05)+5*Math.cos(z*.04))*(1-sm(70,100,x));
  h+=38*Math.exp(-((x+10)**2+(z+135)**2)/3400)*sm(30,70,r);
  h+=16*Math.exp(-((x+95)**2+(z+40)**2)/2500)*sm(30,70,r);
  h-=sm(85,140,x)*20;return h;}
{const G=new THREE.PlaneGeometry(340,340,230,230);G.rotateX(-Math.PI/2);const p=G.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=H(x,z),r=Math.hypot(x,z);p.setY(i,h);
  const n=Math.sin(x*.31)*Math.cos(z*.27)*.04+Math.sin(x*.09+z*.11)*.06;
  c.setRGB(.30+n,.50+n,.13);
  c.lerp(new THREE.Color(.48,.58,.18),sm(.45,.9,Math.sin(x*.07)*Math.cos(z*.06)+.3)*.4);
  c.lerp(new THREE.Color(.26,.44,.15),sm(40,95,r)*.8);
  if(h>16)c.lerp(new THREE.Color(.5,.47,.38),sm(16,30,h));
  if(h<SEA+1.4)c.set(.88,.8,.6);
  col.set([c.r,c.g,c.b],i*3);}
 G.setAttribute('color',new THREE.BufferAttribute(col,3));G.computeVertexNormals();
 const tm=new THREE.MeshStandardMaterial({vertexColors:true,map:grassTex,roughness:1});tm.onBeforeCompile=sh=>{sh.uniforms.uSnow=terrainU.uSnow;sh.uniforms.uTint=terrainU.uTint;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSnow;uniform vec3 uTint;').replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=uTint;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),uSnow*.88);');};const t=new THREE.Mesh(G,tm);t.receiveShadow=true;scene.add(t);}
const sea=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x2a9bd6,roughness:.18,metalness:.15}));sea.position.y=SEA;scene.add(sea);
{const g=new THREE.Group();const rock=new THREE.MeshStandardMaterial({color:0x8c7d66,roughness:1,flatShading:true});
 g.add(new THREE.Mesh(new THREE.CylinderGeometry(26,62,40,28,3),rock));const top=new THREE.Mesh(new THREE.CylinderGeometry(27,27,3,28),new THREE.MeshStandardMaterial({color:0x5f9a3a,roughness:1}));top.position.y=21;g.add(top);
 g.position.set(260,SEA+18,-110);g.scale.set(1.6,1,1);scene.add(g);}

/* ----- 충돌 / 도우미 ----- */
const solids=[],rects=[],houses=[],pathSamples=[];
function pathNear(x,z,d){for(const s of pathSamples)if(Math.hypot(x-s[0],z-s[1])<d+s[2])return true;return false;}
function houseAt(px,pz){for(const h of houses){const dx=px-h.x,dz=pz-h.z,c=Math.cos(h.rot),sn=Math.sin(h.rot);const lx=(c*dx-sn*dz)/h.s,lz=(sn*dx+c*dz)/h.s;if(Math.abs(lx)<(h.hw||3.5)&&Math.abs(lz)<(h.hd||2.0))return h;}return null;}
const LOWOBS=[];   // 낮은 장애물: 점프 중이면 넘을 수 있음
function blocked(nx,nz){
  if(window.__mgBlocked)return window.__mgBlocked(nx,nz);
  for(const o of LOWOBS)if(jy<o.h-.1&&Math.abs(nx-o.x)<o.hw+.35&&Math.abs(nz-o.z)<o.hd+.35)return true;
  for(const r of rects){const dx=nx-r.x,dz=nz-r.z,c=Math.cos(r.rot),s=Math.sin(r.rot);const lx=c*dx-s*dz,lz=s*dx+c*dz;if(Math.abs(lx)<r.hw+.3&&Math.abs(lz)<r.hd+.3)return true;}
  for(const s of solids)if(Math.hypot(nx-s.x,nz-s.z)<s.r+.35)return true;
  return H(nx,nz)<SEA+.6||Math.hypot(nx,nz)>115;}

/* ----- 재질 ----- */
const rockMat=new THREE.MeshStandardMaterial({map:rockTex,bumpMap:rockBump,bumpScale:2.2,roughness:.95,flatShading:false});
const wallStone=new THREE.MeshStandardMaterial({map:ctex(256,128,(x,w,h)=>{x.fillStyle='#2b2a2c';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<6;c++){const px=c*44+(r%2)*22+r01()*5,py=r*33+r01()*3;x.fillStyle=`hsl(260,4%,${20+r01()*14}%)`;x.beginPath();x.roundRect(px,py,41,30,9);x.fill();}noiseDots(x,w,h,200,['#0d0c0e'],.8,2);noiseDots(x,w,h,120,['rgba(160,180,120,.25)'],2,5);},[3,1]),roughness:1});
const thatchMat=new THREE.MeshStandardMaterial({map:thatchTex,roughness:1,side:THREE.DoubleSide}),woodMat=new THREE.MeshStandardMaterial({color:0x7a4f2b,roughness:.85}),plankMat=new THREE.MeshStandardMaterial({map:plankTex,roughness:.8});
const cobbleMat=new THREE.MeshStandardMaterial({map:cobbleTex,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide});

/* ----- 초가집: 안으로 들어갈 수 있음 ----- */
function house(x,z,rot,s=1.15){const g=new THREE.Group(),c=Math.cos(rot),sn=Math.sin(rot);
  const W=(lx,lz)=>[x+(c*lx+sn*lz)*s,z+(-sn*lx+c*lz)*s];
  function wb(w,h,d,lx,ly,lz,col=true){g.add(mesh(new THREE.BoxGeometry(w,h,d),wallStone,lx,ly,lz));if(col){const[wx,wz]=W(lx,lz);rects.push({x:wx,z:wz,hw:w/2*s,hd:d/2*s,rot});}}
  wb(8,2.2,.5,0,1.1,-2.15);wb(.5,2.2,4.8,-3.75,1.1,0);wb(.5,2.2,4.8,3.75,1.1,0);
  wb(2.0,2.2,.5,-3.0,1.1,2.15);wb(3.6,2.2,.5,2.2,1.1,2.15);wb(2.4,.45,.5,-.8,2.0,2.15,false);   // 출입문 틈: x -2 ~ 0.4
  g.add(mesh(new THREE.BoxGeometry(7.4,.2,4.4),plankMat,0,.2,0,true));                                 // 마루
  const roof=mesh(new THREE.SphereGeometry(1,36,16,0,Math.PI*2,0,Math.PI/2),thatchMat,0,2.0,0);roof.scale.set(5.8,2.7,3.9);g.add(roof);
  // 열린 창호문 + 툇마루 + 창
  const dm=new THREE.MeshStandardMaterial({map:latticeTex,roughness:.9});
  g.add(mesh(new THREE.PlaneGeometry(1.1,1.7),dm,1.2,1.15,2.43,true));g.add(mesh(new THREE.PlaneGeometry(1.1,1.7),dm,2.3,1.15,2.43,true));
  g.add(mesh(new THREE.PlaneGeometry(1.1,.9),dm,-3,1.4,2.43,true));
  g.add(mesh(new THREE.BoxGeometry(5,.3,1.3),woodMat,-.8,.15,3.1));
  // 내부: 낮은 상, 방석, 항아리, 선반, 등불
  g.add(mesh(new THREE.BoxGeometry(1.7,.4,1),woodMat,1.5,.5,-.6));
  for(const[cx,cz,col]of[[.2,-.6,0xb5453a],[2.8,-.6,0x3a6a8a],[1.5,.6,0xd9a441]])g.add(mesh(cyl(.4,.4,.12,16),new THREE.MeshStandardMaterial({color:col,roughness:.9}),cx,.37,cz,true));
  g.add(mesh(new THREE.BoxGeometry(3,1.6,.5),woodMat,-1.6,.95,-1.75));g.add(mesh(new THREE.BoxGeometry(2.6,.08,.5),plankMat,-1.6,1.1,-1.74,true));
  const jp=[[0,0],[.28,0],[.42,.25],[.47,.55],[.36,.85],[.27,.98],[.3,1.05],[.26,1.1]].map(p=>new THREE.Vector2(p[0],p[1]));
  const jr=mesh(new THREE.LatheGeometry(jp,14),new THREE.MeshStandardMaterial({color:0x7a3b22,roughness:.45}),-3.1,.3,-1.5);jr.scale.setScalar(.8);g.add(jr);
  const lamp=new THREE.PointLight(0xffd9a0,5,12,1.6);lamp.position.set(0,1.9,0);g.add(lamp);
  g.add(mesh(new THREE.SphereGeometry(.14,10,8),new THREE.MeshStandardMaterial({color:0xfff0c0,emissive:0xffc46a,emissiveIntensity:1.6}),0,1.95,0,true));
  g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(s);scene.add(g);
  houses.push({x,z,rot,s,roof});
  return W(-.8,5.4);}

/* ----- 축사 (염소 우리): 안으로 들어갈 수 있음 ----- */
const hayMat=new THREE.MeshStandardMaterial({color:0xd9b85a,roughness:1}),barnWood=new THREE.MeshStandardMaterial({map:plankTex,color:0xb08a5a,roughness:.85});
function barn(x,z,rot,s=1){const g=new THREE.Group(),c=Math.cos(rot),sn=Math.sin(rot),HW=6,HD=4;
  const W=(lx,lz)=>[x+(c*lx+sn*lz)*s,z+(-sn*lx+c*lz)*s];
  function wb(w,h,d,lx,ly,lz,mat=barnWood){g.add(mesh(new THREE.BoxGeometry(w,h,d),mat,lx,ly,lz,true));const[wx,wz]=W(lx,lz);rects.push({x:wx,z:wz,hw:w/2*s,hd:d/2*s,rot});}
  wb(12,2.6,.4,0,1.3,-HD);wb(.4,2.6,8,-HW,1.3,0);wb(.4,2.6,8,HW,1.3,0);
  wb(4.4,2.6,.4,-3.8,1.3,HD);wb(4.4,2.6,.4,3.8,1.3,HD);                       // 정면: 가운데 3.2 m 출입구
  g.add(mesh(new THREE.BoxGeometry(11.6,.12,7.6),new THREE.MeshStandardMaterial({color:0x8a6a44,roughness:1}),0,.14,0,true));
  // 둥근 초가 지붕 (반원통)
  const rf=new THREE.Mesh(new THREE.CylinderGeometry(1,1,12.8,32,1,true,0,Math.PI),thatchMat);rf.rotation.z=Math.PI/2;rf.rotation.y=Math.PI/2;rf.scale.set(1,1,1);
  const roofG=new THREE.Group();const r2=new THREE.Mesh(new THREE.CylinderGeometry(1,1,12.8,36,1,true,-Math.PI/2,Math.PI),thatchMat);r2.rotation.z=Math.PI/2;r2.scale.set(2.4,1,5.1);r2.position.y=0;
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(1,1,12.8,36,1,true,0,Math.PI),thatchMat);
  roofG.add(r2);roofG.position.y=2.6;g.add(roofG);
  // 칸막이 우리 + 건초 + 먹이통 + 등불
  for(const lx of[-2.2,2.2]){g.add(mesh(new THREE.BoxGeometry(.15,1.1,3.6),barnWood,lx,.6,-2.1,true));}
  g.add(mesh(new THREE.BoxGeometry(11,1.0,.9),barnWood,0,.5,-3.4,true));
  for(const[hx,hz]of[[-4,-1],[4.2,1.2],[-4.6,2.4],[0,-1.2]]){const h=mesh(new THREE.SphereGeometry(.8,14,10),hayMat,hx,.5,hz,true);h.scale.set(1.2,.6,1);g.add(h);}
  for(const lx of[-3.7,3.7])g.add(mesh(new THREE.BoxGeometry(1.4,.4,.5),woodMat,lx,.3,-3.5,true));
  const lamp=new THREE.PointLight(0xffd9a0,5,14,1.6);lamp.position.set(0,2.4,0);g.add(lamp);
  const sg=mesh(new THREE.BoxGeometry(3.4,.7,.12),woodMat,0,3.1,HD+.25,true);g.add(sg);
  g.position.set(x,H(x,z),z);g.rotation.y=rot;g.scale.setScalar(s);scene.add(g);
  houses.push({x,z,rot,s,roof:roofG,hw:HW-.5,hd:HD-.5,barn:true});
  return W(0,HD+2.5);}
const door1=house(-17,-5,.45),door2=house(-1,-21,.05),door3=house(11,-17,-.35),doorB=barn(26,-33,0);
// 현대식 주택 (멀리)
{const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(8,4,5.5),new THREE.MeshStandardMaterial({color:0xf2efe8,roughness:.9}),0,2,0));
 const rf=mesh(new THREE.ConeGeometry(6.4,2.2,4),new THREE.MeshStandardMaterial({color:0xc95a2e,roughness:.8}),0,5.1,0);rf.rotation.y=Math.PI/4;rf.scale.set(1.15,1,.8);g.add(rf);
 g.add(mesh(new THREE.PlaneGeometry(2.4,1.5),new THREE.MeshStandardMaterial({color:0x9fd0e8,roughness:.1,metalness:.3}),-1.5,2,2.76,true));
 g.position.set(38,0,-32);scene.add(g);rects.push({x:38,z:-32,hw:4,hd:2.8,rot:0});}

/* ----- 골목길 (곡선 자갈길) ----- */
function lane(pts,w){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'catmullrom',.5);
  const n=Math.max(8,Math.ceil(curve.getLength()/1.1)),P=[],U=[],I=[],N=[];let len=0,prev=null;
  for(let i=0;i<=n;i++){const t=i/n,p=curve.getPoint(t),tg=curve.getTangent(t),nx=-tg.z,nz=tg.x,ww=w*(1+.1*Math.sin(i*1.3));
    for(const s of[-1,1]){const x=p.x+nx*s*ww/2,z=p.z+nz*s*ww/2;P.push(x,H(x,z)+.06,z);N.push(0,1,0);}
    if(prev)len+=prev.distanceTo(p);prev=p;U.push(len/4,0,len/4,w/4);pathSamples.push([p.x,p.z,w/2]);
    if(i>0){const a=(i-1)*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setIndex(I);
  const m=new THREE.Mesh(geo,cobbleMat);m.receiveShadow=true;scene.add(m);}
{const pm=cobbleMat.clone();const t=cobbleTex.clone();t.needsUpdate=true;t.repeat.set(4,4);pm.map=t;const plaza=new THREE.Mesh(new THREE.CircleGeometry(9,48).rotateX(-Math.PI/2),pm);plaza.position.y=.05;plaza.receiveShadow=true;scene.add(plaza);}
for(let i=0;i<24;i++)pathSamples.push([Math.cos(i/24*6.283)*8,Math.sin(i/24*6.283)*8,1.5]);   // 광장 가장자리
lane([[0,8],[1,22],[-3,38],[2,56],[0,80]],5.2);                         // 남쪽 큰길
lane([[28,-14],[27,-24],[doorB[0],doorB[1]]],3.2);
lane([[-6,-1],[-10,-3],[door1[0]+1,door1[1]-2.5],door1],3.4);            // 서쪽 집1
lane([[0,-7],[-.5,-12],[door2[0]+.5,door2[1]-3],door2],3.4);              // 북쪽 집2
lane([[4,-4],[7,-8],[door3[0]-.5,door3[1]-2.5],door3],3.4);               // 북동 집3
lane([[8,2],[16,4],[26,2],[40,3],[62,5],[84,5]],3.8);                     // 동쪽 · 바다 쪽
lane([[24,3],[24,9]],3);lane([[27,2.5],[30,-1],[30,-3]],3);                // 텃밭 입구 · 목장 입구
lane([[-1,10],[-9,15],[-18,21],[-26,27]],3.6);                            // 감귤밭
lane([[-8,3],[-12,9],[-16,12]],3);                                       // 서쪽 마당 올레

/* ----- 현무암 돌담 (길이 지나는 곳은 자연스럽게 열림) ----- */
const rockPos=[],lichen=[],bushPos=[],flowerPos=[];
function wall(pts,layers=2){
  for(let i=0;i<pts.length-1;i++){const[x0,z0]=pts[i],[x1,z1]=pts[i+1],n=Math.hypot(x1-x0,z1-z0);
    for(let d=0;d<=n;d+=1.05){const x=x0+(x1-x0)*d/n+(R()-.5)*.25,z=z0+(z1-z0)*d/n+(R()-.5)*.25;
      if(pathNear(x,z,1.2))continue;
      const L=R()<.3?layers+1:layers;for(let l=0;l<L;l++)rockPos.push([x+(R()-.5)*.2,z+(R()-.5)*.2,l]);
      solids.push({x,z,r:.75});if(R()<.4)lichen.push([x,z,L]);if(R()<.3)bushPos.push([x+(R()-.5)*1.6,z+(R()-.5)*1.6]);if(R()<.25)flowerPos.push([x+(R()-.5)*2,z+(R()-.5)*2]);}}}
wall([[-32,10],[-9,10],[-9,-9]]);wall([[-32,10],[-32,-18],[-14,-26],[-4,-30],[8,-28]]);wall([[9,-24],[9,-15]]);wall([[-12,-14],[-6,-14]]);
wall([[14,-4],[20,-4],[44,-4],[44,-24],[20,-24],[20,-4]]);                 // 목장 둘레
wall([[33,8],[33,22],[13,22]]);                                           // 텃밭 동·남
wall([[-50,16],[-26,16],[-26,42],[-50,42],[-50,16]]);                      // 감귤밭 둘레
{const rk=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,1),rockMat,rockPos.length);rk.castShadow=rk.receiveShadow=true;
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3();
 rockPos.forEach(([x,z,l],i)=>{const s=.52+R()*.32;E.set(R()*3,R()*3,R()*3);Q.setFromEuler(E);S.set(s*1.2,s*.82,s);P.set(x,H(x,z)+.38+l*.62,z);M.compose(P,Q,S);rk.setMatrixAt(i,M);const v=.7+R()*.5;rk.setColorAt(i,new THREE.Color(v,v,v));});scene.add(rk);
 const li=new THREE.InstancedMesh(new THREE.SphereGeometry(.42,6,4),new THREE.MeshStandardMaterial({color:0xcfd8b4,roughness:1}),lichen.length);
 lichen.forEach(([x,z,L],i)=>{P.set(x+(R()-.5)*.5,H(x,z)+.55+(L-1)*.62,z+(R()-.5)*.5);S.set(1,.3,1);E.set(0,R()*3,0);Q.setFromEuler(E);M.compose(P,Q,S);li.setMatrixAt(i,M);li.setColorAt(i,new THREE.Color(R()<.5?0xd5dcc0:0x8fb060));});scene.add(li);
 const bm=sway(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),1.6,.18);const bs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.8,1).translate(0,.8,0),bm,bushPos.length);
 bushPos.forEach(([x,z],i)=>{P.set(x,H(x,z)-.1,z);S.set(1,.7,1);M.compose(P,new THREE.Quaternion(),S);bs.setMatrixAt(i,M);bs.setColorAt(i,new THREE.Color().setHSL(.25+R()*.05,.5,.3+R()*.1));});scene.add(bs);
 const fm=sway(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),.5,.12);const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(.14,6,5).translate(0,.3,0),fm,flowerPos.length*5);let k=0;
 flowerPos.forEach(([x,z])=>{const c=[0xf3d23a,0xe86aa0,0xffffff,0xb89cff][R()*4|0];for(let j=0;j<5;j++){P.set(x+(R()-.5)*.8,H(x,z)+R()*.3,z+(R()-.5)*.8);S.set(1,1,1);M.compose(P,new THREE.Quaternion(),S);fl.setMatrixAt(k,M);fl.setColorAt(k,new THREE.Color(c));k++;}});scene.add(fl);}
function jeongnang(x,z,rot){const g=new THREE.Group();
  for(const s of[-1,1])g.add(mesh(new THREE.BoxGeometry(.28,2,.28),woodMat,s*1.3,1,0));
  for(let i=0;i<3;i++){const p=mesh(cyl(.07,.07,2.7,6),woodMat,0,.6+i*.45,0);p.rotation.z=Math.PI/2;if(i===0)p.position.x-=.6;g.add(p);}
  g.position.set(x,H(x,z),z);g.rotation.y=rot;scene.add(g);}
jeongnang(30,-4.3,0);jeongnang(24,22,0);

/* ----- 귤나무 (밭 + 마을) ----- */
const fruitList=[];
function orangeTree(x,z,s=1){s*=.55;if(pathNear(x,z,1.6))return;const g=new THREE.Group();
  g.add(mesh(cyl(.25*s,.38*s,2.4*s,8),new THREE.MeshStandardMaterial({color:0x5a3f28,roughness:1}),0,1.2*s,0));
  const gm=[0x3f7a2a,0x4c8a30,0x356e26];
  for(let i=0;i<7;i++){const a=i*0.9,r=(i?1.2:0)*s,b=mesh(new THREE.IcosahedronGeometry(1.5*s,3),sway(new THREE.MeshStandardMaterial({color:gm[i%3],roughness:.95}),1.5,.07),Math.cos(a)*r,(3.1+(i%3)*.5)*s,Math.sin(a)*r);g.add(b);
    for(let k=0;k<12;k++){const v=new THREE.Vector3(R()-.5,R()-.1,R()-.5).normalize().multiplyScalar(1.5*s);fruitList.push([x+Math.cos(a)*r+v.x,H(x,z)+(3.1+(i%3)*.5)*s+v.y,z+Math.sin(a)*r+v.z]);}}
  g.position.set(x,H(x,z),z);scene.add(g);solids.push({x,z,r:.7*s});}
for(let ix=0;ix<5;ix++)for(let iz=0;iz<5;iz++)orangeTree(-45+ix*4.6+(R()-.5)*.8,20+iz*4.2+(R()-.5)*.8,.95+R()*.2);   // 감귤밭
[[-26,-13,1.5],[-6,-12,1.3],[8,-5,1.2],[16,-27,1.3],[-12,-31,1.4],[26,12,1.1],[4,-27,1.2],[40,8,1.2],[-23,3,1.3]].forEach(([x,z,s])=>orangeTree(x,z,s));
{const fm=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshStandardMaterial({color:0xff8c12,roughness:.45,emissive:0x6a2a00,emissiveIntensity:.25}),fruitList.length);const M=new THREE.Matrix4();
 fruitList.forEach((p,i)=>{M.makeTranslation(p[0],p[1],p[2]);fm.setMatrixAt(i,M);});fm.castShadow=true;scene.add(fm);}
for(let i=0;i<60;i++){const a=R()*Math.PI*2,r=44+R()*20,x=Math.cos(a)*r,z=Math.sin(a)*r;if(x>60||H(x,z)<0)continue;
  const g=new THREE.Group();g.add(mesh(cyl(.3,.45,3,6),new THREE.MeshStandardMaterial({color:0x5a3f28}),0,1.5,0));
  for(let k=0;k<4;k++)g.add(mesh(new THREE.IcosahedronGeometry(2.2,3),sway(new THREE.MeshStandardMaterial({color:[0x4a8a30,0x5a9a38,0x3f7a2a,0x7aa838][k],roughness:1}),2.2,.12),(R()-.5)*2,4+R()*1.5,(R()-.5)*2));
  g.position.set(x,H(x,z),z);g.scale.setScalar(.5+R()*.35);scene.add(g);solids.push({x,z,r:.5});}
{const N=1700,fm=sway(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),2,.16),pm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,3).translate(0,1,0),fm,N),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();let n=0;
 while(n<N-1){const x=(R()-.5)*300,z=(R()-.5)*300,h=H(x,z);if(h<2.2||Math.hypot(x,z)<58||x>85)continue;if(h<5&&R()<.5)continue;const s=.8+R()*.9;
  for(let k=0;k<2&&n<N;k++){E.set(0,R()*6,0);Q.setFromEuler(E);const ss=s*(k?.65:1);M.compose(new THREE.Vector3(x+(k?(R()-.5)*2:0),h+(k?2.4:.6)*s,z+(k?(R()-.5)*2:0)),Q,new THREE.Vector3(ss*2.2,ss*1.9,ss*2.2));pm.setMatrixAt(n,M);pm.setColorAt(n,new THREE.Color().setHSL(.27+R()*.08,.55,.2+R()*.14+(k?.05:0)));n++;}}
 pm.count=n;pm.castShadow=true;scene.add(pm);}

/* ----- 풀 / 억새 (바람에 흔들림) ----- */
{const gm=sway(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide}),.55,.2),N=26000,gi=new THREE.InstancedMesh(new THREE.ConeGeometry(.045,.55,3).translate(0,.28,0),gm,N),M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion();let n=0,tries=0;
 while(n<N&&tries<120000){tries++;const x=(R()-.5)*150,z=(R()-.5)*150,h=H(x,z);if(h<-.5||Math.hypot(x,z)<9.5||pathNear(x,z,1.3))continue;
  if(houseAt(x,z)||houses.some(hh=>Math.hypot(x-hh.x,z-hh.z)<5.5))continue;if(x>12&&x<34&&z>7&&z<23)continue;
  E.set(0,R()*6,0);Q.setFromEuler(E);const s=.6+R()*.9;M.compose(new THREE.Vector3(x,h,z),Q,new THREE.Vector3(s,s*(.8+R()*.6),s));gi.setMatrixAt(n,M);gi.setColorAt(n,new THREE.Color().setHSL(.24+R()*.06,.55,.28+R()*.14));n++;}
 gi.count=n;scene.add(gi);
 const rm=sway(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}),1.7,.45),RN=3500,ri=new THREE.InstancedMesh(new THREE.ConeGeometry(.06,1.7,4).translate(0,.85,0),rm,RN);let k=0;tries=0;
 while(k<RN&&tries<60000){tries++;const x=30+R()*60,z=(R()-.5)*120,h=H(x,z);if(h<.2||pathNear(x,z,1.4)||(x<46&&z<-2&&z>-26))continue;if(Math.sin(x*.2)*Math.cos(z*.17)<-.2)continue;
  E.set((R()-.5)*.2,R()*6,(R()-.5)*.2);Q.setFromEuler(E);const s=.7+R()*.8;M.compose(new THREE.Vector3(x,h,z),Q,new THREE.Vector3(1,s,1));ri.setMatrixAt(k,M);ri.setColorAt(k,new THREE.Color().setHSL(.12,.4,.62+R()*.2));k++;}
 ri.count=k;scene.add(ri);}

/* ----- 광장 · 돌하르방 · 우물 · 항아리 ----- */
{const ring=[];for(let i=0;i<16;i++)ring.push(i/16*Math.PI*2);
 ring.forEach(a=>{for(let l=0;l<2;l++){const m=mesh(new THREE.DodecahedronGeometry(.75,1),rockMat,Math.cos(a)*3.4,.4+l*.5,Math.sin(a)*3.4);m.rotation.set(a*3,a,l);m.scale.set(1.1,.75,.9);scene.add(m);}solids.push({x:Math.cos(a)*3.4,z:Math.sin(a)*3.4,r:.8});});
 const soil=new THREE.Mesh(new THREE.CircleGeometry(3.1,24).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x4a3622,roughness:1}));soil.position.y=.55;scene.add(soil);
 const fm=sway(new THREE.MeshStandardMaterial({roughness:.7}),.5,.1),fi=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,6,5).translate(0,.25,0),fm,60),M=new THREE.Matrix4();
 for(let i=0;i<60;i++){const a=R()*6.28,r=Math.sqrt(R())*2.8;M.makeTranslation(Math.cos(a)*r,.6+R()*.3,Math.sin(a)*r);fi.setMatrixAt(i,M);fi.setColorAt(i,new THREE.Color([0xf3d23a,0xf08a2a,0xe86aa0,0xfff0a0][i%4]));}scene.add(fi);
 for(let i=0;i<8;i++){const b=mesh(new THREE.IcosahedronGeometry(.7,1),sway(new THREE.MeshStandardMaterial({color:0x4f9a38,roughness:1}),1.3,.1),Math.cos(i*.8)*2.2,.9,Math.sin(i*.8)*2.2);b.scale.y=.6;scene.add(b);}
 const dg=new THREE.Group(),sm2=new THREE.MeshStandardMaterial({color:0x8f8a7e,roughness:1,flatShading:true});
 dg.add(mesh(cyl(.6,.78,1.5,10),sm2,0,.75,0));dg.add(mesh(new THREE.SphereGeometry(.62,12,10),sm2,0,1.95,0));
 dg.add(mesh(cyl(.38,.85,.55,12),sm2,0,2.62,0));dg.add(mesh(new THREE.BoxGeometry(.16,.34,.16),sm2,0,1.9,.6));
 for(const s of[-1,1])dg.add(mesh(sph(.08,6,5),new THREE.MeshStandardMaterial({color:0x111}),s*.22,2.06,.54,true));
 dg.add(mesh(new THREE.BoxGeometry(1,.2,.35),sm2,0,1.2,.58));dg.add(mesh(sph(.2,8,6),sm2,-.4,1.2,.62));dg.add(mesh(sph(.2,8,6),sm2,.4,1.2,.62));
 dg.position.set(0,.55,0);dg.scale.setScalar(1.5);scene.add(dg);solids.push({x:0,z:0,r:3.6});}
{const wx=9.5,wz=-4.5,g=new THREE.Group();
 g.add(mesh(new THREE.CylinderGeometry(1.15,1.25,.95,18,1,true),new THREE.MeshStandardMaterial({map:rockTex,bumpMap:rockBump,bumpScale:2,roughness:1,side:THREE.DoubleSide}),0,.48,0));
 g.add(mesh(new THREE.TorusGeometry(1.2,.12,6,20),rockMat,0,.97,0).rotateX(Math.PI/2));
 g.add(mesh(new THREE.CircleGeometry(1.1,18).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x1f4a60,roughness:.1,metalness:.3}),0,.3,0,true));
 for(const s of[-1,1])g.add(mesh(new THREE.BoxGeometry(.2,2.8,.2),woodMat,s*1.4,1.4,0));
 g.add(mesh(cyl(.1,.1,3.2,8),woodMat,0,2.8,0).rotateZ(Math.PI/2));
 g.add(mesh(cyl(.3,.25,.4,10),woodMat,0,1.9,0));g.add(mesh(cyl(.02,.02,.9,4),new THREE.MeshStandardMaterial({color:0xb08a50}),0,2.45,0,true));
 g.position.set(wx,0,wz);scene.add(g);solids.push({x:wx,z:wz,r:1.6});}
function jar(x,z,s=1){const pts=[[0,0],[.28,0],[.42,.25],[.47,.55],[.36,.85],[.27,.98],[.3,1.05],[.26,1.1]].map(p=>new THREE.Vector2(p[0],p[1]));const j=mesh(new THREE.LatheGeometry(pts,14),new THREE.MeshStandardMaterial({color:0x7a3b22,roughness:.45}),x,0,z);j.scale.setScalar(s);scene.add(j);solids.push({x,z,r:.4*s});}
for(const[x,z,s]of[[door1[0]+2.6,door1[1]+.4,1],[door1[0]+3.6,door1[1]+.9,1.15],[door3[0]+3.4,door3[1]+.6,.9],[door2[0]-3,door2[1]+.5,1]])jar(x,z,s);
for(const[x,z]of[[-33,12],[-30.5,12.6],[-28,12.3],[-34.5,9.5],[-40,13]]){const g=new THREE.Group();g.add(mesh(new THREE.IcosahedronGeometry(.9,1),new THREE.MeshStandardMaterial({color:0x3f7a2a,roughness:1}),0,.5,0));
  for(let k=0;k<7;k++)g.add(mesh(new THREE.IcosahedronGeometry(.4,1),new THREE.MeshStandardMaterial({color:[0x7a8fe0,0x9a7fd1,0x6a7ad8][k%3],roughness:.8}),(R()-.5)*1.3,.9+R()*.5,(R()-.5)*1.3));g.position.set(x,0,z);scene.add(g);}

/* ----- 텃밭 ----- */
{const soilM=new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:1}),cm=sway(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,flatShading:true}),.6,.05),cab=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.4,1).translate(0,.3,0),cm,3*16),M=new THREE.Matrix4();let n=0;const CR=[];window.__crops={cab,CR};
 for(const z of[11,14.5,18]){const b=mesh(new THREE.BoxGeometry(17,.35,1.5),soilM,23.5,.18,z,true);b.receiveShadow=true;scene.add(b);
  for(let i=0;i<16;i++){M.compose(new THREE.Vector3(15.5+i*1.05,.35,z),new THREE.Quaternion(),new THREE.Vector3(1,.75,1));const let_=R()<.5;if(let_)M.compose(new THREE.Vector3(15.5+i*1.05,.35,z),new THREE.Quaternion(),new THREE.Vector3(1.2,.5,1.2));cab.setMatrixAt(n,M);cab.setColorAt(n,new THREE.Color(let_?0x9ad468:0x4f9a3c));CR.push({i:n,x:15.5+i*1.05,z,lettuce:let_,t:0,on:true});n++;}}
 cab.castShadow=true;scene.add(cab);
 const wd=new THREE.MeshStandardMaterial({color:0xa8723f,roughness:.9});
 function fence(x0,z0,x1,z1){const n=Math.hypot(x1-x0,z1-z0);for(let d=0;d<=n;d+=2){const x=x0+(x1-x0)*d/n,z=z0+(z1-z0)*d/n;scene.add(mesh(new THREE.BoxGeometry(.2,1.3,.2),wd,x,.65,z));solids.push({x,z,r:.4});}
  for(const h of[.45,.95]){const r=mesh(new THREE.BoxGeometry(n,.1,.1),wd,(x0+x1)/2,h,(z0+z1)/2);r.rotation.y=-Math.atan2(z1-z0,x1-x0);scene.add(r);}}
 fence(13,8,13,22);fence(13,8,22,8);fence(26,8,33,8);
 const pg=new THREE.Mesh(new THREE.PlaneGeometry(24,20).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x7dbd40,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));pg.position.set(32,.03,-14);pg.receiveShadow=true;scene.add(pg);}

/* ----- 흑염소 방목 초지 ----- */
const goats=[];

/* ----- 주인공 ----- */
const player=makePlayer();player.position.set(0,0,32);player.rotation.y=Math.PI;scene.add(player);
/* ===== 조작 설정값 (나중에 여기 숫자만 바꾸면 됩니다) ===== */
const CTRL={walk:6.5,run:16.2,accel:46,decel:58,turnRate:18,jump:7.5,gravity:20,stride:1.55,subStep:.3,
  camPitch:.95,camDist:16,distMin:7,distMax:30,pitchMin:.62,pitchMax:1.25,camFollow:14,
  chasePitch:.36,chaseDist:8.5,chaseDistMin:4.5,chaseDistMax:16,idleBack:2.6,camBlendRate:3.2,yawFollow:2.2};   // 캐릭터 시점(뒤에서 따라가는 시점) 설정
const TOUCH={sx:0,sz:0,run:false,jump:false};   // 모바일 조이스틱/버튼 입력 (키보드와 같은 이동 로직을 공유)
const clampV=(v,a,b)=>Math.max(a,Math.min(b,v));
let camBlend=0,lastMove=-99,cPitch=CTRL.chasePitch,cDist=CTRL.chaseDist,CLICKT=null,clickDown=null;
let yaw=0,pitch=CTRL.camPitch,dist=CTRL.camDist,drag=false,facing=Math.PI,pvx=0,pvz=0,walk=0,vy=0,jy=0,grounded=true,floorY=0;const keys={};
let moveYaw=0,inAng=null;   // 9단계: 방향키를 누른 순간의 카메라 방향을 기준으로 곧게 걷고, 카메라가 등 뒤로 따라 돎
addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();keys[k]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='e')interact();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function releaseInputs(){for(const k in keys)keys[k]=false;TOUCH.sx=TOUCH.sz=0;TOUCH.run=false;TOUCH.jump=false;if(window.__touchReset)window.__touchReset();}
addEventListener('blur',releaseInputs);addEventListener('pagehide',releaseInputs);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseInputs();});
const ptrs=new Map();let pinch0=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)clickDown={x:ptrX(e),y:ptrY(e),t:performance.now()};ptrs.set(e.pointerId,{x:ptrX(e),y:ptrY(e)});if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);}drag=true;});
const endPtr=e=>{ptrs.delete(e.pointerId);if(!ptrs.size)drag=false;};addEventListener('pointerup',endPtr);addEventListener('pointercancel',endPtr);
addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=ptrX(e)-p.x,dy=ptrY(e)-p.y;p.x=ptrX(e);p.y=ptrY(e);
  if(ptrs.size>=2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);dist=clampV(dist-(d-pinch0)*.05,CTRL.distMin,CTRL.distMax);pinch0=d;return;}
  yaw-=dx*.006;if(camBlend>.5)cPitch=clampV(cPitch+dy*.005,.12,.85);else pitch=clampV(pitch+dy*.005,CTRL.pitchMin,CTRL.pitchMax);});
addEventListener('pointerup',e=>{if(!clickDown||e.pointerType!=='mouse'||e.button!==0)return;const c=clickDown;clickDown=null;if(Math.hypot(ptrX(e)-c.x,ptrY(e)-c.y)<6&&performance.now()-c.t<400&&e.target===renderer.domElement)groundClick(ptrX(e),ptrY(e));});
addEventListener('wheel',e=>{if(camBlend>.5)cDist=clampV(cDist+e.deltaY*.009,CTRL.chaseDistMin,CTRL.chaseDistMax);else dist=clampV(dist+e.deltaY*.012,CTRL.distMin,CTRL.distMax);},{passive:true});
/* 마우스로 땅을 누르면 그곳으로 걸어가기 (PC) */
const clickRing=new THREE.Mesh(new THREE.RingGeometry(.35,.55,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.9,depthWrite:false,fog:false}));clickRing.visible=false;scene.add(clickRing);
const rayC=new THREE.Raycaster(),ndc=new THREE.Vector2();
function clickCancel(){CLICKT=null;clickRing.visible=false;}
function groundClick(cx,cy){if(GAME.phase!=='play'||window.__frz||QD.open||dlgOpen||nameOpen||(typeof menuOpen==='function'&&menuOpen()))return;
  ndc.set(cx/VW()*2-1,-(cy/VH())*2+1);rayC.setFromCamera(ndc,camera);const o=rayC.ray.origin,d=rayC.ray.direction;let prev=0,hit=null;
  for(let t=1;t<220;t+=.7){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<H(x,z)){let a=prev,c=t;for(let i=0;i<8;i++){const m=(a+c)/2;(o.y+d.y*m<H(o.x+d.x*m,o.z+d.z*m))?c=m:a=m;}hit=[o.x+d.x*c,o.z+d.z*c];break;}prev=t;}
  if(!hit||blocked(hit[0],hit[1])){toast('그쪽으로는 갈 수 없어요',1100);return;}
  CLICKT={x:hit[0],z:hit[1],stuck:0,lx:player.position.x,lz:player.position.z,lt:0};clickRing.position.set(hit[0],H(hit[0],hit[1])+.08,hit[1]);clickRing.visible=true;}
let tt;function toast(m,ms=2800){const e=$('toast');e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),ms);}
/*@@STORY@@*/
/*@@ENV@@*/
/*@@FARM@@*/
/*@@QUEST@@*/
const tmp=new THREE.Vector3(),camFocus=new THREE.Vector3(0,1.8,32);const clock=new THREE.Clock();let t=0,effPitch=pitch,effDist=dist;
function loop(){
  const dt=Math.min(.1,clock.getDelta());t+=dt;swayT.value=t;
  if(keys.z)yaw+=dt*1.8;if(keys.c)yaw-=dt*1.8;
  // 이동: 키보드(방향키/WASD)와 모바일 조이스틱이 같은 로직을 공유 — 카메라 기준 앞·뒤·좌·우, 대각선 보정, 가속/감속
  const FZ=window.__frz||GAME.phase!=='play'||QD.open||dlgOpen||nameOpen||(typeof menuOpen==='function'&&menuOpen());if(FZ&&CLICKT)clickCancel();
  let ix=FZ?0:((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0)+TOUCH.sx,iz=FZ?0:((keys.s||keys.arrowdown)?1:0)-((keys.w||keys.arrowup)?1:0)+TOUCH.sz;
  const m0=Math.hypot(ix,iz);if(m0>1){ix/=m0;iz/=m0;}const mag=Math.min(1,m0);
  const wantRun=!FZ&&(keys.shift||TOUCH.run)&&mag>0,spd=wantRun?CTRL.run:CTRL.walk*Math.max(.55,mag);
  let tvx=0,tvz=0,movingIn=mag>0,autoMoving=false;if(mag>0&&CLICKT)clickCancel();
  {const camFree=(SET.camMode||'auto')==='wide'||window.__mgActive||drag||keys.z||keys.c;   /* 넓은 시점·미니게임·직접 돌리는 중에는 카메라를 자동으로 돌리지 않음 */
   if(mag>0){const a=Math.atan2(ix,-iz),d=inAng===null?9:Math.abs(Math.atan2(Math.sin(a-inAng),Math.cos(a-inAng)));if(camFree||d>.3){moveYaw=yaw;inAng=a;}}else inAng=null;}
  if(mag>0){const m=Math.hypot(ix,iz),fx=-Math.sin(moveYaw),fz=-Math.cos(moveYaw),rx=Math.cos(moveYaw),rz=-Math.sin(moveYaw),dx=(rx*ix-fx*iz)/m,dz=(rz*ix-fz*iz)/m;tvx=dx*spd;tvz=dz*spd;facing=Math.atan2(dx,dz);}
  else if(CLICKT&&!FZ){const ddx=CLICKT.x-player.position.x,ddz=CLICKT.z-player.position.z,dd=Math.hypot(ddx,ddz);CLICKT.lt+=dt;
    if(CLICKT.lt>.3){if(Math.hypot(player.position.x-CLICKT.lx,player.position.z-CLICKT.lz)<.35)CLICKT.stuck++;else CLICKT.stuck=0;CLICKT.lx=player.position.x;CLICKT.lz=player.position.z;CLICKT.lt=0;}
    if(dd<.6||CLICKT.stuck>=3)clickCancel();else{const rs=keys.shift?CTRL.run:CTRL.walk;tvx=ddx/dd*rs;tvz=ddz/dd*rs;facing=Math.atan2(ddx,ddz);movingIn=true;autoMoving=true;}}
  {const ex=tvx-pvx,ez=tvz-pvz,elen=Math.hypot(ex,ez);if(elen>1e-4){const cur=Math.hypot(pvx,pvz),tl=Math.hypot(tvx,tvz),dotv=(cur>.1&&tl>.1)?(pvx*tvx+pvz*tvz)/(cur*tl):1,a=(movingIn?CTRL.accel*(1+(1-dotv)*.7):CTRL.decel)*dt;if(elen<=a){pvx=tvx;pvz=tvz;}else{pvx+=ex/elen*a;pvz+=ez/elen*a;}}}
  const sp=Math.hypot(pvx,pvz);walk+=dt*sp*CTRL.stride;
  {const n=Math.min(10,Math.max(1,Math.ceil(sp*dt/CTRL.subStep))),sx=pvx*dt/n,sz=pvz*dt/n;   // 빠르게 달려도 벽·돌담을 뚫지 않도록 잘게 나눠 충돌 검사
   for(let i=0;i<n;i++){const px=player.position.x,pz=player.position.z;if(!blocked(px+sx,pz))player.position.x+=sx;if(!blocked(player.position.x,pz+sz))player.position.z+=sz;}}
  const inH=houseAt(player.position.x,player.position.z);
  const tgtFloor=window.__mgFloor!==undefined?window.__mgFloor:Math.max(H(player.position.x,player.position.z),inH?.3:0);floorY+=(tgtFloor-floorY)*Math.min(1,dt*14);
  if((keys[' ']||TOUCH.jump)&&grounded&&!FZ){vy=CTRL.jump;grounded=false;}
  if(!grounded){vy-=CTRL.gravity*dt;jy+=vy*dt;if(jy<=0){jy=0;vy=0;grounded=true;}}
  player.position.y=floorY+jy;
  let da=facing-player.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));player.rotation.y+=da*(1-Math.exp(-CTRL.turnRate*dt));
  const mv=sp>.5,L=player.userData.legs,A=player.userData.arms,wk=grounded?1:0,sw=.7+.4*Math.min(1,sp/CTRL.run);
  L[0].rotation.x=mv?Math.sin(walk)*sw*wk:(grounded?0:.4);L[1].rotation.x=mv?-Math.sin(walk)*sw*wk:(grounded?0:-.4);A[0].rotation.x=mv?-Math.sin(walk)*sw*.9:0;A[1].rotation.x=mv?Math.sin(walk)*sw*.9:0;
  if(mv&&grounded)player.position.y+=Math.abs(Math.sin(walk))*.08;
  if(jy===0)for(const o of LOWOBS)if(Math.abs(player.position.x-o.x)<o.hw+.3&&Math.abs(player.position.z-o.z)<o.hd+.3){player.position.x=o.x+(player.position.x>=o.x?1:-1)*(o.hw+.45);}   // 낮은 장애물 위에 착지하면 옆으로 밀어내기
  flowUpdate(dt,t,sp,wantRun&&sp>9,movingIn);
  for(const hh of houses)hh.roof.visible=hh!==inH;
  farmUpdate(dt,t);mgHubTick(dt,t);
  storyUpdate(dt,t);
  envUpdate(dt,t);
  for(const c of clouds)c.position.x+=dt*.6*ENV.windI;
  // 카메라: 자동(움직이면 캐릭터 시점 · 멈추면 넓은 시점) / 캐릭터 시점 고정 / 넓은 시점 고정  (집 안에서는 위에서 내려다봄)
  if(window.__cine){window.__cine(dt,t);skyDome.position.copy(camera.position);}
  else{
  if(movingIn)lastMove=t;const camMode=SET.camMode||'auto',wantChase=!window.__mgActive&&(camMode==='chase'||(camMode==='auto'&&t-lastMove<CTRL.idleBack));   /* 미니게임은 늘 넓은 시점 */
  camBlend+=((wantChase?1:0)-camBlend)*(1-Math.exp(-CTRL.camBlendRate*dt));
  if(wantChase&&!window.__mgActive&&!drag&&!keys.z&&!keys.c&&movingIn){let dy=(facing+Math.PI)-yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const st=dy*(1-Math.exp(-CTRL.yawFollow*dt)),mx1=2.6*dt;yaw+=Math.max(-mx1,Math.min(mx1,st));}
  const mixP=pitch+(cPitch-pitch)*camBlend,mixD=dist+(cDist-dist)*camBlend;
  const tp=inH?Math.max(mixP,.85):mixP,td=inH?Math.min(mixD,7.5):mixD;effPitch+=(tp-effPitch)*Math.min(1,dt*5);effDist+=(td-effDist)*Math.min(1,dt*5);
  const ft=tmp.set(player.position.x,player.position.y+1.8,player.position.z);if(camFocus.distanceTo(ft)>25)camFocus.copy(ft);else camFocus.lerp(ft,1-Math.exp(-CTRL.camFollow*dt));   // 프레임과 무관하게 부드럽게 따라오는 카메라
  const tgt=camFocus,cx=tgt.x+Math.sin(yaw)*Math.cos(effPitch)*effDist,cz=tgt.z+Math.cos(yaw)*Math.cos(effPitch)*effDist;let cy=tgt.y+Math.sin(effPitch)*effDist;cy=Math.max(cy,(window.__mgFloor!==undefined?window.__mgFloor:H(cx,cz))+1.2);
  camera.position.set(cx,cy,cz);camera.lookAt(tgt);skyDome.position.copy(camera.position);
  if(typeof occlusionUpdate==='function')occlusionUpdate(dt);}
  if(clickRing.visible){clickRing.scale.setScalar(1+Math.sin(t*6)*.15);}
  sun.position.set(player.position.x+ENV.sx,player.position.y+ENV.sy,player.position.z+ENV.sz);sun.target.position.copy(player.position);
  const n=GAME.phase==='play'?near():null,pr=$('prompt');if(n){pr.style.display='block';pr.textContent=touchOn()?n[2].replace(/^E\s*[—·-]\s*/,'👆 상호작용 버튼 · '):n[2];}else pr.style.display='none';if(window.__touchAct)window.__touchAct(!!n);if(window.__runSync&&!TOUCH.run)window.__runSync();
  renderer.render(scene,camera);requestAnimationFrame(loop);}
camera.position.set(0,12,44);
startStory();
/* ----- GLB 교체 훅: assets/ 에 파일을 넣고 아래 목록에 적으면 자동으로 절차 모델 대신 사용 ----- */
const GLB={player:null,goat:null,house:null,barn:null};   // 예: player:'assets/girl.glb'
const glbLoader=new GLTFLoader();
function swapGLB(key,target,{scale=1,y=0,rotY=0}={}){const url=GLB[key];if(!url)return;glbLoader.load(url,gl=>{const m=gl.scene;m.scale.setScalar(scale);m.position.y=y;m.rotation.y=rotY;m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});target.children.slice().forEach(c=>target.remove(c));target.add(m);if(gl.animations.length){const mx=new THREE.AnimationMixer(m);gl.animations.forEach(a=>mx.clipAction(a).play());target.userData.mixer=mx;}},undefined,()=>console.warn('GLB 로드 실패 (절차 모델 유지):',url));}
swapGLB('player',player,{scale:1});
window.__v={player,houses,doors:[door1,door2,door3,doorB],tp:(x,z)=>{player.position.x=x;player.position.z=z;},set yaw(v){yaw=v;},set facing(v){facing=v;player.rotation.y=v;},get facing(){return facing;},set pitch(v){pitch=v;},set dist(v){dist=v;},get yaw(){return yaw;},get pitch(){return pitch;},get dist(){return dist;},CTRL,TOUCH,keys,S:()=>S,say,interact,get camBlend(){return camBlend;},get moveYaw(){return moveYaw;},get cPitch(){return cPitch;},set cPitch(v){cPitch=v;},get cDist(){return cDist;},set cDist(v){cDist=v;},get CLICKT(){return CLICKT;},groundClick,player_pos:()=>player.position};
loop();
