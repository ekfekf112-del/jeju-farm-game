"""할망의 흙주머니 - 로컬 테스트 서버 (표준 라이브러리만 사용)

실행:  python server.py        -> http://localhost:3000
저장:  data/users.json, data/records.json, data/quests.json  (GitHub 제외 대상)
"""
import hashlib
import hmac
import json
import os
import re
import secrets
import threading
import time
from datetime import datetime, timezone, timedelta
from http import cookies
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit

BASE = Path(__file__).resolve().parent
DATA = Path(os.environ.get("DATA_DIR", BASE / "data"))
PUBLIC = BASE / "public"
PRIVATE = BASE / "private"
LOCK = threading.RLock()
SESSIONS = {}          # 토큰 -> {"userId", "exp"}  (서버 메모리, 재시작하면 다시 로그인)
FAILS = {}             # 로그인 실패 기록 (무차별 대입 방지)
SESSION_SECONDS = 8 * 3600

USERNAME_RE = re.compile(r"^[A-Za-z0-9]{4,20}$")
ID_RE = re.compile(r"^[A-Za-z0-9_]{1,40}$")
RESERVED = {"admin", "administrator", "root", "관리자"}

DEFAULT_QUESTS = [
    {"id": "q1", "course": "해안길 A", "title": "바람 소리 듣기", "text": "잠깐 멈춰서 바람 소리를 들어 봐요.", "soilReward": 5},
    {"id": "q2", "course": "해안길 A", "title": "파도 사진 찍기", "text": "마음에 드는 파도를 사진으로 남겨요.", "soilReward": 5},
    {"id": "q3", "course": "오름 B", "title": "돌하르방 찾기", "text": "길 옆에 숨어 있는 돌하르방을 찾아요.", "soilReward": 8},
]


# ---------- 파일 저장 ----------
def load(name, default):
    p = DATA / name
    if not p.exists():
        return default
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)


def save(name, obj):
    DATA.mkdir(parents=True, exist_ok=True)
    p = DATA / name
    tmp = p.with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
    os.replace(tmp, p)  # 중간에 꺼져도 파일이 깨지지 않게 통째로 교체


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


# ---------- 비밀번호: scrypt 해시 (되돌릴 수 없음) ----------
def hash_password(pw):
    salt = secrets.token_bytes(16)
    n, r, p = 2 ** 14, 8, 1
    dk = hashlib.scrypt(pw.encode("utf-8"), salt=salt, n=n, r=r, p=p, dklen=32)
    return f"scrypt${n}${r}${p}${salt.hex()}${dk.hex()}"


def verify_password(pw, stored):
    try:
        _, n, r, p, salt, want = stored.split("$")
        dk = hashlib.scrypt(pw.encode("utf-8"), salt=bytes.fromhex(salt),
                            n=int(n), r=int(r), p=int(p), dklen=32)
        return hmac.compare_digest(dk.hex(), want)
    except Exception:
        return False


DUMMY_HASH = hash_password("dummy-password-for-timing")


# ---------- 입력 검사 ----------
def clean_str(v, lo, hi):
    if not isinstance(v, str):
        return None
    v = v.strip()
    return v if lo <= len(v) <= hi else None


def clean_int(v, lo, hi):
    if isinstance(v, bool) or not isinstance(v, int):
        return None
    return v if lo <= v <= hi else None


def soil_for(course, mode, distance_m):
    kind = "sand" if "해안" in course else "basalt"
    amount = distance_m // 100
    if mode == "run":
        amount = amount * 12 // 10
    return {kind: amount}


def public_user(u):
    """회원 정보에서 밖으로 내보낼 필드만 골라 낸다 (비밀번호 해시는 절대 포함하지 않음)."""
    return {"id": u["id"], "username": u["username"], "role": u["role"], "createdAt": u["createdAt"]}


