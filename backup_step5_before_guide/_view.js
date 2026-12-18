/* ===== 카메라 가림 처리: 나무·건물·바위가 캐릭터를 가리면 그 물체만 반투명 → 벗어나면 복구 ===== */
const OCC={list:[],count:-1,faded:new Map(),acc:0,rc:new THREE.Raycaster(),dir:new THREE.Vector3(),pt:new THREE.Vector3(),bb:new THREE.Box3(),sz:new THREE.Vector3()};
function occBuild(){OCC.list=[];const skip=new Set();player.traverse(o=>skip.add(o));
  scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||skip.has(o)||Array.isArray(o.material)||!o.visible)return;if(o.material.transparent)return;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const s=o.geometry.boundingBox.getSize(OCC.sz);const k=o.getWorldScale(OCC.pt);
    const w=Math.max(s.x*k.x,s.z*k.z),h=s.y*k.y;if(w>45||h<.7)return;OCC.list.push(o);});
  OCC.count=scene.children.length;}
function occFade(m,hit){let f=OCC.faded.get(m);if(!f){if(!hit)return;const c=m.material.clone();c.onBeforeCompile=m.material.onBeforeCompile;c.customProgramCacheKey=m.material.customProgramCacheKey;c.transparent=true;c.depthWrite=false;
    f={orig:m.material,clone:c,a:1,hit:true};OCC.faded.set(m,f);m.material=c;}f.hit=hit;}
function occlusionUpdate(dt){
  if(OCC.count!==scene.children.length)occBuild();
  OCC.acc+=dt;if(OCC.acc>.1){OCC.acc=0;const hits=new Set();
    for(const yo of[.5,1.5]){OCC.pt.set(player.position.x,player.position.y+yo,player.position.z);OCC.dir.subVectors(OCC.pt,camera.position);const d=OCC.dir.length();if(d<1)continue;OCC.dir.divideScalar(d);
      OCC.rc.set(camera.position,OCC.dir);OCC.rc.near=.3;OCC.rc.far=d-.4;for(const h of OCC.rc.intersectObjects(OCC.list,false))hits.add(h.object);}
    for(const m of hits)occFade(m,true);for(const[m,f]of OCC.faded)if(!hits.has(m))f.hit=false;}
  for(const[m,f]of OCC.faded){f.a+=((f.hit?.22:1)-f.a)*(1-Math.exp(-9*dt));f.clone.opacity=f.a;if(!f.hit&&f.a>.97){m.material=f.orig;f.clone.dispose();OCC.faded.delete(m);}}}
window.__occ=OCC;
