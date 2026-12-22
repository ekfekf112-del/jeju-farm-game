/* =====================================================================
   제8장 · 할망의 미완성 제주 (14단계, 최종 엔딩)  + 📖 제주 여행록
   QS.c8 : 0 할망에게 말 걸기 → 1 마지막 공간(제단·기록·엔딩 선택, QS.c8cp = 제단에 놓은 조각 수) → 2 농장으로 돌아옴(야! 밥은?) → 3 완료
   QS.ending : 'farm' | 'explore' | 'village'   (선택한 엔딩, 여행록에서 다시 볼 수 있음)
   규칙: 기록이 적어도 엔딩은 막히지 않는다. 값이 없는 줄은 뺀다.
   ===================================================================== */
QS.c8=QS.c8||0;QS.c8cp=QS.c8cp||0;QS.ending=QS.ending||0;QS.endSeen=QS.endSeen||0;
const H8='📜 제8장 · 할망의 미완성 제주';
WHO.seol=['설문대할망','#fff1c2'];
Object.assign(ITEM_NAME,{gbell:'🔔 황금 염소 방울',compass:'🧭 별빛 나침반',album:'📷 마을 사람들의 사진첩'});
function c8On(){return c7On()&&QS.c7>=6;}
function c8Active(){return c8On()&&QS.c8<3;}
function c8Objective(){const c=QS.c8,o=obj=>({head:H8,obj,hint:'',go:true});
  if(c===0)return o('춘자 할망에게 말 걸기');if(c===1)return o('할망과 마지막 공간으로 가기');if(c===2)return o('농장으로 돌아가 장군이 만나기');
  return{head:'🎉 모든 이야기를 완성했어요!',obj:'제주살이는 계속돼요. 농장·낚시·던전을 즐겨 보세요',hint:'왼쪽 위 「📖 여행록」에서 내 이야기를 볼 수 있어요',go:false};}
function c8Guide(){if(!c8On())return undefined;const c=QS.c8;if(c>=3)return null;
  if(c===2){const[x,z]=openSpot(SPOT[0],SPOT[1],.6);return{key:'c8f',name:'며늘아기농장',place:'농장 안쪽',x,z,radius:3};}
  return{key:'c8h'+c,name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};}
function c8Go(){goHalmang();return true;}
function ch8Steps(){const on=c8On(),c=QS.c8,st=i=>!on?'lock':c>i?'done':c===i?'active':'lock',lk='🔒 7장 「지도에 없는 오름」을 완료하면 열려요.',q=(t,d,i)=>({ch:8,t,d,s:st(i),go:true,lockMsg:lk});
  return[q('비어 있는 한 자리','춘자 할망에게 마지막 이야기를 듣는다.',0),q('할망이 남겨 둔 마지막 공간','신화 조각을 제단에 놓고, 내 제주살이를 고른다.',1),q('야! 밥은?','며늘아기농장으로 돌아와 장군이를 만난다.',2)];}
/* ---- 할망 대화 ---- */
function c8Talk(){if(!c8Active())return false;const c=QS.c8;
  if(c===0){dialogue([{who:'halmang',text:'왔구나. 조각을 다 이어 놓고도 가운데 한 자리가 비어서, 마음에 걸렸지?'},{who:'hero',text:'네… 할망이 만들다 만 거예요?'},{who:'halmang',text:'호호, 그건 내가 대답할 게 아니란다. 그 자리의 주인이 직접 말해 줄 게야.'},{who:'goat',text:'"…나도 부름을 받은 것 같다게. 이상하게 가슴이 간질간질하다게."'},{who:'halmang',text:'신화 조각을 모두 챙겨라. 설문대할망이 마지막으로 남겨 둔 자리로 데려다주마.',choices:[{label:'✅ 마지막 공간으로 가기',run:()=>{SFX.accept();QS.c8=1;qsave();renderQHud();setTimeout(c8Open,200);}},{label:'조금 이따가요',run:()=>{}}]}]);return true;}
  if(c===1){dialogue([{who:'halmang',text:'준비가 되면 가자꾸나. 마지막 자리가 기다리고 있단다.',choices:[{label:'✨ 마지막 공간으로 가기',run:()=>setTimeout(c8Open,150)},{label:'조금 이따가요',run:()=>{}}]}]);return true;}
  if(c===2){c8Reunion();return true;}
  return false;}