class Handler(BaseHTTPRequestHandler):
    server_version = "Halmang"

    def log_message(self, fmt, *args):
        pass

    # ----- 응답 도우미 -----
    def _send(self, code, body=b"", ctype="application/json; charset=utf-8", extra=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'")
        for k, v in (extra or []):
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, code, obj, extra=None):
        self._send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"), extra=extra)

    def _err(self, code, msg):
        self._json(code, {"error": msg})

    def _body(self):
        try:
            n = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return None
        if n <= 0:
            return {}
        if n > 100_000:
            return None
        try:
            obj = json.loads(self.rfile.read(n).decode("utf-8"))
        except Exception:
            return None
        return obj if isinstance(obj, dict) else None

    # ----- 로그인 상태 -----
    def _session_token(self):
        c = cookies.SimpleCookie(self.headers.get("Cookie", ""))
        m = c.get("sid")
        return m.value if m else None

    def current_user(self):
        tok = self._session_token()
        s = SESSIONS.get(tok) if tok else None
        if not s:
            return None
        if s["exp"] < time.time():
            SESSIONS.pop(tok, None)
            return None
        with LOCK:
            for u in load("users.json", []):
                if u["id"] == s["userId"]:
                    return u          # 역할(role)은 요청마다 파일에서 새로 읽는다
        return None

    def _start_session(self, user):
        tok = secrets.token_urlsafe(32)
        SESSIONS[tok] = {"userId": user["id"], "exp": time.time() + SESSION_SECONDS}
        return [("Set-Cookie", f"sid={tok}; HttpOnly; SameSite=Strict; Path=/; Max-Age={SESSION_SECONDS}")]

    def require_user(self):
        u = self.current_user()
        if not u:
            self._err(401, "로그인이 필요해요")
        return u

    def require_admin(self):
        """관리자 메뉴의 모든 요청이 지나가는 문. 서버에서 매번 다시 확인한다."""
        u = self.current_user()
        if not u:
            self._err(401, "로그인이 필요해요")
            return None
        if u.get("role") != "admin":
            self._err(403, "관리자만 쓸 수 있어요")
            return None
        return u

    # ----- 진입점 -----
    def do_GET(self):
        self.route("GET")

    def do_POST(self):
        self.route("POST")

    def do_PUT(self):
        self.route("PUT")

    def do_DELETE(self):
        self.route("DELETE")

    def do_PATCH(self):
        self.route("PATCH")

    def route(self, method):
        try:
            if method != "GET":
                origin = self.headers.get("Origin")
                if origin and urlsplit(origin).netloc != self.headers.get("Host"):
                    return self._err(403, "허용되지 않은 요청이에요")
            path = urlsplit(self.path).path
            if path.startswith("/api/"):
                return self.api(method, [s for s in path.split("/")[2:]])
            if method == "GET":
                return self.static(path)
            self._err(404, "없는 주소예요")
        except Exception as e:  # noqa
            print("서버 오류:", repr(e))
            self._err(500, "서버에 문제가 생겼어요")

    # ----- 정적 파일 (허용 목록만) -----
    def static(self, path):
        public = {"/": ("index.html", "text/html; charset=utf-8"),
                  "/index.html": ("index.html", "text/html; charset=utf-8"),
                  "/app.js": ("app.js", "text/javascript; charset=utf-8"),
                  "/style.css": ("style.css", "text/css; charset=utf-8")}
        private = {"/admin": ("admin.html", "text/html; charset=utf-8"),
                   "/admin/app.js": ("admin.js", "text/javascript; charset=utf-8")}
        if path in public:
            name, ctype = public[path]
            return self._send(200, (PUBLIC / name).read_bytes(), ctype)
        if path in private:
            u = self.current_user()
            if not u or u.get("role") != "admin":
                return self._send(403, "관리자만 볼 수 있어요".encode("utf-8"), "text/plain; charset=utf-8")
            name, ctype = private[path]
            return self._send(200, (PRIVATE / name).read_bytes(), ctype)
        self._send(404, "없는 페이지예요".encode("utf-8"), "text/plain; charset=utf-8")

    # ----- API -----
    def api(self, method, seg):
        n = len(seg)
        if seg[:1] == ["admin"]:
            return self.admin_api(method, seg[1:])
        if n == 1 and seg[0] == "signup" and method == "POST":
            return self.signup()
        if n == 1 and seg[0] == "login" and method == "POST":
            return self.login()
        if n == 1 and seg[0] == "logout" and method == "POST":
            tok = self._session_token()
            SESSIONS.pop(tok, None)
            return self._json(200, {"ok": True}, [("Set-Cookie", "sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0")])
        if n == 1 and seg[0] == "me" and method == "GET":
            u = self.current_user()
            return self._json(200, {"loggedIn": True, "username": u["username"], "role": u["role"]} if u else {"loggedIn": False})
        if n == 1 and seg[0] == "quests" and method == "GET":
            return self._json(200, self.quests())
        if seg and seg[0] == "records":
            return self.records_api(method, seg[1:])
        self._err(404, "없는 주소예요")

    def quests(self):
        with LOCK:
            q = load("quests.json", None)
            if q is None:
                q = DEFAULT_QUESTS
                save("quests.json", q)
            return q

    def signup(self):
        b = self._body()
        if b is None:
            return self._err(400, "요청이 올바르지 않아요")
        # 아이디와 비밀번호만 읽는다. role 같은 다른 값은 무시한다.
        username, pw = b.get("username"), b.get("password")
        if not isinstance(username, str) or not USERNAME_RE.match(username):
            return self._err(400, "아이디는 영문·숫자 4~20자로 만들어 주세요")
        if username.lower() in RESERVED:
            return self._err(400, "쓸 수 없는 아이디예요")
        if not isinstance(pw, str) or not (8 <= len(pw) <= 128):
            return self._err(400, "비밀번호는 8자 이상으로 만들어 주세요")
        with LOCK:
            users = load("users.json", [])
            if any(u["username"].lower() == username.lower() for u in users):
                return self._err(409, "이미 있는 아이디예요")
            user = {"id": "u_" + secrets.token_hex(6), "username": username,
                    "passwordHash": hash_password(pw), "role": "user", "createdAt": now_iso()}
            users.append(user)
            save("users.json", users)
        self._json(200, {"username": username, "role": "user"}, self._start_session(user))

    def login(self):
        b = self._body()
        if b is None:
            return self._err(400, "요청이 올바르지 않아요")
        username, pw = b.get("username"), b.get("password")
        if not isinstance(username, str) or not isinstance(pw, str):
            return self._err(400, "아이디와 비밀번호를 입력해 주세요")
        key = (self.client_address[0], username.lower())
        recent = [t for t in FAILS.get(key, []) if t > time.time() - 300]
        if len(recent) >= 5:
            return self._err(429, "잠시 후 다시 시도해 주세요")
        with LOCK:
            users = load("users.json", [])
        user = next((u for u in users if u["username"].lower() == username.lower()), None)
        ok = verify_password(pw, user["passwordHash"] if user else DUMMY_HASH)
        if not user or not ok:
            recent.append(time.time())
            FAILS[key] = recent
            return self._err(401, "아이디 또는 비밀번호가 맞지 않아요")
        FAILS.pop(key, None)
        self._json(200, {"username": user["username"], "role": user["role"]}, self._start_session(user))

    # ----- 내 기록 -----
    def records_api(self, method, rest):
        u = self.require_user()
        if not u:
            return
        if not rest:
            if method == "GET":
                with LOCK:
                    mine = [r for r in load("records.json", []) if r["userId"] == u["id"]]
                mine.reverse()   # 같은 시각이면 나중에 저장한 것이 먼저 나오게 (정렬은 안정적)
                mine.sort(key=lambda r: r["createdAt"], reverse=True)
                return self._json(200, [summary(r) for r in mine])
            if method == "POST":
                return self.create_record(u)
            return self._err(405, "허용되지 않는 방법이에요")
        rid = rest[0]
        if len(rest) != 1 or not ID_RE.match(rid):
            return self._err(404, "기록을 찾을 수 없어요")
        with LOCK:
            records = load("records.json", [])
            rec = next((r for r in records if r["id"] == rid and r["userId"] == u["id"]), None)
            if not rec:   # 남의 기록도 '없음'으로 답한다
                return self._err(404, "기록을 찾을 수 없어요")
            if method == "GET":
                return self._json(200, detail(rec))
            if method == "DELETE":
                records = [r for r in records if r["id"] != rid]
                save("records.json", records)
                return self._json(200, {"ok": True})
        self._err(405, "허용되지 않는 방법이에요")

    def create_record(self, u):
        b = self._body()
        if b is None:
            return self._err(400, "요청이 올바르지 않아요")
        mode = b.get("mode")
        course = clean_str(b.get("course"), 1, 30)
        dist = clean_int(b.get("distanceM"), 0, 200_000)
        dur = clean_int(b.get("durationSec"), 0, 86_400)
        quests_in = b.get("quests", [])
        if mode not in ("walk", "run") or course is None or dist is None or dur is None:
            return self._err(400, "기록 내용이 올바르지 않아요")
        if not isinstance(quests_in, list) or len(quests_in) > 20:
            return self._err(400, "퀘스트 기록이 올바르지 않아요")
        quests = []
        for q in quests_in:
            qid = q.get("id") if isinstance(q, dict) else None
            ch = clean_int(q.get("choice"), 0, 9) if isinstance(q, dict) else None
            if not isinstance(qid, str) or not ID_RE.match(qid) or ch is None:
                return self._err(400, "퀘스트 기록이 올바르지 않아요")
            quests.append({"id": qid, "choice": ch})
        rec = {"id": "r_" + secrets.token_hex(6), "userId": u["id"], "createdAt": now_iso(),
               "mode": mode, "course": course, "distanceM": dist, "durationSec": dur,
               "soil": soil_for(course, mode, dist), "quests": quests}
        with LOCK:
            records = load("records.json", [])
            records.append(rec)
            save("records.json", records)
        self._json(200, detail(rec))

    # ----- 관리자 -----
    def admin_api(self, method, seg):
        admin = self.require_admin()
        if not admin:
            return
        if seg == ["users"] and method == "GET":
            with LOCK:
                users, records = load("users.json", []), load("records.json", [])
            out = []
            for u in users:
                mine = [r for r in records if r["userId"] == u["id"]]
                d = public_user(u)
                d["recordCount"] = len(mine)
                d["lastRecordAt"] = max((r["createdAt"] for r in mine), default=None)
                out.append(d)
            return self._json(200, out)
        if len(seg) == 3 and seg[0] == "users" and seg[2] == "records" and method == "GET":
            if not ID_RE.match(seg[1]):
                return self._err(404, "회원을 찾을 수 없어요")
            with LOCK:
                records = load("records.json", [])
                exists = any(u["id"] == seg[1] for u in load("users.json", []))
            if not exists:
                return self._err(404, "회원을 찾을 수 없어요")
            mine = sorted((r for r in reversed(records) if r["userId"] == seg[1]), key=lambda r: r["createdAt"], reverse=True)
            return self._json(200, [detail(r) for r in mine])
        if seg == ["stats"] and method == "GET":
            return self._json(200, self.stats())
        if seg and seg[0] == "quests":
            return self.admin_quests(method, seg[1:])
        self._err(404, "없는 주소예요")

    def stats(self):
        with LOCK:
            users, records = load("users.json", []), load("records.json", [])
        by_mode, by_course, soil = {}, {}, {}
        for r in records:
            by_mode[r["mode"]] = by_mode.get(r["mode"], 0) + 1
            by_course[r["course"]] = by_course.get(r["course"], 0) + 1
            for k, v in r["soil"].items():
                soil[k] = soil.get(k, 0) + v
        today = datetime.now(timezone.utc).date()
        days = {(today - timedelta(days=i)).isoformat(): 0 for i in range(6, -1, -1)}
        for r in records:
            d = r["createdAt"][:10]
            if d in days:
                days[d] += 1
        return {"users": sum(1 for u in users if u["role"] == "user"),
                "admins": sum(1 for u in users if u["role"] == "admin"),
                "records": len(records),
                "totalDistanceM": sum(r["distanceM"] for r in records),
                "totalDurationSec": sum(r["durationSec"] for r in records),
                "byMode": by_mode, "byCourse": by_course, "soil": soil, "recordsPerDay": days}

    def admin_quests(self, method, rest):
        if method == "GET" and not rest:
            return self._json(200, self.quests())
        # 추가·수정·삭제는 '한 번 더 확인'이 없으면 서버가 거절한다
        if self.headers.get("X-Confirm") != "yes":
            return self._err(400, "변경하기 전에 확인이 필요해요")
        if method == "POST" and not rest:
            q = self.quest_from_body(None)
            if not q:
                return
            with LOCK:
                items = self.quests()
                items.append(q)
                save("quests.json", items)
            return self._json(200, q)
        if len(rest) == 1 and ID_RE.match(rest[0]) and method in ("PUT", "DELETE"):
            with LOCK:
                items = self.quests()
                cur = next((x for x in items if x["id"] == rest[0]), None)
                if not cur:
                    return self._err(404, "퀘스트를 찾을 수 없어요")
                if method == "DELETE":
                    save("quests.json", [x for x in items if x["id"] != rest[0]])
                    return self._json(200, {"ok": True})
                q = self.quest_from_body(rest[0])
                if not q:
                    return
                items[items.index(cur)] = q
                save("quests.json", items)
                return self._json(200, q)
        self._err(404, "없는 주소예요")

    def quest_from_body(self, qid):
        b = self._body()
        if b is None:
            self._err(400, "요청이 올바르지 않아요")
            return None
        course, title = clean_str(b.get("course"), 1, 30), clean_str(b.get("title"), 1, 40)
        text = clean_str(b.get("text", ""), 0, 200)
        reward = clean_int(b.get("soilReward"), 0, 1000)
        if course is None or title is None or text is None or reward is None:
            self._err(400, "퀘스트 내용이 올바르지 않아요")
            return None
        return {"id": qid or "q_" + secrets.token_hex(4), "course": course, "title": title,
                "text": text, "soilReward": reward}


def summary(r):
    return {k: r[k] for k in ("id", "createdAt", "mode", "course", "distanceM", "durationSec")}


def detail(r):
    return {k: r[k] for k in ("id", "createdAt", "mode", "course", "distanceM", "durationSec", "soil", "quests")}


def make_server(port):
    return ThreadingHTTPServer(("127.0.0.1", port), Handler)   # 내 컴퓨터에서만 접속 가능


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "3000"))
    DATA.mkdir(parents=True, exist_ok=True)
    print(f"http://localhost:{port} 에서 실행 중 (끄려면 Ctrl+C)")
    make_server(port).serve_forever()
