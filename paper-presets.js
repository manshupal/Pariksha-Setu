// Har exam ka real-style blueprint: questions, duration (minutes), marks per question & negative marking
const PAPER_PRESETS = [
  {
    id: "ssc-cgl-t1",
    post: "SSC CGL Tier-1 Full Mock",
    year: "2026",
    questionsCount: 100,
    minutes: 60,
    marksPerQ: 2,
    negative: 0.5,
    syllabus: "Reasoning, GA, Quant, English",
    sections: ["Reasoning", "General Awareness", "Quantitative Aptitude", "English"]
  },
  {
    id: "rrb-ntpc-cbt1",
    post: "RRB NTPC CBT-1 Full Mock",
    year: "2026",
    questionsCount: 100,
    minutes: 90,
    marksPerQ: 1,
    negative: 0.33,
    syllabus: "General Awareness, Maths, Reasoning",
    sections: ["General Awareness", "Mathematics", "General Intelligence"]
  },
  {
    id: "police-constable-full",
    post: "Police Constable Full Mock",
    year: "2025",
    questionsCount: 150,
    minutes: 120,
    marksPerQ: 2,
    negative: 0.5,
    syllabus: "GK, Hindi, Maths, Reasoning",
    sections: ["Samanya Gyan", "Hindi", "Maths", "Reasoning"]
  }
];

function createUniquePaperQuestions(preset, extraBank = {}) {
  const sections = preset.sections || ["General"];
  const target = Number(preset.questionsCount) || 50;
  const seenKey = `pariksha_seen_${preset.id}`;

  let seenIds = new Set();
  try {
    seenIds = new Set(JSON.parse(localStorage.getItem(seenKey) || "[]"));
  } catch {
    seenIds = new Set();
  }

  const combined = [
    ...(Array.isArray(extraBank.ssc) ? extraBank.ssc : []),
    ...(Array.isArray(extraBank.railway) ? extraBank.railway : []),
    ...(Array.isArray(extraBank.police) ? extraBank.police : [])
  ];

  const pool = [];
  combined.forEach((item, idx) => {
    pool.push({
      id: item.id || `bank-${idx}`,
      section: sections[idx % sections.length],
      q: item.q,
      options: item.options,
      ans: item.ans,
      exp: item.exp || ""
    });
  });

  // Har user/attempt ke liye unique numerical & reasoning items generate karein
  let n = 1;
  while (pool.length < target * 3) {
    const sec = sections[n % sections.length];
    const mode = n % 3;

    if (mode === 1) {
      const cp = ((n * 37) % 800) + 200;
      const profitPct = ((n * 7) % 25) + 5;
      const sp = Math.round(cp + (cp * profitPct) / 100);
      pool.push({
        id: `${preset.id}-p-${n}`,
        section: sec,
        q: `[Unique #${n}] Ek वस्तु ka cost price Rs ${cp} hai aur ${profitPct}% labh par bechi gayi. Selling price kya hoga?`,
        options: [`Rs ${sp - 15}`, `Rs ${sp}`, `Rs ${sp + 20}`, `Rs ${cp}`],
        ans: 1,
        exp: `SP = ${cp} + (${cp} * ${profitPct} / 100) = Rs ${sp}.`
      });
    } else if (mode === 2) {
      const speed = ((n * 9) % 54) + 36; // km/h
      const hours = ((n % 3) + 2);
      const dist = speed * hours;
      pool.push({
        id: `${preset.id}-t-${n}`,
        section: sec,
        q: `[Unique #${n}] Ek train ${speed} km/h ki speed se ${hours} ghante chalti hai. Kul doori kya hogi?`,
        options: [`${dist - 40} km`, `${dist} km`, `${dist + 30} km`, `${speed} km`],
        ans: 1,
        exp: `Distance = Speed * Time = ${speed} * ${hours} = ${dist} km.`
      });
    } else {
      const base = ((n * 3) % 40) + 10;
      const step = ((n % 5) + 2);
      const series = [base, base + step, base + step * 2, base + step * 3];
      const nextVal = base + step * 4;
      pool.push({
        id: `${preset.id}-r-${n}`,
        section: sec,
        q: `[Unique #${n}] Series poori karo: ${series.join(", ")}, ?`,
        options: [`${nextVal - step}`, `${nextVal}`, `${nextVal + step}`, `${nextVal + 2}`],
        ans: 1,
        exp: `Har pad mein +${step} jud raha hai, isliye agla number ${nextVal} hai.`
      });
    }
    n += 1;
  }

  // Shuffle (Fisher-Yates)
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  let fresh = pool.filter((q) => !seenIds.has(q.id));
  if (fresh.length < target) {
    const fallback = pool.filter((q) => seenIds.has(q.id));
    fresh = [...fresh, ...fallback];
  }

  const chosen = fresh.slice(0, target);
  chosen.forEach((q) => seenIds.add(q.id));
  try {
    localStorage.setItem(seenKey, JSON.stringify([...seenIds].slice(-1500)));
  } catch {
    // ignore storage quota errors
  }
  return chosen;
}
<div id="attemptsBox" class="info-box"></div>
<div id="extraControlsBox" class="actions"></div>
