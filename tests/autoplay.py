import asyncio, json, sys, time, functools
print=functools.partial(print,flush=True)
from playwright.async_api import async_playwright
mode=sys.argv[1]
base={"started":True,"seenOpening":True,"tut":5,"stage":6,"fp":[1,1,1],"coins":300,"items":{"golden":1,"myth":1},"secret":True}
S={'h':dict(base,ch2s=5,ch2done=1,c2=7,hr=[1,1,1],cl=[1,1,1],pz=[1,3,0],c4=3,c5=5,c6=4,xp=1250,coins=300,items={'golden':1,'myth':3}),'s':dict(base,ch2s=0,coins=200),'p':dict(base,ch2s=5,ch2done=1,c2=4,hr=[1,1,1],cl=[1,1,1]),'g':dict(base,ch2s=5,ch2done=1,c2=7,hr=[1,1,1],cl=[1,1,1],pz=[1,3,0],c4=3,c5=5,xp=900),'f':dict(base,ch2s=5,ch2done=1,c2=7,hr=[1,1,1],cl=[1,1,1],pz=[1,3,0],c4=3,xp=600),'d':dict(base,stage=5,secret=False),'e':dict(base,ch2s=3),'a':dict(base,ch2s=2),'b':dict(base,ch2s=5,ch2done=1,c2=2,hr=[1,1,1]),'c':dict(base,ch2s=5,ch2done=1,c2=7,hr=[1,1,1],cl=[1,1,1],pz=[1,3,0],c4=0,xp=350)}[mode]
BOT="""window.__goal=null;window.__stop=false;window.__wk=setInterval(()=>{const v=window.__v,T=v.TOUCH,p=v.player.position,G=window.__goal&&window.__goal();if(!G||window.__stop||window.__q.QD.open){T.sx=T.sz=0;return;}
 const dx=G[0]-p.x,dz=G[1]-p.z,d=Math.hypot(dx,dz);if(d<(G[2]||.5)){T.sx=T.sz=0;return;}const a=Math.atan2(-dx,-dz)-v.moveYaw;T.sx=-Math.sin(a);T.sz=-Math.cos(a);},60)"""