/* =====================================================================
   마지막 공간 (전체 화면 연출)
   ===================================================================== */
const P8=[['🍊','감귤 향기 조각','🍊🧑‍🌾','감귤밭에서 삼촌이 오래 숨겨 온 이야기를 들었던 날이 떠오른다.'],['🗿','돌하르방 조각','🗿🌙','밤마다 걸어 다니던 돌하르방을 따라가, 비밀 공간을 찾아낸 밤이 떠오른다.'],['🔥','뜨거운 심장 조각','🔥🪨','용암동굴 깊은 곳, 현무암 수호자가 장군이 앞에 무릎을 꿇던 순간이 떠오른다.'],['🌊','바다의 기억 조각','🌊🐚','순덕 삼춘과 조개 노래를 부르며 바닷길을 건너던 날이 떠오른다.'],['🐐','장군이의 기억 조각','⛰️🦌','구름 위 오름에서, 장군이가 자기가 수호자였음을 떠올리던 순간이 떠오른다.']];
const ENDS8={
  farm:{ic:'🐐',n:'농장의 수호자',ti:'며늘아기농장의 수호자',it:'gbell',itn:'🔔 황금 염소 방울',d:'흑염소를 돌보고 농장을 발전시켜요',bg:'linear-gradient(#ff8a4a,#ffc27a 45%,#ffe3a8 58%,#6f9a3e 59%,#4d7a2c)',em:'🌇🐐🐐🐐🧓',tx:'노을 진 농장. 흑염소들이 울타리 앞에 모여 울고, 염소대장 아버님이 흐뭇하게 웃으며 먹이통을 채운다. 오늘도 며늘아기농장은 평화롭다.'},
  explore:{ic:'🧭',n:'제주의 탐험가',ti:'제주의 탐험가',it:'compass',itn:'🧭 별빛 나침반',d:'새로운 지역과 신화를 계속 탐험해요',bg:'linear-gradient(#1c2a6a,#6a5fb8 40%,#ffb0c8 62%,#ffe2b8 63%,#5aa05a 64%,#3a7aa8)',em:'⛰️🧭🌌🏝️',tx:'오름 정상에 서자, 한라산부터 바다 끝까지 제주 전체가 한눈에 들어온다. 손 안의 나침반이 아직 가 보지 못한 곳을 가리키며 반짝인다.'},
  village:{ic:'🏘️',n:'마을의 친구',ti:'마을의 친구',it:'album',itn:'📷 마을 사람들의 사진첩',d:'주민들과 교류하며 새 이야기를 만들어요',bg:'linear-gradient(#ffd27a,#ffe9b8 50%,#e0c08a 51%,#c99a5e)',em:'🧓🧑‍🌾🗿🪨🌊🐐',tx:'마을 광장에서 잔치가 열렸다. 할망, 삼촌, 돌돌이, 까망이, 순덕 삼춘이 모두 모여 웃고, 장군이는 떡부터 집어 든다. 사진첩의 첫 장이 채워진다.'}};
