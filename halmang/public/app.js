"use strict";
// 화면 만들기 도우미: 사용자가 입력한 글자는 항상 textContent로만 넣는다 (스크립트 삽입 방지)
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const k of kids.flat()) el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return el;
}
async function api(method, url, body) {
  const res = await fetch(url, {
    method, headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) throw new Error(data.error || "문제가 생겼어요");
  return data;
}

const app = document.getElementById("app");
const nav = document.getElementById("nav");
// me: null = 아직 선택 안 함, {guest:true} = 로그인 없이 쓰기, {username, role} = 로그인
let me = null;
let quests = [];
const fmtDate = (s) => new Date(s).toLocaleString("ko-KR");
const MODE = { walk: "걷기", run: "달리기" };
const SOIL = { sand: "바닷가 모래", basalt: "현무암 흙" };
const fmtSoil = (o) => Object.entries(o).map(([k, v]) => `${SOIL[k] || k} ${v}`).join(", ") || "없음";

function setNav() {
  nav.replaceChildren();
  if (!me) return;
  nav.append(h("button", { onclick: () => showHome() }, "홈"));
  if (me.guest) {
    nav.append(h("span", { class: "badge" }, "로그인 없이 쓰는 중 (기록 안 남음)"));
    nav.append(h("button", { onclick: () => { me = null; showStart(); } }, "처음으로"));
    return;
  }
  nav.append(h("button", { onclick: () => showRecords() }, "내 기록"));
  if (me.role === "admin") nav.append(h("button", { onclick: () => { location.href = "/admin"; } }, "관리자 메뉴"));
  nav.append(h("span", { class: "badge" }, me.username));
  nav.append(h("button", { onclick: async () => { await api("POST", "/api/logout"); me = null; showStart(); } }, "로그아웃"));
}

function showStart() {
  setNav();
  app.replaceChildren(h("div", { class: "card" },
    h("h2", {}, "어떻게 시작할까요?"),
    h("button", { class: "big secondary", onclick: () => { me = { guest: true }; showHome(); } }, "로그인 없이 쓰기"),
    h("p", { class: "muted" }, "기록이 남지 않아요. 가볍게 둘러볼 때 좋아요."),
    h("button", { class: "big", onclick: () => showAuth("login") }, "로그인하고 쓰기"),
    h("p", { class: "muted" }, "기록이 저장돼서 나중에 다시 볼 수 있어요."),
  ));
}

function showAuth(mode = "login") {
  setNav();
  const msg = h("div", { class: "msg" });
  const user = h("input", { id: "username", autocomplete: "username", maxlength: "20" });
  const pw = h("input", { id: "password", type: "password", autocomplete: mode === "login" ? "current-password" : "new-password" });
  const submit = async () => {
    msg.className = "msg"; msg.textContent = "";
    try {
      const d = await api("POST", mode === "login" ? "/api/login" : "/api/signup", { username: user.value, password: pw.value });
      me = { username: d.username, role: d.role };
      showHome();
    } catch (e) { msg.className = "msg err"; msg.textContent = e.message; }
  };
  app.replaceChildren(h("div", { class: "card" },
    h("div", { class: "tabs" },
      h("button", { class: mode === "login" ? "active" : "secondary", onclick: () => showAuth("login") }, "로그인"),
      h("button", { class: mode === "signup" ? "active" : "secondary", onclick: () => showAuth("signup") }, "가입하기")),
    h("label", { for: "username" }, "아이디 (영문·숫자 4~20자)"), user,
    h("label", { for: "password" }, "비밀번호 (8자 이상)"), pw,
    msg,
    h("button", { id: "submit", onclick: submit }, mode === "login" ? "로그인" : "가입하고 시작"),
    " ", h("button", { class: "secondary", onclick: () => showStart() }, "뒤로"),
  ));
  pw.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
}

async function showHome() {
  setNav();
  quests = await api("GET", "/api/quests").catch(() => []);
  const courses = [...new Set(quests.map((q) => q.course))];
  const mode = h("select", { id: "mode" }, h("option", { value: "walk" }, "걷기"), h("option", { value: "run" }, "달리기"));
  const course = h("select", { id: "course" }, courses.map((c) => h("option", { value: c }, c)));
  const dist = h("input", { id: "dist", type: "number", min: "0", max: "200000", value: "1800" });
  const dur = h("input", { id: "dur", type: "number", min: "0", max: "86400", value: "1500" });
  const qbox = h("div", {});
  const msg = h("div", { class: "msg" });
  const renderQuests = () => {
    qbox.replaceChildren(...quests.filter((q) => q.course === course.value).map((q) =>
      h("div", { class: "quest-row" },
        h("input", { type: "checkbox", "data-qid": q.id, id: "cb_" + q.id }),
        h("label", { for: "cb_" + q.id }, q.title),
        h("select", { "data-choice": q.id }, [1, 2, 3].map((n) => h("option", { value: n }, "선택 " + n))))));
  };
  course.addEventListener("change", renderQuests);
  renderQuests();
  const save = async () => {
    msg.className = "msg"; msg.textContent = "";
    const picked = [...qbox.querySelectorAll("input[type=checkbox]:checked")].map((cb) => ({
      id: cb.dataset.qid, choice: Number(qbox.querySelector(`select[data-choice="${cb.dataset.qid}"]`).value),
    }));
    const body = { mode: mode.value, course: course.value, distanceM: Number(dist.value), durationSec: Number(dur.value), quests: picked };
    if (me.guest) {
      // 로그인 없이 쓰기: 서버로 아무것도 보내지 않는다. 화면에서 한 번 보여 주고 끝.
      msg.className = "msg ok";
      msg.textContent = `지금 활동은 ${Math.round(body.distanceM / 100)}칸만큼 흙이 모였어요. 로그인 없이 쓰는 중이라 기록은 남지 않아요.`;
      return;
    }
    try {
      const r = await api("POST", "/api/records", body);
      msg.className = "msg ok";
      msg.textContent = `저장했어요! 모은 흙: ${fmtSoil(r.soil)}`;
    } catch (e) { msg.className = "msg err"; msg.textContent = e.message; }
  };
  app.replaceChildren(h("div", { class: "card" },
    h("h2", {}, "오늘의 이동 (연습용)"),
    h("p", { class: "muted" }, "실제 GPS는 아직 없어서, 숫자를 넣어 기록을 만들어 봐요."),
    h("label", { for: "mode" }, "방법"), mode,
    h("label", { for: "course" }, "코스"), course,
    h("label", { for: "dist" }, "이동 거리 (m)"), dist,
    h("label", { for: "dur" }, "움직인 시간 (초)"), dur,
    h("label", {}, "완료한 퀘스트"), qbox,
    msg,
    h("button", { id: "save", onclick: save }, me.guest ? "이번 활동 해 보기" : "테스트 기록 저장"),
  ));
}

async function showRecords() {
  setNav();
  let list = [];
  try { list = await api("GET", "/api/records"); } catch (e) { me = null; return showStart(); }
  app.replaceChildren(h("div", { class: "card" }, h("h2", {}, "내 기록"),
    list.length === 0 ? h("p", { class: "muted" }, "아직 기록이 없어요.") : null,
    list.map((r) => h("div", { class: "card item", "data-id": r.id, onclick: () => showDetail(r.id) },
      h("div", { class: "row" }, h("strong", {}, `${MODE[r.mode]} · ${r.course}`), h("span", { class: "muted" }, fmtDate(r.createdAt))),
      h("div", { class: "muted" }, `${r.distanceM}m · ${Math.round(r.durationSec / 60)}분`)))));
}

async function showDetail(id) {
  let r;
  try { r = await api("GET", "/api/records/" + id); } catch (e) { return showRecords(); }
  const qs = r.quests.map((q) => { const f = quests.find((x) => x.id === q.id); return `${f ? f.title : q.id} (선택 ${q.choice})`; });
  const del = async () => {
    if (!confirm("이 기록을 지울까요? 되돌릴 수 없어요.")) return;
    await api("DELETE", "/api/records/" + id);
    showRecords();
  };
  app.replaceChildren(h("div", { class: "card" }, h("h2", {}, "기록 자세히 보기"),
    h("p", {}, `${fmtDate(r.createdAt)}`),
    h("p", {}, `${MODE[r.mode]} · ${r.course}`),
    h("p", {}, `이동 거리 ${r.distanceM}m, 움직인 시간 ${Math.round(r.durationSec / 60)}분`),
    h("p", {}, `모은 흙: ${fmtSoil(r.soil)}`),
    h("p", {}, `완료한 퀘스트: ${qs.join(", ") || "없음"}`),
    h("button", { class: "secondary", onclick: showRecords }, "목록으로"), " ",
    h("button", { class: "danger", id: "del", onclick: del }, "지우기")));
}

(async function init() {
  quests = await api("GET", "/api/quests").catch(() => []);
  try {
    const m = await api("GET", "/api/me");   // 새로고침해도 로그인 상태 유지
    if (m.loggedIn) { me = { username: m.username, role: m.role }; return showHome(); }
  } catch (e) {}
  showStart();
})();