PATH="""(tx,tz,r)=>{let P=null,k=0;return ()=>{const p=window.__v.player.position;if(Math.hypot(tx-p.x,tz-p.z)<r)return [p.x,p.z,9];if(!P||k++%40===0){P=window.__guide.findPath(p.x,p.z,tx,tz)||[[tx,tz]];}
 let b=0,bd=1e9;P.forEach((q,i)=>{const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<bd){bd=d;b=i}});const q=P[Math.min(P.length-1,b+4)];return [q[0],q[1],.2]}}"""
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    ctx=await b.new_context(viewport={'width':780,'height':360},has_touch=True,is_mobile=True)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') and '404' not in m.text and 'GL Driver' not in m.text else None)
    await pg.add_init_script(f"if(!sessionStorage.getItem('_s')){{localStorage.setItem('jeju_quest_v1',{json.dumps(json.dumps(S))});sessionStorage.setItem('_s','1');}}")
    await pg.goto('http://localhost:8765/village3d.html');await pg.wait_for_selector('#tCont',timeout=60000);await pg.wait_for_timeout(2000)
    E=pg.evaluate
    async def shot(n): await pg.screenshot(path=f'/home/claude/tests/g_{n}.jpg',type='jpeg',quality=70)
    async def adv(k=25):
      for _ in range(k):
        if not await E("window.__q.QD.open"): return
        if not await E("(()=>{const b=[...document.querySelectorAll('#qdc button')].find(e=>/수락/.test(e.textContent));if(b){b.click();return 1}return 0})()"): await E("window.__q.qAdvance()")
        await pg.wait_for_timeout(120)
    async def until(js,sec,every=300):
      t=time.time()
      while time.time()-t<sec:
        if await E(js): return True
        await pg.wait_for_timeout(every)
      print('TIMEOUT',js[:70]);return False
    st=lambda: E("(()=>{const q=window.__c2.QS;return JSON.stringify({ch2s:q.ch2s,ch2done:q.ch2done,c2:q.c2,c4:q.c4,coins:q.coins,xp:q.xp})})()")
    async def tapbtn(sel):
      r=await E(f"(()=>{{const e=document.querySelector('{sel}');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.bottom<=innerHeight&&r.top>=0]}})()")
      print('tap',sel,'visible',r and r[2]); await pg.touchscreen.tap(r[0],r[1])
    await E("document.querySelector('#tCont').click()");await pg.wait_for_timeout(2500);await E(BOT)
    if mode=='p':
      await E("(()=>{const p=window.__c2.C2.pil[1];window.__v.tp(p.x,p.z+3.5)})()");await pg.wait_for_timeout(1500);await shot('p_0')
      for _ in range(12):
        r=await E("(()=>{const b=document.querySelector('#pzBox .now button');if(!b||document.querySelector('#pzBox').style.display!=='block')return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,b.textContent,b.parentNode.innerText.replace(/\\n/g,' ')]})()")
        if not r: break
        print(r[3]);await pg.touchscreen.tap(r[0],r[1]);await pg.wait_for_timeout(350)
        if _==2: await shot('p_1')
      print('puzzle',await st())
    async def clicktxt(sel,txt):
      r=await E("([s,t])=>{const e=[...document.querySelectorAll(s)].find(b=>b.textContent.includes(t)&&b.offsetParent!==null);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth]}",[sel,txt])
      print('click',txt,r and r[2]);
      if r: await pg.touchscreen.tap(r[0],r[1])
      return bool(r)
    async def choose(txt):
      for _ in range(40):
        if await E("t=>{const b=[...document.querySelectorAll('#qdc button')].find(e=>e.textContent.includes(t));if(b){b.click();return 1}return 0}",txt): return True
        await E("window.__q.qAdvance()");await pg.wait_for_timeout(110)
      print('NO CHOICE',txt);return False
    if mode=='s':
      await pg.wait_for_timeout(1500);await shot('s_hub');await clicktxt('#uiShop','상점');await until("window.__q.QD.open",15);await pg.wait_for_timeout(1500);await shot('s_talk');await adv();await until("document.querySelector('#dsBox').style.display==='flex'",10);await pg.wait_for_timeout(500)
      await clicktxt('#dsBox .buy','15');await pg.wait_for_timeout(200);await clicktxt('#dsBox .buy','60');await pg.wait_for_timeout(300);await shot('s_shop');print(await E("JSON.stringify([window.__q.QS.coins,window.__q.QS.food,window.__q.QS.rec])"));await clicktxt('#dsBox .x','다 샀');await pg.wait_for_timeout(1800);await shot('s_dad')
      await E("(()=>{const v=window.__v,p=window.__dad.DAD.P;v.yaw=0.5;v.dist=6;v.pitch=.25})()");await pg.wait_for_timeout(700);await shot('s_near')
      await E("(()=>{const g=window.__q.gj;g.hunger=80;const p=g.g.position;g.away=false;g.lost=false;window.__v.tp(p.x+1.5,p.z+1)})()");await pg.wait_for_timeout(1500);await shot('s_goat');await clicktxt('[data-a="feed"]','먹이');await pg.wait_for_timeout(900);await shot('s_feed');print('feed',await choose('황칠'));await pg.wait_for_timeout(600);print(await E("JSON.stringify([window.__q.gj.bond,window.__q.QS.food,window.__q.QS.rec])"))
    if mode=='h':
      s7=lambda: E("(()=>{const q=window.__q.QS;return JSON.stringify({c7:q.c7,cp:q.c7cp,coins:q.coins,items:q.items,food:q.food})})()")
      print(await E("window.__hl.c7Objective().obj"));await E("window.__ba.goHalmang()");await until("window.__q.QD.open",15);await adv();await until("document.querySelector('#mpBox').style.display==='flex'",8);await pg.wait_for_timeout(500);await shot('h_map')
      for t in ('마을 광장','감귤밭','마을 광장','비밀 통로','동쪽 바다'): await clicktxt('#mpBox .pin',t);await pg.wait_for_timeout(350)
      await shot('h_map2');await clicktxt('#mpBox .go','새로');await until("window.__q.QD.open",8);await choose('바로 가기');await until("window.__hl&&window.__q.QD.open&&!window.__frz||window.__q.QD.open",15);await pg.wait_for_timeout(1600);await shot('h_dad');await adv();await pg.wait_for_timeout(300);print(await s7())
      g=json.loads(await E("JSON.stringify(window.__guide.guideInfo())"));print('go to',g['name'],g['x'],g['z'],await E(f"(window.__guide.findPath(30,-7,{g['x']},{g['z']})||[]).length"))
      await E(f"(()=>{{const P=window.__guide.findPath(12,2,{g['x']},{g['z']});const q=P[Math.max(0,P.length-30)];window.__v.tp(q[0],q[1]);window.__goal=({PATH})({g['x']},{g['z']},3.2)}})()")
      await pg.wait_for_timeout(900);await shot('h_gate0');await until("document.querySelector('#skBox').style.display==='block'",40);await E("window.__goal=null");await pg.wait_for_timeout(600);await shot('h_gate')
      for t in ('밤','맑음','해 질 녘','비'): await clicktxt('#skBox button',t);await pg.wait_for_timeout(900)
      await shot('h_gate2');await until("window.__q.QD.open",10);await pg.wait_for_timeout(900);await shot('h_open');print(await s7());await choose('들어가기');await until("window.__hl.HL.on",20);await until("window.__q.QD.open",12);await shot('h_enter');await adv()
      await E('''window.__goal=()=>{const S=window.__hl.HL,C=window.__hl.HL_C;if(!S.on||S.over)return null;const p=window.__v.player.position,lx=p.x-C[0],lz=p.z-C[1],T=window.__v.TOUCH,near=a=>a.slice().sort((x,y)=>Math.hypot(x.x-p.x,x.z-p.z)-Math.hypot(y.x-p.x,y.z-p.z))[0];T.jump=false;
        if(S.cp===0){const o=near(S.it);return o?[o.x,o.z,.3]:[S.goat.position.x,S.goat.position.z,1.5];}
        if(!S.boss){if(S.cp===1&&lz>-58){const bad=x=>S.warn.some(w=>w.t>0&&Math.abs(w.x-x)<2.6)||S.roll.some(r=>r.z<p.z+2&&Math.abs(r.x-C[0]-x)<2.6&&r.z>p.z-26);let L=[lx,0,-4,4,-2,2].filter(x=>!bad(x));if(lz>-12&&Math.abs(lx)>4)return [C[0],C[1]-12,.3];const x=L.length?L[0]:lx;return [C[0]+Math.max(-4.5,Math.min(4.5,x)),p.z-(bad(lx)?.6:6),.1];}return Math.abs(lx)>2&&lz>-72&&lz<-60?[C[0],C[1]-71,.4]:[C[0],C[1]-102,.3];}
        const B=S.boss,dx=p.x-B.x,dz=p.z-B.z,d=Math.hypot(dx,dz)||1;window.__tw.twThrow();if(B.st==='wave'&&B.r>0&&d-B.r<2.2&&d-B.r>-.5)T.jump=true;
        if(B.st==='aim'||B.st==='dash'){const s=(Math.cos(B.a)*dx-Math.sin(B.a)*dz)>=0?1:-1;const X=p.x+Math.cos(B.a)*4*s-(lx)*.15,Z=p.z-Math.sin(B.a)*4*s-(lz+111)*.15;return [X,Z,.1];}
        const c=window.__tw.twNear();return c&&window.__tw.TW.am<8?[c.x,c.z,.3]:null;}''')
      t=time.time();sh={};last=''
      while time.time()-t<420:
        r=json.loads(await E("(()=>{const S=window.__hl.HL,p=window.__v.player.position,C=window.__hl.HL_C;return JSON.stringify({cp:S.cp,n:S.n,hp:S.hp,w:S.warn&&S.warn.some(w=>w.t>0),b:S.boss&&S.boss.st,r:S.boss&&S.boss.r,h:S.boss&&S.boss.hp,am:window.__tw.TW.am,over:S.over,dlg:window.__q.QD.open,x:+(p.x-C[0]).toFixed(1),y:+p.y.toFixed(1),z:+(p.z-C[1]).toFixed(1)})})()"))
        for k,c in (('food',r['n']>=1),('roll',r['w']),('mem',r['z']<-80),('fight',r['b']=='walk' and r['h']<100),('wave',r['b']=='wave' and (r['r'] or 0)>1),('aim',r['b']=='aim')):
          if c and k not in sh and not r['dlg']: sh[k]=1;await shot('h_'+k)
        q=(r['cp'],r['n'],r['hp'],r['h'])
        if q!=last: last=q;print(r)
        if r['over'] and r['cp']>0 and r['b']: break
        if r['dlg']: await adv()
        await pg.wait_for_timeout(250)
      print('hill sec',round(time.time()-t));await E("window.__goal=null;window.__v.TOUCH.jump=false");await until("window.__q.QD.open",15);await choose('황칠나무');await until("window.__hl.HL.scene&&window.__q.QD.open",15);await pg.wait_for_timeout(1500);await shot('h_memory');await adv(40);await until("window.__q.QS.c7===5&&window.__q.QD.open",20);await pg.wait_for_timeout(800);await shot('h_back');print(await s7());await adv(40);await until("!!document.querySelector('.ccGo')",10);await pg.wait_for_timeout(700);await shot('h_clear');print(await s7());await tapbtn('.ccGo');await until("document.querySelector('#dsBox').style.display==='flex'",15);await pg.wait_for_timeout(400);await shot('h_shop');await E("window.__dad.dsClose()");print(await E("window.__hl.c7Objective().head"),await E("document.querySelector('#uiTL').innerText"))
    if mode=='g':
      s6=lambda: E("(()=>{const q=window.__q.QS;return JSON.stringify({c6:q.c6,cp:q.c6cp,coins:q.coins,xp:q.xp,items:q.items})})()")
      print(await E("window.__se.c6Objective().obj"));await E("window.__ba.goHalmang()");await until("window.__q.QD.open",15);await adv();print(await s6())
      g=json.loads(await E("JSON.stringify(window.__guide.guideInfo())"));print('go to',g['name'],await E(f"(window.__guide.findPath(12,2,{g['x']},{g['z']})||[]).length"))
      await E(f"(()=>{{const P=window.__guide.findPath(60,5,{g['x']},{g['z']});const q=P[Math.max(0,P.length-26)];window.__v.tp(q[0],q[1]);window.__goal=({PATH})({g['x']},{g['z']},1.6)}})()")
      await pg.wait_for_timeout(900);await shot('g_beach');await until("window.__q.QD.open",40);await pg.wait_for_timeout(500);await shot('g_sun');await E("window.__goal=null")
      for _ in range(16):
        if await E("(()=>{const b=[...document.querySelectorAll('#qdc button')].find(e=>/바다로 나가기/.test(e.textContent));if(b){b.click();return 1}return 0})()"): break
        await E("window.__q.qAdvance()");await pg.wait_for_timeout(120)
      await until("window.__se.SE.on",20);await until("window.__q.QD.open",10);await shot('g_enter');await adv()
      await E('''window.__goal=()=>{const S=window.__se.SE,C=window.__se.SE_C;if(!S.on||S.over)return null;const p=window.__v.player.position,lx=p.x-C[0],lz=p.z-C[1];
        const near=(a)=>a.slice().sort((x,y)=>Math.hypot(x.x-p.x,x.z-p.z)-Math.hypot(y.x-p.x,y.z-p.z))[0];
        if(S.cp===0){if(lx>21)return null;return lx<8?[C[0]+10,C[1]-.8,.3]:[C[0]+22,C[1]-.8,.3];}
        if(S.cp===1){if(lx>5&&lz>-9)return [C[0],C[1]-3,.4];if(lz>-14)return [C[0],C[1]-16,.4];const o=near(S.it);return o&&[o.x,o.z,.3];}
        if(S.cp===2){const M=S.md.find(m=>m.real);return M&&[M.x,M.z,.3];}
        if(S.cp===3){const R=window.__se.SE_ROCK,on=lz>-35||R.some(z=>Math.hypot(lx,lz-z)<1.6),nx=R.find(z=>z<lz-2.2);const go=S.ws===''&&S.wt>3;if(on&&!go){const h=lz>-35?[0,-33.5]:[0,R.find(z=>Math.abs(z-lz)<2.6)];return [C[0]+h[0],C[1]+h[1],.4];}const z=on?(nx===undefined?-88:nx):(nx===undefined?-88:nx);let x=0;for(const j of S.jf)if(j.z<p.z&&p.z-j.z<4)x=j.x>C[0]?-2.6:2.6;return [C[0]+x,C[1]+z,.3];}
        if(S.cp===4&&!S.si)return [C[0],C[1]-89,.4];return null;}
        window.__fi=setInterval(()=>{const S=window.__se.SE;if(!S.on||S.cp!==0||window.__q.QD.open)return;const p=window.__v.player.position.x-window.__se.SE_C[0];if(p<20.5)return;const f=S.fs;if(!f)window.__se.sePress();else if(f.st==='bite'&&f.p!==undefined&&Math.abs(f.p-f.c)<f.w*.8)window.__se.sePress();},30)''')
      t=time.time();sh={};last=''
      while time.time()-t<480:
        r=json.loads(await E("(()=>{const S=window.__se.SE,p=window.__v.player.position,C=window.__se.SE_C;return JSON.stringify({cp:S.cp,fish:S.fish,n:S.n,hp:S.hp,ws:S.ws,fs:S.fs&&S.fs.st,si:S.si&&{r:S.si.r,k:S.si.k,play:S.si.play,bad:S.si.bad},over:S.over,dlg:window.__q.QD.open,x:+(p.x-C[0]).toFixed(1),z:+(p.z-C[1]).toFixed(1)})})()"))
        for k,c in (('fish',r['fs']=='bite'),('gather',r['cp']==1 and r['n']>=2),('signal',r['cp']==2 and not r['dlg']),('path',r['cp']==3 and not r['dlg'] and r['z']<-36),('wave',r['cp']==3 and r['ws']=='go'),('song',bool(r['si']) and not r['dlg'] and not r['si']['play'])):
          if c and k not in sh: sh[k]=1;await shot('g_'+k)
        q=(r['cp'],r['fish'],r['hp'],r['si'] and r['si']['r'])
        if q!=last: last=q;print(r)
        if r['over']: break
        if r['dlg']: await adv()
        if r['si'] and not r['si']['play'] and not r['dlg']:
          i=await E("window.__se.SE.si.seq[window.__se.SE.si.k]");i2=(i+1)%4 if (r['si']['r']==1 and r['si']['bad']==0) else i
          b=await E(f"(()=>{{const r=document.querySelectorAll('#siBox button')[{i2}].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()");await pg.touchscreen.tap(b[0],b[1])
        await pg.wait_for_timeout(250)
      print('sea end sec',round(time.time()-t));await until("window.__q.QD.open",15);await pg.wait_for_timeout(5000);await shot('g_pearl');await adv();await until("window.__q.QD.open&&!window.__mgActive",15);await adv();await until("window.__q.QS.c6===3",10);print('back',await s6())
      await E("window.__ba.goHalmang()");await until("window.__q.QD.open",15);await adv();await until("!!document.querySelector('.ccGo')",10);await pg.wait_for_timeout(700);await shot('g_clear');print(await s6());await tapbtn('.ccGo');await until("window.__q.QD.open",15);await pg.wait_for_timeout(1500);await E("window.__q.qAdvance()");await pg.wait_for_timeout(300);await shot('g_menu')
      await E("(()=>{const b=[...document.querySelectorAll('#qdc button')].find(e=>/자유롭게/.test(e.textContent));b.click()})()");await until("window.__se.SE.on",15);await pg.wait_for_timeout(1500);await until("window.__se.SE.fish>=1",60);await shot('g_free');await tapbtn('#mgX, button:not([id])') if False else None
      await E("[...document.querySelectorAll('button')].find(b=>/그만하기/.test(b.textContent)).click()");await until("!window.__mgActive",15);print('free end',await s6(),await E("window.__se.c6Objective().head"))
    if mode=='f':
      s5=lambda: E("(()=>{const q=window.__q.QS;return JSON.stringify({c5:q.c5,cp:q.c5cp,coins:q.coins,xp:q.xp,items:q.items})})()")
      print('obj',await E("window.__lv.c5Objective().obj"));await E("window.__ba.goHalmang()");await until("window.__q.QD.open",15);await adv();print(await s5())
      for nm in ('uncle','dol','kka'):
        g=json.loads(await E("JSON.stringify(window.__guide.guideInfo())"));print('go to',g['name'])
        await E(f"(()=>{{const P=window.__guide.findPath(window.__v.player.position.x,window.__v.player.position.z,{g['x']},{g['z']});const q=P[Math.max(0,P.length-22)];window.__v.tp(q[0],q[1]);window.__goal=({PATH})({g['x']},{g['z']},1.2)}})()")
        await until("window.__q.QD.open",40);await pg.wait_for_timeout(500);await shot('f_'+nm);await E("window.__goal=null")
        if nm!='kka': await adv();print(await s5())
      for _ in range(12):
        if await E("(()=>{const b=[...document.querySelectorAll('#qdc button')].find(e=>/들어가기/.test(e.textContent));if(b){b.click();return 1}return 0})()"): break
        await E("window.__q.qAdvance()");await pg.wait_for_timeout(120)
      await until("window.__lv.LV.on",20);await until("window.__q.QD.open",10);await pg.wait_for_timeout(500);await shot('f_enter');await adv()
      await E('''window.__goal=()=>{const L=window.__lv.LV,C=window.__lv.LV_C;if(!L.on||L.over)return null;const p=window.__v.player.position,T=window.__v.TOUCH,lx=p.x-C[0],lz=p.z-C[1];T.jump=false;let g=null;
        if(!L.gate[0].open){const m=L.mob.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!m)return null;const d=Math.hypot(m.x-p.x,m.z-p.z);if(d<3.1)window.__lv.lvHit();if(d<2.4)return [p.x+(p.x-m.x),p.z+(p.z-m.z),.1];if(lz>-13)return [C[0],C[1]-15,.3];return [m.x,m.z,.3];}
        if(!L.gate[1].open&&!(lx>-6.5&&lz<-57)){if(lx<-15&&((lz<-53&&lz>-53.7)||(lz<-58&&lz>-58.7)))T.jump=true;if(lz>-34&&Math.abs(lx)>1.5)return [C[0],C[1]-33,.3];const w=lz>-45?[0,-48]:lx>-17&&lz>-52?[-19,-48]:lz>-63.5?[-19,-65.3]:[-3,-65.3];return [C[0]+w[0],C[1]+w[1],.2];}
        if(!L.gate[1].open){if(p.z<C[1]-72)return [C[0],C[1]-66,.3];const r=L.rune[L.seq];/* 다른 발판 피하기 */const mid=[C[0],C[1]-66];const dx=r.x-p.x,dz=r.z-p.z,d=Math.hypot(dx,dz);let bad=false;L.rune.forEach((q,i)=>{if(i<=L.seq)return;const t=((q.x-p.x)*dx+(q.z-p.z)*dz)/(d*d);if(t>0&&t<1&&Math.hypot(p.x+dx*t-q.x,p.z+dz*t-q.z)<1.8)bad=true;});return bad?[mid[0],mid[1],.4]:[r.x,r.z,.2];}
        if(!L.boss)return Math.abs(lx)>1&&lz>-73?[C[0],C[1]-72,.3]:[C[0],C[1]-90,.3];
        const B=L.boss,dx=p.x-B.x,dz=p.z-B.z,d=Math.hypot(dx,dz);window.__lv.lvHit();if(B.st==='walk'||B.st==='open'){const c=window.__tw.twNear();if(c&&window.__tw.TW.am<6)return [c.x,c.z,.3];}
        for(const r of L.rk){if(Math.hypot(r.x-p.x,r.z-p.z)<2)return [p.x+(p.x-r.x+.1)*3,p.z+(p.z-r.z+.1)*3,.1];}
        if(d<8){const a=Math.atan2(dx,dz);let b=null,bd=-1e9;for(let k=0;k<12;k++){const q=k/12*6.28,X=p.x+Math.sin(q)*3,Z=p.z+Math.cos(q)*3;if(!window.__lv.lvIn(X-C[0],Z-C[1]))continue;const v=Math.hypot(X-B.x,Z-B.z);if(v>bd){bd=v;b=[X,Z,.1];}}return b;}return null;}''')
      t=time.time();sh={};last=''
      while time.time()-t<700:
        r=json.loads(await E("(()=>{const L=window.__lv.LV,p=window.__v.player.position,C=window.__lv.LV_C;return JSON.stringify({cp:L.cp,k:L.kill,seq:L.seq,bad:L.bad,hp:L.hp,lunch:L.lunch,b:L.boss&&L.boss.st,h:L.boss&&L.boss.hp,over:L.over,dlg:window.__q.QD.open,x:+(p.x-C[0]).toFixed(1),z:+(p.z-C[1]).toFixed(1),gt:Math.round(L.t)})})()"))
        for k,c in (('mob',r['k']>=1),('detour',r['cp']==1 and r['z']<-51 and r['x']<-15),('puzzle',r['seq']>=1 and not r['b']),('warn',r['b']=='warn'),('open',r['b']=='open')):
          if c and k not in sh: sh[k]=1;await shot('f_'+k)
        q=(r['cp'],r['k'],r['seq'],r['h'])
        if q!=last: last=q;print(r)
        if r['over']: break
        if r['dlg']: await adv()
        await pg.wait_for_timeout(350)
      print('dungeon end sec',round(time.time()-t));await E("window.__goal=null");await until("window.__q.QD.open",15);await adv();await until("window.__lv.LV.live",15);await until("window.__q.QD.open",15);await pg.wait_for_timeout(700);await shot('f_heart');await adv();await until("window.__q.QS.c5===4",20);await pg.wait_for_timeout(1500);print('out',await s5())
      await E("window.__ba.goHalmang()");await until("window.__q.QD.open",15);await adv();await until("!!document.querySelector('.ccGo')",10);await pg.wait_for_timeout(700);await shot('f_clear');print(await s5());await tapbtn('.ccGo');await until("window.__q.QD.open",15);await pg.wait_for_timeout(900);await E("window.__q.qAdvance()");await pg.wait_for_timeout(300);await shot('f_craft')
      print('craft',await E("(()=>{const b=[...document.querySelectorAll('#qdc button')].find(e=>/장화/.test(e.textContent));if(b){b.click();return 1}return 0})()"));await pg.wait_for_timeout(800);print(await s5(),'walk',await E("window.__v.CTRL.walk"),await E("window.__lv.c5Objective().head"))
    if mode=='d':
      await E("(()=>{const q=window.__q;q.gj.away=false;q.gj.follow=true;window.__ba.goHalmang()})()");await until("window.__q.QD.open",15);await adv();await until("window.__q.QD.open",15);await adv();await until("!!document.querySelector('.ccGo')",10);await pg.wait_for_timeout(700);await shot('d_clear');print('stage',await E("window.__q.QS.stage"));await tapbtn('.ccGo');await until("window.__q.QD.open",15);await adv();print('ch2 accepted',await st())
    if mode=='e':
      print('old save obj',await E("window.__or.orObjective().obj"),await E("window.__guide.guideInfo().name"));P=await E("window.__or.OR.P")
      await E(f"(()=>{{window.__v.tp({P[0]}+6,{P[1]}+1);window.__goal=({PATH})({P[0]},{P[1]},2.4)}})()");await until("window.__q.QD.open",30);await adv();await until("!!document.querySelector('#omx')",10);await tapbtn('#omx');await pg.wait_for_timeout(600);print(await st())
    if mode=='a':
      await E("(()=>{const T=window.__or.OR.T;window.__v.tp(T[0]+3.6,T[1]+3)})()");await E(f"window.__goal=({PATH})(...window.__or.OR.T,2)")
      await until("window.__q.QD.open",20);await adv();await until("window.__orc.ORC.on",15);await pg.wait_for_timeout(1500)
      await E("""window.__goal=()=>{const O=window.__orc.ORC;if(!O.on)return null;const p=window.__v.player.position;const f=O.fr.filter(f=>f.wait<=0).sort((a,b)=>(b.gold?1:0)-(a.gold?1:0)||Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(f&&!f.gold)return [f.x,f.z,.3];if(O.gold)return null;const a=Math.atan2(p.x-O.cx,p.z-O.cz);if(Math.hypot(p.x-O.cx,p.z-O.cz)<3.2&&O.shakeCd<=0)document.querySelector('#orcB').click();return [O.cx+Math.sin(a)*2.3,O.cz+Math.cos(a)*2.3,.4]}""")
      await until("window.__orc.ORC.gold",200);print('12 collected; now standing still to test golden auto-roll');
      await until("!!document.querySelector('#orcOut')",90);await shot('a_done');await tapbtn('#orcOut')
      await until("window.__q.QD.open",15);print('outside, uncle talking',await st());await shot('a_uncle');await adv()
      await until("!!document.querySelector('#omx')",10);await pg.wait_for_timeout(300);await shot('a_map');await tapbtn('#omx');await pg.wait_for_timeout(900);await shot('a_clear');print(await st())
      await tapbtn('.ccGo');await until("window.__q.QD.open",15);await pg.wait_for_timeout(500);await shot('a_halmang');await adv();print('ch3 started',await st())
    if mode=='b':
      await until("window.__c2.C2.chase&&window.__c2.C2.chase.on",20)
      await E("""window.__goal=()=>{const C=window.__c2.C2,c=C.chase;if(!c||!c.on||c.state!=='run'||c.pause>0)return null;const g=window.__guide.guideInfo();const P=window.__guide.GPATH.pts,i=window.__guide.GPATH.i0;const d=window.__v.player.position;if(!g)return null;if(Math.hypot(g.x-d.x,g.z-d.z)<3||P.length<6)return [g.x,g.z,.8];const q=P[Math.min(P.length-1,i+4)];return [q[0],q[1],.2]}""")
      n=0;t=time.time();sh={}
      while time.time()-t<520:
        r=json.loads(await E("(()=>{const C=window.__c2.C2,c=C.chase;return JSON.stringify({c2:window.__c2.QS.c2,s:c&&c.state,p:c&&c.pause>0,f:C.fails,i:c&&c.i,n:C.pts&&C.pts.length})})()"))
        if r['s']=='run' and not r['p'] and r['i'] and r['i']>20 and 'w' not in sh: sh['w']=1;await shot('b_follow')
        if r['p'] and 'l' not in sh: sh['l']=1;await pg.wait_for_timeout(500);await shot('b_look')
        if r['c2']>=3: break
        await pg.wait_for_timeout(400)
      print('chase done',r,'sec',round(time.time()-t));await pg.wait_for_timeout(800);await adv()
      for i in range(3):
        await E(f"(()=>{{const o=window.__c2.C2.clues[{i}].p;window.__v.tp(o[0]+1.2,o[1]+1.2)}})()");await pg.wait_for_timeout(1500);await adv()
      print('clues',await st())
      for i in range(3):
        for _ in range(4):
          if await E(f"window.__c2.QS.pz[{i}]===[1,3,0][{i}]"): break
          await E(f"window.__c2.ch2Act([0,'c2_pil','',{i}])");await pg.wait_for_timeout(100)
      print('puzzle',await st());await pg.wait_for_timeout(2500)
      await E("(()=>{const D=window.__c2.C2.D;window.__v.tp(D[0],D[1]+3);window.__goal=()=>[D[0],D[1]-4,.5]})()")
      await until("window.__c2.QS.c2>=6",30);await pg.wait_for_timeout(700);await shot('b_room');await adv();await pg.wait_for_timeout(2500);await E("window.__goal=null");await E("window.__ba.goHalmang()")
      await until("window.__q.QD.open",15);await adv();await until("!!document.querySelector('.ccGo')",10);await pg.wait_for_timeout(700);await shot('b_clear');await tapbtn('.ccGo');await until("window.__q.QD.open",15);print('dlg',await E("document.body.innerText.includes('물건이 하나둘씩')"),await st());await adv();print(await st())
    if mode=='c':
      await pg.wait_for_timeout(500);print('obj',await E("window.__ba.c4Objective().obj"));await E("window.__ba.goHalmang()");await until("window.__q.QD.open",15);await adv();print('accepted',await st())
      await E("(()=>{const D=window.__c2.C2.D;window.__v.tp(D[0],D[1]+3);window.__goal=()=>window.__mgActive?null:[D[0],D[1]-4,.5]})()")
      await until("window.__q.QD.open",30);await adv();await until("window.__ba.BA.on",15);await until("window.__q.QD.open",10);await pg.wait_for_timeout(600);await shot('c_enter');await adv()
      # 봇: 조각으로 가되 가까운 돌은 밀어내고, 위험하면 번쩍
      await E("""window.__goal=()=>{const B=window.__ba.BA;if(!B.on||B.over)return null;const p=window.__v.player.position;let tx,tz;
        if(B.ph===1){const o=B.it.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!o)return null;tx=o.x-p.x;tz=o.z-p.z;const m=Math.hypot(tx,tz)||1;tx/=m;tz/=m;
          for(const f of B.f){if(f.sleep>0)continue;const ax=p.x-f.x,az=p.z-f.z,d=Math.hypot(ax,az);if(d<4.2){tx+=ax/d*(4.2-d)*.7;tz+=az/d*(4.2-d)*.7;if(d<2.8)window.__ba.baFlash();}}}
        else{const b=B.boss;if(B.am>0)window.__ba.baFlash();const ax=b.x-p.x,az=b.z-p.z,d=Math.hypot(ax,az);if(b.st==='aim'||b.st==='dash'){const s=Math.sign(Math.sin(b.a)*az*-1+Math.cos(b.a)*ax)||1;const cx=p.x-420,cz=p.z-420;tx=Math.cos(b.a)*-s-cx*.03;tz=-Math.sin(b.a)*-s-cz*.03;}else{const c=B.ch.slice().sort((x,y)=>Math.hypot(x.x-p.x,x.z-p.z)-Math.hypot(y.x-p.x,y.z-p.z))[0];if(!c)return null;tx=c.x-p.x;tz=c.z-p.z;const m=Math.hypot(tx,tz)||1;tx/=m;tz/=m;}}
        for(const o of B.obs){const ax=p.x-o.x,az=p.z-o.z,d=Math.hypot(ax,az);if(d<o.r+1.4){tx+=ax/d*.9+az/d*.5;tz+=az/d*.9-ax/d*.5;}}
        return [p.x+tx*3,p.z+tz*3,.1]}""")
      t=time.time();sh={};hp=[]
      while time.time()-t<560:
        r=json.loads(await E("(()=>{const B=window.__ba.BA;return JSON.stringify({t:Math.round(B.t),n:B.n,hp:B.hp,ph:B.ph,slow:B.slow,bs:B.boss&&B.boss.st,h:B.boss&&B.boss.hp,am:B.am,over:B.over,dlg:window.__q.QD.open})})()"))
        if r['n']>=2 and r['ph']==1 and 'p' not in sh: sh['p']=1;await shot('c_play');print(r)
        if r['ph']==2 and r['dlg']: print('boss',r);await adv()
        if r['bs']=='aim' and not r['dlg'] and 'a' not in sh: sh['a']=1;await pg.wait_for_timeout(300);await shot('c_boss')
        if r['bs']=='dizzy' and 'd' not in sh: sh['d']=1;await shot('c_dizzy')
        if r['over']: break
        await pg.wait_for_timeout(300)
      print('yaw',await E('window.__v.yaw.toFixed(2)'),'arena end',r,'sec',round(time.time()-t));await until("window.__q.QD.open",10);await adv();await until("window.__c2.QS.c4===2",15);await pg.wait_for_timeout(1500);print('out',await st(),'hour',await E("window.__e?window.__e.CLK.hour.toFixed(1):0"));await shot('c_out')
      await E("window.__goal=null;window.__ba.goHalmang()");await until("window.__q.QD.open",15);await adv();await until("!!document.querySelector('.ccGo')",10);await pg.wait_for_timeout(700);await shot('c_clear');await tapbtn('.ccGo');await until("window.__q.QD.open",15);await adv();print('end',await st(),'c5',await E("window.__q.QS.c5"),await E("window.__lv.c5Objective().obj"));await shot('c_end')
    print(mode,'ERR',list(dict.fromkeys(errs))[:5]);await pg.context.browser.close()
asyncio.run(main())
