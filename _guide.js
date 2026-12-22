/* =====================================================================
   길 안내 시스템 — 한 가지 목적지 데이터(guideInfo)를 퀘스트창·바닥 화살표·미니맵·전체 지도·화면 가장자리 표시가 함께 사용
   + 캐릭터 머리 위 닉네임
   ===================================================================== */
const GRID={x0:-60,z0:-54,cs:1.5,nx:109,nz:71,blk:null};
let GPATH={key:'',pts:[],i0:0,t:0,fromX:0,fromZ:0,goal:null},guideBusy=false;
const guideOn=()=>SET.guide!==false;

/* ---- 지금 가야 할 곳 (단일 데이터) ---- */
function guideInfo(){
  if(GAME.phase!=='play')return null;
  if(QS.tut>=1&&QS.tut<5){const d=tutTarget();if(!d)return null;const nm=['','표시된 지점','표시된 지점','통나무 건너편 지점','춘자 할망'][QS.tut],pl=['','농장 앞 길','농장 동쪽 길','농장 동쪽 길 (통나무 너머)','마을 우물 앞'][QS.tut];
    const tgt=QS.tut===4?[chunja.position.x,chunja.position.z]:d;return{key:'tut'+QS.tut,name:nm,place:pl,x:tgt[0],z:tgt[1],radius:2.4};}
  {let o;try{o=orGuide();}catch(e){}if(o!==undefined)return o;}
  {let c;try{c=c8Guide();}catch(e){}if(c!==undefined)return c;}
  {let c;try{c=c7Guide();}catch(e){}if(c!==undefined)return c;}
  {let c;try{c=c6Guide();}catch(e){}if(c!==undefined)return c;}
  {let c;try{c=c5Guide();}catch(e){}if(c!==undefined)return c;}
  {let c;try{c=c4Guide();}catch(e){}if(c!==undefined)return c;}
  {let c2;try{c2=c2Guide();}catch(e){}if(c2!==undefined)return c2;}
  const s=QS.stage;
  if(s===0||s===5)return{key:'s'+s,name:'춘자 할망',place:'마을 우물 앞',x:chunja.position.x,z:chunja.position.z,radius:3};
  if(s===1)return{key:'s1',name:'장군이가 서 있던 자리',place:'흑염소 방목장',x:SPOT[0],z:SPOT[1],radius:2.4};
  if(s===2){let b=null,bd=1e9;fpG.forEach((o,i)=>{if(QS.fp[i])return;const d=Math.hypot(o.p[0]-player.position.x,o.p[1]-player.position.z);if(d<bd){bd=d;b=o;}});if(!b)return null;return{key:'s2',name:'장군이의 발자국',place:'농장 안쪽 (수색 지역)',x:b.p[0],z:b.p[1],radius:2.2,search:true};}
  if(s===3)return{key:'s3',name:'숲 입구',place:'농장 동쪽 숲 입구',x:FG[0],z:FG[1],radius:4.5};
  if(s===4&&!CH1_STOP_AT_GATE)return{key:'s4',name:'바위 뒤',place:'숲 입구 근처',x:GOAT_HIDE[0],z:GOAT_HIDE[1],radius:3};
  return null;}
const guideDist=g=>Math.hypot(player.position.x-g.x,player.position.z-g.z);

/* ---- 길찾기 (격자 A*) ---- */
function gridBuild(){const g=GRID;g.blk=new Uint8Array(g.nx*g.nz);const sj=jy;
  for(let k=0;k<g.nz;k++)for(let i=0;i<g.nx;i++){const x=g.x0+i*g.cs,z=g.z0+k*g.cs;let b=blocked(x,z)||blocked(x+.7,z)||blocked(x-.7,z)||blocked(x,z+.7)||blocked(x,z-.7);g.blk[k*g.nx+i]=b?1:0;}}
