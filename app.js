const ATTEMPTS_KEY = "pariksha_setu_attempts_v1";
const EXTRA_PACK_URLS = [
  "./bank-extra.json",
  "./data/pack-1.json",
  "./data/pack-2.json",
  "./data/pack-3.json"
];

let extraBank = { ssc: [], railway: [], police: [], packs: [] };
let activePreset = null;
let activeQuestions = [];
let currentIdx = 0;
let answers = {};
let reviews = new Set();
let remainingSec = 0;
let timerId = null;
let submitted = false;
let lastResultSummary = "";

const el = (id) => document.getElementById(id);

const FALLBACK_PAPERS = [
  {
    id: "ssc-cgl-2025",
    post: "SSC CGL Tier-1 Full Mock",
    year: "2025",
    questionsCount: 100,
    minutes: 60,
    marksPerQ: 2,
    negative: 0.5,
    syllabus: "Reasoning, General Awareness, Quantitative Aptitude, English",
    sections: ["Reasoning", "General Awareness", "Quantitative Aptitude", "English"]
  },
  {
    id: "rrb-ntpc-2025",
    post: "RRB NTPC CBT-1 Full Mock",
    year: "2025",
    questionsCount: 100,
    minutes: 90,
    marksPerQ: 1,
    negative: 0.33,
    syllabus: "General Awareness, Mathematics, General Intelligence",
    sections: ["General Awareness", "Mathematics", "General Intelligence"]
  },
  {
    id: "police-constable-2025",
    post: "Police Constable Full Mock",
    year: "2025",
    questionsCount: 150,
    minutes: 120,
    marksPerQ: 2,
    negative: 0.5,
    syllabus: "Samanya Gyan, Hindi, Maths, Reasoning",
    sections: ["Samanya Gyan", "Hindi", "Maths", "Reasoning"]
  }
];

function getAttempts() {
  try {
    return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveAttempt(record) {
  const list = [record, ...getAttempts()].slice(0, 12);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
  renderAttemptsBox();
}

function renderAttemptsBox() {
  const box = el("attemptsBox");
  if (!box) return;
  const list = getAttempts();
  if (!list.length) {
    box.innerHTML = `<div class="muted">Abhi tak koi attempt save nahi hua hai.</div>`;
    return;
  }
  box.innerHTML = list
    .map(
      (a) => `
      <div class="history-row">
        <strong>${a.post}</strong> (${a.year}) — <span>${a.marks}/${a.maxMarks} marks</span> | <span class="muted">${a.accuracy}% acc</span>
      </div>`
    )
    .join("");
}

async function loadExtraBank() {
  const merged = { ssc: [], railway: [], police: [], packs: [] };

  for (const url of EXTRA_PACK_URLS) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) continue;
      const data = await res.json();

      if (Array.isArray(data)) {
        merged.packs.push(...data);
      } else if (data && typeof data === "object") {
        if (Array.isArray(data.ssc)) merged.ssc.push(...data.ssc);
        if (Array.isArray(data.railway)) merged.railway.push(...data.railway);
        if (Array.isArray(data.police)) merged.police.push(...data.police);
        if (Array.isArray(data.questions)) merged.packs.push(...data.questions);
        if (Array.isArray(data.packs)) merged.packs.push(...data.packs);
      }
    } catch {
      // missing optional pack is ignored
    }
  }

  extraBank = merged;
}

function getPresets() {
  if (typeof PAPER_PRESETS !== "undefined" && Array.isArray(PAPER_PRESETS) && PAPER_PRESETS.length) {
    return PAPER_PRESETS;
  }
  return FALLBACK_PAPERS;
}

function renderExamInfo() {
  const preset = getPresets().find((p) => p.id === el("examSelect").value);
  if (!preset) {
    el("examInfoBox").innerHTML = "Koi exam select nahi hai.";
    return;
  }
  const maxMarks = preset.questionsCount * preset.marksPerQ;
  el("examInfoBox").innerHTML = `
    <div><strong>Post:</strong> ${preset.post} (${preset.year})</div>
    <div><strong>Questions:</strong> ${preset.questionsCount} | <strong>Max Marks:</strong> ${maxMarks}</div>
    <div><strong>Total Time:</strong> ${preset.minutes} min | <strong>Negative:</strong> -${preset.negative}</div>
    <div><strong>Syllabus:</strong> ${preset.syllabus}</div>
  `;
}

