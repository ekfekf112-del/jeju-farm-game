"use strict";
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
async function api(method, url, body, confirmed) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (confirmed) headers["X-Confirm"] = "yes";
  const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = {};
  try { data = await res.json(); } catch (e) {}
  if (!res.ok) throw new Error(data.error || "문제가 생겼어요");
  return data;
}
const app = document.getElementById("app");
const fmtDate = (s) => (s ? new Date(s).toLocaleString("ko-KR") : "-");
const MODE = { walk: "걷기", run: "달리기" };
const SOIL = { sand: "바닷가 모래", basalt: "현무암 흙" };
const fmtSoil = (o) => Object.entries(o).map(([k, v]) => `${SOIL[k] || k} ${v}`).join(", ") || "없음";
let tab = "users";

function tabs() {
  const t = (key, label) => h("button", { class: tab === key ? "active" : "secondary", onclick: () => { tab = key; render(); } }, label);
  return h("div", { class: "tabs" }, t("users", "회원 목록"), t("stats", "전체 통계"), t("quests", "퀘스트 관리"));
}
async function render() {
  try {
    if (tab === "users") await users();
    else if (tab === "stats") await stats();
    else await questAdmin();
  } catch (e) {
    app.replaceChildren(h("div", { class: "card" }, h("p", { class: "msg err" }, e.message)));
  }
}

async function users() {
  const list = await api("GET", "/api/admin/users");
  app.replaceChildren(tabs(), h("div", { class: "card" }, h("h2", {}, "회원 목록"),
    h("table", {}, h("tr", {}, ["아이디", "구분", "가입일", "기록 수", "마지막 기록", ""].map((x) => h("th", {}, x))),
      list.map((u) => h("tr", {}, h("td", {}, u.username), h("td", {}, u.role === "admin" ? "관리자" : "일반"),
        h("td", {}, fmtDate(u.createdAt)), h("td", {}, u.recordCount), h("td", {}, fmtDate(u.lastRecordAt)),
        h("td", {}, h("button", { class: "secondary", "data-uid": u.id, onclick: () => userRecords(u) }, "기록 보기")))))));
}
async function userRecords(u) {
  const list = await api("GET", `/api/admin/users/${u.id}/records`);
  app.replaceChildren(tabs(), h("div", { class: "card" }, h("h2", {}, `${u.username} 님의 이용 기록`),
    list.length === 0 ? h("p", { class: "muted" }, "기록이 없어요.") : null,
    h("table", {}, list.length ? h("tr", {}, ["시각", "방법", "코스", "거리", "시간", "흙", "퀘스트"].map((x) => h("th", {}, x))) : null,
      list.map((r) => h("tr", {}, h("td", {}, fmtDate(r.createdAt)), h("td", {}, MODE[r.mode]), h("td", {}, r.course),
        h("td", {}, r.distanceM + "m"), h("td", {}, Math.round(r.durationSec / 60) + "분"), h("td", {}, fmtSoil(r.soil)), h("td", {}, r.quests.length)))),
    h("p", {}, h("button", { class: "secondary", onclick: render }, "회원 목록으로"))));
}
async function stats() {
  const s = await api("GET", "/api/admin/stats");
  const rows = (o, f) => Object.entries(o).map(([k, v]) => h("tr", {}, h("td", {}, f ? f(k) : k), h("td", {}, v)));
  app.replaceChildren(tabs(), h("div", { class: "card" }, h("h2", {}, "전체 통계"),
    h("table", {}, h("tr", {}, h("td", {}, "일반 회원"), h("td", {}, s.users)), h("tr", {}, h("td", {}, "관리자"), h("td", {}, s.admins)),
      h("tr", {}, h("td", {}, "전체 기록"), h("td", {}, s.records)),
      h("tr", {}, h("td", {}, "총 이동 거리"), h("td", {}, (s.totalDistanceM / 1000).toFixed(1) + " km")),
      h("tr", {}, h("td", {}, "총 움직인 시간"), h("td", {}, Math.round(s.totalDurationSec / 60) + " 분"))),
    h("h2", {}, "걷기 / 달리기"), h("table", {}, rows(s.byMode, (k) => MODE[k] || k)),
    h("h2", {}, "코스별 기록"), h("table", {}, rows(s.byCourse)),
    h("h2", {}, "모은 흙 합계"), h("table", {}, rows(s.soil, (k) => SOIL[k] || k)),
    h("h2", {}, "최근 7일 기록 수"), h("table", {}, rows(s.recordsPerDay))));
}
async function questAdmin() {
  const list = await api("GET", "/api/admin/quests");
  const f = { course: h("input", { id: "q_course", maxlength: "30" }), title: h("input", { id: "q_title", maxlength: "40" }),
    text: h("input", { id: "q_text", maxlength: "200" }), reward: h("input", { id: "q_reward", type: "number", min: "0", max: "1000", value: "5" }) };
  const msg = h("div", { class: "msg" });
  let editing = null;
  const body = () => ({ course: f.course.value, title: f.title.value, text: f.text.value, soilReward: Number(f.reward.value) });
  const submit = async () => {
    msg.className = "msg"; msg.textContent = "";
    // 고치기 전에 한 번 더 확인 (서버도 확인 표시가 없으면 거절)
    if (!confirm(editing ? "이 퀘스트를 이렇게 고칠까요?" : "새 퀘스트를 추가할까요?")) return;
    try {
      await api(editing ? "PUT" : "POST", "/api/admin/quests" + (editing ? "/" + editing : ""), body(), true);
      render();
    } catch (e) { msg.className = "msg err"; msg.textContent = e.message; }
  };
  const edit = (q) => { editing = q.id; f.course.value = q.course; f.title.value = q.title; f.text.value = q.text; f.reward.value = q.soilReward; document.getElementById("formTitle").textContent = "퀘스트 수정"; };
  const del = async (q) => {
    if (!confirm(`'${q.title}' 퀘스트를 지울까요? 되돌릴 수 없어요.`)) return;
    try { await api("DELETE", "/api/admin/quests/" + q.id, null, true); render(); }
    catch (e) { msg.className = "msg err"; msg.textContent = e.message; }
  };
  app.replaceChildren(tabs(), h("div", { class: "card" }, h("h2", {}, "퀘스트 목록"),
    h("table", {}, h("tr", {}, ["코스", "제목", "설명", "흙", ""].map((x) => h("th", {}, x))),
      list.map((q) => h("tr", {}, h("td", {}, q.course), h("td", {}, q.title), h("td", {}, q.text), h("td", {}, q.soilReward),
        h("td", {}, h("button", { class: "secondary", onclick: () => edit(q) }, "수정"), " ", h("button", { class: "danger", onclick: () => del(q) }, "삭제")))))),
    h("div", { class: "card" }, h("h2", { id: "formTitle" }, "퀘스트 추가"),
      h("label", { for: "q_course" }, "코스"), f.course, h("label", { for: "q_title" }, "제목"), f.title,
      h("label", { for: "q_text" }, "설명"), f.text, h("label", { for: "q_reward" }, "보상 흙"), f.reward, msg,
      h("button", { id: "q_submit", onclick: submit }, "저장"), " ", h("button", { class: "secondary", onclick: render }, "취소")));
}
render();
