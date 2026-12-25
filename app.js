const MOCK_PAPERS = [
  {
    id: "ssc-cgl-2025",
    post: "SSC CGL Tier-1",
    year: "2025",
    minutes: 5,
    negative: 0.5,
    syllabus: "GA, Quant, Reasoning, English",
    questions: [
      { q: "Article 21 kis adhikar se juda hai?", options: ["Equality", "Life & Personal Liberty", "Property", "Vote"], ans: 1, exp: "Article 21 jeevan aur vyaktigat swatantrata ka adhikar deta hai." },
      { q: "Ek item ka MRP Rs 500 hai aur 20% discount hai. Final price kya hoga?", options: ["Rs 350", "Rs 400", "Rs 420", "Rs 450"], ans: 1, exp: "500 ka 20% = 100; 500 - 100 = Rs 400." },
      { q: "Census kis ministry ke antargat aata hai?", options: ["Finance", "Home Affairs", "Education", "Law"], ans: 1, exp: "Office of the Registrar General & Census Home Affairs ke under hai." }
    ]
  },
  {
    id: "rrb-ntpc-2024",
    post: "RRB NTPC CBT-1",
    year: "2024",
    minutes: 5,
    negative: 0.33,
    syllabus: "GK, Maths, General Intelligence",
    questions: [
      { q: "Vande Bharat Express ka design kisne banaya?", options: ["ICF Chennai", "DLW Varanasi", "RCF Kapurthala", "BEML"], ans: 0, exp: "Integral Coach Factory (ICF), Chennai ne Train-18/Vande Bharat develop kiya." },
      { q: "Simple interest: Principal Rs 2000, Rate 5%, Time 2 saal. SI kitna hoga?", options: ["Rs 100", "Rs 150", "Rs 200", "Rs 250"], ans: 2, exp: "SI = (2000 * 5 * 2) / 100 = Rs 200." },
      { q: "SI unit of electric current kya hai?", options: ["Volt", "Ohm", "Ampere", "Watt"], ans: 2, exp: "Electric current ki SI unit Ampere hai." }
    ]
  },
  {
    id: "police-constable-2022",
    post: "State Police Constable",
    year: "2022",
    minutes: 5,
    negative: 0.25,
    syllabus: "Samanya Gyan, Maths, Reasoning, Hindi",
    questions: [
      { q: "Satyameva Jayate kis script mein likha hai?", options: ["Brahmi", "Devanagari", "Kharosthi", "Gupta"], ans: 1, exp: "Official emblem mein Satyameva Jayate Devanagari mein likha hota hai." },
      { q: "Average of 10, 20, 30, 40, 50 kya hai?", options: ["25", "30", "35", "40"], ans: 1, exp: "Sum 150 / 5 = 30." },
      { q: "CPU ka full form kya hai?", options: ["Central Process Unit", "Central Processing Unit", "Control Program Unit", "Core Power Unit"], ans: 1, exp: "CPU ka full form Central Processing Unit hai." }
    ]
  }
];

let papers = [...MOCK_PAPERS];
let activePaper = null;
let currentIdx = 0;
let answers = {};
let reviews = new Set();
let remainingSec = 0;
let timerId = null;
let submitted = false;

const el = (id) => document.getElementById(id);

function renderExamInfo() {
  const paper = papers.find((p) => p.id === el("examSelect").value);
  if (!paper) {
    el("examInfoBox").innerHTML = "Koi exam select nahi hai.";
    return;
  }
  el("examInfoBox").innerHTML = `
    <div><strong>Post:</strong> ${paper.post} (${paper.year})</div>
    <div><strong>Questions:</strong> ${paper.questions.length} | <strong>Time:</strong> ${paper.minutes} min</div>
    <div><strong>Negative Marking:</strong> -${paper.negative} / wrong</div>
    <div><strong>Syllabus:</strong> ${paper.syllabus || "General Mock"}</div>
  `;
}

