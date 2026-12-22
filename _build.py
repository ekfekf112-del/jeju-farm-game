s=open('farm3d.html',encoding='utf-8').read()
def seg(a,b):
    i=s.index(a);j=s.index(b,i);return s[i:j]
A=seg('/* ---------- 카툰 재질 / 외곽선 ---------- */','/* ---------- 지형 ---------- */')
B=seg('/* ---------- 사람 모델 ---------- */','function makeGrandma')
PL=open('_player_v4.js',encoding='utf-8').read()
i=B.index('function makePlayer(){');j=B.index('function makeNPC(o)');B=B[:i]+B[j:]
# farm3d 에도 새 주인공 반영
f=s
fi=f.index('function makePlayer(){');fj=f.index('function makeNPC(o)');open('farm3d.html','w',encoding='utf-8').write(f[:fi]+PL+f[fj:]) if 'function makePlayer(){' in f else None
C=seg('/* ---------- 염소 ---------- */','const GOATS=[')
v=open('village3d.html',encoding='utf-8').read()
head=v[:v.index('/* ---------- 카툰 재질')]
head=head.replace('WASD 이동 · Shift 달리기 · 마우스 드래그 / ←→ 시점 · 휠 줌 · E 상호작용','방향키/WASD 이동 · Shift 달리기 · Space 점프 · 마우스 드래그 / Q·R 시점 · 휠 줌 · E 상호작용')
body=open('_village_body.js',encoding='utf-8').read().replace('/*@@ENV@@*/',open('_env.js',encoding='utf-8').read()).replace('/*@@QUEST@@*/',open('_data.js',encoding='utf-8').read()+chr(10)+open('_quest.js',encoding='utf-8').read()+chr(10)+open('_mg_core.js',encoding='utf-8').read()+chr(10)+open('_mg_escape.js',encoding='utf-8').read()+chr(10)+open('_ui.js',encoding='utf-8').read()+chr(10)+open('_view.js',encoding='utf-8').read()+chr(10)+open('_touch.js',encoding='utf-8').read()+chr(10)+open('_menus.js',encoding='utf-8').read()+chr(10)+open('_flow.js',encoding='utf-8').read()+chr(10)+open('_guide.js',encoding='utf-8').read()+chr(10)+open('_ch2.js',encoding='utf-8').read()+chr(10)+open('_bgm.js',encoding='utf-8').read()+chr(10)+open('_ch1forest.js',encoding='utf-8').read()+chr(10)+open('_ux.js',encoding='utf-8').read()+chr(10)+open('_ch2orchard.js',encoding='utf-8').read()+chr(10)+open('_ch2catch.js',encoding='utf-8').read()+chr(10)+open('_shop.js',encoding='utf-8').read()+chr(10)+open('_ch4.js',encoding='utf-8').read()+chr(10)+open('_throw.js',encoding='utf-8').read()+chr(10)+open('_ch5.js',encoding='utf-8').read()+chr(10)+open('_puzzle.js',encoding='utf-8').read()+chr(10)+open('_ch6.js',encoding='utf-8').read()+chr(10)+open('_dad.js',encoding='utf-8').read()+chr(10)+open('_ch7.js',encoding='utf-8').read()+chr(10)+open('_ch8.js',encoding='utf-8').read()).replace('/*@@FARM@@*/',open('_farm.js',encoding='utf-8').read()).replace('/*@@STORY@@*/',open('_story.js',encoding='utf-8').read())
open('village3d.html','w',encoding='utf-8').write(head+A+B+C+PL+body+'\n</script></body></html>\n')
print('built')
