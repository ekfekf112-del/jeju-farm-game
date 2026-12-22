/* =====================================================================
   배경음악 (6단계) — 음악 파일 없이 WebAudio 로 직접 연주
   - 낮: 밝은 5음계 멜로디(마림바 느낌) + 부드러운 화음 + 베이스 + 셰이커
   - 밤: 느린 단조 5음계 종소리 + 화음
   - 추적 중(제3장 밤): 밤 음악 + 심장 박동 같은 낮은 베이스
   - 설정: SET.bgm (켜기/끄기), SET.bgmVol (1 작게 · 2 보통 · 3 크게). 모바일 메뉴 줄의 🎵 버튼, 설정(Esc) 메뉴에서 바꿀 수 있음
   - 브라우저 정책상 첫 터치/클릭/키 입력 이후에 소리가 나기 시작함
   ===================================================================== */
const BGM={ctx:null,master:null,bus:null,mood:'',bar:0,step:0,next:0,timer:null,noise:null};
const BGM_VOL=[0,.05,.09,.14];
const mtof=m=>440*Math.pow(2,(m-69)/12);
/* 곡 데이터: 마디당 8분음표 8칸, 0 = 쉼표 */
const SONGS={
  day:{bpm:84,
    mel:[[76,0,79,0,81,79,76,0],[74,0,76,0,72,0,0,0],[69,0,72,0,74,0,72,69],[67,0,69,0,74,0,0,0],
         [76,79,81,0,79,76,74,0],[72,0,74,76,0,0,69,0],[69,72,74,0,76,0,74,72],[74,0,0,0,72,0,0,0]],
    chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],bass:[48,45,41,43]},
  night:{bpm:64,
    mel:[[81,0,0,0,76,0,0,0],[79,0,0,0,0,0,74,0],[72,0,0,0,74,0,76,0],[0,0,0,0,0,0,0,0],
         [81,0,0,0,84,0,0,0],[79,0,76,0,0,0,0,0],[74,0,72,0,69,0,0,0],[0,0,0,0,0,0,0,0]],
    chords:[[57,60,64],[52,55,59],[53,57,60],[55,59,62]],bass:[45,40,41,43]}};

function bgmCtx(){if(BGM.ctx)return BGM.ctx;
  try{/* 효과음과 같은 오디오 장치를 함께 씀 (_quest.js 의 _ac) */
    _ac=_ac||new (window.AudioContext||window.webkitAudioContext)();const c=_ac;BGM.ctx=c;
    BGM.master=c.createGain();BGM.master.gain.value=0;BGM.master.connect(c.destination);
    /* 은은한 울림 (짧은 딜레이 두 갈래) */
    BGM.bus=c.createGain();BGM.bus.connect(BGM.master);
    const d1=c.createDelay(1),fb=c.createGain(),lp=c.createBiquadFilter();d1.delayTime.value=.33;fb.gain.value=.28;lp.type='lowpass';lp.frequency.value=2200;
    BGM.bus.connect(d1);d1.connect(lp);lp.connect(fb);fb.connect(d1);lp.connect(BGM.master);
    const len=c.sampleRate*.25,buf=c.createBuffer(1,len,c.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;BGM.noise=buf;
  }catch(e){BGM.ctx=null;}
  return BGM.ctx;}
function bgmMood(){
  if(GAME.phase==='title'||GAME.phase==='boot'||GAME.phase==='opening')return'day';
  try{if(C2.chase&&C2.chase.on)return'chase';}catch(e){}
  const h=CLK.hour;return(h>=19||h<5.5)?'night':'day';}
/* ----- 악기 ----- */
function nMallet(t,m,v){const c=BGM.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.type='sine';o2.type='sine';o.frequency.value=mtof(m);o2.frequency.value=mtof(m)*4.01;
  const g2=c.createGain();g2.gain.value=.12;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(BGM.bus);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.start(t);o2.start(t);o.stop(t+1);o2.stop(t+1);}
function nBell(t,m,v){const c=BGM.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.type='sine';o2.type='triangle';o.frequency.value=mtof(m);o2.frequency.value=mtof(m)*2.76;
  const g2=c.createGain();g2.gain.value=.07;o2.connect(g2);g2.connect(g);o.connect(g);g.connect(BGM.bus);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+2.6);o.start(t);o2.start(t);o.stop(t+2.7);o2.stop(t+2.7);}
