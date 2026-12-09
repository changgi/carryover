/*!
 * app.js — Carryover 화면. 셈은 carryover.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, findingTitle, findingItems, toCsv, VERSION, RULE_DATE } from "./carryover.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let sevFilter = "all";
let itemFilter = "all";

const V = {
  ko: { overdue: "기한 지남", carry: "이월", hold: "보류", open: "진행", done: "완료" },
  en: { overdue: "Overdue", carry: "Carried", hold: "On hold", open: "Open", done: "Done" },
};
const STATUS_LABEL = {
  ko: { done: "완료", doing: "진행", hold: "보류", todo: "미착수", unknown: "—" },
  en: { done: "Done", doing: "In progress", hold: "On hold", todo: "Not started", unknown: "—" },
};

const T = {
  ko: {
    ready: (s) => `결정 ${NF.format(s.rows)}행 · 안건 ${NF.format(s.items)}개 · ${s.from}~${s.to}`,
    empty: "결정 대장을 기다리는 중입니다.",
    noDoc: "점검할 회의록이 없습니다.",
    badEmpty: "결정 대장이 비어 있습니다. 표를 붙여넣어 주세요.",
    badShort: "머리글과 한 줄 이상이 있어야 합니다. 엑셀에서 표를 그대로 복사해 보세요.",
    badHeader: (h) => `머리글에서 회의·안건 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    band: { ready: "이행이 붙어 있는 회의 — 남은 것은 사람 확인", partial: "어긋난 곳 있음 — 순서대로 보세요", poor: "다음 회의로 또 넘어갈 안건이 많습니다" },
    scoreNote: (v) => `기준일 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 통과`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "어긋난 곳을 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    names: {
      overdue: "기한이 지난 미이행", noOwner: "담당 없는 결정", noDue: "기한 없는 결정", noDecision: "결정 없는 안건",
      repeat: "반복 상정·되돌아감", doneNoEvidence: "완료인데 근거 없음", staleHold: "오래된 보류", format: "날짜·중복 이상",
    },
    short: { overdue: "기한", noOwner: "담당", noDue: "마감", noDecision: "결정", repeat: "이월", doneNoEvidence: "근거", staleHold: "보류", format: "형식" },
    ev: {
      overdue: (v) => `${v.count}건이 기한을 넘겼습니다`,
      noOwner: (v) => `${v.count}건에 담당이 없습니다`,
      noDue: (v) => `${v.count}건에 기한이 없습니다`,
      noDecision: (v) => `${v.count}건이 결정 없이 넘어갔습니다`,
      repeat: (v) => `${v.count}건이 여러 회의에 걸쳐 있습니다`,
      doneNoEvidence: (v) => `${v.count}건이 완료인데 산출물이 없습니다`,
      staleHold: (v) => `${v.count}건이 보류로 남아 있습니다`,
      format: (v) => `${v.count}건의 날짜·중복이 이상합니다`,
    },
    next: {
      overdue: "기한을 넘긴 안건은 다음 회의 첫 안건으로 올려, 늦어진 이유와 새 기한을 정합니다.",
      noOwner: "담당을 정하지 않은 결정은 결정이 아닙니다. 다음 회의에서 한 사람을 지명합니다.",
      noDue: "기한 없는 결정은 끝나지 않습니다. 다음 회의 날짜나 그 전 날짜로 마감을 적습니다.",
      noDecision: "결정 없이 넘어간 안건은 왜 결정하지 못했는지(자료 부족·권한)를 적고 다시 올립니다.",
      repeat: "세 회의 이상 이어진 안건은 범위를 줄이거나, 결정 권한이 있는 자리로 올립니다.",
      doneNoEvidence: "완료로 적은 일에는 산출물(문서·공문·링크)을 붙입니다. 없으면 완료가 아닙니다.",
      staleHold: "보류가 길어진 안건은 다시 할지 그만둘지 이번 회의에서 정합니다.",
      format: "날짜 표기를 하나로 맞추고, 같은 회의에 같은 안건이 두 번 적히지 않게 합니다.",
    },
    findNote: (n) => `${n}건`,
    meetingsNote: (n) => `${n}회의`,
    itemCount: (n) => `${n}개`,
    tableEmpty: "표시할 안건이 없습니다.",
    itemMeta: (i) => `${i.meetings}회 상정 · 마지막 상태 ${STATUS_LABEL.ko[i.statusKey]}${i.owner ? ` · 담당 ${i.owner}` : " · 담당 없음"}${i.due ? ` · 기한 ${i.due}` : " · 기한 없음"}`,
    itemLast: (i) => (i.decisions.length ? `마지막 결정 — ${i.decisions[i.decisions.length - 1]}` : "마지막 회의에 결정이 없습니다."),
    nextNote: (n) => `${n}건`,
    nextEmpty: "다음 회의로 넘길 안건이 없습니다. 이행이 붙어 있는 회의입니다.",
    fixLost: (v) => `−${v.toFixed(1)}점`,
    kpiNote: (v) => `기준일 ${v}`,
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`${s.from}~${s.to} ${s.meetings}회의의 결정 ${NF.format(s.rows)}건(안건 ${NF.format(s.items)}개, 담당 ${NF.format(s.owners)}명, 완료 ${NF.format(s.done)}건)을 기준일 ${r.today}로 여덟 신호에서 점검했습니다.`);
      lines.push(`점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 점수는 걸린 항목의 심각도 합이며, 회의 운영의 옳고 그름을 판정하지 않습니다.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.ko.names[x.key]);
      if (failed.length) lines.push(`기준을 넘긴 신호는 ${failed.join(", ")}입니다.`);
      else lines.push("여덟 신호 모두 기준 안에 있습니다.");
      for (const f of r.findings.slice(0, 3)) {
        const items = findingItems(f, "ko").slice(0, 2).join(" / ");
        lines.push(`${T.ko.names[f.signal]} — ${findingTitle(f.code, "ko")} ${f.count}건${items ? `: ${items}` : ""}.`);
      }
      lines.push(`기한이 지난 안건 ${NF.format(s.overdue)}건을 포함해 ${NF.format(r.nextAgenda.length)}건을 다음 회의 안건 후보에 올렸습니다.`);
      lines.push("이 도구는 결정의 내용이 옳았는지, 담당이 실제로 일했는지 확인하지 않았습니다. 확인 결과는 회의록과 이행 점검표에 적어 남기세요.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. CSV·TSV·TXT 파일인지 확인해 주세요.",
    fileBig: "파일이 5MB를 넘습니다. 회의 단위로 나눠 주세요.",
    fileOk: (n) => `${n}개 파일을 읽었습니다.`,
    status: { line: (n) => `행 ${n}` },
    lineLabel: (rows) => (rows && rows.length ? `행 ${rows.join(", ")}` : "—"),
  },
  en: {
    ready: (s) => `${NF.format(s.rows)} decisions · ${NF.format(s.items)} items · ${s.from} to ${s.to}`,
    empty: "Waiting for the decision register.",
    noDoc: "No minutes to check.",
    badEmpty: "The register is empty. Paste the table here.",
    badShort: "A header and at least one row are needed. Copy the table from the spreadsheet as it is.",
    badHeader: (h) => `Could not find meeting and item columns. Header found: ${h || "none"}`,
    band: { ready: "Decisions with follow-through — what remains is a human check", partial: "Mismatches found — read them in order", poor: "Many items will carry into the next meeting" },
    scoreNote: (v) => `as of ${v}`,
    signalsNote: (n) => `${n} / 8 signals clear`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing out of line. What remains is for a person to check.",
    names: {
      overdue: "Past its due date", noOwner: "Decision without an owner", noDue: "Decision without a due date", noDecision: "Item without a decision",
      repeat: "Carried or reopened", doneNoEvidence: "Done without an output", staleHold: "Long on hold", format: "Date or duplicate trouble",
    },
    short: { overdue: "Late", noOwner: "Owner", noDue: "Due", noDecision: "Decision", repeat: "Carried", doneNoEvidence: "Output", staleHold: "Hold", format: "Format" },
    ev: {
      overdue: (v) => `${v.count} past the due date`,
      noOwner: (v) => `${v.count} with no owner`,
      noDue: (v) => `${v.count} with no due date`,
      noDecision: (v) => `${v.count} moved on without a decision`,
      repeat: (v) => `${v.count} spread across meetings`,
      doneNoEvidence: (v) => `${v.count} done but with no output`,
      staleHold: (v) => `${v.count} still on hold`,
      format: (v) => `${v.count} with date or duplicate trouble`,
    },
    next: {
      overdue: "Bring overdue items first at the next meeting; settle why they slipped and set a new date.",
      noOwner: "A decision without an owner is not a decision. Name one person at the next meeting.",
      noDue: "A decision with no date never ends. Put a date on it, at or before the next meeting.",
      noDecision: "For an item that moved on undecided, record why (missing data, missing authority) and bring it back.",
      repeat: "An item carried three meetings or more needs its scope cut, or its decision moved to someone with authority.",
      doneNoEvidence: "Attach the output (document, memo, link) to what is marked done. Without it, it is not done.",
      staleHold: "For an item on hold too long, decide at this meeting whether to resume or drop it.",
      format: "Use one date format, and keep the same item from appearing twice in one meeting.",
    },
    findNote: (n) => `${n}`,
    meetingsNote: (n) => `${n} meetings`,
    itemCount: (n) => `${n}`,
    tableEmpty: "No items to show.",
    itemMeta: (i) => `${i.meetings} meetings · last ${STATUS_LABEL.en[i.statusKey]}${i.owner ? ` · owner ${i.owner}` : " · no owner"}${i.due ? ` · due ${i.due}` : " · no due"}`,
    itemLast: (i) => (i.decisions.length ? `Last decision — ${i.decisions[i.decisions.length - 1]}` : "No decision at the last meeting."),
    nextNote: (n) => `${n}`,
    nextEmpty: "Nothing to carry into the next meeting. The follow-through is in place.",
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    kpiNote: (v) => `as of ${v}`,
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Reviewed ${NF.format(s.rows)} decisions from ${s.meetings} meetings (${s.from} to ${s.to}, ${NF.format(s.items)} items, ${NF.format(s.owners)} owners, ${NF.format(s.done)} done) against eight signals as of ${r.today}.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). The score sums the severity of what was found; it does not judge how the meeting was run.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.en.names[x.key]);
      if (failed.length) lines.push(`Signals above the line: ${failed.join(", ")}.`);
      else lines.push("All eight signals are within their lines.");
      for (const f of r.findings.slice(0, 3)) {
        const items = findingItems(f, "en").slice(0, 2).join(" / ");
        lines.push(`${T.en.names[f.signal]} — ${findingTitle(f.code, "en")} ×${f.count}${items ? `: ${items}` : ""}.`);
      }
      lines.push(`${NF.format(r.nextAgenda.length)} items, including ${NF.format(s.overdue)} overdue, are listed for the next meeting.`);
      lines.push("This tool cannot tell whether a decision was the right one, nor whether an owner actually did the work. Record what you find in the minutes and the follow-up table.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    fileError: "Could not read the file. Choose a CSV, TSV or TXT file.",
    fileBig: "The file is over 5 MB. Split it by meeting.",
    fileOk: (n) => `Read ${n} files.`,
    status: { line: (n) => `row ${n}` },
    lineLabel: (rows) => (rows && rows.length ? `rows ${rows.join(", ")}` : "—"),
  },
};

const t = T[EN ? "en" : "ko"];
const vlabel = V[EN ? "en" : "ko"];

/* ── 입력 ─────────────────────────────────────────────────────────────── */

