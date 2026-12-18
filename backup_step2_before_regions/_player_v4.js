/* ===== 주인공 v4 : 부드러운 스타일라이즈드 3D (참고 이미지: 올리브 멜빵바지·노란 장화·주황 장갑·밀짚모자) ===== */
function makePlayer(){const g=new THREE.Group();
 const cv=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);return t;};
 const weave=(base,dark,light)=>(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<h;i+=3){x.fillStyle=dark;x.globalAlpha=.1+Math.random()*.08;x.fillRect(0,i,w,1);}for(let i=0;i<w;i+=3){x.fillStyle=light;x.globalAlpha=.06+Math.random()*.06;x.fillRect(i,0,1,h);}x.globalAlpha=1;for(let i=0;i<600;i++){x.fillStyle=Math.random()<.5?'rgba(0,0,0,.06)':'rgba(255,255,230,.06)';x.fillRect(Math.random()*w,Math.random()*h,2,2);}};
 const fabricTex=cv(128,128,weave('#707b3e','#000','#dfe8a0'),[3,3]),pocketTex=cv(128,128,weave('#707b3e','#000','#dfe8a0'),[7,7]),linenTex=cv(128,128,weave('#efe2c2','#6a5a30','#fff'),[3,3]);
 const strawTex=cv(128,256,(x,w,h)=>{for(let r=0;r<32;r++){x.fillStyle=r%2?'#e3b45a':'#f0c878';x.fillRect(0,r*8,w,8);x.fillStyle='rgba(90,55,10,.35)';x.fillRect(0,r*8,w,1.5);}for(let i=0;i<900;i++){x.strokeStyle=Math.random()<.5?'rgba(255,235,170,.35)':'rgba(110,70,20,.3)';x.beginPath();const px=Math.random()*w,py=Math.random()*h;x.moveTo(px,py);x.lineTo(px+(Math.random()-.5)*5,py+3+Math.random()*5);x.stroke();}},[1,1]);
 const M=(c,r=.8,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
 const skin=new THREE.MeshPhysicalMaterial({color:0xffd2ae,roughness:.55,sheen:.3,sheenColor:new THREE.Color(0xffc0a0),sheenRoughness:.6});
 const olive=M(0xffffff,.95,{map:fabricTex}),oliveP=M(0xffffff,.95,{map:pocketTex}),oliveD=M(0x57602f,.95),linen=M(0xffffff,.95,{map:linenTex}),linenD=M(0xe3d3a8,.95);
 const orange=M(0xe8741f,1),yellow=new THREE.MeshPhysicalMaterial({color:0xf6c315,roughness:.18,clearcoat:1,clearcoatRoughness:.08}),brownS=M(0x7a5330,.7),gold=M(0xd2a23c,.3,{metalness:.85}),hairM=M(0x3a2216,.45,{}),white=M(0xffffff,.2),dark=M(0x1a0e0a,.2),iris=M(0x6a3a1e,.25);
 const ell=(rx,ry,rz,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;return o;};
 const cap=(r,l,m,x=0,y=0,z=0,sx=1,sz=1)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,8,24),m);o.position.set(x,y,z);o.scale.set(sx,1,sz);o.castShadow=true;return o;};
 const tor=(R2,t,m,x,y,z,flat=true)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(R2,t,12,36),m);if(flat)o.rotation.x=Math.PI/2;o.position.set(x,y,z);o.castShadow=true;return o;};
 function rrect(w,h,r,d,m,x,y,z){const s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:4,curveSegments:8});geo.translate(0,0,-d/2);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;return o;}
 function bar(p1,p2,r,m){const a=new THREE.Vector3(...p1),b=new THREE.Vector3(...p2),d=b.clone().sub(a),len=d.length();const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,6,12),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;return o;}
 /* ---- 몸통 ---- */
 g.add(ell(.27,.3,.22,linen,0,1.78,0));
 g.add(ell(.31,.28,.24,olive,0,1.44,0));
 g.add(ell(.35,.22,.27,olive,0,1.24,0));
 g.add(tor(.31,.025,oliveD,0,1.34,0));
 g.add(ell(.2,.21,.07,olive,0,1.64,.2));                                  // 가슴받이
 g.add(rrect(.24,.17,.04,.035,oliveP,0,1.6,.255));g.add(rrect(.25,.045,.02,.04,oliveD,0,1.69,.26));   // 주머니 + 덮개
 for(const s of[-1,1]){g.add(bar([s*.12,1.72,.2],[s*.2,1.98,.04],.035,olive));g.add(ell(.032,.032,.02,gold,s*.14,1.74,.255));g.add(ell(.04,.04,.025,gold,s*.19,1.96,.07));
   const c=cap(.05,.08,linenD,s*.09,1.95,.14);c.rotation.z=s*.9;g.add(c);}
 g.add(cap(.09,.08,skin,0,1.99,0));                                       // 목
 /* ---- 다리 (헐렁한 카고 멜빵바지 + 윤나는 노란 장화) ---- */
 const L=[],A=[];
 for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.16,1.2,0);g.add(l);L.push(l);
  l.add(cap(.2,.34,olive,0,-.4,0));l.add(tor(.19,.04,oliveD,0,-.66,0));
  const cp=rrect(.2,.26,.03,.04,oliveP,s*.2,-.3,0);cp.rotation.y=s*Math.PI/2;l.add(cp);const fl=rrect(.21,.06,.02,.045,oliveD,s*.205,-.2,0);fl.rotation.y=s*Math.PI/2;l.add(fl);
  l.add(cap(.145,.3,yellow,0,-.97,0));l.add(ell(.17,.1,.27,yellow,0,-1.16,.1));l.add(ell(.17,.035,.29,brownS,0,-1.235,.1));l.add(tor(.15,.018,yellow,0,-.7,0));
  const a=new THREE.Group();a.position.set(s*.33,1.86,0);a.rotation.z=s*.2;g.add(a);A.push(a);
  a.add(ell(.12,.12,.12,linen,0,0,0));a.add(cap(.095,.2,linen,0,-.2,0));a.add(tor(.105,.05,linenD,0,-.37,0));a.add(cap(.07,.14,skin,0,-.5,0));
  a.add(tor(.08,.03,orange,0,-.6,0));a.add(ell(.085,.13,.06,orange,0,-.73,0));a.add(cap(.03,.06,orange,s*.08,-.68,.03));}
 g.userData.legs=L;g.userData.arms=A;
 /* ---- 머리 ---- */
 const head=new THREE.Group();head.position.set(0,2.2,0);g.add(head);
 head.add(ell(.29,.32,.29,skin));head.add(ell(.21,.18,.21,skin,0,-.13,.06));
 for(const s of[-1,1]){const x=s*.115;
  head.add(ell(.078,.09,.04,white,x,.02,.255));head.add(ell(.06,.072,.03,iris,x,.015,.277));head.add(ell(.034,.04,.02,dark,x,.015,.292));
  head.add(ell(.022,.022,.012,white,x+.02,.05,.302));head.add(ell(.011,.011,.008,white,x-.02,-.02,.302));
  const lid=new THREE.Mesh(new THREE.TorusGeometry(.082,.011,6,18,Math.PI),dark);lid.position.set(x,.07,.262);lid.scale.set(1,1.1,1);head.add(lid);
  const fl=cap(.007,.04,dark,s*.2,.075,.245);fl.rotation.z=s*-.9;head.add(fl);
  const br=new THREE.Mesh(new THREE.TorusGeometry(.085,.01,6,14,Math.PI*.7),hairM);br.position.set(x,.17,.25);br.rotation.z=s>0?Math.PI*.12:Math.PI*.18;head.add(br);
  const ch=ell(.07,.045,.02,M(0xf08a78,.7,{transparent:true,opacity:.55}),s*.19,-.07,.235);head.add(ch);
  head.add(ell(.045,.065,.03,skin,s*.29,-.02,0));}
 head.add(ell(.026,.028,.028,M(0xe8a07e,.5),0,-.04,.3));
 const sm2=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,8,16,Math.PI),M(0xb04c4c,.4));sm2.position.set(0,-.1,.275);sm2.rotation.z=Math.PI;head.add(sm2);
 /* 머리카락 */
 head.add(ell(.35,.37,.33,hairM,0,.05,-.07));head.add(ell(.33,.31,.31,hairM,0,.11,-.02));
 for(const s of[-1,1])for(let k=0;k<4;k++){const c=cap(.075-k*.006,.24,hairM,s*(.1+k*.06),.2-k*.03,.23-k*.045);c.rotation.z=s*(.75+k*.18);c.rotation.x=.15;head.add(c);}
 for(const s of[-1,1]){head.add(cap(.045,.16,hairM,s*.3,-.12,.1));const w=cap(.04,.12,hairM,s*.28,-.05,.2);w.rotation.z=s*.2;head.add(w);}
 /* 밀짚모자 (물결치는 챙 + 갈색 띠 + 매듭 끈) */
 const prof=[[0,.25],[.18,.26],[.29,.21],[.315,.09],[.34,.03],[.46,.01],[.62,.03],[.67,.045],[.63,.06],[.46,.04],[.34,.06]].map(p=>new THREE.Vector2(p[0],p[1]));
 const hg=new THREE.LatheGeometry(prof,72);{const pa=hg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),r=Math.hypot(x,z);if(r>.4){const a=Math.atan2(z,x);pa.setY(i,pa.getY(i)+Math.sin(a*3+.6)*.04*(r-.4)/.27+Math.sin(a*8)*.007);}}hg.computeVertexNormals();}
 const hat=new THREE.Group();hat.position.set(0,.2,0);hat.rotation.x=-.04;head.add(hat);
 const hm=new THREE.Mesh(hg,M(0xffffff,.95,{map:strawTex,side:THREE.DoubleSide}));hm.castShadow=true;hat.add(hm);
 hat.add(tor(.322,.028,M(0x8a6a44,.8),0,.1,0));
 for(const s of[-1,1]){const lp=tor(.055,.012,M(0xd9a94a,.9),s*.335,.07,-.06,false);lp.rotation.y=Math.PI/2;hat.add(lp);hat.add(cap(.012,.1,M(0xd9a94a,.9),s*.34,-.04,-.07));}
 /* ---- 땋은 머리 ---- */
 for(let k=0;k<15;k++){const r=.095-k*.0035,b=ell(r*1.1,r*1.35,r,hairM,(k%2?1:-1)*.022,2.0-k*.056,-.3-Math.sin(k*.25)*.03);b.rotation.z=(k%2?1:-1)*.55;g.add(b);}
 g.add(tor(.055,.02,M(0xd9b45a,.7),0,1.16,-.31));g.add(ell(.05,.1,.045,hairM,0,1.07,-.31));
 head.scale.setScalar(1.18);head.position.y=2.26;hat.scale.setScalar(1.08);g.userData.head=head;g.scale.setScalar(.9);return g;}