const S8={i:0,steps:[],placed:0,cen:false,flash:-1,sel:0,view:false};
const c8Box=el('div','position:fixed;inset:0;z-index:60;display:none;overflow:hidden;font-family:Malgun Gothic,sans-serif;background:#f1eee6');c8Box.id='c8Box';
{const st=document.createElement('style');st.textContent=`#c8Box .col{position:absolute;inset:0;opacity:0;transition:opacity 1.4s;background:linear-gradient(#7ec8ff,#cdeeff 52%,#8bd06a 53%,#4f9a3e)}
#c8Box .bg{position:absolute;inset:0;transition:opacity .9s}#c8Box .alt{position:absolute;left:0;right:0;top:9%;display:flex;gap:min(2.4vw,14px);justify-content:center;flex-wrap:wrap;padding:0 8px}
#c8Box .sl{width:min(13vw,64px);height:min(13vw,64px);border:3px dashed #b9b2a0;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:min(8vw,36px);color:#b9b2a0;background:rgba(255,255,255,.55);transition:all .5s}
#c8Box .sl.on{border:3px solid #e09b1a;background:#fff3cf;box-shadow:0 0 18px 4px #ffe58a}#c8Box .sl.fl{animation:c8f .8s}#c8Box .sl.c{border-color:#e09b1a;animation:c8p 1.6s infinite}#c8Box .sl.c.on{animation:none;background:#fff0a0;box-shadow:0 0 30px 10px #ffe14a}
@keyframes c8f{0%{transform:scale(2.2);opacity:.2}100%{transform:scale(1)}}@keyframes c8p{50%{box-shadow:0 0 18px 4px #ffe58a}}
#c8Box .em{position:absolute;left:0;right:0;top:30%;text-align:center;font-size:min(16vw,84px);text-shadow:0 4px 18px rgba(0,0,0,.25);letter-spacing:4px}
#c8Box .pn{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));width:min(94%,620px);max-height:56%;overflow:auto;box-sizing:border-box;background:#fff3cf;border:4px solid #e09b1a;border-radius:20px;padding:12px 16px;color:#3a2410;font:15.5px/1.6 Malgun Gothic,sans-serif;box-shadow:0 6px 28px rgba(0,0,0,.4)}
#c8Box .nm{font-weight:800;font-size:14px;margin-bottom:2px}#c8Box .tx{white-space:pre-line}
#c8Box .bt{display:block;width:100%;margin-top:8px;min-height:48px;border:0;border-radius:14px;background:#d2302a;color:#fff;font:800 16px Malgun Gothic,sans-serif;cursor:pointer;touch-action:manipulation}#c8Box .bt.o{background:#e0641a;text-align:left;padding:6px 14px}#c8Box .bt small{display:block;font-weight:600;font-size:12.5px;opacity:.9}
#c8Box .rc{list-style:none;margin:4px 0 0;padding:0}#c8Box .rc li{opacity:0;animation:c8r .7s forwards;color:#8a5a00;text-shadow:0 0 8px #ffe58a;font-weight:700;padding:2px 0}@keyframes c8r{from{opacity:0;transform:translateY(8px)}to{opacity:1}}
html.port #c8Box .alt{top:5%}`;document.head.appendChild(st);}
function c8Steps(){const L=[],cp=S8.placed,c=(who,tx,o)=>L.push(Object.assign({k:'cap',who,tx},o));
  if(!cp){c('narr','(하얗다. 땅도 바다도 하늘도, 붓질을 하다 만 그림처럼 반쯤만 그려져 있다.)',{em:'🌫️'});c('goat','"…여기, 이상하게 낯익다게. 배는 안 고픈데 가슴이 간질간질하다게."',{em:'🌫️🐐'});}
  c('seol','"어서 오너라. 여기가 내가 마지막으로 붓을 내려놓은 자리란다. 네가 모아 온 조각을, 제단에 하나씩 놓아 보렴."',{em:'🌫️✨'});
  for(let i=cp;i<5;i++)L.push({k:'place',i});
  c('goat','"…다 기억났다게. 나는 이 섬의 이야기를 지켜 온 수호자였다게. 그런데… 가운데 한 자리가 아직 비어 있다게?"',{em:'🐐✨'});
  c('hero','할망, 마지막 조각은 어디 있어요? 할망이 다 못 만드신 거예요?',{em:'❔'});
  c('seol','"호호, 못 만든 게 아니란다. 일부러 남겨 둔 거지. …그 자리는 네 것이란다."',{em:'🌟'});
  c('seol','"앞으로 제주에서 살아갈 사람들이, 각자 자기 이야기로 채우라고 말이야. 네가 이 섬에서 보낸 시간을, 한번 보렴."',{em:'🌟'});
  L.push({k:'rec'});
  c('seol','"이렇게나 많은 이야기로 채워 놓았구나. 자, 이제 앞으로의 제주살이를 하나 골라 보렴."',{em:'🌟'});
  L.push({k:'choose'});return L;}
