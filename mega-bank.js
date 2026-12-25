// Pariksha Setu - Coding-based Large Question Engine (No massive JSON file needed)
const MEGA_BANK_CONFIG = {
  totalVirtualQuestions: 500000, // 5 lakh virtual combinations
  topics: [
    "Percentage",
    "Profit & Loss",
    "Simple Interest",
    "Time & Distance",
    "Number Series",
    "Ratio & Proportion",
    "Average",
    "Mensuration"
  ]
};

function getMegaQuestionByIndex(index, sectionName = "General") {
  const n = Math.abs(Number(index) || 0) + 1;
  const topic = MEGA_BANK_CONFIG.topics[n % MEGA_BANK_CONFIG.topics.length];
  const type = n % 4;

  if (type === 0) {
    const base = ((n * 13) % 900) + 100;
    const pct = ((n * 7) % 30) + 5;
    const ansVal = Math.round((base * pct) / 100);
    return {
      id: `mega-${n}`,
      section: sectionName,
      q: `[${topic} #${n}] ${base} ka ${pct}% kitna hoga?`,
      options: [`${ansVal - 12}`, `${ansVal}`, `${ansVal + 15}`, `${base}`],
      ans: 1,
      exp: `${base} × ${pct} / 100 = ${ansVal}`
    };
  }

  if (type === 1) {
    const cp = ((n * 29) % 2500) + 250;
    const gain = ((n * 5) % 25) + 5;
    const sp = Math.round(cp + (cp * gain) / 100);
    return {
      id: `mega-${n}`,
      section: sectionName,
      q: `[${topic} #${n}] Cost price ₹${cp} aur profit ${gain}% ho to selling price kya hoga?`,
      options: [`₹${sp - 20}`, `₹${sp}`, `₹${sp + 25}`, `₹${cp}`],
      ans: 1,
      exp: `SP = ${cp} + (${cp} × ${gain} / 100) = ₹${sp}`
    };
  }

  if (type === 2) {
    const speed = ((n * 11) % 70) + 30;
    const hours = (n % 5) + 1;
    const dist = speed * hours;
    return {
      id: `mega-${n}`,
      section: sectionName,
      q: `[${topic} #${n}] Speed ${speed} km/h aur time ${hours} ghante ho to distance kya hogi?`,
      options: [`${dist - 30} km`, `${dist} km`, `${dist + 40} km`, `${speed} km`],
      ans: 1,
      exp: `Distance = ${speed} × ${hours} = ${dist} km`
    };
  }

  const start = ((n * 3) % 120) + 5;
  const step = (n % 9) + 2;
  const seq = [start, start + step, start + step * 2, start + step * 3];
  const next = start + step * 4;
  return {
    id: `mega-${n}`,
    section: sectionName,
    q: `[${topic} #${n}] Series: ${seq.join(", ")}, ?`,
    options: [`${next - step}`, `${next}`, `${next + step}`, `${start}`],
    ans: 1,
    exp: `Har step mein +${step} jud raha hai, isliye ${next}.`
  };
}

function generateMegaBatch(count = 100, sections = ["General"], seedOffset = 0) {
  const safeSections = Array.isArray(sections) && sections.length ? sections : ["General"];
  const list = [];
  for (let i = 0; i < count; i += 1) {
    const idx = seedOffset + i * 9973; // spread across huge index space
    const sec = safeSections[i % safeSections.length];
    list.push(getMegaQuestionByIndex(idx, sec));
  }
  return list;
}
