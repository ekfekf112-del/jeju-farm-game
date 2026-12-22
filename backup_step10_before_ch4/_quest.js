/* ===== NPC 대화 + 스토리 퀘스트 프레임워크 ===== */
const QKEY='jeju_quest_v1';
const QS={stage:0,fp:[0,0,0],coins:0,items:{},secret:false,seenIntro:false,
  started:false,seenOpening:false,goatGone:false,tut:0,pos:null,clk:null,farm:null};   // 3단계: 시작/오프닝/튜토리얼/위치/시간/농장 저장
Object.assign(QS,Store.read(QKEY)||{});QS.pid=PLAYER.id;
QS.side=QS.side||{};QS.tracked=QS.tracked||'main';
function qsave(){Store.write(QKEY,QS);}
/* ----- 효과음 (WebAudio) ----- */
let _ac=null;function qBeep(notes,type='triangle',vol=.16){try{_ac=_ac||new (window.AudioContext||window.webkitAudioContext)();if(_ac.state==='suspended')_ac.resume();let t=_ac.currentTime;for(const[f,d]of notes){const o=_ac.createOscillator(),g=_ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(_ac.destination);o.start(t);o.stop(t+d+.05);t+=d*.78;}}catch(e){}}
const SFX={ding:()=>qBeep([[660,.12],[880,.2]]),found:()=>qBeep([[420,.07],[560,.1]],'sine'),talk:()=>qBeep([[300,.04]],'square',.05),accept:()=>qBeep([[523,.1],[659,.14]]),fanfare:()=>qBeep([[523,.14],[659,.14],[784,.14],[1047,.45]]),meh:()=>qBeep([[520,.12],[430,.12],[500,.16]],'sawtooth',.06)};
/* ----- 초상화 (캔버스 일러스트) ----- */
function portraitURL(kind){const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,160);g.addColorStop(0,kind==='goat'?'#58704a':'#f4dca8');g.addColorStop(1,kind==='goat'?'#2e3d2a':'#d6a860');x.fillStyle=g;x.fillRect(0,0,160,160);
  const E=(cx,cy,rx,ry,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.3);x.fill();};
  const A=(cx,cy,r,a0,a1,col,w)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.arc(cx,cy,r,a0,a1);x.stroke();};
  if(kind==='halmang'){E(80,170,64,42,'#b97a3c');x.fillStyle='#e9d0a4';x.beginPath();x.moveTo(60,130);x.lineTo(80,160);x.lineTo(100,130);x.closePath();x.fill();
    E(80,78,52,54,'#ebe8e2');E(80,24,20,18,'#ebe8e2');x.strokeStyle='#d9a93a';x.lineWidth=4;x.beginPath();x.moveTo(60,22);x.lineTo(102,28);x.stroke();
    E(80,92,41,45,'#f5d4ae');A(80,76,44,Math.PI*1.1,Math.PI*1.9,'#3d8f8a',13);
    E(52,104,9,6,'rgba(255,130,120,.45)');E(108,104,9,6,'rgba(255,130,120,.45)');
    A(62,90,9,Math.PI*1.1,Math.PI*1.9,'#4a2e1a',4);A(98,90,9,Math.PI*1.1,Math.PI*1.9,'#4a2e1a',4);
    A(62,80,10,Math.PI*1.15,Math.PI*1.85,'#f4f4f0',4);A(98,80,10,Math.PI*1.15,Math.PI*1.85,'#f4f4f0',4);
    E(80,104,4,3.5,'#e7a98a');A(80,108,15,.15*Math.PI,.85*Math.PI,'#a2463e',4);
    x.strokeStyle='rgba(150,100,70,.4)';x.lineWidth=1.5;for(const dy of[0,5]){x.beginPath();x.arc(46,92+dy,9,-.5,.7);x.stroke();x.beginPath();x.arc(114,92+dy,9,Math.PI-.7,Math.PI+.5);x.stroke();}}
  else if(kind==='hero'){E(80,170,56,40,'#6f7b3a');E(80,140,22,16,'#f5d4ae');E(80,95,44,48,'#3a2216');E(80,100,38,42,'#f9d6b3');
    E(45,115,8,6,'rgba(255,120,110,.45)');E(115,115,8,6,'rgba(255,120,110,.45)');
    for(const dx of[-19,19]){E(80+dx,98,10,12,'#fff');E(80+dx,100,7,9,'#6a3a1e');E(80+dx,100,3.5,4.5,'#1a0e0a');E(80+dx+3,95,2.6,2.6,'#fff');}
    A(80,118,12,.15*Math.PI,.85*Math.PI,'#b04c4c',3.5);E(80,108,3,2.5,'#e8a07e');
    E(80,64,70,14,'#e0b258');E(80,54,34,26,'#f1c878');x.fillStyle='#8a6a44';x.fillRect(48,56,64,7);
    A(46,82,14,Math.PI*.55,Math.PI*1.2,'#3a2216',9);A(114,82,14,Math.PI*-.2,Math.PI*.45,'#3a2216',9);}
  else{E(80,175,60,45,'#0f0f12');E(80,92,44,52,'#17151a');
    x.fillStyle='#e9dcc0';for(const s of[-1,1]){x.beginPath();x.moveTo(80+s*30,52);x.quadraticCurveTo(80+s*52,10,80+s*40,6);x.quadraticCurveTo(80+s*44,34,80+s*20,50);x.closePath();x.fill();}
    E(34,70,16,9,'#17151a');E(126,70,16,9,'#17151a');
    for(const dx of[-22,22]){E(80+dx,86,11,10,'#fff');E(80+dx,87,6,7,'#111');E(80+dx+2,84,2.4,2.4,'#fff');}
    E(80,126,24,18,'#3a3036');E(70,122,3.5,3,'#111');E(90,122,3.5,3,'#111');A(80,132,10,.1*Math.PI,.9*Math.PI,'#a05050',3);}
  return c.toDataURL();}
