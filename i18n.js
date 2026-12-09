/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 회의록": "01 — Minutes",
"02 — 점수": "02 — Score",
"03 — 발견": "03 — Findings",
"04 — 안건": "04 — Items",
"05 — 다음 회의": "05 — Next meeting",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"4회의 · 안건 8": "4 meetings · 8 items",
"CSV 저장": "Save CSV",
"Carryover 홈": "Carryover home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 회의록 전송 없음(no server)": "© 2026 Song Chang-gi · MIT License · no minutes ever sent (no server)",
"값": "Value",
"같은 규칙에 걸린 안건은 한 건으로 묶고, 걸린 행을 함께 적습니다. 심각도는 높음·보통·낮음 셋이며, 점수는 걸린 항목마다 깎입니다.": "Items caught by the same rule are grouped into one entry with their rows. Severity has three steps — high, medium, low — and the score drops for every item caught.",
"결정": "Decision",
"결정 대장": "Decision register",
"결정 대장에 적힌 회의·안건·결정·담당·기한·상태를 읽습니다. 기한이 지난 미이행(기준일 2026-12-09), 담당 없는 결정, 기한 없는 결정, 결정 없는 안건, 세 회의 이상 이월, 완료인데 산출물 없음, 여러 회의 이어진 보류, 날짜·중복 이상을 셉니다. 결정이 옳았는지, 담당이 실제로 일했는지는 판정하지 않습니다.": "It reads the meeting, item, decision, owner, due date and status written in the register. It counts items past due (reference date 2026-12-09), decisions with no owner, decisions with no date, items with no decision, items carried across three meetings or more, work marked done without an output, items left on hold across meetings, and date or duplicate trouble. It does not judge whether a decision was right, nor whether an owner did the work.",
"결정 대장을 그대로 넣으세요": "Paste the decision register as it is",
"결정 행": "Decision rows",
"결정은 다음 회의로": "Did the decision reach",
"규칙": "Rules",
"근거": "Output",
"기준일": "As of",
"기준일은 화면의 것": "The reference date is this page's own",
"기한": "Due",
"기한 지남": "Overdue",
"기한이 지난 안건": "Items past due",
"기한이 지났거나, 두 회의 이상 이어졌거나, 보류로 남은 안건입니다. 이대로 두면 다음 회의록에도 같은 줄이 다시 적힙니다.": "Items that are past due, have run across two meetings or more, or are still on hold. Left alone, the same line gets written into the next minutes again.",
"기한이 지났는지는 이 도구의 기준일 하루를 기준으로 셉니다. 3회 이상 상정되면 이월로 보고, 2회는 가볍게 봅니다. 이 값들은 회의 운영 관행을 따르되 법령이나 기관 규정이 아니므로, 기관의 기준이 다르면 그 기준으로 읽으세요.": "Whether a date has passed is counted against one reference day on this page. Raised three times or more is carried; twice is treated lightly. The thresholds follow common meeting practice and are not law or institutional rules, so read them against your own body's standard where it differs.",
"날짜를 읽지 못한 기한은 형식 신호에서만 세고 기한 지남으로 세지 않습니다. 같은 회의에 같은 안건이 두 번 적히면 중복으로 셉니다. 회의는 날짜 순으로 늘어놓습니다.": "A due date that cannot be read is counted only under the format signal, not as overdue. The same item written twice in one meeting counts as a duplicate. Meetings are laid out in date order.",
"낮음": "Low",
"내 회의록 넣기": "Check my minutes",
"높음": "High",
"다음 회의": "Next meeting",
"다음 회의에 올릴 안건": "Items for the next meeting",
"담당": "Owner",
"담당 없는 결정": "Decisions with no owner",
"마감": "Deadline",
"만든 사람": "Made by",
"머리글 순서는 자유이고, 회의·안건만 있으면 읽습니다. 상태는 완료·진행·보류·미착수(또는 Done·In progress·On hold·Not started)로 읽고, 기한은 2026-12-09 같은 날짜를 읽습니다. 붙여넣은 회의록은 전송·저장되지 않습니다.": "The header order is free, and meeting plus item is enough to read it. Status is read as 완료·진행·보류·미착수 or Done·In progress·On hold·Not started; a due date such as 2026-12-09 is read. What you paste is never sent or stored.",
"무엇을 먼저 볼까": "What to look at first",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(회의 수·안건 수·기준일)을 함께 적습니다. 이 보고서는 결정의 옳고 그름을 판정하지 않고, 확인할 자리만 남깁니다.": "Every sentence carries the conditions behind its number — meeting count, item count, the reference date. This report does not judge whether a decision was right; it only leaves the places to check.",
"바닥글 링크": "Footer links",
"바로 점검하기": "Check the sample",
"발견": "Findings",
"발견 26곳": "26 to fix",
"발견한 것": "What was found",
"버전 v1.0.0 · 외부 CDN 0 · 정적 페이지": "version v1.0.0 · zero external CDNs · static page",
"보고서": "Report",
"보류": "Hold",
"보류·미착수": "On hold / not started",
"보통": "Medium",
"붙여넣은 결정 대장은 브라우저 안에서만 읽고, 점검이 끝나면 아무것도 저장하지 않습니다. 내려받는 CSV·Markdown 은 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관·가상 인물입니다.": "The pasted register is read inside the browser only, and nothing is stored when the check ends. The CSV and Markdown are produced only when you save them yourself. Every sample is a fictional body and fictional people.",
"비우기": "Clear",
"사용 안내": "How to use",
"설치": "installs",
"세 회의 이상 이월": "Carried 3+ meetings",
"숫자에 조건을 붙여": "Numbers with their conditions",
"신호": "signals",
"심각도 필터": "Severity filter",
"안건": "Items",
"안건 카드": "Item cards",
"안건 필터": "Item filter",
"안건 후보": "Candidate items",
"안건마다 어디까지 왔나": "How far each item got",
"어긋난 곳만 모아": "Only what is out of line",
"여덟 신호": "Eight signals",
"완료": "Done",
"위 칸은 회차별 결정 수입니다. 초록이 완료, 남색이 진행, 주홍이 보류·미착수입니다. 아래는 안건마다 몇 번 상정됐고 마지막 상태가 무엇인지 입니다.": "The bars count decisions by meeting: green is done, navy is in progress, vermilion is on hold or not started. Below is how many meetings each item was raised in and what its last state was.",
"이 도구는 브라우저에서 결정 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the decision register in your browser. Please turn JavaScript on.",
"이번 점검의 숫자": "The numbers behind this check",
"이어졌나": "the next meeting",
"이월": "Carried",
"인쇄 · PDF": "Print · PDF",
"적힌 것만 셈": "Only what is written is counted",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점검 점수": "Check score",
"점검하기": "Check it",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 판단하지 못한 것(결정의 내용이 옳았는지, 담당이 실제로 일했는지)을 항상 함께 적습니다.": "The score sums eight signals. Apart from the score, it always states what this tool cannot judge: whether a decision was the right one, and whether an owner actually did the work.",
"주요 섹션": "Main sections",
"진행": "In progress",
"판정 규칙": "Rules",
"표본 · 한빛시 교육협의회": "Sample · Hanbit training council",
"표본 — 손볼 곳이 많은 회의록": "Sample — minutes with work to do",
"표본 — 정리된 회의록": "Sample — tidy minutes",
"표본 회의록 점검 요약": "Sample minutes check summary",
"한 줄에 안건 하나씩, 머리글 여섯 개가 있으면 됩니다 — 회의·안건·결정·담당·기한·상태. 산출물·비고가 있으면 함께 읽습니다. 엑셀에서 복사한 표를 그대로 붙여넣어도 되고, 탭과 쉼표를 모두 받습니다.": "One item per row, and six header columns are enough — meeting, item, decision, owner, due, status. An output or notes column is read too. You can paste the table straight from a spreadsheet; tabs and commas are both accepted.",
"행": "Rows",
"형식": "Format",
"확인할 자리": "Places to check",
"회의": "Meetings",
"회의 결정 이행 점검": "Decision follow-up check",
"회의 결정이 어디까지 왔는지 안건별로 남기고, 다음 회의에 올릴 안건과 이행 점검표를 만드는 정적 페이지입니다. 회의록을 고치거나 어디로 보내지 않습니다.": "A static page that records how far each meeting decision got, item by item, and builds the next agenda and a follow-up table. It does not change the minutes or send them anywhere.",
"회의록": "Minutes",
"회의록 결정 대장": "Decision register from the minutes",
"회의록 넣기로 바로 가기": "Skip to the minutes field",
"회의록 파일 고르기": "Choose a minutes file",
"회의록은 남지 않는다": "The minutes are not kept",
"회의록의 결정 대장을 붙여넣으면, 기한이 지난 안건, 담당이 없는 결정, 기한 없이 남은 결정, 결정 없이 넘어간 안건, 세 회의 이상 같은 자리에 머문 안건을 찾습니다. 그리고 다음 회의에 올릴 안건과 이행 점검표를 만듭니다. 회의록은 어디로도 보내지 않습니다.": "Paste the decision register from your minutes and it finds items past their due date, decisions with no owner, decisions left without a date, items that moved on without a decision, and items that stayed in the same place for three meetings or more. Then it builds the agenda for the next meeting and a follow-up table. The minutes go nowhere.",
"회차별 결정": "Decisions by meeting"
};
  var RULES = [];
  var TITLE_EN = "Carryover — where the decisions went";
  var META_EN = {"description": "Paste a meeting decision register: Carryover counts items past their due date, decisions without an owner or a date, items raised without a decision and items carried over three or more meetings, then builds the next agenda and a follow-up table. Nothing leaves the browser.", "og:title": "Where the decisions went", "og:description": "Count overdue items, decisions without an owner, and items carried across meetings — then build the next meeting's agenda and a follow-up table.", "og:image:alt": "Carryover screen — decisions per meeting and an item-by-item follow-up table", "twitter:title": "Carryover — where the decisions went", "twitter:description": "See where each meeting decision went, item by item. Inside the browser only."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
