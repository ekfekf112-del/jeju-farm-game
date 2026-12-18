/* ===== 《제주살이, 뭔가 이상하다》 1장 : 염소가 말을 한다 ===== */
const STORY_ON=false;   // 이번 단계: 기본 세계만. 스토리는 true 로 켜면 다시 작동
const S={fed:new Set(),step:0,name:'',gift:false,baby:null,letter:null};
const el=(tag,css)=>{const e=document.createElement(tag);e.style.cssText=css;document.body.appendChild(e);return e;};
const qbox=el('div','position:fixed;left:18px;top:56px;max-width:310px;background:rgba(70,45,25,.84);border:2px solid #e8c27a;border-radius:14px;padding:10px 14px;font-size:14px;line-height:1.7;color:#fff7e6;text-shadow:0 1px 3px #000');
const dbox=el('div','position:fixed;left:50%;bottom:70px;transform:translateX(-50%);width:min(680px,90vw);display:none;background:rgba(40,26,14,.94);border:2px solid #e8c27a;border-radius:14px;padding:14px 22px;font-size:18px;line-height:1.65;color:#fff7e6');
const nbox=el('div','position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);display:none;background:rgba(40,26,14,.96);border:2px solid #e8c27a;border-radius:16px;padding:22px 28px;text-align:center;color:#fff7e6;font-size:18px');
nbox.innerHTML='<div>이 아이의 이름을 지어 주세요 🐐</div><input id="nm" maxlength="8" placeholder="예: 감귤이" style="margin:14px 0;padding:8px 12px;font:inherit;border-radius:8px;border:2px solid #e8c27a;text-align:center"><br><button id="nmok" style="padding:8px 24px;font:inherit;font-weight:700;background:#ffd36a;border:0;border-radius:20px;cursor:pointer;color:#3a2410">정했어요</button>';
const ebox=el('div','position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(rgba(255,200,120,.4),rgba(20,12,30,.94));padding:40px;color:#fff7e6');
let dlgOpen=false,nameOpen=false,dq=[],dName='',dCh=null,dEnd=null;
function say(name,lines,o={}){dName=name;dq=lines.slice();dCh=o.choices||null;dEnd=o.onEnd||null;dlgOpen=true;window.__frz=1;dbox.style.display='block';nextLine();}
function nextLine(){if(!dq.length){if(dCh)return;closeDlg();return;}const l=dq.shift();let h=`<b style="display:block;color:#ffd77a;margin-bottom:4px">${dName}</b>${l}`;
  if(!dq.length&&dCh)h+=dCh.map((c,i)=>`<button data-i="${i}" style="display:block;width:100%;margin-top:8px;padding:8px 12px;text-align:left;background:rgba(255,224,138,.15);border:1px solid #e8c27a;color:#fff7e6;font:inherit;border-radius:8px;cursor:pointer">${i+1}. ${c.label}</button>`).join('');
  else h+='<div style="text-align:right;font-size:12px;color:#e8c27a">E ▶</div>';dbox.innerHTML=h;dbox.querySelectorAll('button').forEach(b=>b.onclick=()=>pick(+b.dataset.i));}
function closeDlg(){dlgOpen=false;dbox.style.display='none';if(!nameOpen)window.__frz=0;const f=dEnd;dEnd=null;f&&f();}
function pick(i){if(!dCh||dq.length)return;const c=dCh[i];if(!c)return;dCh=null;dlgOpen=false;dbox.style.display='none';window.__frz=0;dEnd=null;c.run&&c.run();}
addEventListener('keydown',e=>{if(dlgOpen&&(e.key==='1'||e.key==='2'))pick(+e.key-1);});
const nm=document.getElementById('nm');nm.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')confirmName();});document.getElementById('nmok').onclick=confirmName;
function openName(){nameOpen=true;window.__frz=1;nbox.style.display='block';nm.value='';setTimeout(()=>nm.focus(),50);}
function confirmName(){if(!nameOpen)return;S.name=(nm.value.trim()||'꼬마');nameOpen=false;nbox.style.display='none';window.__frz=0;S.step=3;renderQ();
  toast(`🐐 ${S.name}가 여행에 합류했습니다!`,3600);
  say(S.name,[`${S.name}… 오, 마음에 들어! 이제 나는 ${S.name}야.`,'이름을 받았더니 뭔가 기억날 것 같아. …마을 할머니한테 가 봐. 내 정체를 알고 있을 거야. 느낌이 그래.']);}
