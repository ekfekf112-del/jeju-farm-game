import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
sys.path.insert(0,'/home/claude/video')
import film
O='/home/claude/video'
END='''<div style="position:absolute;inset:0;background:radial-gradient(rgba(60,34,8,.62),rgba(12,8,24,.97))"></div><div style="position:absolute;inset:0 0 90px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff7e6"><div data-d=".15" style="font-size:36px;font-weight:700;color:#ffd35a">칭호 「며늘아기농장의 수호자」</div><div data-d=".3" style="font-weight:900;font-size:86px;line-height:1.42;margin-top:26px">당신이 완성한<br>제주의 이야기는<br>이제부터 시작입니다.</div></div>'''
S={'g_c8':('bg_g.jpg',2.7,END,film.SC['g_c8']['cap'],1),'h_end':('bg_h.jpg',3.0,film.SC['h_end']['html'].replace('<div class="big"></div>',''),None,0)}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for n,(bg,dur,html,cap,wo) in S.items():
      pg=await b.new_page(viewport={'width':1920,'height':1080});await pg.goto('file:///home/claude/video/')
      await pg.set_content(f'<style>body{{margin:0;background:#000}}#B{{position:fixed;inset:0;width:100%;height:100%;object-fit:cover}}</style><img id="B" src="file://{O}/{bg}">')
      await pg.wait_for_function("document.querySelector('#B').naturalWidth>0",timeout=8000)
      await pg.evaluate(film.OV,dict(css=film.CSS.replace('zoom:.6666667;',''),html=html,cap=cap,dur=dur,wi=1,wo=wo))
      tmp=f'{O}/{n}.part.mp4';ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
      for i in range(round(dur*30)):
        await pg.evaluate("([t,k])=>{document.querySelector('#B').style.transform=`scale(${k})`;window.__ov(t)}",[i/30,1+.05*i/90]);ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
      ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f'{O}/{n}.mp4');print(n,'ok',flush=True)
    await b.close()
asyncio.run(main())