function populateSelect() {
  const q = (el("searchPost")?.value || "").trim().toLowerCase();
  const yr = el("yearFilter")?.value || "all";
  const allPresets = getPresets();

  let filtered = allPresets.filter((p) => {
    const matchText = !q || p.post.toLowerCase().includes(q) || String(p.year).includes(q);
    const matchYear = yr === "all" || String(p.year) === String(yr);
    return matchText && matchYear;
  });

  if (!filtered.length && allPresets.length && !q) {
    filtered = allPresets;
  }

  const sel = el("examSelect");
  sel.innerHTML = filtered.length
    ? filtered.map((p) => `<option value="${p.id}">${p.post} (${p.year})</option>`).join("")
    : `<option value="">Koi matching paper nahi mila</option>`;
  renderExamInfo();
}

function formatTime(sec) {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = String(Math.floor((safe % 3600) / 60)).padStart(2, "0");
  const s = String(safe % 60).padStart(2, "0");
  return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
}

function startTimer() {
  clearInterval(timerId);
  el("timerBox").textContent = `Total ${formatTime(remainingSec)}`;
  timerId = setInterval(() => {
    remainingSec -= 1;
    el("timerBox").textContent = `Total ${formatTime(remainingSec)}`;
    if (remainingSec <= 0) {
      clearInterval(timerId);
      submitTest(true);
    }
  }, 1000);
}

function startTest() {
  const preset = getPresets().find((p) => p.id === el("examSelect").value);
  if (!preset) return;

  activePreset = preset;
  activeQuestions =
    typeof createUniquePaperQuestions === "function"
      ? createUniquePaperQuestions(preset, extraBank)
      : [];

  currentIdx = 0;
  answers = {};
  reviews = new Set();
  submitted = false;
  remainingSec = (preset.minutes || 60) * 60;

  el("badgePost").textContent = `${preset.year} | +${preset.marksPerQ} / -${preset.negative}`;
  el("examTitle").textContent = preset.post;
  el("resultBox").classList.add("hidden");
  ["btnSubmit", "btnPrev", "btnClearAns", "btnReview", "btnNext"].forEach((id) => {
    if (el(id)) el(id).disabled = false;
  });

  startTimer();
  renderAll();
}

function renderPalette() {
  el("qPalette").innerHTML = activeQuestions
    .map((_, i) => {
      const cls = [
        "q-chip",
        i === currentIdx ? "active" : "",
        answers[i] !== undefined ? "answered" : "",
        reviews.has(i) ? "review" : ""
      ].join(" ");
      return `<button type="button" class="${cls}" data-idx="${i}">${i + 1}</button>`;
    })
    .join("");

  el("qPalette").querySelectorAll(".q-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentIdx = Number(btn.dataset.idx);
      renderAll();
    });
  });
}

function renderQuestion() {
  const item = activeQuestions[currentIdx];
  if (!item) return;
  el("progressText").textContent = `Question ${currentIdx + 1} / ${activeQuestions.length}`;

  el("questionBox").innerHTML = `
    <div class="q-meta">Section: <strong>${item.section || "General"}</strong></div>
    <div class="q-text">Q${currentIdx + 1}. ${item.q}</div>
    <div class="options">
      ${item.options
        .map(
          (opt, i) => `
          <label class="opt">
            <input type="radio" name="opt" value="${i}" ${answers[currentIdx] === i ? "checked" : ""} ${submitted ? "disabled" : ""} />
            <span>${opt}</span>
          </label>`
        )
        .join("")}
    </div>
  `;

  el("questionBox").querySelectorAll('input[name="opt"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      answers[currentIdx] = Number(radio.value);
      renderPalette();
    });
  });
}

function renderAll() {
  renderPalette();
  renderQuestion();
}

function renderExtraControls() {
  const box = el("extraControlsBox");
  if (!box) return;
  box.innerHTML = `
    <button id="btnCopyScore" type="button" class="btn">Copy Score</button>
    <button id="btnPrintResult" type="button" class="btn">Print / Save PDF</button>
    <button id="btnClearHistory" type="button" class="btn warn">Clear History</button>
  `;

  el("btnCopyScore")?.addEventListener("click", async () => {
    const text = lastResultSummary || "Pariksha Setu — Abhi koi test submit nahi hua hai.";
    try {
      await navigator.clipboard.writeText(text);
      alert("Score copy ho gaya!");
    } catch {
      alert(text);
    }
  });

  el("btnPrintResult")?.addEventListener("click", () => {
    window.print();
  });

  el("btnClearHistory")?.addEventListener("click", () => {
    try {
      localStorage.removeItem(ATTEMPTS_KEY);
    } catch {
      // ignore
    }
    renderAttemptsBox();
  });
}

