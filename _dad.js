/* =====================================================================
   13단계 — 염소대장 아버님 (흑염소 우리 안) · 염소 먹이 상점
   - 닉네임은 '염소대장 아버님' 고정. 코인으로 먹이 5가지를 살 수 있음 (QS.food)
   - 왼쪽 위 「🛒 아버님 상점」 버튼 → 바로 이동. 레벨/경험치 막대는 없앰
   - QS.rec : 플레이 기록(먹이 준 횟수, 상점에서 쓴 코인 …) → 제8장 '마지막 조각'·제주 여행록에서 사용할 자료
   ===================================================================== */
QS.food=QS.food||{};QS.rec=QS.rec||{};
const DAD_NAME='염소대장 아버님';
const recAdd=(k,n=1)=>{QS.rec[k]=(QS.rec[k]||0)+n;};
const FOOD=[
  {k:'grass',ic:'🌱',n:'목초',c:10,h:35,b:12,d:'막 벤 싱싱한 풀'},
  {k:'rape',ic:'🌼',n:'유채꽃',c:15,h:35,b:16,d:'달콤한 노란 꽃'},
  {k:'rye',ic:'🌾',n:'라이그라스 건초',c:20,h:60,b:16,d:'든든하고 고소해요'},
  {k:'mix',ic:'🥣',n:'사료',c:30,h:95,b:20,d:'한 그릇이면 배가 빵빵'},
  {k:'hwang',ic:'🍃',n:'황칠나무 잎',c:60,h:50,b:40,d:'제주 보약! 친밀도 쑥쑥'}];