function c8Open(){if(window.__c8open)return;S8.placed=Math.min(5,QS.c8cp||0);S8.cen=false;S8.flash=-1;S8.sel=0;S8.view=false;S8.i=0;
  mgTransition('✨ 마지막 공간','설문대할망이 남겨 둔 자리로…',()=>{window.__c8open=1;window.__frz=1;S8.steps=c8Steps();c8Box.style.display='block';c8R();},null);}
function c8View(key){if(window.__c8open||GAME.phase!=='play'||uxBusy())return;S8.view=true;S8.placed=5;S8.cen=true;S8.sel=key;S8.i=0;S8.steps=[{k:'end'}];window.__c8open=1;window.__frz=1;c8Box.style.display='block';c8R();}
function c8R(){const s=S8.steps[S8.i];if(!s){c8Close();return;}if(s.k==='rec')S8.cen=true;
  const E=s.k==='end'?ENDS8[S8.sel]:null,col=S8.placed/5,white=s.white,nm=s.who&&WHO[s.who]?WHO[s.who]:['',''],slots=[0,1,'c',2,3,4].map(x=>x==='c'?`<div class="sl c ${S8.cen?'on':''}">${S8.cen?'🌟':'❔'}</div>`:`<div class="sl ${x<S8.placed?'on':''} ${S8.flash===x?'fl':''}">${x<S8.placed?P8[x][0]:'·'}</div>`).join('');
  let pn='';
  if(s.k==='cap')pn=`<div class="nm" style="color:#a0521a">${nm[0]}</div><div class="tx">${s.tx}</div><button class="bt nx">다음 ▶</button>`;
  else if(s.k==='place'){const p=P8[s.i];pn=`<div class="nm" style="color:#a0521a">${p[1]}</div><div class="tx">${p[3]}</div><button class="bt nx">🧩 조각을 제단에 놓기</button>`;}
  else if(s.k==='rec')pn=`<div class="nm" style="color:#a0521a">🌟 나의 제주살이</div><ul class="rc">${c8Records().map((r,i)=>`<li style="animation-delay:${.5+i*.7}s">${r}</li>`).join('')}</ul><button class="bt nx">마지막 조각이 채워졌어요 ▶</button>`;
  else if(s.k==='choose')pn=`<div class="nm" style="color:#a0521a">나의 제주살이 선택</div>`+Object.keys(ENDS8).map(k=>`<button class="bt o" data-k="${k}">${ENDS8[k].ic} ${ENDS8[k].n}<small>${ENDS8[k].d}</small></button>`).join('');
  else if(s.k==='end')pn=`<div class="nm" style="color:#a0521a">${E.ic} ${E.n}</div><div class="tx">${E.tx}</div><div style="margin-top:6px;font-weight:800;color:#d2302a">🏅 칭호 「${E.ti}」 · 기념 아이템 ${E.itn}</div><button class="bt nx">${S8.view?'닫기':'다음 ▶'}</button>`;
  c8Box.innerHTML=`<div class="bg" style="background:${E?E.bg:white?'#fffdf2':'transparent'};opacity:${E||white?1:0}"></div><div class="col" style="opacity:${E||white?0:col}"></div>${E||white?'':`<div class="alt">${slots}</div>`}<div class="em" style="${white?'':''}">${E?E.em:s.em||(s.k==='place'?P8[s.i][2]:'')}</div><div class="pn">${pn}</div>`;
  const b=c8Box.querySelector('.nx');if(b)b.onclick=c8Next;c8Box.querySelectorAll('.o').forEach(o=>o.onclick=()=>c8Pick(o.dataset.k));S8.flash=-1;}
