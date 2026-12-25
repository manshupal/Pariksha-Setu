// Har exam ka real-style blueprint + full question bank + unique generator
const PAPER_PRESETS = [
  {
    id: "ssc-cgl-2025",
    post: "SSC CGL Tier-1 Full Mock",
    year: "2025",
    questionsCount: 100,
    minutes: 60,
    marksPerQ: 2,
    negative: 0.5,
    syllabus: "Reasoning, GA, Quant, English",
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
    syllabus: "General Awareness, Maths, Reasoning",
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
    syllabus: "GK, Hindi, Maths, Reasoning",
    sections: ["Samanya Gyan", "Hindi", "Maths", "Reasoning"]
  },
  {
    id: "ssc-cgl-2026",
    post: "SSC CGL Tier-1 2026 Mock",
    year: "2026",
    questionsCount: 100,
    minutes: 60,
    marksPerQ: 2,
    negative: 0.5,
    syllabus: "Reasoning, GA, Quant, English",
    sections: ["Reasoning", "General Awareness", "Quantitative Aptitude", "English"]
  },
  {
    id: "rrb-ntpc-2026",
    post: "RRB NTPC CBT-1 2026 Mock",
    year: "2026",
    questionsCount: 100,
    minutes: 90,
    marksPerQ: 1,
    negative: 0.33,
    syllabus: "General Awareness, Maths, Reasoning",
    sections: ["General Awareness", "Mathematics", "General Intelligence"]
  }
];