function useSample(kind) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    return;
  }
  state = analyze(text);
  render();
}

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#score-note").textContent = "—";
  $("#signals-note").textContent = "—";
  $("#kpi-note").textContent = "—";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-items", "#k-meetings", "#k-done"]) $(id).textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#chart-body").innerHTML = "";
  $("#item-cards").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#next-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#meetings-note").textContent = "—";
  $("#next-note").textContent = "—";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r) {
      const msg = r.error === "header" ? t.badHeader((r.header || []).join(", "))
        : r.error === "short" ? t.badShort
        : r.error === "empty" ? t.badEmpty
        : t.noDoc;
      $("#input-status").textContent = msg;
    }
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.today);
  const pass = SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length;
  $("#signals-note").textContent = t.signalsNote(pass);
  const sevCount = (sev) => r.findings.filter((f) => f.severity === sev).length;
  $("#c-high").textContent = String(sevCount("high"));
  $("#c-med").textContent = String(sevCount("med"));
  $("#c-low").textContent = String(sevCount("low"));
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-items").textContent = NF.format(r.stats.items);
  $("#k-meetings").textContent = NF.format(r.stats.meetings);
  $("#k-done").textContent = NF.format(r.stats.done);
  $("#kpi-note").textContent = t.kpiNote(r.today);

  renderBars(r);
  renderFindings(r);
  renderChart(r);
  renderItems(r);
  renderNext(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v.score >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.short[s.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v.score / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.score.toFixed(1)} · ${v.count}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingBody(f) {
  const lines = findingItems(f, EN ? "en" : "ko");
  const shown = lines.slice(0, 4);
  const rest = lines.length - shown.length;
  const more = EN ? ` and ${rest} more` : ` 외 ${rest}곳`;
  const rows = f.items.flatMap((i) => i.rows || []);
  const rowTxt = rows.length ? (EN ? ` (rows ${rows.slice(0, 6).join(", ")})` : ` (행 ${rows.slice(0, 6).join(", ")})`) : "";
  return shown.join("\n") + (rest > 0 ? more : "") + rowTxt;
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => sevFilter === "all" || f.severity === sevFilter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const li = document.createElement("li");
    li.className = "finding";
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.textContent = findingTitle(f.code, EN ? "en" : "ko");
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = `${t.names[f.signal]} · ${t.findNote(f.count)}`;
    head.append(h, where);
    const text = document.createElement("p");
    text.className = "finding__text";
    text.textContent = findingBody(f);
    body.append(head, text);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderChart(r) {
  const box = $("#chart-body");
  box.innerHTML = "";
  const ms = r.meetings;
  if (!ms.length) return;
  const W = 1000;
  const H = 220;
  const padL = 10;
  const padB = 34;
  const gap = 16;
  const n = ms.length;
  const bw = Math.min(96, (W - padL * 2 - gap * (n - 1)) / n);
  const max = Math.max(1, ...ms.map((m) => m.total));
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Decisions per meeting by status" : "회차별 결정 수 — 완료·진행·보류");
  const slot = (W - padL * 2) / n;
  ms.forEach((m, i) => {
    const x = padL + slot * i + (slot - bw) / 2;
    let y = H - padB;
    for (const [key, cls] of [["done", "vs-done"], ["doing", "vs-doing"], ["open", "vs-open"]]) {
      if (!m[key]) continue;
      const h = ((H - padB - 16) * m[key]) / max;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", String(x));
      rect.setAttribute("y", String(y - h));
      rect.setAttribute("width", String(bw));
      rect.setAttribute("height", String(Math.max(1, h)));
      rect.setAttribute("rx", "2");
      rect.setAttribute("class", cls);
      svg.appendChild(rect);
      y -= h + 1;
    }
    const num = document.createElementNS(NS, "text");
    num.setAttribute("x", String(x + bw / 2));
    num.setAttribute("y", String(y - 5));
    num.setAttribute("text-anchor", "middle");
    num.setAttribute("class", "vs-day");
    num.textContent = String(m.total);
    svg.appendChild(num);
    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", String(x + bw / 2));
    label.setAttribute("y", String(H - 12));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "vs-day");
    label.textContent = m.meeting.length > 7 ? m.meeting.slice(5) : m.meeting;
    svg.appendChild(label);
  });
  box.appendChild(svg);
  $("#meetings-note").textContent = t.meetingsNote(n);
}

function renderItems(r) {
  const box = $("#item-cards");
  box.innerHTML = "";
  const list = r.items.filter((i) => itemFilter === "all" || i.verdict === itemFilter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.tableEmpty;
    box.appendChild(li);
    return;
  }
  for (const it of list) {
    const li = document.createElement("li");
    li.className = "itemcard";
    li.dataset.v = it.verdict;
    const left = document.createElement("div");
    const h = document.createElement("h4");
    h.textContent = it.item;
    const last = document.createElement("p");
    last.textContent = t.itemLast(it);
    const meta = document.createElement("p");
    meta.className = "itemcard__meta";
    meta.textContent = t.itemMeta(it);
    left.append(h, last, meta);
    const right = document.createElement("span");
    right.className = "itemcard__verdict";
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    if (it.verdict === "overdue") chip.dataset.k = "inactive";
    if (it.verdict === "carry") chip.dataset.k = "many";
    if (it.verdict === "hold") chip.dataset.k = "noin";
    chip.textContent = vlabel[it.verdict];
    right.appendChild(chip);
    li.append(left, right);
    box.appendChild(li);
  }
}

function renderNext(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const top = r.nextAgenda.slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.nextEmpty;
    box.appendChild(p);
  }
  top.forEach((it, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = it.item;
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = vlabel[it.verdict];
    const ev = document.createElement("p");
    ev.className = "fixcard__ev";
    ev.textContent = t.itemMeta(it);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = it.verdict === "overdue" ? t.next.overdue : it.verdict === "hold" ? t.next.staleHold : t.next.repeat;
    card.append(num, h, lostEl, ev, next);
    box.appendChild(card);
  });

  const ol = $("#next-list");
  ol.innerHTML = "";
  for (const it of r.nextAgenda) {
    const li = document.createElement("li");
    li.textContent = `${it.item} — ${vlabel[it.verdict]} · ${t.itemMeta(it)}${it.lateDays ? (EN ? ` · ${it.lateDays} days late` : ` · ${it.lateDays}일 지남`) : ""}`;
    ol.appendChild(li);
  }
  $("#next-note").textContent = t.nextNote(r.nextAgenda.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#doc-text").focus();
  });
  $("#sample-defect").addEventListener("click", () => useSample("defect"));
  $("#sample-defect-2").addEventListener("click", () => useSample("defect"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      $("#doc-text").value = await file.text();
      $("#input-status").textContent = t.fileOk(1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg[data-sev]").forEach((b) => {
    b.addEventListener("click", () => {
      sevFilter = b.dataset.sev;
      $$(".seg[data-sev]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg[data-item]").forEach((b) => {
    b.addEventListener("click", () => {
      itemFilter = b.dataset.item;
      $$(".seg[data-item]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderItems(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Decision follow-up check" : "회의 결정 이행 점검"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("carryover-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("carryover-decisions.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("defect");