function c8Next(){const s=S8.steps[S8.i];if(!s)return;
  if(s.k==='place'){S8.placed=s.i+1;S8.flash=s.i;if(!S8.view){QS.c8cp=S8.placed;qsave();}SFX.ding();}else SFX.talk();
  S8.i++;c8R();}
function c8Pick(k){if(S8.steps[S8.i].k!=='choose')return;S8.sel=QS.ending=k;QS.endSeen=1;qsave();SFX.fanfare();const c=(who,tx,o)=>Object.assign({k:'cap',who,tx},o);
  S8.steps.splice(S8.i+1,0,{k:'end'},c('seol','"그래, 참 좋은 이야기구나. …이제 내 오랜 벗을 돌려받을 시간이다."',{white:1,em:'✨'}),c('goat','"…가야 한다는 게 느껴진다게. 삼백 년 만에 할 일이 생겼다게."',{white:1,em:'🐐✨'}),c('hero','장군아, 가지 마… 아직 밥도 못 줬는데!',{white:1,em:'🐐✨'}),c('goat','"(웃는다) 나중에 보자게. 그때까지 잘 지내라게."',{white:1,em:'✨'}),c('narr','(장군이가 빛 속으로 사라진다. 눈을 떠 보니, 며늘아기농장이다.)',{white:1,em:'🌾'}));
  S8.i++;c8R();}
function c8Close(){c8Box.style.display='none';window.__c8open=0;if(S8.view){window.__frz=0;S8.view=false;return;}c8Finish();}
function c8Finish(){QS.c8=2;qsave();renderQHud();const[sx,sz]=openSpot(SPOT[0]+1.2,SPOT[1]+2,.5),fc=Math.atan2(SPOT[0]-sx,SPOT[1]-sz);
  mgTransition('','',()=>{player.position.set(sx,H(sx,sz),sz);floorY=H(sx,sz);jy=0;vy=0;window.__v.facing=fc;window.__v.yaw=fc+Math.PI;},()=>setTimeout(c8Reunion,400));}
function c8Reunion(){window.__frz=0;dialogue([{who:'narr',text:'(바람 소리뿐인 농장. 늘 곁에 있던 발소리가 없으니, 마당이 유난히 넓어 보인다.)'},{who:'hero',text:'…장군아.'},{who:'narr',text:'(그때, 등 뒤에서 아주 익숙한 목소리가 들렸다.)'},{who:'goat',text:'"야! 밥은?"'},{who:'hero',text:'장군이!! 사라진 거 아니었어?!'},{who:'goat',text:'"할망이 그러더라게. 수호자도 밥은 먹어야 한다게. 이야기는 이제부터 시작이라게!"'}],c8Final);}
function c8Final(){const E=ENDS8[QS.ending]||ENDS8.farm,m=el('div','position:fixed;inset:0;z-index:61;display:flex;align-items:center;justify-content:center;background:radial-gradient(rgba(255,214,120,.45),rgba(12,8,24,.96));opacity:0;transition:opacity 1.2s;font-family:Malgun Gothic,sans-serif;text-align:center;color:#fff7e6');
  m.innerHTML=`<div style="width:min(92%,520px)"><div style="font-size:15px;color:#ffd35a">🏅 칭호 「${E.ti}」 · ${E.itn}</div><div style="font:800 min(6.4vw,30px)/1.5 Malgun Gothic,sans-serif;margin:18px 0;text-shadow:0 0 18px #ffb43a">당신이 완성한<br>제주의 이야기는<br>이제부터 시작입니다.</div><div style="font-size:13px;color:#e8d8b8">농장·상점·낚시·던전은 계속 즐길 수 있어요.<br>왼쪽 위 「📖 여행록」에서 내 이야기를 볼 수 있어요.</div><button style="margin-top:18px;width:100%;min-height:52px;border:0;border-radius:16px;background:#e0641a;color:#fff;font:800 17px Malgun Gothic,sans-serif;cursor:pointer">🌾 제주살이 계속하기</button></div>`;
  document.body.appendChild(m);window.__frz=1;requestAnimationFrame(()=>m.style.opacity=1);SFX.fanfare();
  m.querySelector('button').onclick=()=>{m.remove();window.__frz=0;payC8();toast('📖 왼쪽 위에 「여행록」이 생겼어요!',3000);};}
