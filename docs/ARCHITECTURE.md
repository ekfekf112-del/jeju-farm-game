# 구조 메모 (2단계)

`village3d.html`은 `python _build.py`로 조립됩니다. 소스는 기능별 파일로 나뉩니다.

| 파일 | 역할 |
|---|---|
| `_village_body.js` | 3D 월드, 플레이어 이동(`CTRL` 설정값), 쿼터뷰 카메라, 메인 루프 |
| `_data.js` | `Store`(저장소 어댑터), `PLAYER`(고유 ID·닉네임), `SPACES`, `SET`(설정) |
| `_quest.js` | 퀘스트·대화·NPC 춘자 할망 (진행은 `QS`, 저장은 `Store`) |
| `_farm.js` / `_story.js` / `_env.js` | 염소 농장 / 대화 보조 / 날씨·계절·시간 |
| `_mg_core.js`, `_mg_escape.js` | 미니게임 공통 틀, 장군이 대탈출 |
| `_ui.js` | 상단 HUD, 퀘스트 창(Q), 개발자 메뉴(F2) |
| `_view.js` | 가림 물체 반투명 처리 |
| `_touch.js` | 모바일 조이스틱/버튼, 반응형 CSS, 그래픽 품질 |
| `_menus.js` | 설정(Esc)·가방(I)·지도(M) |

## 조작값 조절
`_village_body.js` 맨 위쪽의 `CTRL` 객체 (걷기 `walk` 6.5, 달리기 `run` 16.2, 가속 `accel`, 카메라 각도/거리 등).

## 향후 공용 대기실 (아직 구현되지 않음)
- 서버·로그인·실시간 접속은 **없음**. 지금은 `SPACES.lobby.ready=false`.
- 연결 지점: `Store`(저장 어댑터)를 서버 호출로 교체, `PLAYER.id`로 개인 진행을 구분, 대기실은 별도 씬/공간으로 추가하고 이동·캐릭터 코드(`makePlayer`, 이동 로직)를 재사용.
- 개인 진행 데이터(`QS`, 염소 친밀도)는 맵 데이터와 분리되어 `Store`로만 저장됩니다.

## 3단계: 타이틀 · 오프닝 · 튜토리얼 (`_flow.js`)
- `GAME.phase`: boot → title → opening → chapter → play. `play` 가 아니면 이동/상호작용/HUD 가 잠깁니다.
- 저장(`jeju_quest_v1`): started, seenOpening, tut(0~5), stage, fp[], pos, clk, farm(먹이/친밀도), goatGone. 2초마다 + pagehide 에 저장.
- 새 이야기는 기존 저장을 `jeju_quest_v1_backup_<ts>` 로 백업한 뒤 새로 시작합니다.
- `CH1_STOP_AT_GATE=true`: 숲 입구 도착에서 멈춤. false 로 바꾸면 기존 발견/보상 흐름이 열립니다.
- 카메라: `SET.camMode` auto/chase/wide (V 키). `window.__cine` 가 있으면 연출 카메라가 우선.
- `LOWOBS`: 점프로 넘는 낮은 장애물. 마우스 클릭 이동(`groundClick`), 퀘스트 바로가기(`questGo`).