const emo=(ch,sz=1.2)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='96px Segoe UI Emoji, Apple Color Emoji, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,64,70);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(sz,sz,1);s.renderOrder=20;scene.add(s);return s;};
function renderQ(){const st=S.step,row=(d,t)=>`<div style="${d?'color:#a9e0a0;text-decoration:line-through':''}">${d?'☑':'☐'} ${t}</div>`;
  qbox.innerHTML=`<div style="color:#ffd77a;font-weight:700">《제주살이, 뭔가 이상하다》 1장</div><div style="font-size:12px;color:#e8c27a;margin-bottom:4px">염소가 말을 한다</div>`+
   row(st>=1,`흑염소들에게 먹이 주기 (${Math.min(3,S.fed.size)}/3)`)+(st>=1?row(st>=2,'처음 보는 염소 발견하기'):'')+(st>=2?row(st>=3,'염소의 이름 지어 주기'):'')+(st>=3?row(st>=4,'마을 할머니에게 정체 물어보기'):'')+(st>=4?row(st>=5,'할머니가 숨긴 수상한 편지 발견하기'):'')+
   `<div style="margin-top:6px;font-size:13px;color:#ffe0a0">🐐 염소 ${st>=1?'<b style="color:#ff9a9a">11마리</b> (어제는 10마리였는데…?)':'10마리'}</div>`;}
/* 아기 흑염소 / 할머니 / 편지 */
const baby=makeGoat({body:0x15121a,snout:0x2a2028},.62);baby.position.set(31,H(31,-.5),-.5);baby.visible=false;scene.add(baby);
const bMark=emo('✨',1.3);bMark.visible=false;
const gran=makeNPC({top:0xc8b898,bottom:0x6f8c78,hair:0xe9e7e4,bun:1,brow:1,skirt:1,skin:0xf3d2b0});const GP={x:door1[0]+1.2,z:door1[1]+2.8};gran.position.set(GP.x,H(GP.x,GP.z),GP.z);gran.scale.setScalar(.95);scene.add(gran);if(STORY_ON)solids.push({x:GP.x,z:GP.z,r:.8});
const gMark=emo('❓',1.2);gMark.visible=false;
const hs0=houses[0],hc=Math.cos(hs0.rot),hn=Math.sin(hs0.rot),LX=1.5,LZ=-.6;
const LP={x:hs0.x+(hc*LX+hn*LZ)*hs0.s,z:hs0.z+(-hn*LX+hc*LZ)*hs0.s};
const letterG=new THREE.Group();letterG.add(mesh(new THREE.BoxGeometry(.5,.05,.34),new THREE.MeshStandardMaterial({color:0xf6ecd0,emissive:0xffd27a,emissiveIntensity:.7,roughness:.8}),0,0,0,true));letterG.add(mesh(new THREE.CylinderGeometry(.06,.06,.02,10),new THREE.MeshStandardMaterial({color:0xb02a2a,emissive:0x601010,emissiveIntensity:.5}),0,.04,0,true));
letterG.position.set(LP.x,.7*hs0.s+.06,LP.z);letterG.visible=false;scene.add(letterG);const lMark=emo('✉️',1);lMark.visible=false;
const lLight=new THREE.PointLight(0xffd27a,0,6,2);letterG.add(lLight);
/* 상호작용 */
const dist2=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z);
function near(){const L=[];if(QD.open)return null;
  if(!dlgOpen&&!nameOpen){
   if(dist2(0,0)<5.5)L.push([dist2(0,0),'dol','E · 돌하르방 살펴보기']);if(dist2(9.5,-4.5)<3.2)L.push([dist2(9.5,-4.5),'well',(STORY_ON?'E · 우물 들여다보기':wellLabel())]);
   for(const g of goats){if(g.away)continue;const d=dist2(g.g.position.x,g.g.position.z);if(d<2.8)L.push([d,'goat',STORY_ON?(S.step===0?`E · ${g.n}에게 먹이 주기`:`E · ${g.n} 쓰다듬기`):goatLabel(g),g]);}
   if(baby.visible){const d=dist2(baby.position.x,baby.position.z);if(d<3)L.push([d,'baby',S.step===1?'E · 낯선 아기 염소에게 말 걸기':`E · ${S.name||'아기 염소'} 쓰다듬기`]);}
   if(STORY_ON){const d=dist2(GP.x,GP.z);if(d<3.4)L.push([d,'gran',S.step===3?'E · 할머니에게 염소의 정체 묻기':'E · 할머니에게 말 걸기']);}
   if(letterG.visible){const d=dist2(LP.x,LP.z);if(d<2.6)L.push([d,'letter','E · 수상한 편지 집어 보기']);}
   {const hh=houseAt(player.position.x,player.position.z);if(hh)L.push([9,'tea',hh.barn?'E · 축사 안을 둘러보기':'E · 따뜻한 온돌방에 앉아 쉬기']);}}
  if(!STORY_ON&&!dlgOpen){farmNear(L);qNear(L);}
  L.sort((a,b)=>a[0]-b[0]);return L[0];}