const foodTotal=()=>F.feed+FOOD.reduce((a,f)=>a+(QS.food[f.k]||0),0);
/* ---- 3D 모델: 검은 망사 벙거지(얼룩무늬 띠·챙), 검은 후드 집업, 검은 장화 ---- */
function makeDad(){const g=new THREE.Group(),M=(c,r=.8,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
  const cv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
  const camoT=cv(256,128,(x,w,h)=>{x.fillStyle='#8f7f58';x.fillRect(0,0,w,h);const C=['#4d5a34','#2a2a22','#b8a87c','#3a4428'];for(let i=0;i<64;i++){x.fillStyle=C[i%4];const a=(i*53)%w,b=(i*37)%h;for(const ox of[-w,0,w]){x.beginPath();x.ellipse(a+ox,b,10+(i*7)%16,5+(i*3)%8,i,0,6.3);x.fill();}}});camoT.repeat.set(4,1);
  const netT=cv(64,64,(x,w,h)=>{x.fillStyle='#26262a';x.fillRect(0,0,w,h);x.strokeStyle='#5a5a62';x.lineWidth=3;for(let i=-64;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();x.beginPath();x.moveTo(i+64,0);x.lineTo(i,64);x.stroke();}});netT.repeat.set(12,5);
  const skin=M(0xf0b78c,.55),hood=M(0x2b2b30,.95),hoodL=M(0x3a3a41,.95),pant=M(0x2f2b2b,.95),boot=new THREE.MeshPhysicalMaterial({color:0x17181c,roughness:.2,clearcoat:.8}),hair=M(0x1d1715,.6),dark=M(0x140c08,.2),white=M(0xffffff,.25),iris=M(0x5a3218,.25),zip=M(0x9a9aa2,.35,{metalness:.7}),camo=M(0xffffff,.9,{map:camoT,side:THREE.DoubleSide}),net=M(0xffffff,.9,{map:netT});
  const sp=(p,rx,ry,rz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
  const cp=(p,r,l,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,8,18),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
  for(const s of[-1,1]){cp(g,.19,.3,pant,s*.2,.72,0);cp(g,.16,.26,boot,s*.2,.34,0);sp(g,.18,.13,.29,boot,s*.2,.12,.09);const c=new THREE.Mesh(new THREE.TorusGeometry(.17,.028,8,24),boot);c.rotation.x=Math.PI/2;c.position.set(s*.2,.53,0);g.add(c);}
  sp(g,.42,.44,.33,hood,0,1.22,0);sp(g,.4,.2,.32,hood,0,.98,0);sp(g,.36,.22,.29,hood,0,1.47,0);
  const hem=new THREE.Mesh(new THREE.TorusGeometry(.36,.045,8,30),hoodL);hem.rotation.x=Math.PI/2;hem.scale.y=.82;hem.position.y=.92;g.add(hem);
  {const h=new THREE.Mesh(new THREE.TorusGeometry(.26,.11,10,26),hoodL);h.rotation.x=Math.PI/2-.25;h.position.set(0,1.62,-.05);h.castShadow=true;g.add(h);sp(g,.25,.25,.15,hoodL,0,1.45,-.28);}
  const z=new THREE.Mesh(new THREE.BoxGeometry(.035,.6,.03),zip);z.position.set(0,1.24,.335);z.rotation.x=-.04;g.add(z);const pl=new THREE.Mesh(new THREE.BoxGeometry(.06,.1,.03),zip);pl.position.set(0,1.5,.31);g.add(pl);
  for(const s of[-1,1]){const pk=new THREE.Mesh(new THREE.BoxGeometry(.025,.22,.02),hoodL);pk.position.set(s*.24,1.1,.29);pk.rotation.z=s*.4;g.add(pk);
    const a=new THREE.Group();a.position.set(s*.37,1.5,0);a.rotation.z=s*.42;g.add(a);cp(a,.125,.3,hood,0,-.24,0);const cf=new THREE.Mesh(new THREE.TorusGeometry(.105,.035,8,20),hoodL);cf.rotation.x=Math.PI/2;cf.position.y=-.46;a.add(cf);sp(a,.1,.12,.085,skin,0,-.57,0);sp(a,.035,.06,.035,skin,-s*.07,-.55,.05);g[s>0?'armR':'armL']=a;}
  /* 머리 */
  const h=new THREE.Group();h.position.set(0,2,0);g.add(h);g.head=h;sp(h,.4,.38,.36,skin,0,0,0);sp(h,.3,.2,.27,skin,0,-.17,.05);sp(h,.415,.34,.36,hair,0,.08,-.07);sp(h,.34,.24,.2,hair,0,-.12,-.18);
  for(const s of[-1,1]){sp(h,.075,.1,.055,skin,s*.4,-.03,.02);cp(h,.04,.1,hair,s*.355,.05,.17);
    sp(h,.076,.085,.035,white,s*.145,-.005,.325);sp(h,.058,.068,.03,iris,s*.142,-.008,.342);sp(h,.034,.042,.02,dark,s*.142,-.008,.362);sp(h,.02,.02,.012,white,s*.142+.02,.022,.376);
    const lid=new THREE.Mesh(new THREE.TorusGeometry(.078,.012,6,18,Math.PI),dark);lid.position.set(s*.145,.035,.335);h.add(lid);const br=cp(h,.022,.12,hair,s*.15,.15,.325);br.rotation.z=Math.PI/2+s*.14;
    sp(h,.07,.045,.02,M(0xf08a70,.8,{transparent:true,opacity:.5}),s*.245,-.11,.29);}
  for(let i=0;i<5;i++){const f=cp(h,.045,.1,hair,(i-2)*.12,.225-Math.abs(i-2)*.015,.27-Math.abs(i-2)*.03);f.rotation.z=(i-2)*.25+.25;f.rotation.x=-.25;}
  sp(h,.034,.032,.034,M(0xe09a70,.55),0,-.07,.365);const sm=new THREE.Mesh(new THREE.TorusGeometry(.085,.013,6,18,Math.PI*.8),M(0x9a4238,.5));sm.position.set(0,-.13,.335);sm.rotation.z=Math.PI*1.1;h.add(sm);
  /* 벙거지 */
  const hat=new THREE.Group();hat.position.set(0,.2,-.01);hat.rotation.x=-.06;h.add(hat);
  const crown=new THREE.Mesh(new THREE.LatheGeometry([[0,.42],[.2,.41],[.33,.34],[.4,.2],[.425,0]].map(p=>new THREE.Vector2(p[0],p[1])),48),net);crown.castShadow=true;hat.add(crown);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.428,.436,.11,48,1,true),camo);band.position.y=.03;hat.add(band);
  const wav=(pr,m)=>{const G=new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(p[0],p[1])),64),q=G.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getZ(i),r=Math.hypot(x,y);if(r>.45){const a=Math.atan2(y,x);q.setY(i,q.getY(i)+(Math.cos(a*2)*-.05+Math.sin(a*3)*.018)*(r-.45)/.25);}}G.computeVertexNormals();const o=new THREE.Mesh(G,m);o.castShadow=true;hat.add(o);};
  wav([[.42,-.01],[.52,-.045],[.66,-.1]],M(0x2a2a2e,.95,{side:THREE.DoubleSide}));wav([[.65,-.092],[.69,-.115],[.655,-.125]],camo);wav([[.42,-.03],[.54,-.065],[.655,-.118]],camo);
  /* 턱끈 */
  for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3([new THREE.Vector3(s*.41,.12,.06),new THREE.Vector3(s*.36,-.15,.2),new THREE.Vector3(s*.17,-.36,.26),new THREE.Vector3(0,-.43,.27)]);h.add(new THREE.Mesh(new THREE.TubeGeometry(c,18,.011,6),dark));}sp(h,.03,.045,.03,dark,0,-.45,.27);
  g.scale.setScalar(.98);return g;}
