"""끝까지 시험하기: 임시 폴더의 데이터로 서버를 켜서 가입~삭제, 관리자 점검까지 확인한다.
실행:  python tests/run_tests.py      (실제 data/ 폴더는 건드리지 않음)
"""
import http.client
import json
import os
import secrets
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = 3917
TMP = Path(tempfile.mkdtemp(prefix="halmang_test_"))
ENV = dict(os.environ, DATA_DIR=str(TMP), PORT=str(PORT), PYTHONIOENCODING="utf-8")
ALL_BODIES = []     # 서버가 보낸 모든 응답 (비밀번호 노출 검사용)
RESULTS = []


def start():
    p = subprocess.Popen([sys.executable, str(ROOT / "server.py")], cwd=ROOT, env=ENV,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        try:
            http.client.HTTPConnection("127.0.0.1", PORT, timeout=1).request("GET", "/api/me")
            return p
        except OSError:
            time.sleep(0.1)
    raise RuntimeError("서버가 켜지지 않았어요")


class Client:
    def __init__(self):
        self.sid = None

    def req(self, method, path, body=None, headers=None):
        c = http.client.HTTPConnection("127.0.0.1", PORT, timeout=10)
        h = dict(headers or {})
        data = None
        if body is not None:
            data = json.dumps(body).encode()
            h["Content-Type"] = "application/json"
        if self.sid:
            h["Cookie"] = "sid=" + self.sid
        c.request(method, path, data, h)
        r = c.getresponse()
        raw = r.read()
        ALL_BODIES.append(raw.decode("utf-8", "replace"))
        sc = r.getheader("Set-Cookie")
        if sc and sc.startswith("sid="):
            v = sc.split(";")[0][4:]
            self.sid = v or None
        try:
            js = json.loads(raw)
        except Exception:
            js = None
        return r.status, js, raw.decode("utf-8", "replace"), r


def check(group, name, ok, detail=""):
    RESULTS.append((group, name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + f"[{group}] {name} {detail}")


def read(name):
    return json.loads((TMP / name).read_text(encoding="utf-8"))


def main():
    pw_a, pw_b, pw_admin = (secrets.token_urlsafe(12) for _ in range(3))
    PASSWORDS = [pw_a, pw_b, pw_admin]
    srv = start()
    try:
        A, B, G, ADM = Client(), Client(), Client(), Client()
        # ---------- 가입·로그인 ----------
        s, j, *_ = A.req("POST", "/api/signup", {"username": "tester01", "password": pw_a})
        check("가입/로그인", "연습 계정 A 가입", s == 200 and j["role"] == "user")
        s, *_ = Client().req("POST", "/api/signup", {"username": "TESTER01", "password": pw_a})
        check("가입/로그인", "같은 아이디(대소문자만 다름) 가입 거절", s == 409)
        s, *_ = Client().req("POST", "/api/signup", {"username": "ab", "password": pw_a})
        check("가입/로그인", "너무 짧은 아이디 거절", s == 400)
        s, *_ = Client().req("POST", "/api/signup", {"username": "shortpw1", "password": "1234"})
        check("가입/로그인", "너무 짧은 비밀번호 거절", s == 400)
        s, *_ = Client().req("POST", "/api/login", {"username": "tester01", "password": "wrong-password"})
        check("가입/로그인", "틀린 비밀번호 로그인 거절", s == 401)
        A = Client()
        s, j, *_ = A.req("POST", "/api/login", {"username": "tester01", "password": pw_a})
        check("가입/로그인", "A 로그인 성공", s == 200)
        users = read("users.json")
        stored = users[0]["passwordHash"]
        check("가입/로그인", "비밀번호는 해시로만 저장 (원문 없음)",
              stored.startswith("scrypt$") and pw_a not in (TMP / "users.json").read_text(encoding="utf-8"))
        # ---------- 기록 저장 ----------
        rec = {"mode": "walk", "course": "해안길 A", "distanceM": 1800, "durationSec": 1500, "quests": [{"id": "q1", "choice": 2}]}
        s, j1, *_ = A.req("POST", "/api/records", rec)
        s2, j2, *_ = A.req("POST", "/api/records", dict(rec, mode="run", course="오름 B", distanceM=900, quests=[]))
        check("기록", "A가 기록 2건 저장", s == 200 and s2 == 200 and j1["soil"] == {"sand": 18} and j2["soil"] == {"basalt": 10})
        s, lst, *_ = A.req("GET", "/api/records")
        check("기록", "A '내 기록' 목록에 2건 (최신순)", s == 200 and len(lst) == 2 and lst[0]["id"] == j2["id"])
        s, d, *_ = A.req("GET", "/api/records/" + j1["id"])
        check("기록", "A가 기록을 열어 자세히 보기", s == 200 and d["quests"] == [{"id": "q1", "choice": 2}] and "userId" not in d)
        s, *_ = A.req("POST", "/api/records", dict(rec, distanceM=-5))
        check("기록", "이상한 값(거리 -5) 저장 거절", s == 400)
        # ---------- 계정 분리 ----------
        s, *_ = B.req("POST", "/api/signup", {"username": "tester02", "password": pw_b})
        s, jb, *_ = B.req("POST", "/api/records", dict(rec, distanceM=500, quests=[]))
        s, lb, *_ = B.req("GET", "/api/records")
        check("계정 분리", "B 목록에는 B 기록 1건만 보임", len(lb) == 1 and lb[0]["id"] == jb["id"])
        s, *_ = B.req("GET", "/api/records/" + j1["id"])
        check("계정 분리", "B가 A의 기록 열기 → 없음(404)", s == 404)
        s, *_ = B.req("DELETE", "/api/records/" + j1["id"])
        check("계정 분리", "B가 A의 기록 지우기 → 없음(404)", s == 404)
        s, la, *_ = A.req("GET", "/api/records")
        check("계정 분리", "A의 기록은 그대로 2건", len(la) == 2)
        # ---------- 삭제 ----------
        s, *_ = A.req("DELETE", "/api/records/" + j1["id"])
        s2, *_ = A.req("GET", "/api/records/" + j1["id"])
        s3, la, *_ = A.req("GET", "/api/records")
        check("삭제", "A가 기록 1건 삭제 → 목록 1건, 다시 열면 404", s == 200 and s2 == 404 and len(la) == 1)
        # ---------- 로그인 없이 쓰기 ----------
        n_before = len(read("records.json"))
        s, *_ = G.req("POST", "/api/records", rec)
        s2, *_ = G.req("GET", "/api/records")
        check("로그인 없이", "로그인 없이 저장·조회 시도 → 401, 저장 안 됨",
              s == 401 and s2 == 401 and len(read("records.json")) == n_before)
        page = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        guest_part = page.split("if (me.guest) {\n      // 로그인 없이")[1].split("try {")[0]
        check("로그인 없이", "게스트 화면 코드는 서버로 요청을 보내지 않음", "api(" not in guest_part and "fetch(" not in guest_part)
        # ---------- 새로고침·재시작 ----------
        s, m, *_ = A.req("GET", "/api/me")
        check("유지", "새로고침해도 로그인 유지 (/api/me)", m.get("loggedIn") is True and m["username"] == "tester01")
        srv.terminate(); srv.wait()
        srv = start()
        s, *_ = A.req("GET", "/api/records")
        check("유지", "서버를 껐다 켜면 로그인은 풀림(401)", s == 401)
        A, B = Client(), Client()
        A.req("POST", "/api/login", {"username": "tester01", "password": pw_a})
        B.req("POST", "/api/login", {"username": "tester02", "password": pw_b})
        s, la, *_ = A.req("GET", "/api/records")
        s, lb, *_ = B.req("GET", "/api/records")
        check("유지", "다시 로그인하면 기록이 그대로 (A 1건, B 1건)", len(la) == 1 and len(lb) == 1)

        # ================= 관리자 점검 =================
        s, j, *_ = Client().req("POST", "/api/signup", {"username": "sneaky01", "password": pw_a, "role": "admin", "isAdmin": True})
        sn = [u for u in read("users.json") if u["username"] == "sneaky01"][0]
        check("관리자 만들기 막기", "가입 요청에 role=admin을 끼워 넣어도 일반 회원으로 저장", s == 200 and sn["role"] == "user" and j["role"] == "user")
        s, *_ = Client().req("POST", "/api/signup", {"username": "admin", "password": pw_a})
        check("관리자 만들기 막기", "'admin' 아이디로는 가입 불가", s == 400)
        s, *_ = A.req("PUT", "/api/me", {"role": "admin"})
        s2, *_ = A.req("PATCH", "/api/users/x", {"role": "admin"})
        me_role = [u for u in read("users.json") if u["username"] == "tester01"][0]["role"]
        check("관리자 만들기 막기", "일반 계정이 역할 변경 요청 → 거절, 역할 그대로", s == 404 and s2 == 404 and me_role == "user")
        env = dict(ENV, ADMIN_PASSWORD=pw_admin)
        r = subprocess.run([sys.executable, str(ROOT / "make_admin.py"), "owner01"], cwd=ROOT, env=env, capture_output=True, text=True, encoding="utf-8")
        check("관리자 만들기 막기", "관리자는 make_admin.py(서버 쪽 명령)로만 생성", r.returncode == 0)
        s, j, *_ = ADM.req("POST", "/api/login", {"username": "owner01", "password": pw_admin})
        check("관리자 로그인", "관리자 로그인 → role=admin", s == 200 and j["role"] == "admin")
        s, m, *_ = A.req("GET", "/api/me")
        s2, m2, *_ = ADM.req("GET", "/api/me")
        check("메뉴 노출", "/api/me: 일반=user, 관리자=admin (화면은 admin일 때만 관리자 메뉴 표시)", m["role"] == "user" and m2["role"] == "admin")

        uid_a = [u for u in read("users.json") if u["username"] == "tester01"][0]["id"]
        Client().req("GET", "/api/quests")   # 처음 열면 기본 퀘스트 파일이 만들어진다
        quests_before = read("quests.json")
        gate = []
        for who, cl in (("일반 회원", A), ("로그인 안 함", G)):
            exp = 403 if who == "일반 회원" else 401
            hx = {"X-Confirm": "yes"}
            qb = {"course": "해킹", "title": "해킹", "text": "x", "soilReward": 999}
            for method, path, body in [
                ("GET", "/api/admin/users", None), ("GET", "/api/admin/stats", None),
                ("GET", f"/api/admin/users/{uid_a}/records", None), ("GET", "/api/admin/quests", None),
                ("POST", "/api/admin/quests", qb), ("PUT", "/api/admin/quests/q1", qb), ("DELETE", "/api/admin/quests/q1", None)]:
                s, *_ = cl.req(method, path, body, hx)
                gate.append((who, method, path, s, exp))
        bad = [g for g in gate if g[3] != g[4]]
        check("관리자 API 막기", f"일반 회원·비로그인의 관리자 요청 {len(gate)}건 모두 거절(403/401)", not bad, str(bad))
        check("관리자 API 막기", "시도 후에도 퀘스트 데이터 변화 없음", read("quests.json") == quests_before)
        s1, *_ = A.req("GET", "/admin")
        s2, *_ = G.req("GET", "/admin")
        s3, *_ = A.req("GET", "/admin/app.js")
        s4, *_ = A.req("GET", "/admin.html")
        s5, *_ = ADM.req("GET", "/admin")
        check("관리자 화면 주소", "일반 회원이 /admin 직접 열기 → 403", s1 == 403)
        check("관리자 화면 주소", "비로그인이 /admin 직접 열기 → 403", s2 == 403)
        check("관리자 화면 주소", "일반 회원이 관리자 스크립트(/admin/app.js) 받기 → 403", s3 == 403)
        check("관리자 화면 주소", "/admin.html 같은 우회 주소 → 404", s4 == 404)
        check("관리자 화면 주소", "관리자는 /admin 열림 (200)", s5 == 200)
        s, *_ = ADM.req("POST", "/api/admin/quests", {"course": "x", "title": "y", "text": "", "soilReward": 1}, {"Origin": "http://evil.example"})
        check("관리자 API 막기", "다른 사이트에서 온 요청(Origin 불일치) 거절", s == 403)
        # ---------- 관리자 기능 ----------
        s, ul, *_ = ADM.req("GET", "/api/admin/users")
        check("관리자 기능", "회원 목록 (가입자 4명, 회원별 기록 수)", s == 200 and len(ul) == 4 and {u["username"]: u["recordCount"] for u in ul}["tester01"] == 1)
        s, ur, *_ = ADM.req("GET", f"/api/admin/users/{uid_a}/records")
        check("관리자 기능", "회원별 이용 기록 보기", s == 200 and len(ur) == 1 and "userId" not in ur[0])
        s, st, *_ = ADM.req("GET", "/api/admin/stats")
        check("관리자 기능", "전체 통계가 실제 파일과 일치", st["records"] == len(read("records.json")) and st["users"] == 3 and st["admins"] == 1)
        s, *_ = ADM.req("POST", "/api/admin/quests", {"course": "해안길 A", "title": "새 퀘스트", "text": "t", "soilReward": 3})
        check("서비스 데이터 수정", "확인 표시 없이 추가 → 서버가 거절(400)", s == 400)
        h = {"X-Confirm": "yes"}
        s, q, *_ = ADM.req("POST", "/api/admin/quests", {"course": "해안길 A", "title": "새 퀘스트", "text": "t", "soilReward": 3}, h)
        check("서비스 데이터 수정", "확인 후 퀘스트 추가", s == 200 and any(x["id"] == q["id"] for x in read("quests.json")))
        s0, *_ = ADM.req("PUT", f"/api/admin/quests/{q['id']}", {"course": "해안길 A", "title": "고친 퀘스트", "text": "t", "soilReward": 4})
        s, q2, *_ = ADM.req("PUT", f"/api/admin/quests/{q['id']}", {"course": "해안길 A", "title": "고친 퀘스트", "text": "t", "soilReward": 4}, h)
        check("서비스 데이터 수정", "수정: 확인 없으면 400, 확인하면 반영", s0 == 400 and s == 200 and q2["title"] == "고친 퀘스트")
        s0, *_ = ADM.req("DELETE", f"/api/admin/quests/{q['id']}")
        s, *_ = ADM.req("DELETE", f"/api/admin/quests/{q['id']}", None, h)
        check("서비스 데이터 수정", "삭제: 확인 없으면 400, 확인하면 삭제", s0 == 400 and s == 200 and not any(x["id"] == q["id"] for x in read("quests.json")))
        s, *_ = ADM.req("POST", "/api/admin/quests", {"course": "", "title": "y", "text": "", "soilReward": -1}, h)
        check("서비스 데이터 수정", "빈 값·음수 입력 거절", s == 400)
        # ---------- 비밀번호 노출 ----------
        joined = "\n".join(ALL_BODIES)
        leaked = [p for p in PASSWORDS if p in joined]
        check("비밀번호 노출", f"서버 응답 {len(ALL_BODIES)}건 어디에도 비밀번호 원문 없음", not leaked)
        check("비밀번호 노출", "서버 응답 어디에도 해시(passwordHash, scrypt$) 없음", "passwordHash" not in joined and "scrypt$" not in joined)
        s, ul, raw, _ = ADM.req("GET", "/api/admin/users")
        check("비밀번호 노출", "관리자 회원 목록의 필드는 허용 목록뿐", all(set(u) == {"id", "username", "role", "createdAt", "recordCount", "lastRecordAt"} for u in ul))
        src = "".join((ROOT / f).read_text(encoding="utf-8") for f in ("public/app.js", "private/admin.js", "private/admin.html", "public/index.html"))
        check("비밀번호 노출", "화면 코드에 비밀번호·해시를 보여 주는 부분 없음", "passwordHash" not in src)
        # ---------- GitHub 제외 ----------
        git = subprocess.run(["git", "-C", str(ROOT), "check-ignore", "data/users.json", "data/records.json", "data/quests.json"], capture_output=True, text=True)
        check("GitHub", "data/ 안의 users·records·quests 파일이 git 제외 대상", git.returncode == 0 and len(git.stdout.split()) == 3, git.stdout.strip() + git.stderr.strip())
    finally:
        srv.terminate()
        srv.wait()
        shutil.rmtree(TMP, ignore_errors=True)
    fails = [r for r in RESULTS if not r[2]]
    print(f"\n{len(RESULTS) - len(fails)}/{len(RESULTS)} 통과")
    (ROOT / "tests" / "last_result.json").write_text(json.dumps(RESULTS, ensure_ascii=False, indent=1), encoding="utf-8")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
