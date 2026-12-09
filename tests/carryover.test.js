import { describe, it, expect } from "vitest";
import { analyze, parseTable, parseDate, statusOf, SIGNALS, findingTitle, toCsv } from "../assets/carryover.js";
import { SAMPLE_DEFECT_KO, SAMPLE_CLEAN_KO, SAMPLE_DEFECT_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const T = (rows) => rows.map((r) => r.join("\t")).join("\n");

describe("parseTable", () => {
  it("탭 표를 읽는다", () => {
    const p = parseTable(T([["회의", "안건", "결정", "담당", "기한", "상태"], ["2026-11-06", "일정", "확정", "김하늘", "2026-11-20", "완료"]]));
    expect(p.ok).toBe(true);
    expect(p.rows).toHaveLength(1);
    expect(p.rows[0].owner).toBe("김하늘");
  });
  it("쉼표 표와 따옴표를 읽는다", () => {
    const p = parseTable('회의,안건,결정,담당,기한,상태\n2026-11-06,"일정, 확정","확정, 공유",김하늘,2026-11-20,완료');
    expect(p.ok).toBe(true);
    expect(p.rows[0].item).toBe("일정, 확정");
    expect(p.rows[0].decision).toBe("확정, 공유");
  });
  it("머리글에 회의·안건이 없으면 header 오류", () => {
    expect(parseTable("a\tb\n1\t2").error).toBe("header");
  });
  it("한 줄뿐이면 short", () => {
    expect(parseTable("회의\t안건").error).toBe("short");
  });
  it("빈 입력은 empty", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
});

describe("parseDate", () => {
  it("네 가지 표기를 읽는다", () => {
    for (const s of ["2026-11-06", "2026.11.06", "2026/11/6", "2026년 11월 6일"]) {
      expect(parseDate(s)).toBeTruthy();
    }
  });
  it("없는 날짜와 산문은 null", () => {
    expect(parseDate("2026-02-31")).toBeNull();
    expect(parseDate("11월 말")).toBeNull();
    expect(parseDate("")).toBeNull();
  });
});

describe("statusOf", () => {
  it("한국어·영어 상태를 정규화한다", () => {
    expect(statusOf("완료")).toBe("done");
    expect(statusOf("진행")).toBe("doing");
    expect(statusOf("보류")).toBe("hold");
    expect(statusOf("미착수")).toBe("todo");
    expect(statusOf("Done")).toBe("done");
    expect(statusOf("In progress")).toBe("doing");
    expect(statusOf("On hold")).toBe("hold");
    expect(statusOf("Not started")).toBe("todo");
  });
  it("모르는 값은 unknown", () => {
    expect(statusOf("검토중")).toBe("unknown");
    expect(statusOf("")).toBe("unknown");
  });
});

describe("결함 표본 (한국어)", () => {
  const r = analyze(SAMPLE_DEFECT_KO);

  it("읽힌다 — 21행·8안건·4회의", () => {
    expect(r.ok).toBe(true);
    expect(r.stats.rows).toBe(21);
    expect(r.stats.items).toBe(8);
    expect(r.stats.meetings).toBe(4);
  });

  it("점수·등급", () => {
    expect(r.score).toBeCloseTo(54.2, 1);
    expect(r.grade).toBe("F");
    expect(r.band).toBe("poor");
  });

  it("여덟 신호가 0~12.5 사이", () => {
    for (const s of SIGNALS) {
      expect(r.signals[s.key].score).toBeGreaterThanOrEqual(0);
      expect(r.signals[s.key].score).toBeLessThanOrEqual(s.max);
    }
  });

  it("기한 지난 미이행 6건 — 30일 초과는 높음", () => {
    const f = r.findings.find((x) => x.code === "late");
    expect(f.count).toBe(6);
    expect(f.severity).toBe("high");
    expect(f.items.filter((i) => i.severity === "high").length).toBeGreaterThanOrEqual(1);
  });

  it("담당 없는 결정 2건", () => {
    expect(r.findings.find((x) => x.code === "owner").count).toBe(2);
  });

  it("결정 없는 안건 2건", () => {
    expect(r.findings.find((x) => x.code === "undecided").count).toBe(2);
  });

  it("세 회의 이상 이월 4건", () => {
    const f = r.findings.find((x) => x.code === "carried");
    expect(f.count).toBe(4);
    expect(f.items.map((i) => i.data.item)).toContain("온라인 교육 플랫폼 선정");
  });

  it("완료 뒤 다시 진행 2건", () => {
    const f = r.findings.find((x) => x.code === "reopened");
    expect(f.count).toBe(2);
    expect(f.items.map((i) => i.data.item)).toContain("강사 수당 단가 조정");
  });

  it("완료인데 산출물 없음 1건", () => {
    const f = r.findings.find((x) => x.code === "evidence");
    expect(f.count).toBe(1);
    expect(f.items[0].data.item).toBe("강사 수당 단가 조정");
  });

  it("날짜 형식·중복", () => {
    expect(r.findings.find((x) => x.code === "dueFormat").count).toBe(1);
    expect(r.findings.find((x) => x.code === "duplicate").count).toBe(1);
  });

  it("안건 카드 — 기한 지난 안건이 먼저", () => {
    expect(r.items[0].verdict).toBe("overdue");
    expect(r.items.filter((i) => i.verdict === "done").length).toBe(2);
  });

  it("다음 회의 안건 후보에 미완료만", () => {
    expect(r.nextAgenda.length).toBe(6);
    expect(r.nextAgenda.every((i) => i.verdict !== "done")).toBe(true);
  });

  it("회차 집계는 날짜 순", () => {
    expect(r.meetings.map((m) => m.meeting)).toEqual(["2026-09-04", "2026-10-02", "2026-11-06", "2026-12-04"]);
    expect(r.meetings.reduce((n, m) => n + m.total, 0)).toBe(21);
  });

  it("CSV 는 머리글 + 21행", () => {
    const csv = toCsv(r, "ko");
    expect(csv.split(/\r?\n/).filter(Boolean).length).toBe(22);
  });
});

describe("정리된 표본", () => {
  it("한국어 100.0 A+ · 발견 0", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.stats.done).toBe(3);
  });
  it("영문 100.0 A+", () => {
    expect(analyze(SAMPLE_CLEAN_EN).score).toBe(100);
  });
});

