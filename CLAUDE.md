# 제주살이, 뭔가 이상하다 — 작업 인수인계 (Claude 클라우드 계속하기용)

제주흑염소 농장("며늘아기농장") 3D 농장 + 미스터리 게임. three.js r160 (로컬 `lib/`), 순수 HTML/JS. 한국어 사용자, 짧은 지시 ("해줘"). 직접 실행·테스트까지 해서 보고할 것.

## 반드시 지킬 것
- 구현 안 된 것을 "됐다"고 말하지 말 것. 보고는 **테스트함 / 테스트 못함 / 미구현** 으로 구분.
- 기존 기능(캐릭터·맵·NPC·퀘스트·저장·UI·카메라·이동·모바일 조작) 유지. 큰 작업 전 `backup_stepN_*` 폴더에 백업.
- 로그인/비밀번호/인증코드/OAuth 는 사용자가 직접. 이메일·개인정보 외부 노출 금지. `git push --force` 금지.
- 사용자 개인 파일(`5일차*.txt`)은 읽지도 푸시하지도 않음 (.gitignore).

## 빌드/실행
- 소스는 `_*.js` 모듈. `python _build.py` 로 `village3d.html` 생성 (직접 수정 금지, 수정 후 항상 재빌드).
- 모듈 연결 순서(_build.py): _village_body.js 안의 마커에 `_env → _farm → _story → [_data,_quest,_mg_core,_mg_escape,_ui,_view,_touch,_menus,_flow,_guide,_ch2]`.
- 같은 스크립트 스코프라 **다른 파일의 `const/let` 은 로드 시점에 접근하면 TDZ 오류**. 함수 선언은 호스팅됨. 로드 시점 코드에서는 뒤 모듈 변수를 쓰지 말 것(try/catch 또는 지연 초기화).
- 로컬 서버: `python -m http.server 8765` (.claude/launch.json "jeju"). 디버그 URL `?dev=1` (개발 메뉴, 미니게임 해금).
- 배포: GitHub `ekfekf112-del/jeju-farm-game`(공개) → Vercel은 비공개 복사본 `jeju-farm-game-vercel` 에서 자동배포 (https://jeju-farm-game-vercel.vercel.app). 갱신: 임시 폴더에 복사본 clone → `git archive HEAD | tar -x` 로 덮어쓰기 → 일반 push.

## 구조 요약 (자세한 건 docs/ARCHITECTURE.md, docs/DEVLOG.md)
- `GAME.phase`: boot→title→opening→chapter→play. play 가 아니면 이동/상호작용 잠김.
- 저장: localStorage `jeju_quest_v1`(QS 전체: stage, fp, tut, c2, hr, cl, pz, pos, clk, farm…), `jeju_player_v1`(id, nick), `jeju_settings_v1`.
- 길 안내: `_guide.js` 의 `guideInfo()` 가 단일 목적지 데이터 → 퀘스트창/바닥 빨간 화살표/미니맵/전체지도/화면 가장자리 표시가 공유. 격자 A* (`findPath`).
- 제1장 `CH1_STOP_AT_GATE=true`: 숲 입구 도착에서 멈춤(보상 없음). false 면 기존 장군이 발견·보상 흐름.
- 제2장(`_ch2.js`): QS.c2 0~7. 돌하르방 조사→밤→추적→흔적→석상 퍼즐→비밀공간→보고→보상(코인150·XP200·황금감귤·현무암열쇠).

## 현재 상태 (마지막 작업 시점)
- 검증 완료: 타이틀/오프닝/튜토리얼/이어하기/제1장 숲 입구까지/클릭이동/시점전환/모바일 가로 UI/길 안내 화살표·경로 회피/닉네임 표시.
- **제2장·상점·황금감귤 선물·열쇠 문·미니맵 라벨(전체지도 3x)·모바일 달리기 토글은 코드만 작성, 브라우저 테스트 못함.** 먼저 실행해서 콘솔 오류부터 확인할 것.
- 미구현: 씨앗/텃밭 심기, 염소 꾸미기·농장 꾸미기, 감귤나무 흔들기 모바일 버튼 점검, 상점 건물/NPC, 지역 분할 월드, NPC 마을주민 스케줄, 공용 대기실/서버, 전투.
- 알려진 이슈: 오프닝 1장면 풀잎이 화면을 가림, 4장면 어두움. 실제 폰 기기 미테스트.
