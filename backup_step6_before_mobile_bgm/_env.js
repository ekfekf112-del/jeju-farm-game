/* ===== 환경 : 낮과 밤 · 계절 · 날씨(맑음/흐림/바람/비/눈) ===== */
const SEASONS=[['봄','🌸'],['여름','☀️'],['가을','🍂'],['겨울','❄️']];
const SEASON_TINT=[[1.12,1.14,.92],[.92,1.06,.84],[1.6,.92,.42],[.78,.84,.82]];
const SEASON_SNOW=[0,0,0,1];
const WEATHERS={clear:['맑음','☀️',1],cloudy:['흐림','☁️',1.5],windy:['강풍','🌬️',3.4],rain:['비','🌧️',2.1],snow:['눈','🌨️',1.2]};
const CLK={day:0,hour:7.5};
const ENV={clock:CLK,season:0,seasonOff:0,weather:'clear',wMode:'auto',tFreeze:false,wLeft:160,speed:1,dayf:1,warm:0,
  rainI:0,cloudI:.3,windI:1,snowI:0,sx:60,sy:85,sz:35,tint:new THREE.Color(1,1,1),snowAmt:0,
  fogC:new THREE.Color(0xcfe5f0),bgC:new THREE.Color(0xbfe0f5),skyC:new THREE.Color(1,1,1),sunC:new THREE.Color(0xfff0d2)};
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const lerpTo=(a,b,k)=>a+(b-a)*k;
/* 별 / 달 */
const stars=new THREE.Points((()=>{const g=new THREE.BufferGeometry(),p=[];for(let i=0;i<800;i++){const u=Math.random(),v=Math.random()*.98+.02,th=u*6.283,ph=Math.acos(v);p.push(600*Math.sin(ph)*Math.cos(th),600*Math.cos(ph),600*Math.sin(ph)*Math.sin(th));}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return g;})(),new THREE.PointsMaterial({color:0xffffff,size:2.4,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));stars.renderOrder=-9;scene.add(stars);
const moonTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,10,64,64,62);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(.42,'rgba(255,246,210,1)');g.addColorStop(.5,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle='rgba(200,190,160,.5)';for(const[a,b,r]of[[52,54,7],[74,70,5],[60,78,4]]){x.beginPath();x.arc(a,b,r,0,6.3);x.fill();}return new THREE.CanvasTexture(c);})();
const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex,transparent:true,fog:false,depthWrite:false,opacity:0}));moon.scale.set(70,70,1);moon.renderOrder=-8;scene.add(moon);
/* 비 / 눈 */
const PN=1400,precip=new THREE.Group();precip.visible=false;scene.add(precip);
const rainGeo=new THREE.BufferGeometry(),rainBase=new Float32Array(PN*3),rainPos=new Float32Array(PN*6);
for(let i=0;i<PN;i++){rainBase[i*3]=(Math.random()-.5)*50;rainBase[i*3+1]=Math.random()*32;rainBase[i*3+2]=(Math.random()-.5)*50;}
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:0xbfd4ee,transparent:true,opacity:.0,fog:true,depthWrite:false});const rainL=new THREE.LineSegments(rainGeo,rainMat);rainL.frustumCulled=false;precip.add(rainL);
const snowGeo=new THREE.BufferGeometry(),snowPos=new Float32Array(PN*3),snowBase=new Float32Array(PN*3);for(let i=0;i<PN;i++){snowBase[i*3]=(Math.random()-.5)*50;snowBase[i*3+1]=Math.random()*32;snowBase[i*3+2]=(Math.random()-.5)*50;}
snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));
const dotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
const snowMat=new THREE.PointsMaterial({map:dotTex,color:0xffffff,size:.38,transparent:true,opacity:0,depthWrite:false});const snowP=new THREE.Points(snowGeo,snowMat);snowP.frustumCulled=false;precip.add(snowP);
/* 날씨 뽑기 */
function rollWeather(){const s=ENV.season,r=Math.random();let w;
  if(ENV.wMode&&ENV.wMode!=='auto'){ENV.wLeft=999;return;}   // 날씨 고정 중
  if(s===0)w=r<.55?'clear':r<.78?'cloudy':r<.88?'rain':'windy';
  else if(s===1)w=r<.6?'clear':r<.78?'cloudy':r<.9?'rain':'windy';
  else if(s===2)w=r<.55?'clear':r<.78?'cloudy':r<.92?'windy':'rain';
  else w=r<.45?'clear':r<.65?'cloudy':r<.88?'snow':'windy';
  setWeather(w);}