function interact(){
  if(QD.open){qAdvance();return;}if(dlgOpen){nextLine();return;}if(nameOpen||S.step>=6)return;
  const n=near();if(!n)return;
  if(qAct(n))return;
  if(!STORY_ON&&farmAct(n))return;
  if(n[1]==='goat'){
    if(!STORY_ON)toast(`🐐 ${n[3].n}가 손에 코를 비빈다. ♥`);else if(S.step===0){const g=n[3];if(S.fed.has(g.n)){toast(`${g.n}는 이미 배불리 먹었다.`);return;}S.fed.add(g.n);toast(`🍊 ${g.n}에게 먹이를 주었다 (${Math.min(3,S.fed.size)}/3)`);
      if(S.fed.size>=3){S.step=1;baby.visible=true;bMark.visible=true;if(window.__dol)window.__dol.position.x+=.5;renderQ();
        setTimeout(()=>{toast('👀 목장 입구에 처음 보는 아기 염소가 서 있다…',4200);},900);}else renderQ();}
    else toast(`🐐 ${n[3].n}가 손에 코를 비빈다. ♥`);}
  else if(n[1]==='baby'){
    if(S.step===1)say('아기 흑염소',['……(눈이 마주쳤다.)','"아줌마, 나 염소 아닌데?"','주인공: "……뭐?"','"일단 감귤 하나만 주면 다 설명해 줄게."'],{choices:[
      {label:'감귤을 건넨다',run:()=>{S.gift=true;gotBaby();}},{label:'…내가 지금 뭘 들은 거지? (일단 건넨다)',run:()=>{gotBaby();}}]});
    else toast(`🐐 ${S.name||'아기 염소'}가 ‘메에~’ 하고 웃는다. (염소가 웃어?)`);}
  else if(n[1]==='gran'){
    if(S.step<3)say('마을 할머니',['…땅 위에서 괜히 기웃거리지 말거라.']);
    else if(S.step===3)say('마을 할머니',['…누구? 아, 흑염소 농장 며느리구나.','(할머니가 갑자기 말을 멈추고 주변을 둘러본다.)',`그 아이? 처음 본다. 나는 아무것도 모른다.`,`…근데 이상하지? 제주 사람이면 누구나 아는 그 아이를, 육지에서 온 네가 먼저 만났구나.`],{choices:[
      {label:'솔직하게 말해 달라고 한다',run:()=>granEnd(false)},{label:'감귤 한 봉지를 건넨다',run:()=>granEnd(true)}]});
    else say('마을 할머니',['…내 집 쪽은 쳐다보지도 말거라.','(말과 달리 할머니의 시선이 자꾸 집 안 상 위로 향한다.)']);}
  else if(n[1]==='letter')readLetter();
  else if(n[1]==='dol')toast('🗿 돌하르방이 어제보다 조금 옮겨진 것 같다…?',3800);
  else if(n[1]==='well')toast('💧 우물 속에서 누군가 웃는 소리가 들린 것 같다.',3200);
  else if(n[1]==='tea')toast(houseAt(player.position.x,player.position.z)?.barn?'🌾 건초 냄새가 가득하다. 염소들이 쉬어 가는 곳.':'☕ 온돌방 바닥이 따뜻하다. 잠시 숨을 돌렸다.',3000);}
