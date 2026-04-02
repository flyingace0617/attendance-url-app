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
  { key: "present", label: "出席", short: "出" },
  { key: "absent", label: "欠席", short: "欠" },
  { key: "late", label: "遅刻", short: "遅" },
  { key: "leave", label: "早退", short: "早" },
  { key: "observe", label: "見学", short: "見" },
  { key: "official", label: "公欠", short: "公" },
];
const statusMap = Object.fromEntries(statusOptions.map(s => [s.key, s]));
const presetRemarks = ["体操服忘れ", "体育館シューズ忘れ", "水着忘れ", "提出物忘れ", "タオル忘れ", "筆記用具忘れ"];

const state = {
  showKana: false,
  screen: "lessonList",
  selectedLesson: 0,
  editingKey: null,
  searchText: "",
  records: {},
};

function emptyRecord() {
  return { status: "present", time: "", remark: "", scores: { interest: 0, thinking: 0, skill: 0 } };
}
function clampScore(value) {
  return Math.max(-3, Math.min(3, value));
}
function scoreText(value) {
  return value > 0 ? `+${value}` : `${value}`;
}
function keyFor(studentId, lessonIndex) {
  return `${studentId}-${lessonIndex}`;
}
function getRecord(studentId, lessonIndex) {
  return state.records[keyFor(studentId, lessonIndex)] || emptyRecord();
}
function setRecord(studentId, lessonIndex, next) {
  state.records[keyFor(studentId, lessonIndex)] = next;
}
function seedData() {
  students.forEach(student => {
    lessons.forEach((_, lessonIndex) => setRecord(student.id, lessonIndex, emptyRecord()));
  });
  setRecord(2, 0, { status: "late", time: "09:12", remark: "体育館シューズ忘れ", scores: { interest: 1, thinking: 0, skill: -1 } });
  setRecord(4, 0, { status: "observe", time: "", remark: "体操服忘れ", scores: { interest: 0, thinking: 1, skill: 0 } });
  setRecord(5, 0, { status: "present", time: "", remark: "体操服忘れ", scores: { interest: -1, thinking: 0, skill: -1 } });
  setRecord(7, 0, { status: "absent", time: "", remark: "提出物忘れ", scores: { interest: 0, thinking: 0, skill: 0 } });
  setRecord(1, 3, { status: "late", time: "09:06", remark: "タオル忘れ", scores: { interest: 0, thinking: 1, skill: 0 } });
}
seedData();

const screenRoot = document.getElementById("screenRoot");
const kanaToggle = document.getElementById("kanaToggle");
const overlay = document.getElementById("overlay");
const sheet = document.getElementById("sheet");
const sheetClose = document.getElementById("sheetClose");
const sheetLesson = document.getElementById("sheetLesson");
const sheetStudent = document.getElementById("sheetStudent");
const sheetKana = document.getElementById("sheetKana");
const statusGrid = document.getElementById("statusGrid");
const timeInput = document.getElementById("timeInput");
const remarkChips = document.getElementById("remarkChips");
const scoreControls = document.getElementById("scoreControls");

kanaToggle.addEventListener("click", () => {
  state.showKana = !state.showKana;
  render();
});
sheetClose.addEventListener("click", closeSheet);
overlay.addEventListener("click", closeSheet);
timeInput.addEventListener("input", e => {
  const ctx = getEditingContext();
  if (!ctx) return;
  const record = structuredClone(getRecord(ctx.student.id, ctx.lessonIndex));
  record.time = e.target.value;
  setRecord(ctx.student.id, ctx.lessonIndex, record);
  render();
  openSheet();
});

function getEditingContext() {
  if (!state.editingKey) return null;
  const [studentId, lessonIndex] = state.editingKey.split("-").map(Number);
  return {
    student: students.find(s => s.id === studentId),
    lessonIndex,
    lesson: lessons[lessonIndex],
  };
}