function setWeather(w){if(w==='rain'&&ENV.season===3)w='snow';if(w==='snow'&&ENV.season!==3)w='rain';ENV.weather=w;ENV.wLeft=130+Math.random()*130;
  toast(`${WEATHERS[w][1]} 날씨가 바뀌었어요 — ${WEATHERS[w][0]}`,2600);}
const WORD=h=>h<5?'한밤중':h<7?'새벽':h<11?'아침':h<14?'한낮':h<17?'오후':h<19.5?'저녁':h<22?'밤':'한밤중';
function envLabel(){const W=WEATHERS[ENV.weather],S=SEASONS[ENV.season],wl=ENV.windI>2.6?'매우 강함':ENV.windI>1.7?'강함':ENV.windI>1.2?'약간':'약함';
  return `${S[1]} ${S[0]} · ${W[1]} ${W[0]} · 🍃바람 ${wl} · ${ENV.clock.day+1}일째`;}
/* 조작 버튼 */
{const bar=el('div','position:fixed;left:18px;bottom:48px;display:flex;flex-direction:column;gap:6px');bar.id='envbar';
 const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='padding:6px 12px;font:700 12.5px Malgun Gothic,sans-serif;background:rgba(255,211,106,.95);border:0;border-radius:16px;cursor:pointer;color:#3a2410;text-align:left';b.onclick=()=>{fn();b.blur();};b.onkeydown=e=>e.preventDefault();bar.appendChild(b);return b;};
 mk('🍃 계절 바꾸기',()=>{ENV.seasonOff++;ENV.season=(Math.floor(ENV.clock.day/3)+ENV.seasonOff)%4;if(ENV.weather==='snow'&&ENV.season!==3)ENV.weather='rain';toast(`${SEASONS[ENV.season][1]} ${SEASONS[ENV.season][0]}이 되었어요!`,2200);});
 mk('☁️ 날씨 바꾸기',()=>{const ks=ENV.season===3?['clear','cloudy','snow','windy']:['clear','cloudy','rain','windy'];setWeather(ks[(ks.indexOf(ENV.weather)+1)%ks.length]);});
 const tb=mk('⏩ 시간 빠르게',()=>{ENV.speed=ENV.speed===1?12:1;tb.textContent=ENV.speed===1?'⏩ 시간 빠르게':'⏸ 보통 속도로';});
 mk('🌙/☀️ 시간 넘기기',()=>{ENV.clock.hour=(ENV.clock.hour+3)%24;if(ENV.clock.hour<3)ENV.clock.day++;});}