const CORE_QUESTION_BANK = [
  // General Awareness / Samanya Gyan
  { id: "ga-1", section: "General Awareness", q: "Bharat ke Samvidhan mein Article 21 kis adhikar se juda hai?", options: ["Equality", "Right to Life and Personal Liberty", "Right to Property", "Freedom of Press"], ans: 1, exp: "Article 21 jeevan aur vyaktigat swatantrata ka adhikar deta hai." },
  { id: "ga-2", section: "General Awareness", q: "Comptroller and Auditor General (CAG) ki niyukti kaun karta hai?", options: ["Prime Minister", "President", "Chief Justice", "Finance Minister"], ans: 1, exp: "Article 148 ke tahat CAG ki niyukti President karte hain." },
  { id: "ga-3", section: "General Awareness", q: "GST Council ki adhyakshata kaun karta hai?", options: ["RBI Governor", "Union Finance Minister", "Cabinet Secretary", "NITI Aayog CEO"], ans: 1, exp: "GST Council ke adhyaksh Union Finance Minister hote hain." },
  { id: "ga-4", section: "General Awareness", q: "Samvidhan ki 8th Schedule kis cheez se sambandhit hai?", options: ["Panchayati Raj", "Recognized Languages", "Anti-Defection", "Fundamental Duties"], ans: 1, exp: "8th Schedule mein manyata prapt bhashayein darj hain." },
  { id: "ga-5", section: "General Awareness", q: "Light year kis cheez ki unit hai?", options: ["Time", "Distance", "Speed", "Intensity"], ans: 1, exp: "Light year doori (distance) mapne ki unit hai." },
  { id: "ga-6", section: "General Awareness", q: "1 kilowatt-hour (kWh) kitne joules ke barabar hota hai?", options: ["3.6 x 10^5 J", "3.6 x 10^6 J", "1.0 x 10^6 J", "1000 J"], ans: 1, exp: "1 kWh = 3.6 x 10^6 Joules." },
  { id: "ga-7", section: "Samanya Gyan", q: "FIR ka full form kya hai?", options: ["Final Inquiry Report", "First Information Report", "Fast Investigation Record", "Federal Incident Report"], ans: 1, exp: "FIR ka full form First Information Report hota hai." },
  { id: "ga-8", section: "Samanya Gyan", q: "RBI ka headquarters kahan sthit hai?", options: ["New Delhi", "Mumbai", "Kolkata", "Chennai"], ans: 1, exp: "Reserve Bank of India ka mukhyalay Mumbai mein hai." },

  // Quantitative Aptitude / Mathematics
  { id: "m-1", section: "Quantitative Aptitude", q: "Ek item ka MRP Rs 500 hai aur 10% discount hai. Selling price kya hoga?", options: ["Rs 400", "Rs 450", "Rs 475", "Rs 500"], ans: 1, exp: "500 ka 10% = 50; 500 - 50 = Rs 450." },
  { id: "m-2", section: "Mathematics", q: "Ek train 90 km/h ki speed se 20 second mein kitni doori tay karegi?", options: ["400 m", "450 m", "500 m", "600 m"], ans: 2, exp: "90 * (5/18) = 25 m/s; 25 * 20 = 500 m." },
  { id: "m-3", section: "Maths", q: "Kisi sankhya ka 40% agar 120 hai, to wo sankhya kya hai?", options: ["240", "280", "300", "360"], ans: 2, exp: "120 / 0.40 = 300." },
  { id: "m-4", section: "Maths", q: "Rectangle ki lambai 12 cm aur chaudai 8 cm hai. Area kya hoga?", options: ["40 cm^2", "80 cm^2", "96 cm^2", "104 cm^2"], ans: 2, exp: "Area = 12 * 8 = 96 cm^2." },
  { id: "m-5", section: "Mathematics", q: "60 km/h ki speed se 2 ghante mein kitni doori hogi?", options: ["100 km", "120 km", "140 km", "180 km"], ans: 1, exp: "Distance = 60 * 2 = 120 km." },
  { id: "m-6", section: "Quantitative Aptitude", q: "Average of 10, 20, 30, 40, 50 kya hai?", options: ["25", "30", "35", "40"], ans: 1, exp: "Sum = 150; 150 / 5 = 30." },

  // Reasoning / General Intelligence
  { id: "r-1", section: "Reasoning", q: "2, 6, 12, 20 ke baad agla number kya hai?", options: ["28", "30", "32", "36"], ans: 1, exp: "+4, +6, +8, +10 ke pattern se 20 + 10 = 30." },
  { id: "r-2", section: "General Intelligence", q: "Odd one out chuniye: Apple, Mango, Banana, Carrot", options: ["Apple", "Mango", "Banana", "Carrot"], ans: 3, exp: "Carrot sabzi hai, baaki fal hain." },
  { id: "r-3", section: "Reasoning", q: "2, 3, 5, 7, 11 ke baad agli prime sankhya kaun si hai?", options: ["12", "13", "14", "15"], ans: 1, exp: "11 ke baad agli prime sankhya 13 hai." },
  { id: "r-4", section: "Reasoning", q: "Agar CAT = 24, to BAT ka code kya hoga?", options: ["20", "23", "25", "27"], ans: 1, exp: "B(2) + A(1) + T(20) = 23." },

  // English & Hindi
  { id: "e-1", section: "English", q: "Synonym of 'Brief' kya hai?", options: ["Lengthy", "Concise", "Vague", "Delayed"], ans: 1, exp: "Brief ka matlab chhota ya concise hota hai." },
  { id: "e-2", section: "English", q: "Antonym of 'Ancient' kya hai?", options: ["Old", "Modern", "Past", "Historic"], ans: 1, exp: "Ancient ka ulta Modern hota hai." },
  { id: "h-1", section: "Hindi", q: "'Agni' ka paryayvachi shabd kya hai?", options: ["Jal", "Pawan", "Anil", "Pawak"], ans: 3, exp: "Agni ka paryayvachi Pawak / Anal hota hai." },
  { id: "h-2", section: "Hindi", q: "'Uday' ka vilom shabd kya hai?", options: ["Pratah", "Ast", "Subah", "Din"], ans: 1, exp: "Uday ka vilom Ast hota hai." }
];

