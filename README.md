# Carryover — 회의 결정 이행 점검

회의록의 결정 대장을 붙여넣으면 **기한이 지난 안건 · 담당 없는 결정 · 기한 없는 결정 · 결정 없는 안건 · 세 회의 이상 이월 · 완료인데 산출물 없음 · 오래된 보류 · 날짜·중복 이상**을 세고,
안건별 이행 점검표와 **다음 회의에 올릴 안건**을 만드는 정적 웹 도구입니다. 서버가 없습니다. 회의록은 브라우저를 떠나지 않습니다.

- 라이브: <https://changgi.github.io/carryover/>
- 원본: 2026-06-10 세션 `a740b86f` 「2026년 국가정보자원관리원 입주기관 협의회 계획」의 안건·결정·후속 표와, 창기님의 기록관리 전문교육 기획·운영(협의회·실무협의 결정 관리) 방식
- 라이선스: MIT

## 무엇을 하는가

| 신호 | 세는 법 | 결과 |
|---|---|---|
| 기한이 지난 미이행 | 상태가 완료가 아닌데 기한 < 기준일(2026-12-09) | 안건·담당·기한·지난 날수 (30일 초과는 높음) |
| 담당 없는 결정 | 결정이 있는데 담당이 빔 | 안건·결정 |
| 기한 없는 결정 | 결정이 있는데 기한이 빔 | 안건·상태 |
| 결정 없는 안건 | 결정 칸이 비었거나 미정·추후 | 안건·회의 |
| 반복 상정·되돌아감 | 같은 안건이 3회 이상(높음)·2회(낮음) 상정, 완료 뒤 다시 진행 | 안건·회의 수 |
| 완료인데 근거 없음 | 상태 완료인데 산출물 칸이 빔 | 안건·회의 |
| 오래된 보류 | 보류가 여러 회의 이어짐, 또는 보류인데 기한이 지남 | 안건·회의 수 |
| 날짜·중복 이상 | 읽지 못한 기한, 모르는 상태 값, 같은 회의에 같은 안건 | 행 |

점수는 여덟 신호(각 12.5점)의 합입니다. 신호마다 걸린 항목의 심각도(높음 −6 · 보통 −2 · 낮음 −0.8, 신호당 최대 −12.5)로 깎습니다.
등급: A+ ≥97 · A ≥90 · B ≥80 · C ≥70 · D ≥60 · F <60. 행이 3개보다 적으면 40 이하로 제한합니다.

## 쓰는 법

1. 결정 대장을 붙여넣거나 파일을 엽니다. 머리글에서 아래 이름을 찾습니다 — 순서는 자유입니다.

   | 열 | 읽는 이름 |
   |---|---|
   | 회의 | 회의 · 회차 · 날짜 · meeting · date |
   | 안건 | 안건 · 안건명 · 항목 · item · agenda |
   | 결정 | 결정 · 결정사항 · 결과 · decision · outcome |
   | 담당 | 담당 · 담당자 · owner · assignee |
   | 기한 | 기한 · 마감 · 완료예정 · due · deadline |
   | 상태 | 상태 · 진행 · status (완료·진행·보류·미착수 / Done·In progress·On hold·Not started) |
   | 산출물 | 근거 · 산출물 · 결과물 · evidence · output |

2. 「점검하기」 → 점수·여덟 신호·발견·회차별 막대·안건 카드·다음 회의 안건.
3. 「CSV 저장」·「Markdown 저장」·「인쇄 · PDF」로 회의 기록에 붙입니다.

영문판은 `?lang=en` 에서 열립니다. 접속 시간대가 `Asia/Seoul` 이거나 브라우저 언어가 한국어면 한국어로, 아니면 영어로 시작합니다.

## 내장 표본

| 표본 | 내용 | 기대 결과 |
|---|---|---|
| 손볼 곳이 많은 회의록 | 가상 「한빛시 교육협의회」 2026-09-04~12-04 4회의·21행·안건 8 — 기한 지남 6, 담당 없음 2, 결정 없음 2, 세 회의 이상 이월 4, 완료인데 산출물 없음 1, 오래된 보류 1, 중복 1, 산문 기한 1 | **54.2 F · 발견 11묶음(26곳)** |
| 정리된 회의록 | 같은 기관 2회의·6행 — 모두 담당·기한·결정·산출물이 붙음 | **100.0 A+ · 발견 0** |

## 판정하지 않는 것

- **결정의 내용이 옳았는지, 담당이 실제로 일했는지는 판정하지 않습니다.** 대장에 적힌 것만 셉니다.
- 기준일(2026-12-09)·3회 이월 기준은 이 도구의 실무 기준이며, 법령·기관 규정이 아닙니다.
- 회의록 본문(발언·논의)은 읽지 않고, 표로 정리된 결정 대장만 읽습니다.

## 개발·검증

```bash
export PATH=/workspace/.node/node-v22.23.5-linux-x64/bin:$PATH
NODE_OPTIONS="--require $PWD/scripts/local-dns.cjs" npx vitest run --pool=forks   # 단위 테스트 32
python3 scripts/e2e_check.py --shots snapshots                                    # 화면 실조작 31
python3 harness/check.py --with-e2e --with-audit                                  # H1~H7
python3 scripts/verify_all.py --tag local                                         # design-17 · ui-craft strict · i18n
```

## English

**Carryover** takes the decision register from your minutes and counts what slipped: agenda items past their due date, decisions with no owner or no date, items that moved on without a decision, items carried across three meetings or more, work marked done without an output, holds that outlive their meetings, and date or duplicate trouble. It then builds an item-by-item follow-up table and the agenda for the next meeting. Eight signals, 100 points, no server: the minutes stay in the browser. It counts only what the register says — not whether a decision was right or whether anyone did the work.

Open the English edition at `?lang=en`.