function nPad(t,notes,dur,v){const c=BGM.ctx,lp=c.createBiquadFilter(),g=c.createGain();lp.type='lowpass';lp.frequency.value=780;lp.connect(g);g.connect(BGM.master);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*.35);g.gain.linearRampToValueAtTime(.0001,t+dur*1.02);
  for(const m of notes)for(const det of[-6,6]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=det;o.connect(lp);o.start(t);o.stop(t+dur*1.05);}}
function nBass(t,m,dur,v){const c=BGM.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=mtof(m);o.connect(g);g.connect(BGM.master);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur+.05);}
function nShaker(t,v){const c=BGM.ctx,s=c.createBufferSource(),hp=c.createBiquadFilter(),g=c.createGain();s.buffer=BGM.noise;hp.type='highpass';hp.frequency.value=6500;s.connect(hp);hp.connect(g);g.connect(BGM.master);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07);s.start(t);s.stop(t+.09);}
/* ----- 한 칸(8분음표) 연주 ----- */
function bgmStep(t){const mood=BGM.mood,S=SONGS[mood==='day'?'day':'night'],e8=60/S.bpm/2,b=BGM.bar%8,st=BGM.step,ci=b%4;
  const loop2=Math.floor(BGM.bar/8)%2===1;
  if(st===0){nPad(t,S.chords[ci],e8*8,mood==='day'?.05:.06);}
  if(mood==='day'){if(st===0||st===4)nBass(t,S.bass[ci],e8*3,.22);if(st%2===1)nShaker(t,st===3||st===7?.05:.03);}
  else if(mood==='night'){if(st===0)nBass(t,S.bass[ci],e8*6,.16);}
  else{/* chase: 심장 박동 */if(st===0||st===4){nBass(t,S.bass[ci]-12,.25,.3);nBass(t+.18,S.bass[ci]-12,.2,.2);}}
  const m=S.mel[b][st];
  if(m){if(mood==='day'){if(!loop2||st%2===0)nMallet(t,m,.2);if(loop2&&st===0)nBell(t,m+12,.05);}else nBell(t,m,mood==='chase'?.1:.14);}
  BGM.step++;if(BGM.step>=8){BGM.step=0;BGM.bar++;const nm=bgmMood();if(nm!==BGM.mood&&(b%4===3||nm==='chase'||BGM.mood==='chase')){BGM.mood=nm;BGM.bar=0;}}
  return e8;}
function bgmTick(){const c=BGM.ctx;if(!c)return;if(SET.bgm===false||document.hidden||c.state!=='running')return;
  if(BGM.next<c.currentTime)BGM.next=c.currentTime+.06;
  while(BGM.next<c.currentTime+.6){BGM.next+=bgmStep(BGM.next);}}
/* ----- 켜기/끄기·볼륨 ----- */
function bgmApply(){const c=bgmCtx();if(!c)return;const on=SET.bgm!==false,v=on?BGM_VOL[SET.bgmVol||2]:0;
  BGM.master.gain.cancelScheduledValues(c.currentTime);BGM.master.gain.setTargetAtTime(v,c.currentTime,.4);
  if(on&&!BGM.timer){BGM.mood=bgmMood();BGM.bar=0;BGM.step=0;BGM.next=0;BGM.timer=setInterval(bgmTick,90);}
  if(!on&&BGM.timer){clearInterval(BGM.timer);BGM.timer=null;}
  const tb=document.getElementById('tMusic');if(tb)tb.textContent=on?'🎵':'🔇';}
function bgmToggle(){SET.bgm=SET.bgm===false;saveSettings();bgmStart();bgmApply();try{toast(SET.bgm?'🎵 배경음악 켜짐':'🔇 배경음악 꺼짐',1300);}catch(e){}if(typeof renderSet==='function')try{renderSet();}catch(e){}}
function bgmStart(){const c=bgmCtx();if(!c)return;if(c.state==='suspended')c.resume().catch(()=>{});bgmApply();}
/* 첫 사용자 입력에서 시작 (브라우저 자동재생 정책) */
for(const ev of['pointerdown','keydown','touchend'])addEventListener(ev,function first(){bgmStart();},{once:true,capture:true});
document.addEventListener('visibilitychange',()=>{const c=BGM.ctx;if(!c)return;if(document.hidden)c.suspend().catch(()=>{});else if(SET.bgm!==false)c.resume().catch(()=>{});});
addEventListener('keydown',e=>{if((e.key==='n'||e.key==='N')&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))&&!e.repeat)bgmToggle();});
window.__bgm={BGM,bgmToggle,bgmApply,bgmMood,SONGS};
