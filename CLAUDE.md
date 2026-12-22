# 제주살이, 뭔가 이상하다 — 프로젝트 안내 (Claude용)

## 이 프로젝트는
실제 제주 흑염소 농장 "며늘아기농장"을 배경으로 한 **3D 모험 RPG 웹 게임**. 주인공 미란이가 말하는 흑염소 장군이와 함께 제주 신화를 찾아가는 8장짜리 이야기. three.js r160(로컬 `lib/`) + 순수 HTML/JS, 서버 없음. PC와 휴대폰 브라우저에서 바로 실행.

- 사용자: 코딩 초보, 한국어, 짧은 지시("해줘"). **쉬운 말, 친근한 해요체**로 답하고, 직접 실행·테스트까지 한 뒤 보고할 것.
- 상태: 1~8장 완성, 부트캠프 발표 자료 완성 (2026-12-22 기준).

## 무엇을 참고하면 좋은지
| 파일 | 내용 |
|---|---|
| `continue.md` | 새 대화창에서 이어서 작업할 때 붙여 넣는 글 |
| `개발일지.md` | 날짜별로 쉽게 쓴 개발 기록 |
| `docs/DEVLOG.md` | 단계별 자세한 기록 (저장 키, 함수 이름) |
| `docs/ARCHITECTURE.md` | 파일별 역할 |
| `docs/GAME_DESIGN.md` | 전체 이야기와 최종 엔딩 기획 |
| `PRESENTATION.md` | 발표 정보와 주소 |
| `presentation.html` | 발표 슬라이드 10장 (영상·대본 포함, 내려받아 열기) |
| `tools/`, `tests/` | 슬라이드·영상 만드는 도구, 자동 플레이 테스트 |
| `halmang/` | 게임과 별개인 러닝 앱 시제품 「할망의 흙주머니」 (`python server.py`) |

`slides.html`, `slides_v2.html`, `demo_video/`는 이전에 만든 다른 버전의 발표·영상 작업 파일. 최종 발표본은 `presentation.html`.

## 작업이 끝날 때마다 할 일 (꼭 지킬 것)
1. **`개발일지.md`에 이어서 적는다.** 맨 위 날짜가 오늘이면 그 아래에 더하고, 아니면 `## YYYY-MM-DD (요일)` 제목을 맨 위에 새로 만든다. `한 일 / 확인한 것 / 못 한 것`을 쉬운 말로 적고, **이전 기록은 지우거나 고치지 않는다.**
2. 게임 코드를 바꿨으면 `docs/DEVLOG.md`에도 단계 기록을 더한다.
3. 상태나 다음 할 일이 바뀌면 `continue.md`와 이 파일을 최신으로 고친다.
4. 푸시하기 전에 **올라갈 파일 목록을 먼저 보여 주고** 확인받는다.

## 반드시 지킬 것
- 구현 안 된 것을 "됐다"고 말하지 말 것. 보고는 **테스트함 / 테스트 못함 / 미구현** 으로 구분.
- 기존 기능(캐릭터·맵·NPC·퀘스트·저장·UI·카메라·이동·모바일 조작) 유지. 큰 작업 전 `backup_stepN_*` 폴더에 백업.
- 로그인/비밀번호/인증코드/OAuth 는 사용자가 직접. **실명**·이메일·개인정보 외부 노출 금지 (GitHub 저장소가 공개라서 발표자 이름도 넣지 않음). `git push --force` 금지.
- 사용자 개인 파일(`5일차*.txt`)은 읽지도 푸시하지도 않음 (.gitignore).