/* ---- 아버님 얼굴 사진 (대화창·상점에 사용): 3D 모델을 작게 찍음 ---- */
function dadPortrait(){try{const N=192,sc=new THREE.Scene();sc.background=new THREE.Color(0xcfa865);const d=makeDad();d.position.y=-2.02;sc.add(d);sc.add(new THREE.HemisphereLight(0xffffff,0xb89a70,1.6));const L=new THREE.DirectionalLight(0xfff0d8,1.9);L.position.set(1.5,2,4);sc.add(L);
  const cam=new THREE.PerspectiveCamera(30,1,.1,20);cam.position.set(.25,.1,3);cam.lookAt(0,.07,0);const rt=new THREE.WebGLRenderTarget(N,N,{samples:4});renderer.setRenderTarget(rt);renderer.render(sc,cam);const b=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(rt,0,0,N,N,b);renderer.setRenderTarget(null);rt.dispose();
  const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);for(let y=0;y<N;y++)for(let i=0;i<N;i++){const s=((N-1-y)*N+i)*4,t=(y*N+i)*4;for(let k=0;k<3;k++)im.data[t+k]=255*Math.pow(b[s+k]/255,1/2.2);im.data[t+3]=255;}x.putImageData(im,0,0);return c.toDataURL();}catch(e){renderer.setRenderTarget(null);console.warn(e);return'';}}
/* ---- 우리 안에 세우기 ---- */
const DAD={built:false,in:0,hint:0};
function dadBuild(){if(DAD.built)return;DAD.built=true;DAD.P=openSpot(31,-10.6,.7);const[x,z]=DAD.P,y=H(x,z);DAD.g=makeDad();DAD.g.position.set(x,y,z);scene.add(DAD.g);solids.push({x,z,r:.7});PORT.dad=dadPortrait();
  DAD.tg=mkTag(DAD_NAME);scene.add(DAD.tg);DAD.mk=new THREE.Sprite(new THREE.SpriteMaterial({map:icon('🛒'),transparent:true,depthTest:false}));DAD.mk.renderOrder=30;scene.add(DAD.mk);
  /* 작은 진열대 + 간판 */
  const G=new THREE.Group(),wd=new THREE.MeshStandardMaterial({color:0x8a5a2e,roughness:.9}),bx=(w,h,d,a,b,c,m=wd)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(a,b,c);o.castShadow=o.receiveShadow=true;G.add(o);return o;};
  bx(2.5,.12,.9,0,.72,0);for(const s of[-1,1]){bx(.12,.72,.12,s*1.1,.36,.3);bx(.12,2.5,.12,s*1.1,1.25,-.38);}
  const cols=[0x6fbf4a,0xffd42a,0xd9b45a,0xb07a42,0x2f7a3a];cols.forEach((c,i)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,.2,14),new THREE.MeshStandardMaterial({color:0xc99a5e,roughness:1}));b.position.set((i-2)*.48,.88,.05);G.add(b);const m=new THREE.MeshStandardMaterial({color:c,roughness:.9});for(let k=0;k<6;k++){const o=new THREE.Mesh(new THREE.IcosahedronGeometry(.085,0),m);o.position.set((i-2)*.48+Math.cos(k)*.1,1.0+(k%2)*.05,.05+Math.sin(k)*.1);G.add(o);}});
  const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle='#fff3cf';q.fillRect(0,0,512,128);q.strokeStyle='#d2302a';q.lineWidth=12;q.strokeRect(6,6,500,116);q.fillStyle='#d2302a';q.font='900 58px Malgun Gothic,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('🛒 염소 먹이 상점',256,68);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;bx(2.5,.62,.07,0,2.3,-.38);const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.44,.6),new THREE.MeshStandardMaterial({map:tx,roughness:.8}));sg.position.set(0,2.3,-.34);G.add(sg);
  const[a,b]=openSpot(x+2.3,z-.9,.9);G.position.set(a,H(a,b),b);scene.add(G);solids.push({x:a,z:b,r:1.1});}