/* ----- 대화창 ----- */
const WHO={halmang:['춘자 할망','#ffd77a'],hero:['나 (며늘아기)','#bfe3ff'],goat:['장군이','#ffc7c7'],narr:['','#dddddd'],samchon:['감귤밭 삼촌','#ffc98a'],voice:['??? 먼 곳의 목소리','#bfe8ff']};
const PORT={};for(const k of['halmang','hero','goat'])PORT[k]=portraitURL(k);
const QD={open:false,lines:[],i:0,full:'',pos:0,typing:false,onEnd:null,gotChoices:false};
const qdbox=el('div','position:fixed;left:50%;bottom:34px;transform:translateX(-50%);width:min(800px,calc(var(--gw)*94));display:none;gap:14px;align-items:stretch;background:rgba(40,26,14,.95);border:3px solid #e8c27a;border-radius:20px;padding:14px;color:#fff7e6;box-shadow:0 10px 40px rgba(0,0,0,.55);z-index:30');
qdbox.innerHTML='<div id="qdp" style="flex:0 0 122px;height:122px;border-radius:14px;border:3px solid #e8c27a;background-size:cover;background-position:center"></div><div style="flex:1;display:flex;flex-direction:column;min-width:0"><div id="qdn" style="font:700 17px Malgun Gothic,sans-serif;margin-bottom:6px"></div><div id="qdt" style="font:17px/1.65 Malgun Gothic,sans-serif;min-height:56px"></div><div id="qdc" style="margin-top:8px"></div><div id="qdh" style="text-align:right;font-size:12px;color:#e8c27a;margin-top:auto">E ▶</div></div>';
const qdp=qdbox.querySelector('#qdp'),qdn=qdbox.querySelector('#qdn'),qdt=qdbox.querySelector('#qdt'),qdc=qdbox.querySelector('#qdc'),qdh=qdbox.querySelector('#qdh');
function dialogue(lines,onEnd){QD.lines=lines;QD.i=0;QD.onEnd=onEnd||null;QD.open=true;window.__frz=1;qdbox.style.display='flex';showLine();}
function showLine(){const L=QD.lines[QD.i];const w=WHO[L.who||'narr'];qdn.textContent=w[0];qdn.style.color=w[1];qdn.style.display=w[0]?'block':'none';
  const pk=L.who&&PORT[L.who];qdp.style.display=pk?'block':'none';if(pk)qdp.style.backgroundImage=`url(${pk})`;
  QD.full=L.text;QD.pos=0;QD.typing=true;qdt.textContent='';qdc.innerHTML='';qdh.style.display='none';if(L.who==='goat')SFX.meh();}
const questCard=L=>L.quest?`<div style="margin-top:6px;padding:8px 10px;border:1px solid #ffd35a;border-radius:12px;background:rgba(255,211,90,.12);font:13.5px/1.6 Malgun Gothic,sans-serif"><div style="color:#ffd35a;font-weight:700">📜 새 퀘스트 · ${L.quest.name}</div><div>🎯 현재 목표: ${L.quest.goal}</div><div style="color:#bfe3ff">🎁 예상 보상: ${L.quest.reward}</div></div>`:'';
function typeDone(){QD.typing=false;qdt.textContent=QD.full;const L=QD.lines[QD.i];
  if(L.choices){qdh.style.display='none';qdc.innerHTML=questCard(L)+L.choices.map((c,i)=>`<button data-i="${i}" style="display:block;width:100%;margin-top:6px;padding:8px 12px;text-align:left;background:rgba(255,224,138,.16);border:1px solid #e8c27a;color:#fff7e6;font:700 15px Malgun Gothic,sans-serif;border-radius:10px;cursor:pointer">${i+1}. ${c.label}</button>`).join('');qdc.querySelectorAll('button').forEach(b=>b.onclick=()=>qChoose(+b.dataset.i));}
  else{qdh.style.display='block';qdh.textContent=QD.i>=QD.lines.length-1?'E ▶ 닫기':'E ▶';}}
