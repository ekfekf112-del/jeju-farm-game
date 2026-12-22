# 도구 모음 (게임 실행에는 필요 없음)

- `presentation/` : `presentation.html`을 만드는 재료. `tpl.html`(슬라이드), `build.py`(대본·합치기), `use/`(그림).
  다시 만들 때는 같은 폴더에 글꼴(`npm i pretendard @fontsource/gowun-batang` → `f/node_modules/`)과 영상(`demo.mp4`, `demo.webm`)이 필요함. 글자만 고칠 때는 `presentation.html`을 직접 고쳐도 됨.
- `video/` : 25초 시연 영상을 찍은 스크립트 (Playwright + ffmpeg).
- `../tests/autoplay.py` : 게임 자동 플레이 테스트. 저장소 폴더에서 `python -m http.server 8765`를 켠 뒤 `python tests/autoplay.py h` (d·e·a=1~2장, b=3장, c=4장, f=5장, g=6장, h=7장, s=상점).

스크립트 안의 `/home/claude/...`, 크롬 경로는 클라우드 작업 공간 기준이라, 다른 컴퓨터에서는 그 경로를 바꿔야 함.