function openSheetFor(studentId, lessonIndex) {
  state.editingKey = keyFor(studentId, lessonIndex);
  openSheet();
}
function openSheet() {
  const ctx = getEditingContext();
  if (!ctx) return;
  const record = getRecord(ctx.student.id, ctx.lessonIndex);
  sheetLesson.textContent = `${ctx.lesson.date}　${ctx.lesson.label}`;
  sheetStudent.textContent = ctx.student.name;
  sheetKana.textContent = state.showKana ? ctx.student.kana : "";
  timeInput.value = record.time || "";

  statusGrid.innerHTML = "";
  statusOptions.forEach(option => {
    const btn = document.createElement("button");
    btn.className = `status-btn ${record.status === option.key ? `active ${option.key}` : ""}`;
    btn.textContent = option.label;
    btn.onclick = () => {
      const next = structuredClone(getRecord(ctx.student.id, ctx.lessonIndex));
      next.status = option.key;
      setRecord(ctx.student.id, ctx.lessonIndex, next);
      openSheet();
      render();
    };
    statusGrid.appendChild(btn);
  });

  remarkChips.innerHTML = "";
  presetRemarks.forEach(remark => {
    const btn = document.createElement("button");
    btn.className = `chip-btn ${record.remark === remark ? "active" : ""}`;
    btn.textContent = remark;
    btn.onclick = () => {
      const next = structuredClone(getRecord(ctx.student.id, ctx.lessonIndex));
      next.remark = next.remark === remark ? "" : remark;
      setRecord(ctx.student.id, ctx.lessonIndex, next);
      openSheet();
      render();
    };
    remarkChips.appendChild(btn);
  });

  scoreControls.innerHTML = "";
  [
    ["interest", "関心"],
    ["thinking", "思考"],
    ["skill", "技能"],
  ].forEach(([key, label]) => {
    const value = record.scores[key];
    const wrap = document.createElement("div");
    wrap.className = "card";
    wrap.style.marginTop = "0";
    wrap.style.padding = "10px 12px";
    wrap.innerHTML = `
      <div class="section-title" style="margin-bottom:8px; font-size:14px;">${label}</div>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
        <button class="icon-btn minus-btn">−</button>
        <div style="min-width:64px; text-align:center; font-size:18px; font-weight:700; background:#f8fafc; border-radius:10px; padding:10px 12px;">${scoreText(value)}</div>
        <button class="icon-btn plus-btn">＋</button>
      </div>
    `;
    wrap.querySelector(".minus-btn").onclick = () => {
      const next = structuredClone(getRecord(ctx.student.id, ctx.lessonIndex));
      next.scores[key] = clampScore(next.scores[key] - 1);
      setRecord(ctx.student.id, ctx.lessonIndex, next);
      openSheet();
      render();
    };
    wrap.querySelector(".plus-btn").onclick = () => {
      const next = structuredClone(getRecord(ctx.student.id, ctx.lessonIndex));
      next.scores[key] = clampScore(next.scores[key] + 1);
      setRecord(ctx.student.id, ctx.lessonIndex, next);
      openSheet();
      render();
    };
    scoreControls.appendChild(wrap);
  });

  overlay.classList.remove("hidden");
  sheet.classList.remove("hidden");
}
function closeSheet() {
  overlay.classList.add("hidden");
  sheet.classList.add("hidden");
}

function renderLessonList() {
  const lessonCards = lessons.map((lesson, lessonIndex) => {
    let detailCount = 0;
    students.forEach(student => {
      const record = getRecord(student.id, lessonIndex);
      const total = record.scores.interest + record.scores.thinking + record.scores.skill;
      if (record.time || record.remark || total !== 0 || record.status !== "present") detailCount += 1;
    });
    return `
      <button class="lesson-item" data-open-ledger="${lessonIndex}">
        <div class="lesson-row">
          <div>
            <div class="lesson-date">${lesson.date}</div>
            <div class="lesson-label">${lesson.label}</div>
          </div>
          <div style="text-align:right;">
            <div class="badge-count-label">入力あり</div>
            <div class="badge-count-value">${detailCount}</div>
          </div>
        </div>
      </button>
    `;
  }).join("");

  screenRoot.innerHTML = `
    <section class="card">
      <div class="header-center" style="margin-bottom:8px;">授業一覧</div>
      <div class="list">${lessonCards}</div>
    </section>
  `;

  screenRoot.querySelectorAll("[data-open-ledger]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.selectedLesson = Number(btn.dataset.openLedger);
      state.screen = "ledger";
      render();
    });
  });
}

function renderLedger() {
  const headerCells = lessons.map((lesson, lessonIndex) => `
    <button class="head-cell ${state.selectedLesson === lessonIndex ? 'is-selected' : ''}" data-open-detail="${lessonIndex}">
      <span>${lesson.date}</span>
    </button>
  `).join("");

  const rows = students.map(student => {
    const nameCell = `
      <div class="name-cell">
        <div class="name-text">${student.name}${state.showKana ? `<span class="kana-text">${student.kana}</span>` : ""}</div>
      </div>
    `;
    const lessonCells = lessons.map((_, lessonIndex) => {
      const record = getRecord(student.id, lessonIndex);
      const hasTime = Boolean(record.time);
      const hasRemark = Boolean(record.remark);
      const total = record.scores.interest + record.scores.thinking + record.scores.skill;
      const hasDetail = hasTime || hasRemark || total !== 0;
      return `
        <button class="ledger-cell ${hasDetail ? 'has-detail' : ''}" data-edit-cell="${student.id}-${lessonIndex}">
          <div class="ledger-status">${statusMap[record.status].short}</div>
          ${hasTime ? `<div class="ledger-sub">${record.time}</div>` : hasRemark ? `<div class="ledger-sub">忘</div>` : ''}
        </button>
      `;
    }).join("");
    return `<div class="ledger-grid">${nameCell}${lessonCells}</div>`;
  }).join("");

  screenRoot.innerHTML = `
    <section class="card">
      <div class="header-row">
        <button class="btn small" id="backLessonList">授業一覧へ</button>
        <div class="header-center">一覧表形式</div>
        <button class="btn small" id="toDetail">その日へ</button>
      </div>
      <div class="ledger-wrap">
        <div class="ledger-table">
          <div class="ledger-grid ledger-head">
            <div class="head-name">氏名</div>
            ${headerCells}
          </div>
          ${rows}
        </div>
      </div>
      <div class="helper">氏名だけ固定。日付タップでその日の画面へ切替。</div>
    </section>
  `;

  document.getElementById("backLessonList").onclick = () => { state.screen = "lessonList"; render(); };
  document.getElementById("toDetail").onclick = () => { state.screen = "detail"; render(); };
  screenRoot.querySelectorAll("[data-open-detail]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.selectedLesson = Number(btn.dataset.openDetail);
      state.screen = "detail";
      render();
    });
  });
  screenRoot.querySelectorAll("[data-edit-cell]").forEach(btn => {
    btn.addEventListener("click", () => {
      const [studentId, lessonIndex] = btn.dataset.editCell.split("-").map(Number);
      openSheetFor(studentId, lessonIndex);
    });
  });
}