function payC8(){if(QS.c8>=3)return;const E=ENDS8[QS.ending]||ENDS8.farm;QS.c8=3;QS.items[E.it]=1;QS.coins+=500;qsave();renderQHud();c8Tick();}
/* ---- 나의 제주살이 기록 (실제 플레이 값, 없으면 줄을 뺌) ---- */
function c8Records(){const r=QS.rec||{},L=[],b=QS.farm&&QS.farm.bonds?Object.values(QS.farm.bonds):[];
  L.push(`🌤️ 제주에서 함께한 날 <b>${(CLK.day||0)+1}일</b>`);
  if(r.fed)L.push(`🌾 염소들에게 먹이를 준 횟수 <b>${r.fed}번</b>`);
  if(r.spent)L.push(`🪙 아버님 상점에서 쓴 코인 <b>${r.spent}</b>`);
  if(r.hill)L.push(`⛰️ 지도에 없는 오름을 오른 횟수 <b>${r.hill}번</b>`);
  if(r.fish)L.push(`🐟 낚은 물고기 <b>${r.fish}마리</b>`);
  if(b.length&&Math.max(...b)>0)L.push(`💛 가장 친해진 염소와의 친밀도 <b>${Math.round(Math.max(...b))}</b>`);
  const n=Object.keys(QS.items||{}).length;if(n)L.push(`🎒 모은 물건 <b>${n}가지</b>`);
  let a=0;try{a=Array.isArray(QS.acc)?QS.acc.length:Object.keys(QS.acc||{}).length;}catch(e){}if(a)L.push(`🎀 염소 꾸미기 <b>${a}개</b>`);
  return L;}
/* =====================================================================
   📖 제주 여행록
   ===================================================================== */