function qChoose(i){const L=QD.lines[QD.i];if(!L||!L.choices||QD.typing)return;const c=L.choices[i];if(!c)return;closeDialogue(false);c.run&&c.run();}
function qAdvance(){if(!QD.open)return;if(QD.typing){typeDone();return;}const L=QD.lines[QD.i];if(L.choices)return;QD.i++;if(QD.i>=QD.lines.length)closeDialogue(true);else{showLine();}}
function closeDialogue(callEnd){QD.open=false;qdbox.style.display='none';if(typeof panelG==='undefined'||!panelG)window.__frz=0;const f=QD.onEnd;QD.onEnd=null;if(callEnd&&f)f();}
addEventListener('keydown',e=>{if(!QD.open)return;if(e.key==='1'||e.key==='2'||e.key==='3')qChoose(+e.key-1);if(e.key===' '||e.key==='Enter'){qAdvance();e.preventDefault();}});
qdbox.addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')qAdvance();});
/* ----- 퀘스트 HUD (현재 목표만) ----- */
const qhud=el('div','position:fixed;right:18px;bottom:48px;width:250px;background:rgba(40,28,16,.9);border:2px solid #ffd35a;border-radius:14px;padding:10px 14px;color:#fff7e6;font:13.5px/1.6 Malgun Gothic,sans-serif;text-shadow:0 1px 3px #000;z-index:5');
const QOBJ=()=>{const s=QS.stage,n=QS.fp.reduce((a,b)=>a+b,0);return[
  ['춘자 할망(우물가)과 대화하기','👵 마을 우물 근처로 가 보세요.'],
  ['농장에 돌아가 장군이의 자리 확인하기','🐐 목장 안쪽, 장군이가 늘 서 있던 곳.'],
  [`농장 주변에서 발자국 찾기 (${n}/3)`,'👣 지도의 노란 표시를 따라가 보세요.'],
  ['발자국을 따라 숲 입구까지 가기','🌲 농장 동쪽 언덕 너머.'],
  ['장군이를 찾아 보기','✨ 숲 입구 바위 근처를 살펴보세요.'],
  ['장군이를 데리고 춘자 할망에게 돌아가기','👵 장군이가 따라오는지 확인하며 걸으세요.']][s]||null;};
let _qk='';
function renderQHud(){const o=typeof currentObjective==='function'?currentObjective():null,g=typeof guideInfo==='function'?guideInfo():null;
  if(!o)qhud.innerHTML=`<div style="color:#a0521a;font-weight:800">📜 메인 퀘스트</div><div style="color:#2e7d32">✅ 1장 완료 · 다음 챕터 준비 중</div>`;
  else{const gOn=SET.guide!==false;
    try{uxObjChanged(o);}catch(e){}qhud.innerHTML=`<div style="color:#a0521a;font-weight:800;font-size:12px">${o.head}</div><div style="margin-top:3px;font-size:1.12em;font-weight:700"><span style="color:#d2302a">👉 지금 할 일</span> · ${o.obj}</div>`
    +(g?`<div class="qh-loc" style="font-size:12px;margin-top:3px">📍 <b>${g.name}</b><br class="qh-br"><span class="qh-place" style="color:#2a6aa0">장소 · ${g.place}</span><br class="qh-br"><span class="qh-dist" style="color:#c0392b">남은 거리 · <b id="qdist">${Math.round(guideDist(g))}m</b></span></div>`:'')
    +(o.hint?`<div class="qh-hint" style="font-size:11.5px;color:#2a6aa0;margin-top:2px">${o.hint}</div>`:'')
    +(g?`<div class="qh-red" style="font-size:11.5px;color:#c0392b;margin-top:2px">${gOn?'빨간 화살표를 따라 이동하세요.':'길 안내가 꺼져 있어요.'}</div>`:'')
    +`<div style="display:flex;gap:5px;margin-top:5px;flex-wrap:wrap">${g?`<button id="qguide" style="padding:5px 9px;border:0;border-radius:12px;background:${gOn?'#ff5a4a':'#8a7a6a'};color:#fff;font:700 12px Malgun Gothic,sans-serif;cursor:pointer;min-height:30px">🧭 길 안내 ${gOn?'ON':'OFF'}</button>`:''}${o.skip?'<button id="qskip" style="padding:5px 9px;border:1px solid #c9b48a;border-radius:12px;background:#efe4cc;color:#3a2410;font:700 12px Malgun Gothic,sans-serif;cursor:pointer;min-height:30px">⏭ 안내 건너뛰기</button>':''}<button id="qall" style="padding:5px 9px;border:0;border-radius:12px;background:#2a6aa0;color:#fff;font:700 12px Malgun Gothic,sans-serif;cursor:pointer;min-height:30px">📜 전체 퀘스트</button>${o.go?'<button id="qgo" style="padding:5px 9px;border:0;border-radius:12px;background:#e0641a;color:#fff;font:700 12px Malgun Gothic,sans-serif;cursor:pointer;min-height:30px">📍 목적지로 이동</button>':''}</div><div class="qh-q" style="font-size:10.5px;opacity:.65;margin-top:2px">Q · 전체 퀘스트</div>`;}
  const k=o?o.head+o.obj:'done';if(k!==_qk&&_qk!==''){qhud.animate([{transform:'scale(1.07)',boxShadow:'0 0 22px #ffd35a'},{transform:'scale(1)',boxShadow:'none'}],{duration:700});}_qk=k;
  const g4=qhud.querySelector('#qall');if(g4){g4.onclick=()=>qwToggle(true);g4.onkeydown=e=>e.preventDefault();}const g3=qhud.querySelector('#qskip');if(g3){g3.onclick=()=>tutSkip();g3.onkeydown=e=>e.preventDefault();}const g1=qhud.querySelector('#qgo');if(g1){g1.onclick=()=>questGo();g1.onkeydown=e=>e.preventDefault();}
  const g2=qhud.querySelector('#qguide');if(g2){g2.onclick=()=>{SET.guide=SET.guide===false;saveSettings();renderQHud();};g2.onkeydown=e=>e.preventDefault();}}
