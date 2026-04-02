import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  Minus,
  Plus,
  Search,
  UserRound,
  X,
} from "lucide-react";

const lessons = [
  { date: "7/04", label: "卓球1" },
  { date: "7/08", label: "卓球2" },
  { date: "8/26", label: "卓球3" },
  { date: "8/29", label: "卓球4" },
  { date: "9/02", label: "卓球5" },
  { date: "9/05", label: "卓球6" },
  { date: "9/09", label: "卓球7" },
];

const students = [
  { id: 1, name: "小澤 修司", kana: "ｵｻﾞﾜｼｭｳｼﾞ" },
  { id: 2, name: "川上 煌太", kana: "ｶﾜｶﾐｺｳﾀ" },
  { id: 3, name: "北口 煌之助", kana: "ｷﾀｸﾞﾁｺｳﾉｽｹ" },
  { id: 4, name: "塚原 蓮温", kana: "ﾂｶﾊﾗﾚｵﾝ" },
  { id: 5, name: "平田 朋大", kana: "ﾋﾗﾀﾄﾓﾋﾛ" },
  { id: 6, name: "深見 一心", kana: "ﾌｶﾐｲｯｼﾝ" },
  { id: 7, name: "前田 大和", kana: "ﾏｴﾀﾞﾔﾏﾄ" },
  { id: 8, name: "山下 蒼真", kana: "ﾔﾏｼﾀｿｳﾏ" },
];

const statusOptions = [
  { key: "present", label: "出席", short: "出", chip: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { key: "absent", label: "欠席", short: "欠", chip: "bg-rose-50 text-rose-700 border-rose-200" },
  { key: "late", label: "遅刻", short: "遅", chip: "bg-amber-50 text-amber-700 border-amber-200" },
  { key: "leave", label: "早退", short: "早", chip: "bg-sky-50 text-sky-700 border-sky-200" },
  { key: "observe", label: "見学", short: "見", chip: "bg-violet-50 text-violet-700 border-violet-200" },
  { key: "official", label: "公欠", short: "公", chip: "bg-slate-100 text-slate-700 border-slate-200" },
];

const presetRemarks = [
  "体操服忘れ",
  "体育館シューズ忘れ",
  "水着忘れ",
  "提出物忘れ",
  "タオル忘れ",
  "筆記用具忘れ",
];

const statusMap = Object.fromEntries(statusOptions.map((item) => [item.key, item]));

const emptyRecord = () => ({
  status: "present",
  time: "",
  remark: "",
  scores: { interest: 0, thinking: 0, skill: 0 },
});

function clampScore(value) {
  return Math.max(-3, Math.min(3, value));
}

function scoreText(value) {
  return value > 0 ? `+${value}` : `${value}`;
}

function ScoreControl({ label, value, onChange }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-2 text-sm font-medium text-slate-600">{label}</div>
      <div className="flex items-center justify-between gap-2">
        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:scale-95"
          onClick={() => onChange(clampScore(value - 1))}
        >
          <Minus className="h-4 w-4" />
        </button>
        <div
          className={`min-w-16 rounded-lg px-4 py-2 text-center text-lg font-semibold ${
            value > 0
              ? "bg-emerald-50 text-emerald-700"
              : value < 0
                ? "bg-rose-50 text-rose-700"
                : "bg-slate-100 text-slate-700"
          }`}
        >
          {scoreText(value)}
        </div>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 active:scale-95"
          onClick={() => onChange(clampScore(value + 1))}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function StudentCard({ student, record, showKana, onClick }) {
  const status = statusMap[record.status];
  const total = record.scores.interest + record.scores.thinking + record.scores.skill;
  const hasTime = Boolean(record.time);
  const hasRemark = Boolean(record.remark);
  const hasDetail = hasTime || hasRemark || total !== 0;

  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-900">{student.name}</div>
          {showKana && <div className="mt-0.5 text-[11px] text-slate-500">{student.kana}</div>}
        </div>
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.chip}`}>
          {status.short}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
        {hasTime && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">{record.time}</span>}
        {hasRemark && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">忘れ物</span>}
        {total !== 0 && (
          <span className={`rounded-full px-2 py-0.5 font-semibold ${total > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
            Σ {scoreText(total)}
          </span>
        )}
        {!hasDetail && <span className="text-slate-400">詳細なし</span>}
      </div>
    </button>
  );
}