function submitTest(autoSubmitted = false) {
  if (!activePreset || submitted) return;
  submitted = true;
  clearInterval(timerId);
  el("btnSubmit").disabled = true;

  const pos = Number(activePreset.marksPerQ) || 1;
  const neg = Number(activePreset.negative) || 0;

  let correct = 0;
  let wrong = 0;
  let rawMarks = 0;
  const sectionStats = {};

  const details = activeQuestions.map((item, i) => {
    const sec = item.section || "General";
    if (!sectionStats[sec]) sectionStats[sec] = { correct: 0, wrong: 0, marks: 0 };

    const picked = answers[i];
    if (picked === undefined) {
      return { i, status: "Unattempted", cls: "muted", item, picked };
    }
    if (picked === item.ans) {
      correct += 1;
      rawMarks += pos;
      sectionStats[sec].correct += 1;
      sectionStats[sec].marks += pos;
      return { i, status: `Correct (+${pos})`, cls: "ok", item, picked };
    }
    wrong += 1;
    rawMarks -= neg;
    sectionStats[sec].wrong += 1;
    sectionStats[sec].marks -= neg;
    return { i, status: `Wrong (-${neg})`, cls: "err", item, picked };
  });

  const totalQ = activeQuestions.length;
  const maxMarks = totalQ * pos;
  const finalMarks = Number(rawMarks.toFixed(2));
  const attempted = correct + wrong;
  const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;

  lastResultSummary = `${activePreset.post} (${activePreset.year}) — ${finalMarks}/${maxMarks} marks | ${accuracy}% accuracy | Sahi: ${correct}, Galat: ${wrong}`;

  const secHtml = Object.entries(sectionStats)
    .map(
      ([name, st]) =>
        `<span class="sec-pill">${name}: <strong>${Number(st.marks.toFixed(2))}</strong> (${st.correct} sahi, ${st.wrong} galat)</span>`
    )
    .join(" ");

  el("resultBox").classList.remove("hidden");
  el("resultBox").innerHTML = `
    <h3>Marks: ${finalMarks} / ${maxMarks} (${accuracy}% Accuracy)</h3>
    <p class="muted">${autoSubmitted ? "Time khatam hone par auto-submit hua. " : ""}Sahi: ${correct} | Galat: ${wrong} | Unattempted: ${totalQ - attempted}</p>
    <div class="sec-summary">${secHtml}</div>
    ${details
      .slice(0, 30)
      .map(
        (d) => `
        <div class="review-item">
          <div><strong>Q${d.i + 1}.</strong> ${d.item.q} — <span class="${d.cls}">${d.status}</span></div>
          <div>Sahi jawab: <strong>${d.item.options[d.item.ans]}</strong></div>
          <div class="muted">${d.item.exp || ""}</div>
        </div>`
      )
      .join("")}
    ${totalQ > 30 ? `<p class="muted review-item">Performance fast rakhne ke liye first 30 questions ka detailed review dikhaya gaya hai.</p>` : ""}
  `;

  saveAttempt({
    post: activePreset.post,
    year: activePreset.year,
    marks: finalMarks,
    maxMarks,
    accuracy
  });
  renderQuestion();
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadExtraBank();
  if (el("yearFilter")) el("yearFilter").value = "all";
  populateSelect();
  renderAttemptsBox();
  renderExtraControls();

  el("searchPost")?.addEventListener("input", populateSelect);
  el("yearFilter")?.addEventListener("change", populateSelect);
  el("examSelect")?.addEventListener("change", renderExamInfo);
  el("btnStart")?.addEventListener("click", startTest);
  el("btnSubmit")?.addEventListener("click", () => submitTest(false));

  el("btnPrev")?.addEventListener("click", () => {
    currentIdx = Math.max(0, currentIdx - 1);
    renderAll();
  });
  el("btnNext")?.addEventListener("click", () => {
    currentIdx = Math.min(activeQuestions.length - 1, currentIdx + 1);
    renderAll();
  });
  el("btnClearAns")?.addEventListener("click", () => {
    if (submitted) return;
    delete answers[currentIdx];
    renderAll();
  });
  el("btnReview")?.addEventListener("click", () => {
    if (reviews.has(currentIdx)) reviews.delete(currentIdx);
    else reviews.add(currentIdx);
    renderPalette();
  });
});