function bindQHud(){const r=qhud.querySelector('#qreset');if(r)r.onclick=ev=>{ev.preventDefault();if(confirm('퀘스트 진행을 처음부터 다시 시작할까요?')){try{localStorage.removeItem(QKEY);}catch(e){}location.reload();}};}
function qStage(n,silent){QS.stage=n;qsave();if(!silent){SFX.ding();const o=QOBJ();toast(o?`✅ 목표 완료! 다음: ${o[0]}`:'🏆 퀘스트 완료!',3400);}renderQHud();qSync();}
/* ----- 춘자 할망 (둥글둥글한 3D) ----- */
function makeHalmang(){const g=new THREE.Group();const M=(c,r=.7,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
  const gal=M(0xb97a3c,.95),galD=M(0x8c5a2a,.95),skin=M(0xf5d0aa,.55),hair=M(0xeeebe6,.8),dark=M(0x3a2214,.4),white=M(0xffffff,.3);
  const sp=(rx,ry,rz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,22),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  const cp=(r,l,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,16),m);o.position.set(x,y,z);o.castShadow=true;return o;};
  sp(.5,.55,.45,galD,0,.5,0);sp(.46,.62,.4,gal,0,1.0,0);
  for(const s of[-1,1]){sp(.14,.1,.22,M(0x2a2018),s*.2,.08,.08);
    const a=new THREE.Group();a.position.set(s*.4,1.25,0);a.rotation.z=s*.35;a.rotation.x=-.25;g.add(a);a.add(cp(.12,.28,gal,0,-.25,0));a.add(sp(.11,.11,.11,skin,0,-.52,0));g[s>0?'armR':'armL']=a;}
  const head=new THREE.Group();head.position.set(0,1.68,0);g.add(head);g.head=head;
  const hs=(rx,ry,rz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),m);o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;head.add(o);return o;};
  hs(.36,.37,.34,skin,0,0,0);hs(.38,.34,.36,hair,0,.1,-.06);hs(.2,.19,.2,hair,0,.45,-.08);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.42,6),M(0xd9a93a,.3,{metalness:.8}));pin.rotation.z=Math.PI/2;pin.position.set(0,.46,-.1);head.add(pin);
  const band=new THREE.Mesh(new THREE.TorusGeometry(.34,.04,8,32,Math.PI*1.1),M(0x3d8f8a,.8));band.rotation.set(Math.PI/2,0,Math.PI*.95);band.position.set(0,.2,-.02);head.add(band);
  for(const s of[-1,1]){const eye=new THREE.Mesh(new THREE.TorusGeometry(.065,.012,6,14,Math.PI),dark);eye.position.set(s*.13,.05,.31);eye.rotation.z=Math.PI;head.add(eye);
    const br=cp(.012,.06,hair,s*.13,.17,.3);br.rotation.z=Math.PI/2+s*.2;head.add(br);
    const ch=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),M(0xf08a78,.8,{transparent:true,opacity:.55}));ch.scale.set(1,.65,.4);ch.position.set(s*.2,-.1,.27);head.add(ch);
    const ear=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),skin);ear.position.set(s*.35,-.02,0);head.add(ear);}
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),M(0xe8a07e,.6));nose.position.set(0,-.04,.34);head.add(nose);
  const sm=new THREE.Mesh(new THREE.TorusGeometry(.09,.012,6,16,Math.PI),M(0xa2463e,.5));sm.position.set(0,-.14,.31);sm.rotation.z=Math.PI;head.add(sm);
  g.scale.setScalar(1.05);return g;}
/* ----- 월드 오브젝트 ----- */
const CH_POS=[11.8,-3.0],SPOT=[24.5,-12.8],FP=[[33.5,-27.2],[42,-28.8],[49.5,-34.8]],FG=[54,-41.5],GOAT_HIDE=[57,-43.5];
const chunja=makeHalmang();chunja.position.set(CH_POS[0],H(CH_POS[0],CH_POS[1]),CH_POS[1]);chunja.rotation.y=-.9;scene.add(chunja);const chSolid={x:CH_POS[0],z:CH_POS[1],r:.85};solids.push(chSolid);
const chTag=mkTag('춘자 할망');scene.add(chTag);
const _qi={};function qIcon(ch,col){const k=ch+col;if(_qi[k])return _qi[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='900 104px Arial Black, Malgun Gothic, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#5a3a00';x.strokeText(ch,64,70);x.fillStyle=col;x.fillText(ch,64,70);return _qi[k]=new THREE.CanvasTexture(c);}
function qSprite(ch,col,s=1.2){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:qIcon(ch,col),transparent:true,depthTest:false}));sp.scale.set(s,s,1);sp.renderOrder=40;scene.add(sp);return sp;}
const chMark=qSprite('!','#ffd21e',1.35);
/* 장군이의 자리 */
const spotG=new THREE.Group();{const gm=new THREE.MeshStandardMaterial({color:0xb9a24a,roughness:1});for(let i=0;i<7;i++){const h=new THREE.Mesh(new THREE.SphereGeometry(.5,10,6),gm);h.scale.set(1.2,.25,.9);h.position.set((Math.random()-.5)*2.2,.12,(Math.random()-.5)*1.8);h.rotation.y=Math.random()*6;spotG.add(h);}
  const rib=new THREE.Mesh(new THREE.BoxGeometry(.6,.03,.14),new THREE.MeshStandardMaterial({color:0xcc2a2a,roughness:.6}));rib.position.set(.2,.3,.1);rib.rotation.y=.6;spotG.add(rib);
  spotG.position.set(SPOT[0],H(SPOT[0],SPOT[1]),SPOT[1]);scene.add(spotG);}