const gI=x=>Math.round((x-GRID.x0)/GRID.cs),gK=z=>Math.round((z-GRID.z0)/GRID.cs);
function gFree(i,k){return i>=0&&k>=0&&i<GRID.nx&&k<GRID.nz&&!GRID.blk[k*GRID.nx+i];}
function gNearest(i,k){if(gFree(i,k))return[i,k];for(let r=1;r<12;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;if(gFree(i+a,k+b))return[i+a,k+b];}return null;}
function losClear(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.6);for(let i=1;i<n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;if(!gFree(gI(x),gK(z)))return false;}return true;}
function findPath(sx,sz,tx,tz){if(!GRID.blk)gridBuild();const S=gNearest(gI(sx),gK(sz)),T=gNearest(gI(tx),gK(tz));if(!S||!T)return null;const nx=GRID.nx,N=nx*GRID.nz,G=new Float32Array(N).fill(1e9),P=new Int32Array(N).fill(-1),closed=new Uint8Array(N);
  const heap=[],push=(f,id)=>{heap.push([f,id]);let c=heap.length-1;while(c>0){const p=(c-1)>>1;if(heap[p][0]<=heap[c][0])break;[heap[p],heap[c]]=[heap[c],heap[p]];c=p;}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let c=0;for(;;){let a=c*2+1,b=a+1,m=c;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===c)break;[heap[m],heap[c]]=[heap[c],heap[m]];c=m;}}return t;};
  const h=(i,k)=>{const dx=Math.abs(i-T[0]),dz=Math.abs(k-T[1]);return Math.max(dx,dz)+.414*Math.min(dx,dz);};
  const s0=S[1]*nx+S[0];G[s0]=0;push(h(S[0],S[1]),s0);let found=false;
  while(heap.length){const[,id]=pop();if(closed[id])continue;closed[id]=1;const i=id%nx,k=(id-i)/nx;if(i===T[0]&&k===T[1]){found=true;break;}
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const ni=i+a,nk=k+b;if(!gFree(ni,nk))continue;if(a&&b&&(!gFree(i+a,k)||!gFree(i,k+b)))continue;const nid=nk*nx+ni,ng=G[id]+(a&&b?1.414:1);if(ng<G[nid]){G[nid]=ng;P[nid]=id;push(ng+h(ni,nk),nid);}}}
  if(!found)return null;const raw=[];for(let id=T[1]*nx+T[0];id!==-1;id=P[id]){const i=id%nx,k=(id-i)/nx;raw.push([GRID.x0+i*GRID.cs,GRID.z0+k*GRID.cs]);}raw.reverse();
  raw[0]=[sx,sz];raw.push([tx,tz]);
  /* 직선으로 갈 수 있는 구간은 한 번에 (경로 단순화) */
  const out=[raw[0]];let a=0;while(a<raw.length-1){let b=raw.length-1;while(b>a+1&&!losClear(raw[a],raw[b]))b--;out.push(raw[b]);a=b;}
  /* 0.5 m 간격으로 다시 나누기 */
  const pts=[];for(let i=0;i<out.length-1;i++){const A=out[i],B=out[i+1],d=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(1,Math.round(d/.5));for(let j=0;j<n;j++)pts.push([A[0]+(B[0]-A[0])*j/n,A[1]+(B[1]-A[1])*j/n]);}pts.push(out[out.length-1]);return pts;}

/* ---- 3D 빨간 화살표 + 목적지 기둥 ---- */
const NARR=4,arrowShape=new THREE.Shape();arrowShape.moveTo(0,.62);arrowShape.lineTo(.5,-.1);arrowShape.lineTo(.2,-.1);arrowShape.lineTo(.2,-.5);arrowShape.lineTo(-.2,-.5);arrowShape.lineTo(-.2,-.1);arrowShape.lineTo(-.5,-.1);arrowShape.closePath();
const arrowGeo=new THREE.ShapeGeometry(arrowShape).rotateX(-Math.PI/2);
const arrowMat=new THREE.MeshBasicMaterial({color:0xff1e1e,transparent:true,opacity:.95,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,side:THREE.DoubleSide});
const arrowEdge=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,side:THREE.DoubleSide});
const arrows=[];for(let i=0;i<NARR;i++){const g=new THREE.Group(),e=new THREE.Mesh(arrowGeo,arrowEdge);e.scale.set(1.28,1,1.28);e.position.y=-.01;const m=new THREE.Mesh(arrowGeo,arrowMat);e.renderOrder=6;m.renderOrder=7;g.add(e,m);g.visible=false;g.renderOrder=6;scene.add(g);arrows.push(g);}
const destFx=new THREE.Group();{const cy=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,9,18,1,true),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide,fog:false}));cy.position.y=4.5;const rg=new THREE.Mesh(new THREE.RingGeometry(1.1,1.6,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.9,depthWrite:false,fog:false}));rg.position.y=.12;destFx.add(cy,rg);destFx.visible=false;scene.add(destFx);}
/* 화면 가장자리 표시 */
const gEdge=el('div','position:fixed;z-index:6;display:none;pointer-events:none;text-align:center;color:#fff;font:800 13px Malgun Gothic,sans-serif;text-shadow:0 2px 4px #000,0 0 8px #000');
gEdge.innerHTML='<div id="geA" style="width:34px;height:34px;margin:0 auto;background:#ff2a2a;border:3px solid #fff;clip-path:polygon(50% 0,100% 100%,50% 75%,0 100%);box-sizing:border-box"></div><div id="geT" style="white-space:nowrap"></div>';
const geA=gEdge.querySelector('#geA'),geT=gEdge.querySelector('#geT');
const _v3=new THREE.Vector3();