function renderDetail() {
  const selectedLesson = lessons[state.selectedLesson];
  const counts = { present: 0, absent: 0, late: 0, leave: 0, observe: 0, official: 0 };
  students.forEach(student => counts[getRecord(student.id, state.selectedLesson).status]++);

  const filtered = students.filter(student => {
    const kw = state.searchText.trim();
    if (!kw) return true;
    return `${student.name}${student.kana}`.includes(kw);
  });

  const studentCards = filtered.map(student => {
    const record = getRecord(student.id, state.selectedLesson);
    const status = statusMap[record.status];
    const total = record.scores.interest + record.scores.thinking + record.scores.skill;
    const chips = [];
    if (record.time) chips.push(`<span class="meta-chip">${record.time}</span>`);
    if (record.remark) chips.push(`<span class="meta-chip">忘れ物</span>`);
    if (total !== 0) chips.push(`<span class="meta-chip ${total > 0 ? 'pos' : 'neg'}">Σ ${scoreText(total)}</span>`);
    if (!chips.length) chips.push(`<span class="inline-note">詳細なし</span>`);
    return `
      <button class="student-card" data-open-student="${student.id}">
        <div class="student-top">
          <div>
            <div class="student-name">${student.name}</div>
            ${state.showKana ? `<div class="student-kana">${student.kana}</div>` : ''}
          </div>
          <span class="status-pill">${status.short}</span>
        </div>
        <div class="meta-row">${chips.join("")}</div>
      </button>
    `;
  }).join("");

  screenRoot.innerHTML = `
    <section class="card">
      <div class="header-row">
        <button class="btn small" id="backLedger">一覧表へ</button>
        <div class="header-center">その日</div>
        <button class="btn small" id="backLessonList2">授業一覧へ</button>
      </div>
      <div class="card" style="margin-top:0; background:var(--soft); box-shadow:none; border-radius:14px; padding:10px;">
        <div class="nav-row">
          <button class="nav-btn" id="prevLesson" ${state.selectedLesson === 0 ? 'disabled' : ''}>‹</button>
          <div class="center-block">
            <div class="tiny muted">授業回</div>
            <div class="center-date">${selectedLesson.date}</div>
            <div class="center-label">${selectedLesson.label}</div>
          </div>
          <button class="nav-btn" id="nextLesson" ${state.selectedLesson === lessons.length - 1 ? 'disabled' : ''}>›</button>
        </div>
      </div>
      <div class="summary-grid">
        ${statusOptions.map(s => `<div class="summary-card"><div class="label">${s.label}</div><div class="value">${counts[s.key]}</div></div>`).join("")}
      </div>
    </section>
    <section class="card">
      <div class="search"><span>🔍</span><input id="searchInput" placeholder="氏名で検索" value="${state.searchText}"></div>
      <div class="student-list">${studentCards}</div>
    </section>
  `;

  document.getElementById("backLedger").onclick = () => { state.screen = "ledger"; render(); };
  document.getElementById("backLessonList2").onclick = () => { state.screen = "lessonList"; render(); };
  document.getElementById("prevLesson").onclick = () => { if (state.selectedLesson > 0) { state.selectedLesson--; render(); } };
  document.getElementById("nextLesson").onclick = () => { if (state.selectedLesson < lessons.length - 1) { state.selectedLesson++; render(); } };
  document.getElementById("searchInput").oninput = e => { state.searchText = e.target.value; render(); };
  screenRoot.querySelectorAll("[data-open-student]").forEach(btn => {
    btn.addEventListener("click", () => openSheetFor(Number(btn.dataset.openStudent), state.selectedLesson));
  });
}

function render() {
  kanaToggle.classList.toggle("active", state.showKana);
  if (state.screen === "lessonList") renderLessonList();
  else if (state.screen === "ledger") renderLedger();
  else renderDetail();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

render();