const _tmp=new THREE.Color();
function envUpdate(dt,t){
  const E=ENV,h=E.clock.hour;
  E.season=(Math.floor(E.clock.day/3)+E.seasonOff)%4;
  E.wLeft-=dt;if(E.wLeft<=0)rollWeather();
  const w=E.weather,k=Math.min(1,dt*1.5);
  const rainT=w==='rain'?1:0,snowT=w==='snow'?1:0,cloudT=({clear:.25,cloudy:.9,windy:.5,rain:1,snow:.9})[w],windT=WEATHERS[w][2];
  E.rainI=lerpTo(E.rainI,rainT,k);E.snowI=lerpTo(E.snowI,snowT,k);E.cloudI=lerpTo(E.cloudI,cloudT,k);E.windI=lerpTo(E.windI,windT,k);windU.value=E.windI;
  E.snowAmt=lerpTo(E.snowAmt,SEASON_SNOW[E.season],Math.min(1,dt*.35));
  const gray=Math.min(1,E.cloudI*.55+E.rainI*.35);
  /* 낮/밤 */
  const df=sstep(5.4,7.2,h)*(1-sstep(18.2,20,h));E.dayf=df;
  const warm=Math.max(0,1-Math.abs(h-6.3)/1.4)+Math.max(0,1-Math.abs(h-19)/1.5);E.warm=Math.min(1,warm);
  const night=1-df;
  /* 해/달 */
  let sx,sy,sz;if(h>=6&&h<=19){const a=(h-6)/13*Math.PI;sx=Math.cos(a)*92;sy=Math.sin(a)*92+6;sz=34;}else{const hn=(h>=19?h-19:h+5)/11,a=hn*Math.PI;sx=Math.cos(a)*70;sy=Math.sin(a)*80+10;sz=-30;}
  E.sx=sx;E.sy=sy;E.sz=sz;
  const sunI=(2.4*(1-.62*gray)*df+1.0*night)*(1-.2*E.snowAmt*0);
  sun.intensity=lerpTo(sun.intensity,sunI*(1-.3*E.rainI),Math.min(1,dt*4));
  _tmp.set(0xfff0d2).lerp(new THREE.Color(0xff9a52),E.warm*.8);if(night>.5)_tmp.set(0x9ab4ff);sun.color.lerp(_tmp,Math.min(1,dt*3));
  hemi.intensity=lerpTo(hemi.intensity,.92*df*(1-.3*gray)+.62*night,Math.min(1,dt*4));
  hemi.color.set(night>.5?0x5a74b8:0xcfe6ff).lerp(new THREE.Color(0xffc89a),E.warm*.35);hemi.groundColor.set(night>.5?0x151a2a:0x6f7f48);
  /* 하늘 / 안개 */
  const dayBg=new THREE.Color(0xbfe0f5).lerp(new THREE.Color(0x8c97a3),gray*.75),nightBg=new THREE.Color(0x070b20);
  E.bgC.copy(nightBg).lerp(dayBg,df).lerp(new THREE.Color(0xf0a070),E.warm*.45);
  scene.background=E.bgC;scene.fog.color.copy(E.bgC).lerp(new THREE.Color(0xffffff),.04);
  const fn=lerpTo(150,34,E.rainI+E.snowI*.8)*(df>.3?1:.55)+0*gray,ff=lerpTo(580,230,Math.max(E.rainI,E.snowI*.9,gray*.4));
  scene.fog.near=lerpTo(scene.fog.near,Math.max(20,fn),Math.min(1,dt*2));scene.fog.far=lerpTo(scene.fog.far,night>.5?ff*.8:ff,Math.min(1,dt*2));
  skyDome.material.color.setRGB(.05,.07,.17).lerp(_tmp.setRGB(1,1,1).lerp(new THREE.Color(.62,.66,.72),gray*.8),df).lerp(new THREE.Color(1,.7,.5),E.warm*.28);
  stars.material.opacity=Math.max(0,night-.25)*(1-gray*.9);moon.material.opacity=Math.max(0,night-.3)*(1-gray*.85);
  stars.position.copy(camera.position);moon.position.set(camera.position.x+sx*5,camera.position.y+Math.max(40,sy*5),camera.position.z+sz*5-100);
  /* 구름 */
  for(const c of clouds){c.material.opacity=lerpTo(c.material.opacity,.4+.58*E.cloudI,Math.min(1,dt*2));_tmp.setRGB(1,1,1).lerp(new THREE.Color(.5,.54,.6),gray).multiplyScalar(.22+.78*df);c.material.color.copy(_tmp);}
  /* 계절 틴트 */
  const tt=SEASON_TINT[E.season];_tmp.setRGB(tt[0],tt[1],tt[2]);E.tint.lerp(_tmp,Math.min(1,dt*.8));
  terrainU.uTint.value.copy(E.tint);terrainU.uSnow.value=E.snowAmt+E.snowI*.12*(E.season===3?0:1);
  for(const m of swayMats){if(m.color)m.color.copy(m.userData.base||E.tint).multiply(E.tint);}
  /* 강수 */
  const inside=houseAt(player.position.x,player.position.z);
  precip.visible=!inside&&(E.rainI>.02||E.snowI>.02);precip.position.set(player.position.x,player.position.y-2,player.position.z);
  if(precip.visible){
    rainMat.opacity=E.rainI*.6;snowMat.opacity=E.snowI*.95;
    for(let i=0;i<PN;i++){let y=rainBase[i*3+1]-dt*32;if(y<0)y+=32;rainBase[i*3+1]=y;const x=rainBase[i*3]+0,z=rainBase[i*3+2],o=i*6,lean=.06*E.windI;rainPos[o]=x;rainPos[o+1]=y;rainPos[o+2]=z;rainPos[o+3]=x+lean*1.5;rainPos[o+4]=y+.95;rainPos[o+5]=z;}
    rainGeo.attributes.position.needsUpdate=true;
    for(let i=0;i<PN;i++){let y=snowBase[i*3+1]-dt*(2+(i%5)*.45);if(y<0)y+=32;snowBase[i*3+1]=y;snowPos[i*3]=snowBase[i*3]+Math.sin(t*.8+i)*.8+E.windI*.3*Math.sin(t*.3);snowPos[i*3+1]=y;snowPos[i*3+2]=snowBase[i*3+2]+Math.cos(t*.7+i*1.3)*.6;}
    snowGeo.attributes.position.needsUpdate=true;}
  /* 시간 흐름은 farm 쪽 CLK 와 동기 */
}
window.__e={ENV,setWeather,CLK};