const spotMark=qSprite('?','#ffd21e',1.2);
/* 발자국 3개 */
const fpG=FP.map((p,i)=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x2a1c12,roughness:1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  for(const s of[-1,1])for(const dz of[-.42,.42]){const t=new THREE.Mesh(new THREE.CircleGeometry(.2,10),m);t.rotation.x=-Math.PI/2;t.scale.set(.6,1,1.3);t.position.set(s*.28,.03,dz+(s>0?.35:0));g.add(t);}
  const nx=FP[i+1]||FG;g.rotation.y=Math.atan2(nx[0]-p[0],nx[1]-p[1]);g.position.set(p[0],H(p[0],p[1])+.05,p[1]);g.visible=false;scene.add(g);
  const sk=qSprite('✨','#ffffff',1.0);sk.visible=false;return{g,sk,p};});
/* 숲 입구 */
const gateG=new THREE.Group();{const wd=new THREE.MeshStandardMaterial({color:0x4a3322,roughness:1});for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,4.2,8),wd);t.position.set(s*2.6,2.1,0);t.rotation.z=s*.07;t.castShadow=true;gateG.add(t);const k=new THREE.Mesh(new THREE.DodecahedronGeometry(.9,1),rockMat);k.position.set(s*2.8,.3,.2);k.scale.set(1.2,.8,1.1);gateG.add(k);}
  const arch=new THREE.Mesh(new THREE.TorusGeometry(2.6,.28,8,24,Math.PI),wd);arch.position.y=3.6;gateG.add(arch);
  const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#5a3d22';x.beginPath();x.roundRect(4,4,504,120,22);x.fill();x.strokeStyle='#e8c27a';x.lineWidth=5;x.stroke();x.fillStyle='#ffeab0';x.font='700 70px Malgun Gothic,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🌲 숲 입구',256,68);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const sg=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),new THREE.MeshStandardMaterial({map:tx,roughness:.8}));sg.position.set(0,4.1,.3);gateG.add(sg);
  gateG.position.set(FG[0],H(FG[0],FG[1]),FG[1]);gateG.rotation.y=-.9;scene.add(gateG);solids.push({x:FG[0]-2.6*Math.cos(.9),z:FG[1]-2.6*Math.sin(.9),r:.7},{x:FG[0]+2.6*Math.cos(.9),z:FG[1]+2.6*Math.sin(.9),r:.7});}
const gateMark=qSprite('▼','#ffd21e',1.1);
/* 장군이 */
const gj=goats.find(g=>g.n==='장군이');
function qSync(){const s=QS.stage;
  chMark.visible=s===0||s===5;chMark.material.map=qIcon(s===5?'?':'!','#ffd21e');
  spotMark.visible=s===1;gateMark.visible=s===3;
  fpG.forEach((o,i)=>{o.g.visible=s>=2&&s<=3||(s===2);o.g.visible=(s===2||s===3);o.sk.visible=s===2&&!QS.fp[i];o.g.children.forEach(c=>c.material.color.setHex(QS.fp[i]?0x6a5238:0x2a1c12));});
  gj.away=(s>=1||QS.goatGone)&&s<=4;gj.hideTag=gj.away&&s<4||(CH1_STOP_AT_GATE&&gj.away);
  if(s>=5&&!gj.follow&&s===5){gj.away=false;gj.follow=true;gj.bond=Math.max(gj.bond,75);gj.st='follow';}}
if(QS.stage===5){gj.follow=true;gj.bond=Math.max(gj.bond,75);}
/* ----- 상호작용 ----- */
function qNear(L){if(typeof orNear==='function')orNear(L);if(typeof ch2Near==='function')ch2Near(L);if(typeof npcNear==='function')npcNear(L);if(typeof mgNear==='function')mgNear(L);return qNear0(L);}
function qNear0(L){if(QD.open)return;const px=player.position.x,pz=player.position.z,d=(x,z)=>Math.hypot(px-x,pz-z),s=QS.stage;
  {const dd=d(CH_POS[0],CH_POS[1]);if(dd<3.6&&QS.tut>=4)L.push([dd*.4-2,'q_chunja','E — 대화하기']);}
  if(s===1){const dd=d(SPOT[0],SPOT[1]);if(dd<3.4)L.push([dd*.4-2,'q_spot','E · 장군이의 자리 살펴보기']);}
  if(s===2)fpG.forEach((o,i)=>{if(QS.fp[i])return;const dd=d(o.p[0],o.p[1]);if(dd<2.6)L.push([dd*.4-2,'q_fp','E · 발자국 살펴보기',i]);});
  if(s===4&&!CH1_STOP_AT_GATE){const p=gj.g.position,dd=d(p.x,p.z);if(dd<3.6)L.push([dd*.4-2,'q_goat','E · 바위 뒤의 장군이에게 다가가기']);}}