function gotBaby(){bMark.visible=false;S.step=2;renderQ();say('아기 흑염소',['(와작와작) 음~ 맛있다. 좋아, 설명해 줄게. 나는… 어… 어라?','내 이름이 기억 안 나. 어디서 왔는지도. 근데 제주 곳곳에 숨겨진 곳들은 이상하게 알아.','일단 이름부터 지어 줄래? 이름이 있어야 기억이 돌아올 것 같아.'],{onEnd:openName});}
function granEnd(gift){S.step=4;renderQ();gMark.visible=false;letterG.visible=true;lMark.visible=true;lLight.intensity=3;
  say('마을 할머니',gift?['…이 아이는 감귤이 제일 맛있는 철에 꼭 왔어. 고맙구나.','(할머니가 무심코 중얼거린다.) 편지는 안 보여 줄 게야… 아니, 무슨 편지.']:['…솔직히? 말하면 곤란해지는 건 너다.','(할머니가 입술을 깨물며 자기 집 쪽을 흘끔 본다.) 가라. 어서.'],{onEnd:()=>toast('✉️ 할머니의 집 안 상 위에서 무언가 반짝인다…',4200)});}
function readLetter(){S.step=5;renderQ();letterG.visible=false;lMark.visible=false;
  say('수상한 편지',['《며늘아기에게》','"이 편지를 읽고 있다면, 그 아이가 먼저 말을 걸었다는 뜻이겠구나."','"그 아이가 하는 말을 모두 믿지는 말거라. 하지만 감귤만은 꼭 챙겨 주렴."','"오늘 밤, 아무도 살지 않는 초가집에서 웃음소리가 나거든 — 절대 혼자 들어가지 말거라."','(편지 끝에는 이름 대신, 돌하르방 모양의 도장이 찍혀 있다.)'],{onEnd:chapterEnd});}
function chapterEnd(){S.step=6;window.__frz=1;ebox.innerHTML=`<h2 style="font-size:36px;color:#ffe08a;margin:0 0 14px">1장 끝 · 염소가 말을 한다</h2><p style="max-width:640px;font-size:18px;line-height:1.9">${S.name||'아기 염소'}의 정체는 아직 아무도 모른다.<br>어제는 열 마리였던 염소가 열한 마리가 되었고, 돌하르방은 조금씩 움직이며, 할머니는 편지를 숨겼다.</p><p style="color:#a9e0a0;font-size:15px">다음 챕터 · 밤마다 웃음소리가 들리는 빈 초가집</p><button onclick="location.reload()" style="margin-top:16px;padding:10px 30px;font:700 18px Malgun Gothic;background:#ffd36a;border:0;border-radius:30px;cursor:pointer;color:#3a2410">처음부터 다시</button>`;ebox.style.display='flex';}
function startStory(){if(!STORY_ON){qbox.style.display='none';gran.visible=false;toast('🏡 방향키/WASD 이동 · Shift 달리기 · Space 점프 · 초가집과 축사 안으로 들어가 보세요!',5200);return;}renderQ();say('프롤로그',['나는 분명 제주에 흑염소를 키우러 왔는데…','어제 세어 봤을 때 염소가 열 마리였는데, 오늘은 열한 마리다.','마을 입구의 돌하르방은 매일 조금씩 위치를 옮기고, 할머니들은 내가 지나갈 때마다 대화를 멈춘다.','…일단, 목장에 가서 흑염소들에게 먹이부터 주자. (염소 곁으로 가서 E)']);}
function storyUpdate(dt,t){if(!STORY_ON)return;
  if(baby.visible){const bp=baby.position;let sp=0;
    if(S.step>=3){const dx=player.position.x-bp.x,dz=player.position.z-bp.z,d=Math.hypot(dx,dz);if(d>2.4){sp=Math.min(d,7)*dt*1.2;bp.x+=dx/d*sp;bp.z+=dz/d*sp;baby.rotation.y=Math.atan2(dx,dz);}}
    bp.y=H(bp.x,bp.z)+(sp>0?Math.abs(Math.sin(t*12))*.12:0);baby.userData.legs.forEach((l,i)=>l.rotation.x=sp>0?Math.sin(t*14+i*1.6)*.6:0);
    bMark.position.set(bp.x,bp.y+1.9+Math.sin(t*5)*.12,bp.z);}
  gMark.visible=S.step===3;gMark.position.set(GP.x,gran.position.y+3.1+Math.sin(t*5)*.12,GP.z);
  const gx=player.position.x-GP.x,gz=player.position.z-GP.z;if(Math.hypot(gx,gz)<12){let d=Math.atan2(gx,gz)-gran.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));gran.rotation.y+=d*dt*3;}
  if(letterG.visible){letterG.rotation.y=t*1.2;lMark.visible=true;lMark.position.set(LP.x,letterG.position.y+.9+Math.sin(t*4)*.1,LP.z);}
}