function createUniquePaperQuestions(preset, extraBank = {}) {
  const sections = preset.sections && preset.sections.length ? preset.sections : ["General"];
  const target = Number(preset.questionsCount) || 50;
  const seenKey = `pariksha_seen_${preset.id}`;

  let seenIds = new Set();
  try {
    seenIds = new Set(JSON.parse(localStorage.getItem(seenKey) || "[]"));
  } catch {
    seenIds = new Set();
  }

  const extraItems = [
    ...(Array.isArray(extraBank.ssc) ? extraBank.ssc : []),
    ...(Array.isArray(extraBank.railway) ? extraBank.railway : []),
    ...(Array.isArray(extraBank.police) ? extraBank.police : [])
  ].map((item, idx) => ({
    id: item.id || `extra-${idx}`,
    section: item.section || sections[idx % sections.length],
    q: item.q,
    options: item.options,
    ans: item.ans,
    exp: item.exp || ""
  }));

  const pool = [...CORE_QUESTION_BANK, ...extraItems];

  // Har user/attempt ke liye naye unique numerical & reasoning sawal
  let n = 1;
  while (pool.length < Math.max(target * 2, 120)) {
    const sec = sections[n % sections.length];
    const mode = n % 4;

    if (mode === 1) {
      const cp = ((n * 37) % 800) + 200;
      const profitPct = ((n * 7) % 25) + 5;
      const sp = Math.round(cp + (cp * profitPct) / 100);
      pool.push({
        id: `${preset.id}-p-${n}`,
        section: sec,
        q: `[Unique #${n}] Ek vastu ka cost price Rs ${cp} hai aur ${profitPct}% labh par bechi gayi. Selling price kya hoga?`,
        options: [`Rs ${sp - 15}`, `Rs ${sp}`, `Rs ${sp + 20}`, `Rs ${cp}`],
        ans: 1,
        exp: `SP = ${cp} + (${cp} * ${profitPct} / 100) = Rs ${sp}.`
      });
    } else if (mode === 2) {
      const speed = ((n * 9) % 54) + 36;
      const hours = (n % 3) + 2;
      const dist = speed * hours;
      pool.push({
        id: `${preset.id}-t-${n}`,
        section: sec,
        q: `[Unique #${n}] Ek train ${speed} km/h ki speed se ${hours} ghante chalti hai. Kul doori kya hogi?`,
        options: [`${dist - 40} km`, `${dist} km`, `${dist + 30} km`, `${speed} km`],
        ans: 1,
        exp: `Distance = ${speed} * ${hours} = ${dist} km.`
      });
    } else if (mode === 3) {
      const base = ((n * 3) % 40) + 10;
      const step = (n % 5) + 2;
      const s = [base, base + step, base + step * 2, base + step * 3];
      const nextVal = base + step * 4;
      pool.push({
        id: `${preset.id}-r-${n}`,
        section: sec,
        q: `[Unique #${n}] Series poori karo: ${s.join(", ")}, ?`,
        options: [`${nextVal - step}`, `${nextVal}`, `${nextVal + step}`, `${nextVal + 2}`],
        ans: 1,
        exp: `Har pad mein +${step} jud raha hai, agla number ${nextVal} hai.`
      });
    } else {
      const p = ((n * 500) % 9000) + 1000;
      const r = (n % 6) + 5;
      const t = 2;
      const si = Math.round((p * r * t) / 100);
      pool.push({
        id: `${preset.id}-si-${n}`,
        section: sec,
        q: `[Unique #${n}] Rs ${p} par ${r}% varshik dar se ${t} saal ka simple interest kya hoga?`,
        options: [`Rs ${si - 100}`, `Rs ${si}`, `Rs ${si + 120}`, `Rs ${p}`],
        ans: 1,
        exp: `SI = (${p} * ${r} * ${t}) / 100 = Rs ${si}.`
      });
    }
    n += 1;
  }

  // Fisher-Yates shuffle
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
    localStorage.setItem(seenKey, JSON.stringify([...seenIds].slice(-2000)));
  } catch {
    // ignore storage quota errors
  }
  return chosen;
}