function qAct(n){
  if(typeof orAct==='function'&&orAct(n))return true;
  if(typeof ch2Act==='function'&&ch2Act(n))return true;
  if(typeof npcAct==='function'&&npcAct(n))return true;
  if(typeof mgAct==='function'&&mgAct(n))return true;
  if(n[1]==='q_chunja'){talkChunja();return true;}
  if(n[1]==='q_spot'){dialogue([{who:'hero',text:'장군이가… 정말 없어. 이 자리에 늘 서 있었는데.'},{who:'narr',text:'(눌린 풀 위에 건초 부스러기와 빨간 리본 한 조각이 떨어져 있다.)'},{who:'hero',text:'리본이 풀려 있어… 그리고 저기 땅에 뭔가 찍혀 있네. 발굽 자국이야. 근처에 더 있을지도 몰라.'}],()=>qStage(2));return true;}
  if(n[1]==='q_fp'){const i=n[3];QS.fp[i]=1;qsave();SFX.found();const c=QS.fp.reduce((a,b)=>a+b,0);toast(`👣 발자국을 찾았다! (${c}/3)`,2400);
    if(c>=3){dialogue([{who:'hero',text:'이 발자국들… 전부 같은 방향이야. 동쪽 언덕 너머, 숲 쪽으로 이어져 있어.'}],()=>qStage(3));}
    else{renderQHud();qSync();if(c===1)dialogue([{who:'hero',text:'장군이의 발굽 자국이야. 아직 새로 난 거야. 다음 자국을 찾아보자.'}]);}return true;}
  if(n[1]==='q_goat'){if(QS.stage!==4)return true;dialogue([{who:'narr',text:'(바위 뒤에서 커다란 검은 염소가 고개를 쏙 내민다. 풀을 질겅질겅 씹으며 당신을 쳐다본다.)'},{who:'hero',text:'장군이! 여기 있었구나! 이리 와!'},{who:'narr',text:'(장군이가 "메에~" 하고 울더니, 숲 안쪽으로 쏜살같이 달아난다!)'},{who:'hero',text:'앗, 거기 서! 따라가서 붙잡아야겠어!'}],()=>forestStart());return true;}
  return false;}
function talkChunja(){const s=QS.stage;SFX.talk();if(typeof orHalmang==='function'&&orHalmang())return;if(typeof ch2Talk==='function'&&ch2Talk())return;
  if(QS.tut===4){QS.tut=5;qsave();SFX.ding();toast('✔ 안내 완료! 이제 직접 모험을 시작해 보세요.',2600);renderQHud();}
  if(s===0){const accept=()=>{SFX.accept();toast('📜 퀘스트 수락: 사라진 장군이',3000);qStage(1,true);SFX.accept();renderQHud();dialogue([{who:'halmang',text:'고맙구나, 아가. 장군이가 늘 서 있던 자리부터 한번 살펴보렴.'},{who:'halmang',text:'그 녀석은 겉은 우락부락해도 속은 여린 놈이란다. 어서 가 보거라.'}]);};
    const later=()=>dialogue([{who:'halmang',text:'그래… 바쁜 게지. 마음이 정해지면 언제든 오너라. 할망은 우물가에 있을 테니.'}]);
    dialogue([{who:'halmang',text:'아이고, 새로 왔수과? 큰일 났네. 네 농장의 장군이가 어젯밤에 숲으로 들어가는 걸 봤어. 혼자서는 위험할 텐데… 좀 찾아봐 주겠니?',quest:{name:'사라진 장군이',goal:'농장으로 돌아가 장군이가 서 있던 자리 확인하기',reward:'🪙 코인 300 · 🍊 황금 감귤 ×1 · 🌾 먹이 +6 · 💛 장군이 친밀도 +20 (장군이를 구출한 뒤에 받아요)'},choices:[{label:'수락',run:accept},{label:'나중에',run:later}]}]);return;}
  if(s===1)dialogue([{who:'halmang',text:'장군이 자리는 보았니? 농장 안쪽, 그 녀석이 늘 서 있던 곳 말이다.'}]);
  else if(s===2||s===3)dialogue([{who:'halmang',text:'발자국이 있었다고? 땅에 난 흔적은 거짓말을 안 하지. 잘 따라가 보거라.'}]);
  else if(s===4)dialogue([{who:'halmang',text:'아직 못 찾았니…? 숲 입구까지 갔다면 그 근처를 샅샅이 뒤져 보렴.'}]);
  else if(s===5){const gp=gj.g.position,near=gj.follow||Math.hypot(gp.x-player.position.x,gp.z-player.position.z)<9;if(near&&gj.follow){const a=player.rotation.y+Math.PI*.75;gp.set(player.position.x+Math.sin(a)*1.8,H(player.position.x+Math.sin(a)*1.8,player.position.z+Math.cos(a)*1.8),player.position.z+Math.cos(a)*1.8);}
    if(!near){dialogue([{who:'halmang',text:'어, 장군이는? 같이 데리고 와야지. 그 녀석이 보이는 곳에서 다시 말을 걸어 보렴.'}]);return;}
    dialogue([{who:'halmang',text:'세상에, 장군이! 아이고 이 녀석아, 어디 갔다 이제 오니!'},{who:'hero',text:'숲 입구 바위 뒤에 숨어 있었어요. 다친 데는 없어 보여요.'},{who:'halmang',text:'…숲 입구라고? (할망의 눈빛이 잠깐 흔들렸다가 이내 웃음을 짓는다.)'},{who:'halmang',text:'고맙다, 아가. 이건 할망이 아끼던 거란다. 받아 주렴.'}],giveReward);}
  else dialogue([{who:'halmang',text:'오늘도 바람이 좋구나. 장군이 잘 돌봐 주렴, 아가.'}]);}