function LedgerCell({ record, onCellTap }) {
  const status = statusMap[record.status];
  const hasTime = Boolean(record.time);
  const hasRemark = Boolean(record.remark);
  const total = record.scores.interest + record.scores.thinking + record.scores.skill;
  const hasDetail = hasTime || hasRemark || total !== 0;

  return (
    <button
      onClick={onCellTap}
      className={`flex h-9 w-full flex-col items-start justify-center border-l border-slate-200 px-1 text-left active:scale-[0.99] ${
        hasDetail ? "bg-amber-50/40" : "bg-white"
      }`}
    >
      <div className="text-[10px] font-semibold leading-none text-slate-800">{status.short}</div>
      {hasTime && <div className="mt-0.5 text-[8px] leading-none text-slate-500">{record.time}</div>}
      {!hasTime && hasRemark && <div className="mt-0.5 text-[8px] leading-none text-slate-500">忘</div>}
    </button>
  );
}

export default function AttendanceUiMockup() {
  const NAME_COL = 128;
  const LESSON_COL = 58;
  const [showKana, setShowKana] = useState(false);
  const [screen, setScreen] = useState("lessonList");
  const [selectedLesson, setSelectedLesson] = useState(0);
  const [editingKey, setEditingKey] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [records, setRecords] = useState(() => {
    const data = {};
    students.forEach((student) => {
      lessons.forEach((lesson, lessonIndex) => {
        data[`${student.id}-${lessonIndex}`] = emptyRecord();
      });
    });

    data["2-0"] = {
      status: "late",
      time: "09:12",
      remark: "体育館シューズ忘れ",
      scores: { interest: 1, thinking: 0, skill: -1 },
    };
    data["4-0"] = {
      status: "observe",
      time: "",
      remark: "体操服忘れ",
      scores: { interest: 0, thinking: 1, skill: 0 },
    };
    data["5-0"] = {
      status: "present",
      time: "",
      remark: "体操服忘れ",
      scores: { interest: -1, thinking: 0, skill: -1 },
    };
    data["7-0"] = {
      status: "absent",
      time: "",
      remark: "提出物忘れ",
      scores: { interest: 0, thinking: 0, skill: 0 },
    };
    data["1-3"] = {
      status: "late",
      time: "09:06",
      remark: "タオル忘れ",
      scores: { interest: 0, thinking: 1, skill: 0 },
    };

    return data;
  });

  const selectedLessonInfo = lessons[selectedLesson];

  const filteredStudents = useMemo(() => {
    const keyword = searchText.trim();
    if (!keyword) return students;
    return students.filter((student) => `${student.name}${student.kana}`.includes(keyword));
  }, [searchText]);

  const lessonSummary = useMemo(() => {
    const counts = { present: 0, absent: 0, late: 0, leave: 0, observe: 0, official: 0 };
    students.forEach((student) => {
      const record = records[`${student.id}-${selectedLesson}`] || emptyRecord();
      counts[record.status] += 1;
    });
    return counts;
  }, [records, selectedLesson]);

  const lessonCards = useMemo(() => {
    return lessons.map((lesson, lessonIndex) => {
      let detailCount = 0;
      students.forEach((student) => {
        const record = records[`${student.id}-${lessonIndex}`] || emptyRecord();
        const total = record.scores.interest + record.scores.thinking + record.scores.skill;
        if (record.time || record.remark || total !== 0 || record.status !== "present") detailCount += 1;
      });
      return { ...lesson, lessonIndex, detailCount };
    });
  }, [records]);

  const editingStudent = useMemo(() => {
    if (!editingKey) return null;
    const [studentId] = editingKey.split("-");
    return students.find((student) => String(student.id) === studentId) || null;
  }, [editingKey]);

  const selectedRecord = editingKey ? records[editingKey] : null;

  const updateRecord = (key, updater) => {
    setRecords((prev) => {
      const current = prev[key] || emptyRecord();
      const next = typeof updater === "function" ? updater(current) : updater;
      return { ...prev, [key]: next };
    });
  };

  const openLedgerFromLessonList = (lessonIndex) => {
    setSelectedLesson(lessonIndex);
    setScreen("ledger");
  };

  const openLessonDetail = (lessonIndex) => {
    setSelectedLesson(lessonIndex);
    setScreen("detail");
  };

  const ledgerGridTemplate = `${NAME_COL}px repeat(${lessons.length}, ${LESSON_COL}px)`;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto max-w-md px-2 py-3">
        <div className="rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-slate-500">火1・金4</div>
              <div className="mt-0.5 text-2xl font-bold tracking-tight">2PDF</div>
              <div className="mt-0.5 text-xs text-slate-500">授業一覧から開くスマホ版</div>
            </div>
            <button
              onClick={() => setShowKana((prev) => !prev)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                showKana ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              ふりがな
            </button>
          </div>
        </div>

        {screen === "lessonList" ? (
          <div className="mt-3 rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 text-sm font-semibold text-slate-700">授業一覧</div>
            <div className="space-y-2">
              {lessonCards.map((lesson) => (
                <button
                  key={lesson.date}
                  onClick={() => openLedgerFromLessonList(lesson.lessonIndex)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-left shadow-sm active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-lg font-bold text-slate-900">{lesson.date}</div>
                      <div className="text-xs text-slate-500">{lesson.label}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400">入力あり</div>
                      <div className="text-base font-bold text-slate-800">{lesson.detailCount}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : screen === "ledger" ? (
          <div className="mt-3 rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between gap-2">
              <button
                onClick={() => setScreen("lessonList")}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                授業一覧へ
              </button>
              <div className="text-sm font-semibold text-slate-700">一覧表形式</div>
              <button
                onClick={() => setScreen("detail")}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                その日へ
              </button>
            </div>

            <div className="overflow-auto rounded-xl border border-slate-200 bg-white">
              <div className="min-w-max bg-white">
                <div
                  className="grid border-b border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-600"
                  style={{ gridTemplateColumns: ledgerGridTemplate }}
                >
                  <div className="sticky left-0 z-30 flex items-center border-r border-slate-200 bg-slate-50 px-2 py-2">
                    氏名
                  </div>
                  {lessons.map((lesson, lessonIndex) => (
                    <button
                      key={lesson.date}
                      onClick={() => openLessonDetail(lessonIndex)}
                      className={`border-r border-slate-200 px-0.5 py-1 text-center last:border-r-0 ${selectedLesson === lessonIndex ? "bg-slate-100" : ""}`}
                    >
                      <div className="text-[10px] font-bold leading-tight text-slate-800">{lesson.date}</div>
                    </button>
                  ))}
                </div>

                {students.map((student) => (
                  <div
                    key={student.id}
                    className="grid border-b border-slate-200 last:border-b-0"
                    style={{ gridTemplateColumns: ledgerGridTemplate }}
                  >
                    <div className="sticky left-0 z-20 flex h-9 items-center border-r border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-900">
                      <span className="truncate">{student.name}</span>
                    </div>
                    {lessons.map((lesson, lessonIndex) => {
                      const key = `${student.id}-${lessonIndex}`;
                      const record = records[key] || emptyRecord();
                      return <LedgerCell key={key} record={record} onCellTap={() => setEditingKey(key)} />;
                    })}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 text-[10px] text-slate-500">氏名だけを固定し、行列をできるだけ詰めています。日付タップでその日の画面へ切り替わります。</div>
          </div>
        ) : (
          <>
            <div className="mt-3 rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between gap-2">
                <button
                  onClick={() => setScreen("ledger")}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  一覧表へ
                </button>
                <div className="text-sm font-semibold text-slate-700">その日</div>
                <button
                  onClick={() => setScreen("lessonList")}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  授業一覧へ
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedLesson((prev) => Math.max(0, prev - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
                    disabled={selectedLesson === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-[10px] font-medium text-slate-500">
                      <CalendarDays className="h-3.5 w-3.5" />
                      授業回
                    </div>
                    <div className="mt-0.5 text-lg font-bold text-slate-900">{selectedLessonInfo.date}</div>
                    <div className="text-[11px] text-slate-500">{selectedLessonInfo.label}</div>
                  </div>
                  <button
                    onClick={() => setSelectedLesson((prev) => Math.min(lessons.length - 1, prev + 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
                    disabled={selectedLesson === lessons.length - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {statusOptions.map((status) => (
                  <div key={status.key} className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-center">
                    <div className="text-[10px] text-slate-500">{status.label}</div>
                    <div className="mt-0.5 text-base font-bold text-slate-900">{lessonSummary[status.key]}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="氏名で検索"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="mt-3 space-y-2">
                {filteredStudents.map((student) => {
                  const key = `${student.id}-${selectedLesson}`;
                  const record = records[key] || emptyRecord();
                  return (
                    <StudentCard
                      key={key}
                      student={student}
                      record={record}
                      showKana={showKana}
                      onClick={() => setEditingKey(key)}
                    />
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {editingKey && selectedRecord && editingStudent && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-900/40"
              onClick={() => setEditingKey(null)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className="fixed bottom-0 left-0 right-0 z-50 max-h-[92vh] overflow-y-auto rounded-t-[28px] bg-white shadow-2xl"
            >
              <div className="sticky top-0 rounded-t-[28px] border-b border-slate-200 bg-white px-4 pb-4 pt-3">
                <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-slate-200" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm text-slate-500">{lessons[Number(editingKey.split("-")[1])]?.date}　{lessons[Number(editingKey.split("-")[1])]?.label}</div>
                    <div className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900">
                      <UserRound className="h-5 w-5 text-slate-400" />
                      {editingStudent.name}
                    </div>
                    {showKana && <div className="mt-1 text-sm text-slate-500">{editingStudent.kana}</div>}
                  </div>
                  <button
                    className="rounded-lg border border-slate-200 p-2 text-slate-500"
                    onClick={() => setEditingKey(null)}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-5 p-4 pb-8">
                <section>
                  <div className="mb-2 text-sm font-semibold text-slate-700">出欠状況</div>
                  <div className="grid grid-cols-3 gap-2">
                    {statusOptions.map((option) => {
                      const active = selectedRecord.status === option.key;
                      return (
                        <button
                          key={option.key}
                          onClick={() => updateRecord(editingKey, (current) => ({ ...current, status: option.key }))}
                          className={`rounded-xl border px-3 py-3 text-center text-sm font-semibold transition ${
                            active ? option.chip : "border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section>
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Clock3 className="h-4 w-4" />
                    時刻入力
                  </div>
                  <input
                    type="time"
                    value={selectedRecord.time}
                    onChange={(e) => updateRecord(editingKey, (current) => ({ ...current, time: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-lg outline-none"
                  />
                </section>

                <section>
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <FileText className="h-4 w-4" />
                    忘れ物
                  </div>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {presetRemarks.map((remark) => (
                      <button
                        key={remark}
                        onClick={() =>
                          updateRecord(editingKey, (current) => ({
                            ...current,
                            remark: current.remark === remark ? "" : remark,
                          }))
                        }
                        className={`rounded-full border px-3 py-2 text-sm ${selectedRecord.remark === remark ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-slate-50 text-slate-700"}`}
                      >
                        {remark}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="mb-2 text-sm font-semibold text-slate-700">3観点評価（-3 ～ +3）</div>
                  <div className="space-y-3">
                    <ScoreControl
                      label="関心"
                      value={selectedRecord.scores.interest}
                      onChange={(value) =>
                        updateRecord(editingKey, (current) => ({
                          ...current,
                          scores: { ...current.scores, interest: value },
                        }))
                      }
                    />
                    <ScoreControl
                      label="思考"
                      value={selectedRecord.scores.thinking}
                      onChange={(value) =>
                        updateRecord(editingKey, (current) => ({
                          ...current,
                          scores: { ...current.scores, thinking: value },
                        }))
                      }
                    />
                    <ScoreControl
                      label="技能"
                      value={selectedRecord.scores.skill}
                      onChange={(value) =>
                        updateRecord(editingKey, (current) => ({
                          ...current,
                          scores: { ...current.scores, skill: value },
                        }))
                      }
                    />
                  </div>
                </section>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