describe("영문 결함 표본", () => {
  const r = analyze(SAMPLE_DEFECT_EN);
  it("같은 점수·같은 축", () => {
    expect(r.score).toBeCloseTo(54.2, 1);
    expect(r.findings.find((x) => x.code === "carried").count).toBe(4);
    expect(r.findings.find((x) => x.code === "late").count).toBe(6);
  });
});

describe("경계", () => {
  it("3행 미만이면 40 이하", () => {
    const r = analyze(T([["회의", "안건", "결정", "담당", "기한", "상태"], ["2026-11-06", "일정", "확정", "김하늘", "2026-11-20", "완료"]]));
    expect(r.score).toBeLessThanOrEqual(40);
  });
  it("기한이 오늘이면 지난 것이 아니다", () => {
    const r = analyze(T([["회의", "안건", "결정", "담당", "기한", "상태"], ["2026-12-04", "보고", "제출", "김하늘", "2026-12-09", "진행"]]));
    // 오늘(2026-12-09) 은 지난 날이 아니다 — 하루 뒤부터 센다
    expect(r.findings.find((x) => x.code === "late")).toBeUndefined();
  });
  it("하루라도 지나면 잡는다", () => {
    const r = analyze(T([["회의", "안건", "결정", "담당", "기한", "상태"], ["2026-12-04", "보고", "제출", "김하늘", "2026-12-08", "진행"]]));
    expect(r.findings.find((x) => x.code === "late").count).toBe(1);
  });
  it("신호 합 = 점수", () => {
    const r = analyze(SAMPLE_DEFECT_KO);
    const sum = SIGNALS.reduce((n, s) => n + r.signals[s.key].score, 0);
    expect(Math.abs(sum - r.score)).toBeLessThan(0.05);
  });
  it("제목 두 언어", () => {
    expect(findingTitle("late", "en")).toBe("Item past its due date");
    expect(findingTitle("late", "ko")).toBe("기한이 지난 안건");
  });
  it("같은 입력은 같은 점수", () => {
    expect(analyze(SAMPLE_DEFECT_KO).score).toBe(analyze(SAMPLE_DEFECT_KO).score);
  });
});