const JR_CH=[[1,'사라진 장군이','말하는 흑염소 장군이를 만났다.',()=>QS.stage>=6],[2,'감귤밭의 수상한 삼촌','삼촌이 숨겨 둔 오래된 지도를 받았다.',()=>!!QS.ch2done],[3,'밤마다 움직이는 돌하르방','돌하르방을 따라가 비밀 공간을 찾았다.',()=>QS.c2>=7],[4,'현무암 요정들의 소동','까망이와 함께 돌요정의 밤을 보냈다.',()=>QS.c4>=3],[5,'용암동굴의 심장','현무암 수호자가 장군이 앞에 무릎을 꿇었다.',()=>QS.c5>=5],[6,'바다가 기억하는 이야기','순덕 삼춘과 조개 노래를 불렀다.',()=>QS.c6>=4],[7,'지도에 없는 오름','장군이가 이야기의 수호자임을 기억해 냈다.',()=>QS.c7>=6],[8,'할망의 미완성 제주','내 이야기로 마지막 조각을 채웠다.',()=>QS.c8>=3]];
const jrBox=el('div','position:fixed;inset:0;z-index:58;display:none;align-items:center;justify-content:center;background:rgba(14,10,24,.78)');jrBox.id='jrBox';
{const st=document.createElement('style');st.textContent=`#jrBox .p{width:min(94%,560px);max-height:92%;overflow:auto;box-sizing:border-box;background:#fff3cf;border:4px solid #c99a5e;border-radius:20px;padding:12px 16px;color:#3a2410;font:14px/1.55 Malgun Gothic,sans-serif}#jrBox h3{margin:8px 0 4px;font-size:15px;color:#a0521a}#jrBox .row{display:flex;gap:8px;align-items:baseline;padding:2px 0}#jrBox .row i{font-style:normal;width:22px;flex:none}#jrBox .row.no{opacity:.4}#jrBox small{color:#7a5a30}
#jrBox .b{margin:3px 4px 0 0;min-height:38px;padding:4px 10px;border:0;border-radius:12px;background:#e0641a;color:#fff;font:800 13px Malgun Gothic,sans-serif;cursor:pointer}#jrBox .x{display:block;width:100%;margin-top:10px;min-height:46px;border:0;border-radius:14px;background:#d2302a;color:#fff;font:800 15px Malgun Gothic,sans-serif;cursor:pointer}
#uiJr{display:none;width:100%;margin-top:4px;min-height:32px;border:2px solid #fff3cf;border-radius:12px;background:#6a4fb0;color:#fff;font:800 13px Malgun Gothic,sans-serif;cursor:pointer;pointer-events:auto;touch-action:manipulation;padding:0 8px}`;document.head.appendChild(st);}
{const b=document.createElement('button');b.id='uiJr';b.textContent='📖 여행록';b.onclick=()=>{b.blur();jrOpen();};b.onkeydown=e=>e.preventDefault();uiTL.appendChild(b);}
function jrOpen(){if(GAME.phase!=='play'||uxBusy())return;window.__frz=1;jrBox.style.display='flex';jrRender();}
function jrClose(){jrBox.style.display='none';window.__frz=0;}
function jrRender(){const E=ENDS8[QS.ending],met=[['👵','춘자 할망',1],['🧑‍🌾','감귤밭 삼촌',QS.ch2done],['🗿','돌하르방 돌돌이',QS.c2>=7],['🪨','까망이',QS.c4>=3],['🌊','순덕 삼춘',QS.c6>=4],['🐐','염소대장 아버님',QS.dadMet],['🦌','오름의 수호자 백록',QS.c7>=6]].filter(x=>x[2]);
  jrBox.innerHTML=`<div class="p"><div style="font:800 19px Malgun Gothic,sans-serif;color:#a0521a">📖 나의 제주 여행록</div>
  <h3>🏆 장별 도장</h3>${JR_CH.map(c=>{let ok=false;try{ok=c[3]();}catch(e){}return`<div class="row ${ok?'':'no'}"><i>${ok?'✅':'🔒'}</i><div><b>제${c[0]}장 ${c[1]}</b><br><small>${ok?c[2]:'아직 만나지 못한 이야기'}</small></div></div>`;}).join('')}
  <h3>🤝 만난 사람들</h3><div>${met.map(m=>m[0]+' '+m[1]).join(' · ')}</div>
  <h3>🌟 플레이 기록</h3>${c8Records().map(r=>`<div>${r}</div>`).join('')}
  <h3>🏅 선택한 엔딩</h3>${E?`<div><b>${E.ic} ${E.n}</b> — 칭호 「${E.ti}」 · ${E.itn}</div><div style="margin-top:4px"><small>다른 엔딩도 볼 수 있어요 (아무것도 잠기지 않아요)</small></div>${Object.keys(ENDS8).map(k=>`<button class="b" data-k="${k}">${ENDS8[k].ic} ${ENDS8[k].n} 보기</button>`).join('')}`:'<small>아직 엔딩을 보지 않았어요</small>'}
  <button class="x">닫기</button></div>`;
  jrBox.querySelector('.x').onclick=jrClose;jrBox.querySelectorAll('.b').forEach(b=>b.onclick=()=>{jrClose();setTimeout(()=>c8View(b.dataset.k),50);});}
/* 여행록 버튼은 엔딩을 본 뒤에 나타남 */
let _jrOn=null;function c8Tick(){const on=QS.c8>=3;if(on===_jrOn)return;_jrOn=on;const b=document.getElementById('uiJr');if(b)b.style.display=on?'block':'none';}
window.__c8={S8,c8Open,c8Records,c8Talk,c8Final,ENDS8,jrOpen,c8Objective};
