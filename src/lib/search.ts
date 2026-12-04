/**
 * দ্বিভাষিক সার্চ — বাংলা লিপি, ইংরেজি নাম ও রোমান (Banglish) বানান — তিনভাবেই মিলবে।
 * যেমন: "মরিচ", "morich", "chili" — তিনটিতেই কাঁচা মরিচ পাওয়া যাবে।
 */

const BN_MAP: Record<string, string> = {
  অ: "o", আ: "a", ই: "i", ঈ: "i", উ: "u", ঊ: "u", ঋ: "ri", এ: "e", ঐ: "oi", ও: "o", ঔ: "ou",
  ক: "k", খ: "kh", গ: "g", ঘ: "gh", ঙ: "ng", চ: "ch", ছ: "chh", জ: "j", ঝ: "jh", ঞ: "n",
  ট: "t", ঠ: "th", ড: "d", ঢ: "dh", ণ: "n", ত: "t", থ: "th", দ: "d", ধ: "dh", ন: "n",
  প: "p", ফ: "ph", ব: "b", ভ: "bh", ম: "m", য: "j", র: "r", ল: "l", শ: "sh", ষ: "sh", স: "s", হ: "h",
  ড়: "r", ঢ়: "rh", য়: "y",
  "া": "a", "ি": "i", "ী": "i", "ু": "u", "ূ": "u", "ৃ": "ri", "ে": "e", "ৈ": "oi", "ো": "o", "ৌ": "ou",
  "ং": "ng", "ঃ": "", "ঁ": "", "্": "",
};

export function romanizeBn(text: string): string {
  let out = "";
  for (const ch of text) out += BN_MAP[ch] ?? ch;
  return out.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

/** ইংরেজি শব্দ → বাংলা কীওয়ার্ড */
const EN_TERMS: Record<string, string[]> = {
  rice: ["চাল"], paddy: ["ধান"], lentil: ["ডাল"], pulse: ["ডাল"], dal: ["ডাল"],
  oil: ["তেল"], soybean: ["সয়াবিন"], mustard: ["সরিষা"], onion: ["পেঁয়াজ"],
  garlic: ["রসুন"], potato: ["আলু"], chili: ["মরিচ"], chilli: ["মরিচ"], pepper: ["মরিচ"],
  egg: ["ডিম"], milk: ["দুধ"], fish: ["মাছ"], hilsa: ["ইলিশ"], meat: ["মাংস"],
  beef: ["গরুর মাংস"], chicken: ["মুরগি"], mutton: ["খাসি"], sugar: ["চিনি"],
  flour: ["আটা", "ময়দা"], atta: ["আটা"], wheat: ["গম"], tea: ["চা"], salt: ["লবণ"],
  vegetable: ["সবজি"], fruit: ["ফল"], mango: ["আম"], banana: ["কলা"],
  medicine: ["ওষুধ"], paracetamol: ["প্যারাসিটামল"], electricity: ["বিদ্যুৎ"],
  gas: ["গ্যাস"], lpg: ["এলপিজি"], soap: ["সাবান"], fertilizer: ["সার"],
  turmeric: ["হলুদ"], ginger: ["আদা"], tomato: ["টমেটো"], onion_: ["পেঁয়াজ"],
};

function loose(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/chh/g, "ch").replace(/ph/g, "f").replace(/bh/g, "v").replace(/jh/g, "j").replace(/sh/g, "s").replace(/dh/g, "d").replace(/th/g, "t").replace(/gh/g, "g").replace(/kh/g, "k").replace(/aa/g, "a").replace(/ee/g, "i").replace(/oo/g, "u");
}

export function matchesQuery(nameBn: string, category: string, rawQuery: string): boolean {
  const q = rawQuery.trim();
  if (!q) return true;
  // বাংলা লিপিতে সরাসরি
  if (nameBn.includes(q) || category.includes(q)) return true;
  const ql = q.toLowerCase();
  // ইংরেজি শব্দের ম্যাপ
  for (const [en, bns] of Object.entries(EN_TERMS)) {
    if (ql === en || ql.startsWith(en)) {
      if (bns.some((b) => nameBn.includes(b) || category.includes(b))) return true;
    }
  }
  // রোমান রূপে তুলনা (morich, kancha morich, chal…)
  const roman = loose(romanizeBn(nameBn));
  const romanCat = loose(romanizeBn(category));
  const queryLoose = loose(ql);
  if (queryLoose && (roman.includes(queryLoose) || romanCat.includes(queryLoose))) return true;
  // শব্দে শব্দে (kancha morich)
  const parts = ql.split(/\s+/).map(loose).filter(Boolean);
  if (parts.length > 1 && parts.every((p) => roman.includes(p) || romanCat.includes(p))) return true;
  return false;
}