function guideUpdate(dt,t){
  const g=guideInfo(),on=g&&guideOn();
  chMark.visible=!!(g&&g.name==='춘자 할망');if(g&&chMark.visible){const w=(QS.stage>=4&&QS.c2===6)||QS.stage===5?'?':'!';if(chMark.userData.w!==w){chMark.userData.w=w;chMark.material.map=qIcon(w,'#ffd21e');}chMark.scale.setScalar(1.35);}
  if(window.__mgActive||!g){GPATH.key='';arrows.forEach(a=>a.visible=false);destFx.visible=false;gEdge.style.display='none';guideNames(null);return;}
  const d=guideDist(g),px=player.position.x,pz=player.position.z;
  guideNames(g,d);
  if(d<g.radius+.6){arrows.forEach(a=>a.visible=false);destFx.visible=false;gEdge.style.display='none';GPATH.pts=[];GPATH.key=g.key;return;}   // 도착하면 화살표 사라짐
  /* 경로 갱신: 목적지 변경 / 길에서 벗어남 / 일정 시간 */
  GPATH.t+=dt;let off=false;
  if(GPATH.pts.length){let bd=1e9,bi=GPATH.i0;const lo=Math.max(0,GPATH.i0-30),hi=Math.min(GPATH.pts.length-1,GPATH.i0+90);for(let i=lo;i<=hi;i++){const dd=Math.hypot(GPATH.pts[i][0]-px,GPATH.pts[i][1]-pz);if(dd<bd){bd=dd;bi=i;}}GPATH.i0=bi;off=bd>2.6;}
  const tgMoved=g.key!=='c2c'&&GPATH.goal&&Math.hypot(GPATH.goal[0]-g.x,GPATH.goal[1]-g.z)>1.5;
  if(GPATH.key!==g.key||!GPATH.pts.length||off||tgMoved||GPATH.t>(g.key==='c2c'?.9:2.5)){GPATH.key=g.key;GPATH.t=0;const p=findPath(px,pz,g.x,g.z);GPATH.pts=p||[[px,pz],[g.x,g.z]];GPATH.goal=[g.x,g.z];GPATH.i0=0;}
  const pts=GPATH.pts,vis=on&&pts.length>(g.key==='c2c'?5:8);
  destFx.visible=!!g&&g.key!=='c2c';if(g){destFx.position.set(g.x,H(g.x,g.z),g.z);destFx.children[1].scale.setScalar(1+Math.sin(t*4)*.12);destFx.children[0].material.opacity=.22+Math.sin(t*3)*.08;}
  if(tutBeacon)tutBeacon.visible=false;
  /* 화살표: 캐릭터 앞쪽 길 위에 2.5 m 간격으로 */
  const ph=(t*2.2)%1;let used=0;
  for(let j=0;j<NARR;j++){const idx=Math.floor(GPATH.i0+4+(j+ph*.0)*5);const a=arrows[j];if(!vis||idx>=pts.length-3||Math.hypot(pts[Math.min(idx,pts.length-1)][0]-g.x,pts[Math.min(idx,pts.length-1)][1]-g.z)<g.radius*.8){a.visible=false;continue;}
    const P=pts[idx],Q=pts[Math.min(pts.length-1,idx+2)],R=pts[Math.max(0,idx-2)];a.visible=true;a.position.set(P[0],H(P[0],P[1])+.14,P[1]);a.rotation.y=Math.atan2(Q[0]-R[0],Q[1]-R[1])+Math.PI;/* 화살표 끝이 -z 쪽이라 180° 돌려야 진행 방향을 가리킴 (7단계 수정) */const sc=1.3+.1*Math.sin(t*5-j*.8);a.scale.setScalar(Math.max(.5,sc));used++;}
  /* 화면 밖이면 가장자리 방향/거리 표시 */
  _v3.set(g.x,H(g.x,g.z)+1.8,g.z).project(camera);let sx=_v3.x,sy=_v3.y;const behind=_v3.z>1;
  if(behind){sx=-sx;sy=-sy;}
  if(document.body.classList.contains('touch')||(!behind&&Math.abs(sx)<.9&&Math.abs(sy)<.86)){gEdge.style.display='none';}   // 모바일은 지도 아래 방향 안내로 대신함
  else{const m=Math.max(Math.abs(sx),Math.abs(sy))||1;let ex=sx/m*.88,ey=sy/m*.8;ex=Math.max(-.9,Math.min(.9,ex));ey=Math.max(-.8,Math.min(document.body.classList.contains('touch')&&VH()<=480?.55:.8,ey));
    gEdge.style.display='block';gEdge.style.left=((ex*.5+.5)*VW()-40)+'px';gEdge.style.top=((-ey*.5+.5)*VH()-30)+'px';gEdge.style.width='80px';geA.style.transform=`rotate(${Math.atan2(ex,ey)}rad)`;geT.textContent=`${g.name} ${Math.round(d)}m`;}
}
/* 목적지 이름/거리 숫자만 갱신 (퀘스트창 안의 요소) */
let _gdN=0;function guideNames(g,d){const e=document.getElementById('qdist');if(e)e.textContent=g?Math.round(d)+'m':'';}

