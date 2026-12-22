import re,base64,json,subprocess
from fontTools import subset
from fontTools.ttLib import TTFont
SC=[[12,'안녕하세요. 제주 콘텐츠 AI 부트캠프 3기 수강생입니다. 흑염소 며느리의 평범한 일상에서 시작된 게임, 「제주살이, 뭔가 이상하다」를 소개합니다.'],
[15,'저는 육지에서 제주로 내려와 흑염소 농장의 며느리로 살고 있습니다. 실제 며늘아기농장과 흑염소들, 그리고 우리 가족의 하루하루를 게임에 그대로 담고 싶었습니다.'],
[15,'그래서 나의 일상을 당신의 모험으로 만들었습니다. 실제 며늘아기농장을 배경으로 흑염소를 돌보고, 감귤을 따고, 텃밭을 가꾸고, 여러 미션을 풀면서 농장의 하루를 직접 경험하는 게임입니다.'],
[14,'게임에서는 제주 자연 속에서 농장을 돌보고, 감귤과 해산물을 거둡니다. 퀘스트를 따라 탐험하고 전투도 하면서 제주 신화를 만나게 됩니다.'],
[14,'주인공은 저를 닮은 미란이와, 말하는 먹보 흑염소 장군이입니다. 염소대장 아버님과 춘자 할망처럼 제 주변 사람들도 이야기 속에 함께 등장합니다.'],
[19,'이야기는 장군이가 사라지면서 시작됩니다. 수상한 감귤밭과 밤마다 움직이는 돌하르방을 지나, 요정과 용암동굴, 바다의 기억을 만나고, 지도에 없는 오름까지 오릅니다. 그리고 다시, 며늘아기농장으로 돌아옵니다.'],
[17,'만들면서 가장 많이 한 일은 직접 해 보고 고치는 일이었습니다. 다음 할 일을 화면에 띄우고, 화살표로 길을 안내하고, 휴대폰에서도 편하게 움직이도록 하나씩 바꿨습니다.'],
[25,'그럼 실제 게임 화면을 보시겠습니다. (재생 버튼 누르기 · 영상 25초)'],
[20,'기획과 스토리, 이미지는 ChatGPT와, 게임 개발은 Claude와 함께했습니다. 원하는 것을 정확히 전하기가 가장 어려웠지만, 코딩 초보인 저도 상상을 직접 만들 수 있었습니다. AI와 소통하며 문제를 푸는 힘을 배웠습니다.'],
[14,'장군이와 미란이는 농장으로 돌아와 평화로운 일상을 이어 갑니다. 나의 삶이 이야기가 되고, 이야기가 하나의 게임 세계가 되었습니다. 감사합니다.']]
assert sum(s[0] for s in SC)==165
for i,(t,x) in enumerate(SC): print(i+1,t,'s',round(len(re.sub(r'[^가-힣A-Za-z0-9]','',x))/t,1),'자/초')
h=open('tpl.html',encoding='utf-8').read().replace('section_','div')
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
im=lambda n:'data:image/jpeg;base64,'+b64(f'use/{n}.jpg')
names=['cover','farm','village','hill','pen','deer','quest','gather','lava','miran','janggun','dad','halmang','citrus','dol','fairy','sea','poster','me','d_goat','d_citrus','d_veg','d_halmang']
h=re.sub(r'src="\{\{(\w+)\}\}"',lambda m:f'data-i="{m[1]}"',h)
h=h.replace('/*SCRIPT*/',json.dumps(SC,ensure_ascii=False)).replace('/*IMGMAP*/',json.dumps({n:im(n) for n in names}))
txt=''.join(chr(c) for c in range(32,127))+'·「」…◀▶'+re.sub(r'data:image[^"]+','',h)
F='f/node_modules/';css=''
for fam,src,w in(('Body',F+'pretendard/dist/public/static/Pretendard-Medium.otf',500),('Body',F+'pretendard/dist/public/static/Pretendard-Bold.otf',700),('Title',F+'@fontsource/gowun-batang/files/gowun-batang-korean-700-normal.woff',700)):
    f=TTFont(src);o=subset.Options();o.flavor='woff';o.layout_features=['kern'];s=subset.Subsetter(o);s.populate(text=txt);s.subset(f);f.flavor='woff';f.save('/tmp/x.woff');cm=f.getBestCmap();print(fam,w,len(cm),'한글' if 0xC81C in cm else 'NO')
    css+=f"@font-face{{font-family:{fam};font-weight:{w};src:url(data:font/woff;base64,{b64('/tmp/x.woff')})}}\n"
h=h.replace('/*FONTS*/',css);h=h.replace('/*MP4*/',b64('demo.mp4')).replace('/*WEBM*/',b64('demo.webm'));open('presentation.html','w',encoding='utf-8').write(h);print(len(h)//1024,'KB','금지어',[w for w in('미완성 제주','비밀 방','러닝','아부님') if w in h])