## 빌드/실행
- 소스는 `_*.js` 모듈. `python _build.py` 로 `village3d.html` 생성 (직접 수정 금지, 수정 후 항상 재빌드). 다시 빌드할 때마다 `village3d.html`·`farm3d.html`에 '주인공 v4' 주석 한 줄이 더 생기는데 동작에는 영향 없음.
- 모듈 연결 순서(_build.py): _village_body.js 안의 마커에 `_env → _farm → _story → [_data,_quest,_mg_core,_mg_escape,_ui,_view,_touch,_menus,_flow,_guide,_ch2,_bgm,_ch1forest,_ux,_ch2orchard,_ch2catch,_shop,_ch4,_throw,_ch5,_puzzle,_ch6,_dad,_ch7,_ch8]`.
- claude.ai 미리보기 링크(아티팩트): village3d.html 복사본에서 three.js 경로만 jsDelivr three@0.160.0 으로 바꿔 올림. 저장소 파일은 로컬 lib/ 그대로.
- 같은 스크립트 스코프라 **다른 파일의 `const/let` 은 로드 시점에 접근하면 TDZ 오류**. 함수 선언은 호스팅됨. 로드 시점 코드에서는 뒤 모듈 변수를 쓰지 말 것(try/catch 또는 지연 초기화).
- 로컬 서버: `python -m http.server 8765` (.claude/launch.json "jeju"). 디버그 URL `?dev=1` (개발 메뉴, 미니게임 해금).
- 배포: GitHub `ekfekf112-del/jeju-farm-game`(공개) → Vercel은 비공개 복사본 `jeju-farm-game-vercel` 에서 자동배포 (https://jeju-farm-game-vercel.vercel.app). 갱신: 임시 폴더에 복사본 clone → `git archive HEAD | tar -x` 로 덮어쓰기 → 일반 push.

## 구조 요약 (자세한 건 docs/ARCHITECTURE.md, docs/DEVLOG.md)
- `GAME.phase`: boot→title→opening→chapter→play. play 가 아니면 이동/상호작용 잠김.
- 저장: localStorage `jeju_quest_v1`(QS 전체: stage, fp, tut, c2, hr, cl, pz, pos, clk, farm…), `jeju_player_v1`(id, nick), `jeju_settings_v1`.
- 길 안내: `_guide.js` 의 `guideInfo()` 가 단일 목적지 데이터 → 퀘스트창/바닥 빨간 화살표/미니맵/전체지도/화면 가장자리 표시가 공유. 격자 A* (`findPath`).
- 챕터 순서는 기획서 기준: 1장 사라진 장군이 → 2장 감귤밭의 수상한 삼촌 → 3장 밤마다 움직이는 돌하르방 → 4장 현무암 요정들의 소동 → 5장 용암동굴의 심장 → 6장 바다가 기억하는 이야기 → 7장 지도에 없는 오름 → 8장 할망의 미완성 제주.
- 진행 저장 값: 1장 `QS.stage` · 2장 `QS.ch2s/ch2done` · 3장 `QS.c2` · 4장 `QS.c4` · 5장 `QS.c5` · 6장 `QS.c6` · 7장 `QS.c7` · 8장 `QS.c8/ending`. `cp`가 붙은 값은 모험 중간 저장.
- 상점: `_dad.js` 염소대장 아버님(먹이, `QS.food`), `_shop.js` 춘자 할망(꾸미기). 던지기 전투는 `_throw.js` 공용. 레벨 표시는 쓰지 않음.
- 제1장 `CH1_STOP_AT_GATE=false`(5단계부터): 숲 입구→바위 뒤 장군이 발견(말하는 반전)→할망에게 귀환→보상→비밀 대화→클리어 카드. QS.stage 6 = 1장 완료.
- 제2장(8단계 구현, `_ch2orchard.js`·`_ch2catch.js`): `CH2_READY=true`. QS.ch2s 0~5, 완료 시 `QS.ch2done=1` → 3장 열림.
- 제3장(`_ch2.js`, 저장 키는 호환 위해 QS.c2 유지): `c2Active()` = stage>=6 && 튜토리얼 완료 && ch2Cleared(). QS.c2 0~7. 돌하르방 조사→밤→추적→흔적→석상 퍼즐→비밀공간→보고→보상(코인150·XP200·황금감귤·현무암열쇠).

## 현재 상태 (2026-12-22)
- **테스트함** (컴퓨터 자동 플레이): 상점, 2~8장 진행. 4~7장은 휴대폰 가로·세로 크기로도 확인. 1장은 7~8단계 때 확인.
- **테스트 못함**: 실제 휴대폰 조작감·소리·난이도, 8장의 휴대폰 화면 배치, 새 게임부터 8장까지 연속 플레이.
- **미구현**: 씨앗 심기(텃밭은 채소를 뜯어 염소에게 주는 기능만 있음), 사냥(던전 재도전으로 대체), 공용 대기실·서버.
- **확인 필요**: Vercel 사이트가 8장까지 들어간 버전인지. 따로 올린 `며늘아기농장25초시연.mp4` 첫 장면에 발표자 실명이 보임(`presentation.html` 안의 영상은 가렸음). 저장소가 공개이므로 파일을 바꿀지 결정 필요.
- **주의**: 로딩 중에 불리는 함수(`currentObjective`, `guideInfo`)에서 뒤쪽 모듈의 `const`를 쓰면 게임이 안 뜨므로 `try`로 감쌀 것.
- Claude 클라우드(부트캠프 단체 계정)에서는 GitHub 연결이 꺼져 있어 푸시가 안 됨. **PC에서 푸시**할 것.