function dadTick(dt,t){dadBuild();const vis=!window.__mgActive;DAD.g.visible=DAD.tg.visible=DAD.mk.visible=vis;if(!vis)return;const p=player.position,[x,z]=DAD.P,y=H(x,z),d=Math.hypot(p.x-x,p.z-z);
  const want=d<10?Math.atan2(p.x-x,p.z-z):0,df=want-DAD.g.rotation.y;DAD.g.rotation.y+=Math.atan2(Math.sin(df),Math.cos(df))*Math.min(1,dt*4);DAD.g.head.rotation.z=Math.sin(t*1.1)*.04;DAD.g.position.y=y+Math.abs(Math.sin(t*1.6))*.025;DAD.g.armR.rotation.z=d<8&&d>3?2.3+Math.sin(t*7)*.3:.42;
  const k=Math.max(1,Math.min(2.4,d/11));DAD.tg.scale.set(2.3*k,.575*k,1);DAD.tg.position.set(x,y+2.95,z);let q=false;try{q=c7On()&&QS.c7===2;}catch(e){}const ic=q?'❗':'🛒';if(DAD.ic!==ic){DAD.ic=ic;DAD.mk.material.map=icon(ic);DAD.mk.material.needsUpdate=true;}DAD.mk.scale.set(.9*k,.9*k,1);DAD.mk.position.set(x,y+3.3+.45*k+Math.sin(t*3)*.1,z);
  if(d>5.5)DAD.in=0;if(d<3.2&&!DAD.in&&!uxBusy()&&QS.tut>=5){if(q||!QS.dadMet){DAD.in=1;dadTalk();}}
  /* 코인이 생겼는데 아직 상점을 모르면 한 번씩 알려 줌 */
  if(!QS.dadMet&&QS.stage>=6&&!uxBusy()&&!document.querySelector('.clearCard')){DAD.hint+=dt;if(DAD.hint>16){DAD.hint=-60;objBan.innerHTML='<small>🛒 염소 먹이 상점이 열려 있어요</small>모은 코인으로 먹이를 살 수 있어요!<div style="font-size:13px;margin-top:2px">왼쪽 위 「🛒 아버님 상점」 버튼을 눌러 보세요</div>';objBan.classList.add('on');setTimeout(()=>objBan.classList.remove('on'),4600);}}}
function dadNear(L){if(!DAD.built||QD.open)return;const d=Math.hypot(player.position.x-DAD.P[0],player.position.z-DAD.P[1]);if(d<3.3)L.push([d*.4-2.4,'dad','E · 염소대장 아버님 (먹이 상점)']);}
function dadAct(n){if(n[1]!=='dad')return false;dadTalk();return true;}
function goDad(){if(GAME.phase!=='play'||QD.open||window.__mgActive||MG.state!=='hub'||window.__frz)return;if(tutBlock()){toast('먼저 안내를 끝까지 따라가 보세요 🙂',1600);return;}if(C2.chase&&C2.chase.on){toast('🗿 지금은 돌하르방을 따라가는 중이에요! 끝나고 들러요',2200);return;}dadBuild();const[x,z]=openSpot(DAD.P[0]-.5,DAD.P[1]+2.4,.4),fc=Math.atan2(DAD.P[0]-x,DAD.P[1]-z);
  mgTransition('','',()=>{player.position.set(x,H(x,z),z);floorY=H(x,z);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;DAD.in=1;},()=>setTimeout(()=>{if(!QD.open)dadTalk();},150));}