function giveReward(){QS.coins+=300;QS.items.golden=(QS.items.golden||0)+1;F.feed=Math.min(12,F.feed+6);gj.bond=Math.min(100,gj.bond+20);qStage(6,true);SFX.fanfare();renderQHud();
  const card=el('div','position:fixed;left:50%;top:38%;transform:translate(-50%,-50%) scale(.8);opacity:0;transition:all .45s;background:linear-gradient(#5a3a1a,#3a2410);border:3px solid #ffd35a;border-radius:20px;padding:20px 32px;text-align:center;color:#fff7e6;font:17px/1.9 Malgun Gothic,sans-serif;z-index:40;box-shadow:0 0 50px rgba(255,200,80,.5)');
  card.innerHTML='<div style="font-size:26px;font-weight:700;color:#ffd35a">🏆 퀘스트 완료!</div><div style="color:#bfe3ff">사라진 장군이</div><div style="margin-top:8px">🪙 300 코인<br>🍊 황금 감귤 ×1<br>🌾 먹이 6인분<br>💛 장군이 친밀도 +20</div>';
  requestAnimationFrame(()=>{card.style.opacity=1;card.style.transform='translate(-50%,-50%) scale(1)';});
  setTimeout(()=>{card.style.opacity=0;setTimeout(()=>card.remove(),500);secretScene();},3600);}
function secretScene(){if(QS.secret)return;QS.secret=true;qsave();
  dialogue([{who:'narr',text:'(할망이 우물가로 돌아서 멀어지자, 장군이가 슬쩍 고개를 돌려 당신을 똑바로 쳐다본다.)'},{who:'goat',text:'"쉿, 할망한테는 비밀이야. 내가 말한다는 거."'},{who:'hero',text:'…알았어. 근데 왜 비밀이야? 그리고 넌 대체 정체가 뭐야?'},{who:'goat',text:'"그건 나도 잘 몰라서 찾는 중이라게. 숲 깊은 곳에, 나만 아는 문이 있어. 다음에 알려 줄게. 일단 감귤 하나만 줘."'},{who:'narr',text:'(장군이는 아무 일 없었다는 듯 풀을 뜯기 시작한다.)'}],chapterCard);}
function chapterCard(){const b=el('div','position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(rgba(255,200,120,.35),rgba(15,10,28,.93));color:#fff7e6;padding:40px;z-index:50;opacity:0;transition:opacity .8s');
  b.innerHTML='<div style="font-size:15px;color:#e8c27a;letter-spacing:4px">CHAPTER 1 CLEAR</div><h2 style="font-size:38px;color:#ffe08a;margin:10px 0">사라진 장군이</h2><p style="max-width:560px;font:18px/1.9 Malgun Gothic,sans-serif">장군이는 돌아왔다. 하지만 그가 입을 연 순간, 제주의 이야기는 이제 막 시작되었다.</p><p style="color:#a9e0a0;font:700 17px/1.7 Malgun Gothic,sans-serif">'+(CH2_READY?'다음 챕터 · 제2장 감귤밭의 수상한 삼촌<br><span style="color:#bfe3ff">우물가의 춘자 할망에게 가 보세요 · 🪙 코인으로 할망 가게에서 🎀 리본을 살 수 있어요</span>':'다음 챕터 · 제2장 감귤밭의 수상한 삼촌 (준비 중)<br><span style="color:#bfe3ff">지금 열린 이야기 · 제3장 밤마다 움직이는 돌하르방 — 우물가의 춘자 할망에게 가 보세요</span>')+'</p><button style="margin-top:18px;padding:10px 32px;font:700 18px Malgun Gothic,sans-serif;background:#ffd36a;border:0;border-radius:30px;cursor:pointer;color:#3a2410">계속 플레이하기</button>';
  requestAnimationFrame(()=>b.style.opacity=1);b.querySelector('button').onclick=()=>{b.style.opacity=0;setTimeout(()=>b.remove(),800);};}
/* ----- 미니맵 목적지 ----- */
function qMarks(){if(typeof tutMarks==='function'){const m=tutMarks();if(m)return m;}if(QS.tracked&&QS.tracked!=='main'&&typeof sideMarks==='function'){const m=sideMarks();if(m)return m;}const s=QS.stage,px=player.position.x,pz=player.position.z;
  if(s===0)return[[CH_POS[0],CH_POS[1],'!']];
  if(s===1)return[[SPOT[0],SPOT[1],'?']];
  if(s===2){let b=null,bd=1e9;fpG.forEach((o,i)=>{if(QS.fp[i])return;const d=Math.hypot(o.p[0]-px,o.p[1]-pz);if(d<bd){bd=d;b=o;}});return b?[[b.p[0],b.p[1],'👣']]:[];}
  if(s===3)return[[FG[0],FG[1],'🌲']];
  if(s===4)return CH1_STOP_AT_GATE?[]:[[FG[0]+2,FG[1]-1.5,'✨']];
  if(s===5)return[[CH_POS[0],CH_POS[1],'?']];
  return[];}