/* ---- 미니맵/전체 지도에 경로선 + 빨간 목적지 ---- */
function guideMapDraw(x){const g=guideInfo();if(!g)return;
  if(GPATH.pts.length>1&&guideOn()){x.save();x.strokeStyle='#ff2a2a';x.lineWidth=2.2;x.setLineDash([5,4]);x.lineCap='round';x.beginPath();let first=true;for(let i=GPATH.i0;i<GPATH.pts.length;i+=4){const X=mx(GPATH.pts[i][0]),Z=mz(GPATH.pts[i][1]);if(first){x.moveTo(mx(player.position.x),mz(player.position.z));first=false;}x.lineTo(X,Z);}x.lineTo(mx(g.x),mz(g.z));x.stroke();x.restore();}
  const X=mx(g.x),Z=mz(g.z),pul=1+Math.sin(performance.now()/260)*.25;x.save();x.fillStyle='rgba(255,40,40,.35)';x.beginPath();x.arc(X,Z,13*pul,0,6.3);x.fill();x.fillStyle='#ff2020';x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.arc(X,Z,7,0,6.3);x.fill();x.stroke();
  x.fillStyle='#fff';x.font='bold 11px Malgun Gothic,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!',X,Z+.5);
  x.lineWidth=3.5;x.strokeStyle='rgba(120,0,0,.9)';x.fillStyle='#fff';x.textBaseline='bottom';const lb=g.name+' '+Math.round(guideDist(g))+'m';x.strokeText(lb,X,Z-10);x.fillText(lb,X,Z-10);x.restore();}

/* ---- 닉네임 (캐릭터 머리 위) ---- */
let nickTag=null,nickShown='';
function nickUpdate(){const n=(PLAYER.nick||'').trim();if(n===nickShown&&nickTag)return;nickShown=n;if(nickTag){scene.remove(nickTag);nickTag.material.map.dispose();nickTag.material.dispose();nickTag=null;}
  if(!n)return;
  const c=document.createElement('canvas'),x=c.getContext('2d');x.font='700 34px Malgun Gothic, sans-serif';const w=Math.ceil(x.measureText(n).width)+44;c.width=Math.max(120,w);c.height=64;x.font='700 34px Malgun Gothic, sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillStyle='rgba(30,60,110,.86)';x.beginPath();x.roundRect(3,8,c.width-6,48,22);x.fill();x.strokeStyle='#bfe3ff';x.lineWidth=3;x.stroke();x.fillStyle='#fff';x.fillText(n,c.width/2,34);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;nickTag=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));nickTag.renderOrder=31;nickTag.userData.ar=c.width/c.height;scene.add(nickTag);}
function nickPlace(){if(!nickTag)return;const k=Math.max(1,Math.min(2.4,camera.position.distanceTo(player.position)/12));nickTag.visible=GAME.phase==='play'||GAME.phase==='opening'?true:false;if(GAME.phase==='title')nickTag.visible=false;nickTag.position.set(player.position.x,player.position.y+3.05,player.position.z);nickTag.scale.set(.46*nickTag.userData.ar*k,.46*k,1);}
function nickSave(v){PLAYER.nick=(v||'').trim().slice(0,12);Store.write('jeju_player_v1',PLAYER);}
window.__guide={guideInfo,findPath,GPATH,GRID,arrows,destFx,get nickTag(){return nickTag;},nickUpdate,gridBuild};
