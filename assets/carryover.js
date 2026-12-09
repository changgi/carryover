/*!
 * carryover.js — 회의 결정 이행·이월 점검 엔진 (서버 없음, 표준 라이브러리만)
 *
 * 입력: 회의록 결정 대장(TSV/CSV). 한 줄에 안건 하나.
 * 출력: 여덟 신호 점수·발견·안건 카드·이행 점검표·다음 회의 안건·조서 문장.
 *
 * 이 파일은 DOM 을 모른다(단위 테스트가 그대로 import 한다).
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "overdue", name: "기한이 지난 미이행", max: 12.5 },
  { key: "noOwner", name: "담당 없는 결정", max: 12.5 },
  { key: "noDue", name: "기한 없는 결정", max: 12.5 },
  { key: "noDecision", name: "결정 없는 안건", max: 12.5 },
  { key: "repeat", name: "반복 상정·되돌아감", max: 12.5 },
  { key: "doneNoEvidence", name: "완료인데 근거 없음", max: 12.5 },
  { key: "staleHold", name: "오래된 보류", max: 12.5 },
  { key: "format", name: "날짜·중복 이상", max: 12.5 },
];

export const SEVERITY_POINTS = { high: 6, med: 2, low: 0.8 };

const HEADERS = {
  meeting: ["회의", "회차", "회의일", "회의일자", "날짜", "meeting", "session", "date"],
  item: ["안건", "안건명", "항목", "item", "agenda", "topic"],
  decision: ["결정", "결정사항", "결과", "decision", "outcome"],
  owner: ["담당", "담당자", "책임", "owner", "assignee"],
  due: ["기한", "마감", "완료예정", "완료예정일", "due", "deadline"],
  status: ["상태", "진행", "진행상태", "status", "state"],
  evidence: ["근거", "산출물", "결과물", "evidence", "output"],
  note: ["비고", "메모", "note", "remarks"],
};

const STATUS = {
  done: ["완료", "이행", "종결", "끝", "done", "closed", "complete", "completed"],
  doing: ["진행", "추진", "진행중", "doing", "in progress", "ongoing", "progress"],
  hold: ["보류", "유보", "중단", "hold", "on hold", "held", "paused"],
  todo: ["미착수", "예정", "계획", "todo", "not started", "planned", "new"],
};

const NO_DECISION = ["", "—", "-", "미정", "없음", "추후", "추후 결정", "다음 회의", "tbd", "n/a", "none"];

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const stripBom = (s) => String(s || "").replace(/^\uFEFF/, "");

/* ── 파싱 ───────────────────────────────────────────────────────────── */