function dadTalk(){SFX.talk();try{if(c7On()&&QS.c7===2){c7Dad();return;}}catch(e){}
  if(!QS.dadMet){dialogue([{who:'dad',text:'어, 왔냐. 나는 이 농장 흑염소들 대장이다. 다들 「염소대장 아버님」이라고 부르지.'},{who:'dad',text:'동전 모이면 나한테 와라. 유채꽃, 라이그라스 건초, 사료, 황칠나무, 목초… 염소들 좋아하는 건 다 있다.'},{who:'dad',text:'맛있는 걸 줄수록 염소들이 너를 더 따를 거다. 자, 첫 손님 선물이다!'}],()=>{QS.dadMet=1;QS.food.grass=(QS.food.grass||0)+3;qsave();SFX.accept();toast('🌱 목초 3개를 선물로 받았어요!',2400);openDad();});return;}
  openDad();}
/* ---- 상점 화면 ---- */
const dsBox=el('div','position:fixed;inset:0;z-index:58;display:none;align-items:center;justify-content:center;background:rgba(20,12,4,.6);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)');dsBox.id='dsBox';
{const st=document.createElement('style');st.textContent=`#dsBox .p{width:min(740px,calc(var(--gw)*95));max-height:calc(var(--gh)*95);overflow:auto;box-sizing:border-box;background:#fff3cf;border:4px solid #e09b1a;border-radius:22px;padding:10px 14px;color:#3a2410;font:14px/1.4 Malgun Gothic,sans-serif}
#dsBox .h{display:flex;align-items:center;gap:10px}#dsBox .h img{width:62px;height:62px;border-radius:16px;border:3px solid #e09b1a;flex:none}#dsBox .coin{margin-left:auto;background:#3a2410;color:#ffd35a;border-radius:16px;padding:6px 14px;font-weight:800;font-size:17px;white-space:nowrap}
#dsBox .g{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin:8px 0}#dsBox .c{background:#fbe6b0;border-radius:16px;padding:7px 6px;text-align:center;display:flex;flex-direction:column;position:relative}#dsBox .c i{font-style:normal;font-size:32px;line-height:1.15}#dsBox .c b{font-size:14px;line-height:1.2;min-height:1.2em}#dsBox .c small{font-size:11.5px;color:#7a5a30;line-height:1.3;flex:1}#dsBox .own{position:absolute;right:6px;top:6px;background:#2e7d32;color:#fff;border-radius:10px;padding:0 7px;font-weight:800;font-size:12px}
#dsBox button{border:0;border-radius:13px;font:800 15px Malgun Gothic,sans-serif;min-height:44px;cursor:pointer;touch-action:manipulation}#dsBox .buy{margin-top:5px;background:#d2302a;color:#fff}#dsBox .buy.no{background:#b9ab93}#dsBox .x{background:#2a6aa0;color:#fff;padding:0 18px}
html.port #dsBox .g{grid-template-columns:repeat(2,1fr)}html.port #dsBox .c:last-child{grid-column:1/3}html.land #dsBox .h img{width:48px;height:48px}
#uiTL #uiShop{display:block;width:100%;margin-top:4px;min-height:32px;border:2px solid #fff3cf;border-radius:12px;background:#d2302a;color:#fff;font:800 13px Malgun Gothic,sans-serif;cursor:pointer;pointer-events:auto;touch-action:manipulation;padding:2px 8px;white-space:nowrap}html.land #uiTL #uiShop{min-height:28px;font-size:12px}html.land body.touch #uiA>div:first-child{display:none}
.coinPop{position:fixed;z-index:59;left:calc(24px + env(safe-area-inset-left));top:46px;pointer-events:none;color:#ffe14a;font:900 24px Malgun Gothic,sans-serif;text-shadow:0 2px 4px #000,0 0 6px #000;animation:cPop 1.7s ease-out forwards}@keyframes cPop{0%{opacity:0;transform:translateY(26px) scale(.7)}20%{opacity:1;transform:translateY(0) scale(1.2)}100%{opacity:0;transform:translateY(-26px)}}`;document.head.appendChild(st);}
const DAD_SAY=['오늘은 유채꽃이 아주 달다. 한 다발 줘 봐라.','배고픈 놈부터 먹여라. 그게 대장의 첫 번째 일이다.','황칠나무 잎은 귀한 거다. 겁 많은 녀석한테 줘 봐라, 금방 친해진다.','염소는 거짓말을 안 한다. 잘 먹이면 잘 따른다.','장군이 그 녀석은… 외상은 안 된다고 전해라.'];
function openDad(){dsBox.style.display='flex';window.__frz=1;DAD.say=DAD_SAY[(Math.random()*DAD_SAY.length)|0];dsRender();}
function dsClose(){dsBox.style.display='none';window.__frz=0;DAD.in=1;}
function dsRender(){dsBox.innerHTML=`<div class="p"><div class="h">${PORT.dad?`<img src="${PORT.dad}" alt="">`:''}<div><b style="font-size:17px;color:#a0521a">🛒 ${DAD_NAME}의 먹이 상점</b><div>“${DAD.say}”</div></div><div class="coin">🪙 ${QS.coins}</div></div>
  <div class="g">${FOOD.map(f=>`<div class="c">${QS.food[f.k]?`<span class="own">×${QS.food[f.k]}</span>`:''}<i>${f.ic}</i><b>${f.n}</b><small>${f.d}<br>💛 +${f.b} · 배부름 ${'●'.repeat(Math.round(f.h/32))}</small><button class="buy ${QS.coins<f.c?'no':''}" data-k="${f.k}">🪙 ${f.c} 사기</button></div>`).join('')}</div>
  <div style="display:flex;gap:10px;align-items:center"><div style="flex:1;font-size:13px">👉 산 먹이는 <b>염소 곁에 가서 「🌾 먹이」</b> 버튼을 누르면 줄 수 있어요.</div><button class="x">다 샀어요</button></div></div>`;
  dsBox.querySelectorAll('.buy').forEach(b=>b.onclick=()=>{const f=FOOD.find(q=>q.k===b.dataset.k);if(QS.coins<f.c){SFX.meh();toast('🪙 코인이 부족해요! 모험을 하면 코인을 얻을 수 있어요',2000);return;}QS.coins-=f.c;QS.food[f.k]=(QS.food[f.k]||0)+1;recAdd('spent',f.c);qsave();SFX.accept();dsRender();uiTLRender();});
  dsBox.querySelector('.x').onclick=()=>{dsClose();toast('🐐 염소 곁으로 가서 「🌾 먹이」 버튼을 눌러 보세요!',2600);};}
