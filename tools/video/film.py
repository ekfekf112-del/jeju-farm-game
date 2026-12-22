import asyncio,json,sys,subprocess,os,time
from playwright.async_api import async_playwright
OUT='/home/claude/video';FPS=30
b0={"started":True,"seenOpening":True,"tut":5,"stage":6,"fp":[1,1,1],"ch2s":5,"ch2done":1,"c2":7,"hr":[1,1,1],"cl":[1,1,1],"pz":[1,3,0],"c4":3,"c5":5,"c6":4,"c7":6,"coins":700,"items":{"myth":4,"charm":1,"pick":1,"lunch":1},"dadMet":1,"rec":{"fed":24,"spent":310,"hill":2}}
VT="""(()=>{const now=performance.now.bind(performance),raf=requestAnimationFrame.bind(window),D0=Date.now()-now();let T=now(),last=T,fz=false,id=1;const Q=new Map();let R=[];
performance.now=()=>T;Date.now=()=>Math.round(D0+T);window.setTimeout=(f,ms=0,...a)=>{Q.set(++id,{f,a,t:T+Math.max(0,+ms||0)});return id};window.setInterval=(f,ms=0,...a)=>{const v=Math.max(4,+ms||0);Q.set(++id,{f,a,t:T+v,v});return id};window.clearTimeout=window.clearInterval=i=>{Q.delete(i)};
window.requestAnimationFrame=f=>{R.push([++id,f]);return id};window.cancelAnimationFrame=i=>{R=R.filter(r=>r[0]!==i)};
const adv=dt=>{const E=T+dt;for(let n=0;n<3000;n++){let k=null,m=E;for(const[i,q]of Q)if(q.t<=m){m=q.t;k=i}if(k===null)break;const q=Q.get(k);T=Math.max(T,q.t);if(q.v)q.t=T+q.v;else Q.delete(k);try{typeof q.f==='function'&&q.f(...q.a)}catch(e){console.error(e)}}T=E;const r=R;R=[];for(const x of r)x[1](T)};
const pump=()=>{const n=now();if(!fz)adv(Math.min(120,n-last));last=n;raf(pump)};raf(pump);window.__vt={freeze(){fz=true},step:adv}})()"""
CSS="""#help,.ov-hide{display:none!important}
#OV{position:fixed;inset:0;zoom:.6666667;z-index:99999;pointer-events:none;font-family:'Noto Sans CJK KR',sans-serif;overflow:hidden;color:#fff}
#OV .cap{position:absolute;left:0;bottom:92px;display:flex;align-items:stretch}
#OV .cap b{background:#f47b20;color:#241206;font-weight:900;font-size:36px;padding:20px 30px 22px 96px;display:flex;align-items:center;white-space:nowrap}
#OV .cap span{background:rgba(24,20,18,.93);font-weight:700;font-size:46px;padding:16px 44px 20px 34px;white-space:nowrap}
#OV .wipe{position:absolute;top:-10%;height:120%;width:135%;background:#f47b20;transform-origin:center}
#OV .big{position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,16,12,.82) 0%,rgba(20,16,12,.55) 45%,rgba(20,16,12,0) 78%)}
#OV h1{position:absolute;left:120px;margin:0;font-weight:900;font-size:138px;line-height:1.12;letter-spacing:-.03em}
#OV p{position:absolute;left:126px;margin:0;font-weight:700;font-size:44px;line-height:1.5}"""
OV="""(o)=>{const st=document.createElement('style');st.textContent=o.css;document.head.appendChild(st);const d=document.createElement('div');d.id='OV';document.body.appendChild(d);
const ease=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};d.innerHTML=(o.html||'')+(o.cap?`<div class="cap"><b>${o.cap[0]}</b><span>${o.cap[1]}</span></div>`:'')+'<div class="wipe"></div>';
window.__ov=t=>{const w=d.querySelector('.wipe');let x=-200;if(o.wi&&t<.45)x=-17-150*Math.pow(1-ease(1-t/.45),1)*1; if(o.wi&&t<.45)x=-17+135*ease(t/.45);if(o.wo&&t>o.dur-.4)x=-160+143*ease((t-(o.dur-.4))/.4);w.style.transform=`translateX(0) skewX(-8deg)`;w.style.left=x+'%';w.style.display=x>120||x<-150?'none':'block';
const c=d.querySelector('.cap');if(c){const k=ease((t-.35)/.5);c.style.transform=`translateX(${-(1-k)*110}%)`}
d.querySelectorAll('[data-d]').forEach(e=>{const k=ease((t-+e.dataset.d)/.7);e.style.opacity=k;e.style.transform=`translateY(${(1-k)*46}px)`})};window.__ov(0)}"""
RUN="""(yaw)=>{const T=window.__v.TOUCH;T.sx=0;T.sz=-1;T.run=true}"""
SC={
 'a_title':dict(dur=3.4,wi=0,wo=1,sv={},title=1,html='<div class="big"></div><h1 style="top:300px" data-d=".3">제주살이,<br>뭔가 이상하다</h1><p style="top:640px" data-d=".9">농장 생활과 제주 신화를 담은 3D 모험 게임</p><p style="top:716px;color:#ffc48f" data-d="1.3"></p>'),
 'b_village':dict(dur=2.9,cap=('탐험','제주 마을을 누비며 비밀을 찾아요'),
   pre="(()=>{const v=window.__v;v.tp(1.5,17);v.yaw=.1;v.moveYaw=.1;v.facing=Math.PI;v.dist=13;v.pitch=.34})()",go="(()=>{const T=window.__v.TOUCH;T.sx=0;T.sz=-1;})()"),
 'c_shop':dict(dur=2.8,cap=('농장','코인을 모아 염소 먹이를 사요'),pre="window.__dad.openDad()",
   at=[(.9,"document.querySelectorAll('#dsBox .buy')[1].click()"),(1.35,"document.querySelectorAll('#dsBox .buy')[1].click()"),(1.8,"document.querySelectorAll('#dsBox .buy')[4].click()")]),
 'd_lava':dict(dur=3.6,sv=dict(c5=3,c5cp=3,c6=0,c7=0),cap=('전투','현무암을 주워 용암 수호자에게 던져요'),
   pre0="window.__lv.lavaStart(false)",pre="(()=>{window.__v.player.position.z=-420-89;})()",adv=1,pre2="(()=>{const v=window.__v;v.pitch=.5;v.dist=17;window.__tw.TW.am=20;v.player.position.z=-420-89.5;v.player.position.x=-416.5})()",every="if(window.__n%11===4)window.__tw.twThrow();{const T=window.__v.TOUCH;T.sx=Math.sin(window.__n/24)*.6;T.sz=.15}"),
 'e_sea':dict(dur=3.0,cap=('바다','노을 지는 방파제에서 낚시해요'),pre0="window.__se.seaStart(true)",pre="(()=>{const v=window.__v;v.player.position.set(442,0,-420.8);v.pitch=.24;v.dist=13;window.__se.sePress();window.__se.SE.fs.t=.7})()",
   every="{const f=window.__se.SE.fs;if(window.__n>48&&f&&f.st==='bite'&&Math.abs(f.p-f.c)<f.w*.6)window.__se.sePress()}"),
 'f_deer':dict(dur=3.6,cap=('신화','구름 위 오름에서 백록을 만나요'),pre0="window.__hl.hillStart(true)",pre="window.__v.player.position.z=-100.5",adv=1,pre2="(()=>{const v=window.__v;v.pitch=.36;v.dist=17;window.__tw.TW.am=20;window.__hl.HL.boss.st='aim';window.__hl.HL.boss.t=1.6})()",
   every="if(window.__n%12===5)window.__tw.twThrow();{const T=window.__v.TOUCH;T.sx=window.__n<70?.75:-.5;T.sz=0}"),
 'g_c8':dict(dur=2.7,sv=dict(c8=2,ending='farm'),cap=('엔딩','나만의 제주살이로 이야기를 완성해요'),pre='window.__c8.c8Final()'),
 'h_end':dict(dur=3.0,wo=0,title=1,html='<div class="big"></div><h1 style="top:270px;font-size:112px" data-d=".25">8개의 이야기,<br>브라우저에서 바로</h1><p style="top:570px" data-d=".6">설치 없이 휴대폰과 PC에서 플레이해요</p><p style="top:690px;font-size:38px;color:#ffc48f" data-d=".9">jeju-farm-game-vercel.vercel.app</p>'),
}
async def film(names,test):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n in names:
      s=SC[n];sv=dict(b0,**s.get('sv',{}));ctx=await b.new_context(viewport={'width':1280,'height':720},device_scale_factor=1.5);pg=await ctx.new_page();pg.on('pageerror',lambda e:print('ERR',n,e))
      await pg.add_init_script(VT);await pg.add_init_script(f"localStorage.setItem('jeju_quest_v1',{json.dumps(json.dumps(sv))});localStorage.setItem('jeju_settings_v1','{{\"quality\":\"high\",\"bgm\":false}}')")
      E=pg.evaluate;await pg.goto('http://localhost:8765/village3d.html',wait_until='domcontentloaded');await pg.wait_for_selector('#tCont',timeout=90000);await pg.wait_for_timeout(5000)
      async def adv():
        for _ in range(60):
          if not await E("window.__q.QD.open"):break
          await E("window.__q.qAdvance()");await pg.wait_for_timeout(60)
      if s.get('title'): await pg.add_style_tag(content="body>*:not(canvas):not(script):not(#OV){visibility:hidden!important}")
      else:
        await E("document.querySelector('#tCont').click()");await pg.wait_for_timeout(6500)
        if 'pre0' in s: await E(s['pre0']);await pg.wait_for_timeout(9000);await adv()
        await E("window.__vt.freeze()");await E(s['pre'])
        for _ in range(20): await E("window.__vt.step(33)")
        if s.get('adv'):
          for _ in range(80):
            if not await E("window.__q.QD.open"):break
            await E("window.__q.qAdvance();window.__vt.step(33)")
        if 'pre2' in s: await E(s['pre2']);await E("for(let i=0;i<3;i++)window.__vt.step(33)")
      await E("window.__vt.freeze()");await E("window.__n=0;document.querySelectorAll('body>div').forEach(e=>{if(/^📖 이어서/.test(e.textContent.trim()))e.style.opacity=0})")
      await E(OV,dict(css=CSS,html=s.get('html',''),cap=s.get('cap'),dur=s['dur'],wi=s.get('wi',1),wo=s.get('wo',1)))
      if s.get('go'): await E(s['go'])
      N=round(s['dur']*FPS);at=list(s.get('at',[]));t0=time.time()
      tmp=f'{OUT}/{n}.part.mp4';ff=None if test else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
      for i in range(N):
        t=i/FPS
        while at and t>=at[0][0]: await E(at.pop(0)[1])
        await E("([t,js])=>{window.__n++;if(js)(0,eval)(js);window.__vt.step(1000/30);window.__ov(t)}",[t,s.get('every')])
        if test:
          if i in(5,N//2,N-22): await pg.screenshot(path=f'{OUT}/t_{n}_{i:03d}.jpg',type='jpeg',quality=80)
        else: ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
      if ff:
        ff.stdin.close()
        if ff.wait()==0: os.rename(tmp,f'{OUT}/{n}.mp4')
      print(n,N,'frames',round(time.time()-t0),'s',flush=True);await ctx.close()
    await b.close()
if __name__=='__main__':
  a=sys.argv[1:];test=a[0]=='test';asyncio.run(film(a[1:] or list(SC),test))