export function parseTable(text) {
  const raw = stripBom(text).trim();
  if (!raw) return { ok: false, error: "empty" };
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { ok: false, error: "short" };
  const head = lines[0];
  const delim = (head.match(/\t/g) || []).length >= (head.match(/,/g) || []).length ? "\t" : ",";
  const cells = (line) => {
    if (delim === "\t") return line.split("\t").map((c) => c.trim());
    const out = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') q = false;
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { out.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const headCells = cells(head).map((h) => h.toLowerCase());
  const map = {};
  for (const [key, names] of Object.entries(HEADERS)) {
    const idx = headCells.findIndex((h) => names.some((n) => h === n.toLowerCase() || h.startsWith(n.toLowerCase())));
    if (idx >= 0) map[key] = idx;
  }
  if (map.meeting == null || map.item == null) return { ok: false, error: "header", header: headCells };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const c = cells(lines[i]);
    if (!c.some((x) => x)) continue;
    const get = (k) => (map[k] == null ? "" : norm(c[map[k]] || ""));
    rows.push({
      line: i + 1,
      meeting: get("meeting"),
      item: get("item"),
      decision: get("decision"),
      owner: get("owner"),
      due: get("due"),
      status: get("status"),
      evidence: get("evidence"),
      note: get("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, rows, has: map };
}

export function parseDate(s) {
  const v = norm(s);
  const m = v.match(/^(\d{4})[.\-/년]\s*(\d{1,2})[.\-/월]\s*(\d{1,2})일?$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function statusOf(s) {
  const v = norm(s).toLowerCase();
  if (!v) return "unknown";
  for (const [key, words] of Object.entries(STATUS)) {
    if (words.some((w) => v === w.toLowerCase() || v.startsWith(w.toLowerCase()))) return key;
  }
  return "unknown";
}

const fmt = (dt) => `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
const TODAY = () => parseDate(RULE_DATE);

function daysBetween(a, b) {
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

/* ── 발견 모으기 ────────────────────────────────────────────────────── */

function add(findings, signal, code, severity, data = {}, rows = []) {
  let f = findings.find((x) => x.signal === signal && x.code === code);
  if (!f) {
    f = { signal, code, severity, items: [], count: 0 };
    findings.push(f);
  }
  f.items.push({ severity, data, rows });
  f.count += 1;
  if (SEVERITY_POINTS[severity] > SEVERITY_POINTS[f.severity]) f.severity = severity;
  return f;
}

function signalScore(findings, signal, max) {
  let lost = 0;
  let count = 0;
  for (const f of findings) {
    if (f.signal !== signal) continue;
    for (const it of f.items) lost += SEVERITY_POINTS[it.severity];
    count += f.count;
  }
  lost = Math.min(max, Math.round(lost * 10) / 10);
  return { lost, count, score: Math.round((max - lost) * 10) / 10 };
}

/* ── 판정 ───────────────────────────────────────────────────────────── */

export function analyze(text) {
  const parsed = parseTable(text);
  if (!parsed.ok) return { ok: false, error: parsed.error, header: parsed.header };
  const rows = parsed.rows;
  const findings = [];
  const today = TODAY();

  const statuses = rows.map((r) => statusOf(r.status));
  const dues = rows.map((r) => (r.due ? parseDate(r.due) : null));

  /* 1. 기한이 지난 미이행 */
  rows.forEach((r, i) => {
    const st = statuses[i];
    const due = dues[i];
    if (r.due && !due) return;
    if (!due) return;
    if (st === "done") return;
    const late = daysBetween(today, due);
    if (late <= 0) return;
    add(findings, "overdue", "late", late > 30 ? "high" : "med", { item: r.item, due: r.due, late, owner: r.owner }, [r.line]);
  });

  /* 2. 담당 없는 결정 */
  rows.forEach((r, i) => {
    if (!r.decision || NO_DECISION.includes(r.decision.toLowerCase())) return;
    if (r.owner) return;
    add(findings, "noOwner", "owner", "med", { item: r.item, decision: r.decision }, [r.line]);
  });

  /* 3. 기한 없는 결정 */
  rows.forEach((r, i) => {
    if (!r.decision || NO_DECISION.includes(r.decision.toLowerCase())) return;
    if (r.due) return;
    add(findings, "noDue", "due", statuses[i] === "done" ? "low" : "med", { item: r.item, status: r.status }, [r.line]);
  });

  /* 4. 결정 없는 안건 */
  rows.forEach((r, i) => {
    if (r.decision && !NO_DECISION.includes(r.decision.toLowerCase())) return;
    add(findings, "noDecision", "undecided", "med", { item: r.item, meeting: r.meeting }, [r.line]);
  });

  /* 안건별 묶음 */
  const byItem = new Map();
  rows.forEach((r, i) => {
    const key = r.item.toLowerCase();
    if (!byItem.has(key)) byItem.set(key, []);
    byItem.get(key).push({ row: r, status: statuses[i], due: dues[i], i });
  });

  /* 5. 반복 상정·되돌아감 */
  for (const [key, list] of byItem) {
    const meetings = [...new Set(list.map((x) => x.row.meeting))];
    if (meetings.length >= 3) {
      add(findings, "repeat", "carried", "high", { item: list[0].row.item, meetings: meetings.length }, list.map((x) => x.row.line));
    } else if (meetings.length === 2) {
      add(findings, "repeat", "carriedTwice", "low", { item: list[0].row.item, meetings: meetings.length }, list.map((x) => x.row.line));
    }
    // 완료였다가 뒤 회의에서 다시 진행·미착수로 돌아온 안건
    let wasDone = false;
    for (const x of list) {
      if (x.status === "done") wasDone = true;
      else if (wasDone && (x.status === "doing" || x.status === "todo")) {
        add(findings, "repeat", "reopened", "med", { item: x.row.item, meeting: x.row.meeting }, [x.row.line]);
        break;
      }
    }
  }

  /* 6. 완료인데 근거 없음 */
  rows.forEach((r, i) => {
    if (statuses[i] !== "done") return;
    if (r.evidence) return;
    add(findings, "doneNoEvidence", "evidence", "med", { item: r.item, meeting: r.meeting }, [r.line]);
  });

  /* 7. 오래된 보류 */
  for (const [, list] of byItem) {
    const holds = list.filter((x) => x.status === "hold");
    if (!holds.length) continue;
    const meetings = [...new Set(holds.map((x) => x.row.meeting))];
    const last = holds[holds.length - 1];
    const overdueHold = last.due && daysBetween(today, last.due) > 0;
    if (meetings.length >= 2) {
      add(findings, "staleHold", "heldLong", "med", { item: last.row.item, meetings: meetings.length }, holds.map((x) => x.row.line));
    } else if (overdueHold) {
      add(findings, "staleHold", "heldPastDue", "low", { item: last.row.item, due: last.row.due }, [last.row.line]);
    }
  }

  /* 8. 날짜·중복 이상 */
  rows.forEach((r, i) => {
    if (r.due && !dues[i]) add(findings, "format", "dueFormat", "low", { item: r.item, due: r.due }, [r.line]);
    if (r.status && statuses[i] === "unknown") add(findings, "format", "statusUnknown", "low", { item: r.item, status: r.status }, [r.line]);
  });
  const seen = new Map();
  rows.forEach((r) => {
    const key = `${r.meeting}|${r.item.toLowerCase()}`;
    if (seen.has(key)) add(findings, "format", "duplicate", "med", { item: r.item, meeting: r.meeting }, [seen.get(key), r.line]);
    else seen.set(key, r.line);
  });

  /* 점수 */
  const signals = {};
  let lost = 0;
  for (const s of SIGNALS) {
    const r = signalScore(findings, s.key, s.max);
    signals[s.key] = r;
    lost += r.lost;
  }
  let score = Math.max(0, Math.round((100 - lost) * 10) / 10);
  if (rows.length < 3) score = Math.min(score, 40);

  /* 안건 카드 */
  const items = [];
  for (const [, list] of byItem) {
    const last = list[list.length - 1];
    const meetings = [...new Set(list.map((x) => x.row.meeting))];
    const late = list.filter((x) => x.due && x.status !== "done" && daysBetween(today, x.due) > 0);
    let verdict = "open";
    if (list.every((x) => x.status === "done")) verdict = "done";
    else if (late.length) verdict = "overdue";
    else if (last.status === "hold") verdict = "hold";
    else if (meetings.length >= 2) verdict = "carry";
    items.push({
      item: last.row.item,
      meetings,
      decisions: list.map((x) => x.row.decision).filter(Boolean),
      owner: last.row.owner,
      due: last.row.due,
      status: last.row.status,
      statusKey: last.status,
      verdict,
      lines: list.map((x) => x.row.line),
      lateDays: late.length ? Math.max(...late.map((x) => daysBetween(today, x.due))) : 0,
    });
  }
  items.sort((a, b) => {
    const rank = { overdue: 0, carry: 1, hold: 2, open: 3, done: 4 };
    return rank[a.verdict] - rank[b.verdict] || b.lateDays - a.lateDays || a.item.localeCompare(b.item, "ko");
  });

  /* 회차별 집계 */
  const meetingMap = new Map();
  rows.forEach((r, i) => {
    if (!meetingMap.has(r.meeting)) meetingMap.set(r.meeting, { meeting: r.meeting, done: 0, doing: 0, open: 0, total: 0 });
    const m = meetingMap.get(r.meeting);
    const st = statuses[i];
    if (st === "done") m.done += 1;
    else if (st === "doing") m.doing += 1;
    else m.open += 1;
    m.total += 1;
  });
  const meetings = [...meetingMap.values()].sort((a, b) => {
    const da = parseDate(a.meeting);
    const db = parseDate(b.meeting);
    if (da && db) return da - db;
    return a.meeting.localeCompare(b.meeting, "ko");
  });

  const doneCount = statuses.filter((s) => s === "done").length;
  const stats = {
    rows: rows.length,
    items: items.length,
    meetings: meetings.length,
    done: doneCount,
    overdue: items.filter((x) => x.verdict === "overdue").length,
    findings: findings.reduce((n, f) => n + f.count, 0),
    from: meetings.length ? meetings[0].meeting : "—",
    to: meetings.length ? meetings[meetings.length - 1].meeting : "—",
    owners: new Set(rows.map((r) => r.owner).filter(Boolean)).size,
  };

  const nextAgenda = items.filter((x) => x.verdict === "overdue" || x.verdict === "carry" || x.verdict === "hold").slice(0, 6);

  return {
    ok: true,
    score,
    grade: score >= 97 ? "A+" : score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F",
    band: score >= 97 ? "ready" : score >= 80 ? "partial" : "poor",
    signals,
    findings,
    rows: rows.map((r, i) => ({ ...r, statusKey: statuses[i], verdict: "" })),
    items,
    meetings,
    nextAgenda,
    stats,
    ruleDate: RULE_DATE,
    today: fmt(today),
    version: VERSION,
  };
}

/* ── 문구·내보내기 ──────────────────────────────────────────────────── */

const TITLE = {
  late: { ko: "기한이 지난 안건", en: "Item past its due date" },
  owner: { ko: "담당 없는 결정", en: "Decision without an owner" },
  due: { ko: "기한 없는 결정", en: "Decision without a due date" },
  undecided: { ko: "결정 없는 안건", en: "Agenda item without a decision" },
  carried: { ko: "세 회의 이상 이월", en: "Carried over three or more meetings" },
  carriedTwice: { ko: "두 회의에 걸쳐 상정", en: "Raised in two meetings" },
  reopened: { ko: "완료 뒤 다시 진행", en: "Reopened after completion" },
  evidence: { ko: "완료인데 산출물 없음", en: "Done without an output" },
  heldLong: { ko: "보류가 여러 회의 이어짐", en: "On hold across meetings" },
  heldPastDue: { ko: "보류인데 기한이 지남", en: "On hold past its due date" },
  dueFormat: { ko: "날짜 형식을 읽지 못함", en: "Unreadable date" },
  statusUnknown: { ko: "알 수 없는 상태 값", en: "Unknown status value" },
  duplicate: { ko: "같은 회의에 같은 안건", en: "Same item twice in one meeting" },
};

export function findingTitle(code, lang = "ko") {
  const t = TITLE[code];
  return t ? t[lang] || t.ko : code;
}

export function findingItems(f, lang = "ko") {
  const out = [];
  for (const it of f.items) {
    const d = it.data || {};
    const bits = [d.item];
    if (d.owner) bits.push(lang === "en" ? `owner ${d.owner}` : `담당 ${d.owner}`);
    if (d.meeting) bits.push(d.meeting);
    if (d.due) bits.push(lang === "en" ? `due ${d.due}` : `기한 ${d.due}`);
    if (d.late) bits.push(lang === "en" ? `${d.late} days late` : `${d.late}일 지남`);
    if (d.meetings) bits.push(lang === "en" ? `${d.meetings} meetings` : `${d.meetings}회`);
    if (d.status) bits.push(d.status);
    if (d.decision && !d.item) bits.push(d.decision);
    out.push(bits.filter(Boolean).join(" · "));
  }
  return out;
}

const esc = (v) => {
  const s = String(v == null ? "" : v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(res, lang = "ko") {
  const head = lang === "en"
    ? ["meeting", "item", "decision", "owner", "due", "status", "evidence"]
    : ["회의", "안건", "결정", "담당", "기한", "상태", "산출물"];
  const lines = [head.join(",")];
  for (const r of res.rows) {
    lines.push([r.meeting, r.item, r.decision, r.owner, r.due, r.status, r.evidence].map(esc).join(","));
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
