/* ===== 플레이어 데이터 / 저장소 어댑터 (향후 서버 저장·공용 대기실 확장용 구조) =====
   - Store  : 저장소 어댑터. 지금은 브라우저 localStorage 만 사용합니다. 나중에 서버 저장으로 바꿀 때 이 객체만 교체하면 됩니다.
   - PLAYER : 플레이어 고유 ID + 닉네임. (로그인/서버는 아직 없습니다. 브라우저마다 임의 ID가 한 번 만들어집니다.)
   - 개인 진행 데이터(QS: 퀘스트·인벤토리·코인·경험치, 염소 친밀도)는 PLAYER.id 에 묶여 있고 맵/월드 데이터와 분리되어 있습니다.
   - 아직 구현되지 않음: 공용 대기실, 서버, 로그인, 실시간 접속. (docs/ARCHITECTURE.md 참고)
*/
const Store={
  read(k){try{const v=localStorage.getItem(k);return v?JSON.parse(v):null;}catch(e){return null;}},
  write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},
  remove(k){try{localStorage.removeItem(k);}catch(e){}}};
const PLAYER=Store.read('jeju_player_v1')||{id:'p-'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4),nick:'',created:Date.now()};
Store.write('jeju_player_v1',PLAYER);
/* 게임 공간 구분 (지금은 'personal' 하나만 실제로 존재) */
const SPACES={personal:{id:'personal',label:'개인 게임(제주 RPG 본편)',ready:true},lobby:{id:'lobby',label:'공용 대기실',ready:false}};
const GAME={phase:'boot'};          // 'title' | 'opening' | 'play'  (공용 대기실 → 개인 게임 입장 시 이 흐름의 타이틀로 연결)
const CH1_STOP_AT_GATE=false;        // 5단계: 1장을 장군이 구출·보상까지 진행. true 로 바꾸면 숲 입구에서 멈춥니다.
const CH2_READY=true;                // 제2장(감귤밭의 수상한 삼촌) 구현 여부. false 인 동안은 1장 완료 후 제3장이 바로 열립니다. 2장을 만들면 true 로 바꾸고 QS.ch2done 으로 완료를 기록.
function ch2Cleared(){return CH2_READY?!!QS.ch2done:true;}
const SET=Object.assign({quality:'auto',touch:'auto',weather:'auto',timeFlow:true,camMode:'auto',guide:true,pad:'dpad',bgm:true,bgmVol:2,orient:'auto'},Store.read('jeju_settings_v1')||{});
const saveSettings=()=>Store.write('jeju_settings_v1',SET);

/* ---- 8단계: 화면 가로/세로 전환 (휴대폰 회전 잠금이어도 게임 화면 자체를 90° 돌림) ----
   ROT: 0 = 그대로, 1 = 시계 방향 90°(세로로 든 폰에서 가로 화면), -1 = 반시계 90°(가로로 든 폰에서 세로 화면)
   VW/VH: 게임 기준 화면 크기, LX/LY: 터치·마우스 좌표를 게임 기준으로 바꿈 */
let ROT=0;
function VW(){return ROT?innerHeight:innerWidth;}function VH(){return ROT?innerWidth:innerHeight;}
function toLoc(x,y){return ROT===1?[y,innerWidth-x]:ROT===-1?[innerHeight-y,x]:[x,y];}
function ptrX(e){return toLoc(e.clientX,e.clientY)[0];}function ptrY(e){return toLoc(e.clientX,e.clientY)[1];}
function locRect(el){const r=el.getBoundingClientRect(),a=toLoc(r.left,r.top),b=toLoc(r.right,r.bottom);return{left:Math.min(a[0],b[0]),top:Math.min(a[1],b[1]),right:Math.max(a[0],b[0]),bottom:Math.max(a[1],b[1]),width:Math.abs(a[0]-b[0]),height:Math.abs(a[1]-b[1])};}