dsBox.addEventListener('pointerdown',e=>{if(e.target===dsBox)dsClose();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&dsBox.style.display==='flex'){dsClose();e.stopImmediatePropagation();}},true);
/* ---- 먹이 주기: 산 먹이가 있으면 고르기 ---- */
const _feedBasic=feedGoat;
feedGoat=function(gt){const own=FOOD.filter(f=>QS.food[f.k]>0);if(gt.hunger<12){toast(`${gt.n}는 배불러서 고개를 돌린다.`,1800);return;}
  if(!own.length){if(F.feed>0){recAdd('fed');_feedBasic(gt);return;}
    dialogue([{who:'narr',text:'🌾 가진 먹이가 없어요. 염소대장 아버님 상점에서 살 수 있어요!',choices:[{label:'🛒 아버님 상점으로 가기',run:()=>setTimeout(()=>{if(panelG)closePanel();goDad();},60)},{label:'나중에 할게요',run:()=>{}}]}]);return;}
  const ch=own.map(f=>({label:`${f.ic} ${f.n} ×${QS.food[f.k]} (💛 +${f.b})`,run:()=>feedWith(gt,f)}));if(F.feed>0)ch.push({label:`🌾 기본 먹이 ×${F.feed}`,run:()=>{recAdd('fed');_feedBasic(gt);}});ch.push({label:'닫기',run:()=>{}});
  dialogue([{who:gt.n==='장군이'?'goat':'narr',text:gt.n==='장군이'?'"밥이다게! 뭐냐게? 전부 다 줘도 된다게!"':`${gt.n}에게 무엇을 줄까요?`,choices:ch}]);};
function feedWith(gt,f){if(!(QS.food[f.k]>0))return;QS.food[f.k]--;recAdd('fed');spawnHay(gt);gt.eatT=2.8;gt.hunger=Math.max(0,gt.hunger-f.h);gt.bond=Math.min(100,gt.bond+f.b);gt.mood=3;if(gt.st==='flee')gt.st='graze';qsave();SFX.found();toast(`${f.ic} ${gt.n}가 ${f.n}을(를) 와작와작! 💛 +${f.b} (친밀도 ${Math.floor(gt.bond)})`.replace('을(를)',(f.n.charCodeAt(f.n.length-1)-44032)%28?'을':'를'),2400);checkFollow(gt);renderGbar(true);}
window.__dad={DAD,goDad,dadTalk,openDad,dsClose,FOOD,foodTotal,feedWith,makeDad};