function populateSelect() {
  const q = el("searchPost").value.trim().toLowerCase();
  const yr = el("yearFilter").value;
  const filtered = papers.filter((p) => {
    const matchText = !q || p.post.toLowerCase().includes(q) || p.year.includes(q);
    const matchYear = yr === "all" || p.year === yr;
    return matchText && matchYear;
  });

  const sel = el("examSelect");
  sel.innerHTML = filtered.length
    ? filtered.map((p) => `<option value="${p.id}">${p.post} (${p.year})</option>`).join("")
    : `<option value="">Koi matching paper nahi mila</option>`;
  renderExamInfo();
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function startTimer() {
  clearInterval(timerId);
  el("timerBox").textContent = formatTime(remainingSec);
  timerId = setInterval(() => {
    remainingSec -= 1;
    el("timerBox").textContent = formatTime(Math.max(0, remainingSec));
    if (remainingSec <= 0) {
      clearInterval(timerId);
      submitTest();
    }
  }, 1000);
}

function startTest() {
  const paper = papers.find((p) => p.id === el("examSelect").value);
  if (!paper) return;

  activePaper = paper;
  currentIdx = 0;
  answers = {};
  reviews = new Set();
  submitted = false;
  remainingSec = (paper.minutes || 5) * 60;

  el("badgePost").textContent = `${paper.year} | Neg -${paper.negative}`;
  el("examTitle").textContent = paper.post;
  el("resultBox").classList.add("hidden");
  ["btnSubmit", "btnPrev", "btnClearAns", "btnReview", "btnNext"].forEach((id) => {
    el(id).disabled = false;
  });

  startTimer();
  renderAll();
}

function renderPalette() {
  if (!activePaper) return;
  el("qPalette").innerHTML = activePaper.questions
    .map((_, i) => {
      const cls = [
        "q-chip",
        i === currentIdx ? "active" : "",
        answers[i] !== undefined ? "answered" : "",
        reviews.has(i) ? "review" : ""
      ].join(" ");
      return `<button class="${cls}" data-idx="${i}">${i + 1}</button>`;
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
  if (!activePaper) return;
  const item = activePaper.questions[currentIdx];
  el("progressText").textContent = `Question ${currentIdx + 1} / ${activePaper.questions.length}`;

  el("questionBox").innerHTML = `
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

function submitTest() {
  if (!activePaper || submitted) return;
  submitted = true;
  clearInterval(timerId);
  el("btnSubmit").disabled = true;

  let correct = 0;
  let wrong = 0;
  const neg = Number(activePaper.negative) || 0;

  const details = activePaper.questions.map((item, i) => {
    const picked = answers[i];
    if (picked === undefined) return { i, status: "Unattempted", cls: "muted", item, picked };
    if (picked === item.ans) {
      correct += 1;
      return { i, status: "Correct (+1)", cls: "ok", item, picked };
    }
    wrong += 1;
    return { i, status: `Wrong (-${neg})`, cls: "err", item, picked };
  });

  const total = activePaper.questions.length;
  const score = Math.max(0, Number((correct - wrong * neg).toFixed(2)));
  const accuracy = (correct + wrong) ? Math.round((correct / (correct + wrong)) * 100) : 0;

  el("resultBox").classList.remove("hidden");
  el("resultBox").innerHTML = `
    <h3>Score: ${score} / ${total} (${accuracy}% Accuracy)</h3>
    <p class="muted">Sahi: ${correct} | Galat: ${wrong} | Unattempted: ${total - correct - wrong}</p>
    ${details
      .map(
        (d) => `
        <div class="review-item">
          <div><strong>Q${d.i + 1}.</strong> ${d.item.q} - <span class="${d.cls}">${d.status}</span></div>
          <div>Sahi jawab: <strong>${d.item.options[d.item.ans]}</strong></div>
          <div class="muted">${d.item.exp || ""}</div>
        </div>`
      )
      .join("")}
  `;
  renderQuestion();
}

function loadCustomPaper() {
  try {
    const parsed = JSON.parse(el("customJson").value.trim());
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    let added = 0;
    arr.forEach((p, idx) => {
      if (p && p.post && Array.isArray(p.questions) && p.questions.length) {
        papers.unshift({
          id: p.id || `custom-${Date.now()}-${idx}`,
          post: String(p.post),
          year: String(p.year || "2025"),
          minutes: Number(p.minutes) || 5,
          negative: Number(p.negative) || 0,
          syllabus: String(p.syllabus || "Custom Paper"),
          questions: p.questions
        });
        added += 1;
      }
    });
    if (!added) throw new Error("Invalid");
    populateSelect();
    alert(`${added} custom paper load ho gaya. Ab Start Mock Test dabao.`);
  } catch {
    alert("JSON format check karo: post, year aur questions array zaroori hai.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  populateSelect();
  el("searchPost").addEventListener("input", populateSelect);
  el("yearFilter").addEventListener("change", populateSelect);
  el("examSelect").addEventListener("change", renderExamInfo);
  el("btnStart").addEventListener("click", startTest);
  el("btnSubmit").addEventListener("click", submitTest);
  el("btnLoadCustom").addEventListener("click", loadCustomPaper);

  el("btnPrev").addEventListener("click", () => {
    if (!activePaper) return;
    currentIdx = Math.max(0, currentIdx - 1);
    renderAll();
  });

  el("btnNext").addEventListener("click", () => {
    if (!activePaper) return;
    currentIdx = Math.min(activePaper.questions.length - 1, currentIdx + 1);
    renderAll();
  });

  el("btnClearAns").addEventListener("click", () => {
    if (!activePaper || submitted) return;
    delete answers[currentIdx];
    renderAll();
  });

  el("btnReview").addEventListener("click", () => {
    if (!activePaper) return;
    if (reviews.has(currentIdx)) reviews.delete(currentIdx);
    else reviews.add(currentIdx);
    renderPalette();
  });
});
