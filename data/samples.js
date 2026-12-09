/*!
 * samples.js — 내장 표본 두 벌(한국어판·영문판).
 * 표본의 기관·사람·안건은 모두 가상입니다.
 */

const K = (rows) => rows.map((r) => r.join("\t")).join("\n");

const DEFECT_KO = K([
  ["회의", "안건", "결정", "담당", "기한", "상태", "산출물"],
  ["2026-09-04", "하반기 교육 일정 확정", "10월 둘째 주로 확정", "김하늘", "2026-09-18", "완료", "일정표 v2"],
  ["2026-09-04", "강사 수당 단가 조정", "조정안 마련", "박준호", "2026-09-25", "완료", ""],
  ["2026-09-04", "온라인 교육 플랫폼 선정", "검토 후 다음 회의에서 결정", "", "2026-09-30", "보류", ""],
  ["2026-09-04", "교육장 장비 점검", "현장 점검 실시", "박준호", "2026-09-30", "진행", ""],
  ["2026-10-02", "온라인 교육 플랫폼 선정", "업체 두 곳 비교표 작성", "이서연", "2026-10-16", "완료", "비교표"],
  ["2026-10-02", "만족도 조사 문항 개편", "문항 8개로 축소", "정민", "2026-10-30", "완료", "문항안"],
  ["2026-10-02", "연간 교육 홍보물 제작", "", "최유진", "2026-10-31", "보류", ""],
  ["2026-10-02", "내년 교육 수요 조사", "기초 자료 수집", "김하늘", "", "보류", ""],
  ["2026-11-06", "온라인 교육 플랫폼 선정", "12월 중 계약 추진", "이서연", "2026-11-27", "진행", ""],
  ["2026-11-06", "연간 교육 홍보물 제작", "디자인 시안 두 종 요청", "최유진", "2026-12-11", "진행", ""],
  ["2026-11-06", "내년 교육 수요 조사", "설문 문항 확정", "김하늘", "2026-11-20", "진행", ""],
  ["2026-11-06", "교육장 장비 점검", "점검 결과 보고", "박준호", "11월 말", "진행", ""],
  ["2026-11-06", "교육 만족도 결과 보고", "결과 보고 미룸", "정민", "2026-11-30", "진행", ""],
  ["2026-12-04", "온라인 교육 플랫폼 선정", "계약 일정 재확인", "이서연", "2026-12-18", "진행", ""],
  ["2026-12-04", "연간 교육 홍보물 제작", "시안 검토 후 확정", "최유진", "", "보류", ""],
  ["2026-12-04", "교육 만족도 결과 보고", "결과 보고서 제출", "정민", "2026-12-20", "미착수", ""],
  ["2026-12-04", "하반기 교육 일정 확정", "일정 변경 없음", "김하늘", "2026-12-05", "완료", "확정 공문"],
  ["2026-12-04", "내년 교육 수요 조사", "조사 결과 정리", "김하늘", "2026-12-15", "진행", ""],
  ["2026-12-04", "강사 수당 단가 조정", "내년 단가 조정안 마련", "박준호", "2026-12-15", "진행", ""],
  ["2026-12-04", "교육장 장비 점검", "", "", "2026-12-10", "미착수", ""],
  ["2026-09-04", "온라인 교육 플랫폼 선정", "검토 후 다음 회의에서 결정", "", "", "보류", ""],
]);

const CLEAN_KO = K([
  ["회의", "안건", "결정", "담당", "기한", "상태", "산출물"],
  ["2026-11-06", "교육 일정 공유", "10월 일정 그대로 진행", "김하늘", "2026-11-20", "완료", "일정표"],
  ["2026-11-06", "강사 섭외 확정", "세 분 섭외 완료", "이서연", "2026-11-14", "완료", "섭외 공문"],
  ["2026-11-06", "교육장 예약", "12월 4일 대강당 예약", "박준호", "2026-11-18", "완료", "예약 확인서"],
  ["2026-12-04", "만족도 조사 시행", "12월 15일까지 시행", "정민", "2026-12-15", "진행", ""],
  ["2026-12-04", "수료증 발급 준비", "양식 확정 후 발급", "최유진", "2026-12-18", "진행", ""],
  ["2026-12-04", "결과 보고서 작성", "12월 22일까지 초안", "김하늘", "2026-12-22", "진행", ""],
]);