function questMapMarks(x,mx,mz){const t=performance.now()/400,pul=1+Math.sin(t)*.25;for(const[wx,wz,ic]of qMarks()){const X=mx(wx),Z=mz(wz);x.save();x.fillStyle='rgba(255,210,30,.35)';x.beginPath();x.arc(X,Z,10*pul,0,6.3);x.fill();x.fillStyle='#ffd21e';x.strokeStyle='#5a3a00';x.lineWidth=2;x.beginPath();x.arc(X,Z,6,0,6.3);x.fill();x.stroke();x.fillStyle='#4a2a00';x.font='bold 10px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(ic.length===1?ic:'●',X,Z+.5);if(ic.length>1){x.font='11px Segoe UI Emoji';x.fillText(ic,X,Z-14);}x.restore();}if(typeof npcMapMarks==='function')npcMapMarks(x,mx,mz);}
/* ----- 매 프레임 ----- */
let _qT=0;
function questUpdate(dt,t){
  if(QD.typing){QD.pos+=dt*52;const n=Math.floor(QD.pos);if(n>=QD.full.length)typeDone();else{qdt.textContent=QD.full.slice(0,n);if(n%3===0&&n!==QD._ln){QD._ln=n;}}}
  const px=player.position.x,pz=player.position.z;
  chunja.position.y=H(CH_POS[0],CH_POS[1])+Math.sin(t*2)*.015;chunja.scale.y=1.05+Math.sin(t*2)*.012;
  const dx=px-CH_POS[0],dz=pz-CH_POS[1],dd=Math.hypot(dx,dz);if(dd<10&&!chunja.userData.moving){let da=Math.atan2(dx,dz)-chunja.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));chunja.rotation.y+=da*Math.min(1,dt*3);}
  if(chunja.armR)chunja.armR.rotation.x=-.25+(dd<6?Math.sin(t*5)*.5-.3:0);
  chTag.position.set(CH_POS[0],chunja.position.y+2.75,CH_POS[1]);const k=Math.max(1,Math.min(3,Math.hypot(px-CH_POS[0],pz-CH_POS[1])/11));chTag.scale.set(1.5*k,.375*k,1);chTag.visible=dd<45;
  chMark.position.set(CH_POS[0],chunja.position.y+3.45+Math.abs(Math.sin(t*3))*.25,CH_POS[1]);
  spotMark.position.set(SPOT[0],spotG.position.y+2.2+Math.abs(Math.sin(t*3))*.25,SPOT[1]);
  gateMark.position.set(FG[0],gateG.position.y+5.6+Math.abs(Math.sin(t*3))*.3,FG[1]);
  fpG.forEach(o=>{if(o.sk.visible)o.sk.position.set(o.p[0],o.g.position.y+.9+Math.sin(t*4+o.p[0])*.15,o.p[1]);});
  /* 숲 입구 도착 → 장군이 발견 단계 */
  if(QS.stage===3&&GAME.phase==='play'&&Math.hypot(px-FG[0],pz-FG[1])<5&&!QD.open&&CH1_STOP_AT_GATE){qStage(4,true);SFX.found();renderQHud();qSync();dialogue([{who:'narr',text:'(발자국은 숲 입구의 낡은 아치 앞에서 뚝 끊겨 있다. 아치 너머는 안개처럼 어둡다.)'},{who:'hero',text:'장군이는 정말 이 안으로 들어간 걸까… 마음의 준비를 하고 다시 와야겠어.'}],()=>chapterNote());}
  else if(QS.stage===3&&Math.hypot(px-FG[0],pz-FG[1])<5&&!QD.open){qStage(4);dialogue([{who:'narr',text:'(숲 입구의 아치 아래, 이끼 낀 바위 뒤에서 뭔가 부스럭거린다.)'},{who:'hero',text:'저 바위 뒤… 낯익은 뿔 모양이야. 가까이 가 보자.'}]);toast('🐐 바위 뒤의 장군이에게 다가가 보세요',2600);}
  /* 장군이: 숨어 있는 동안 위치/표시 */
  if(gj.away){const p=gj.g.position;p.set(GOAT_HIDE[0],H(GOAT_HIDE[0],GOAT_HIDE[1]),GOAT_HIDE[1]);gj.g.visible=QS.stage>=4&&!CH1_STOP_AT_GATE;gj.g.rotation.y=Math.atan2(px-p.x,pz-p.z);gj.g.userData.legs.forEach(l=>l.rotation.x=0);gj.bub.visible=false;
    if(QS.stage>=4&&!CH1_STOP_AT_GATE){gj.tag.position.set(p.x,p.y+2.35,p.z);gj.tag.visible=true;}}
  else gj.g.visible=true;
}
qSync();renderQHud();
window.__q={QS,QD,qStage,qAct,dialogue,fpG,FG,FP,SPOT,CH_POS,chunja,qAdvance,gj,blocked:(x,z)=>blocked(x,z)};