const DEFECT_EN = K([
  ["Meeting", "Item", "Decision", "Owner", "Due", "Status", "Output"],
  ["2026-09-04", "Autumn training schedule", "Fixed for the second week of October", "Haneul Kim", "2026-09-18", "Done", "Schedule v2"],
  ["2026-09-04", "Instructor fee rate", "Draft an adjustment", "Jun-ho Park", "2026-09-25", "Done", ""],
  ["2026-09-04", "Online training platform", "Review and decide at the next meeting", "", "2026-09-30", "On hold", ""],
  ["2026-09-04", "Training room equipment", "Run an on-site check", "Jun-ho Park", "2026-09-30", "In progress", ""],
  ["2026-10-02", "Online training platform", "Compare two vendors", "Seo-yeon Lee", "2026-10-16", "Done", "Comparison table"],
  ["2026-10-02", "Survey question revision", "Cut to eight questions", "Min Jung", "2026-10-30", "Done", "Question set"],
  ["2026-10-02", "Annual training leaflet", "", "Yu-jin Choi", "2026-10-31", "On hold", ""],
  ["2026-10-02", "Next year's demand survey", "Collect groundwork data", "Haneul Kim", "", "On hold", ""],
  ["2026-11-06", "Online training platform", "Push the contract in December", "Seo-yeon Lee", "2026-11-27", "In progress", ""],
  ["2026-11-06", "Annual training leaflet", "Ask for two design drafts", "Yu-jin Choi", "2026-12-11", "In progress", ""],
  ["2026-11-06", "Next year's demand survey", "Finalise the questions", "Haneul Kim", "2026-11-20", "In progress", ""],
  ["2026-11-06", "Training room equipment", "Report the check result", "Jun-ho Park", "end of November", "In progress", ""],
  ["2026-11-06", "Training satisfaction report", "Report postponed", "Min Jung", "2026-11-30", "In progress", ""],
  ["2026-12-04", "Online training platform", "Confirm the contract schedule", "Seo-yeon Lee", "2026-12-18", "In progress", ""],
  ["2026-12-04", "Annual training leaflet", "Finalise after draft review", "Yu-jin Choi", "", "On hold", ""],
  ["2026-12-04", "Training satisfaction report", "Submit the report", "Min Jung", "2026-12-20", "Not started", ""],
  ["2026-12-04", "Autumn training schedule", "No change to the schedule", "Haneul Kim", "2026-12-05", "Done", "Confirmation memo"],
  ["2026-12-04", "Next year's demand survey", "Summarise the results", "Haneul Kim", "2026-12-15", "In progress", ""],
  ["2026-12-04", "Instructor fee rate", "Draft next year's adjustment", "Jun-ho Park", "2026-12-15", "In progress", ""],
  ["2026-12-04", "Training room equipment", "", "", "2026-12-10", "Not started", ""],
  ["2026-09-04", "Online training platform", "Review and decide at the next meeting", "", "", "On hold", ""],
]);

const CLEAN_EN = K([
  ["Meeting", "Item", "Decision", "Owner", "Due", "Status", "Output"],
  ["2026-11-06", "Training schedule", "Keep the October schedule", "Haneul Kim", "2026-11-20", "Done", "Schedule"],
  ["2026-11-06", "Instructor booking", "Three instructors booked", "Seo-yeon Lee", "2026-11-14", "Done", "Booking memo"],
  ["2026-11-06", "Training room booking", "Main hall booked for 4 December", "Jun-ho Park", "2026-11-18", "Done", "Booking confirmation"],
  ["2026-12-04", "Satisfaction survey", "Run it until 15 December", "Min Jung", "2026-12-15", "In progress", ""],
  ["2026-12-04", "Certificate preparation", "Issue after the template is fixed", "Yu-jin Choi", "2026-12-18", "In progress", ""],
  ["2026-12-04", "Result report", "First draft by 22 December", "Haneul Kim", "2026-12-22", "In progress", ""],
]);

export const SAMPLE_DEFECT_KO = DEFECT_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_DEFECT_EN = DEFECT_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const ko = lang !== "en";
  if (kind === "clean") return ko ? SAMPLE_CLEAN_KO : SAMPLE_CLEAN_EN;
  return ko ? SAMPLE_DEFECT_KO : SAMPLE_DEFECT_EN;
}
