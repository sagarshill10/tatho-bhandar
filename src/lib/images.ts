/**
 * পণ্যের ছবি — মূল Muse সাইটের ডেটা এক্সট্র্যাক্টে ছবির URL ছিল না,
 * তাই পণ্যের নামের কীওয়ার্ড অনুযায়ী আসল ছবির (Unsplash) URL ম্যাপ করা হয়েছে।
 * কোনো ছবি লোড না হলে SafeImage উপাদানটি নিজে থেকে placeholder দেখায় —
 * ভুল ছবি জোর করে দেখানো হয় না।
 */

const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=60`;

export const CATEGORY_IMAGES: Record<string, string> = {
  "চাল": U("photo-1586201375761-83865001e31c"),
  "ডাল": U("photo-1596040033229-a9821ebd058d"),
  "তেল": U("photo-1474979266404-7eaacbcd87c5"),
  "গম ও আটা-ময়দা": U("photo-1509440159596-0249088772ff"),
  "মুদি": U("photo-1578911373434-0cb395d2cbfb"),
  "মসলা": U("photo-1596040033229-a9821ebd058d"),
  "সবজি": U("photo-1540420773420-3366772f4999"),
  "মাছ, মাংস ও ডিম": U("photo-1519708227418-c8fd9a32b7a2"),
  "বিদ্যুৎ ও জ্বালানি": U("photo-1473341304170-971dccb5ac1e"),
  "ওষুধ ও স্বাস্থ্য": U("photo-1584308666744-24d5c474f2ae"),
  "চাল, ডাল, আটা ও শস্য": U("photo-1586201375761-83865001e31c"),
  "শাকসবজি": U("photo-1540420773420-3366772f4999"),
  "ফলমূল": U("photo-1490474418585-ba9bad8fd0ea"),
  "মাছ ও সামুদ্রিক খাবার": U("photo-1519708227418-c8fd9a32b7a2"),
  "মাংস, ডিম ও দুধ": U("photo-1558030006-450675393462"),
  "তেল, মসলা ও মুদিপণ্য": U("photo-1596040033229-a9821ebd058d"),
  "পানীয় ও প্যাকেটজাত খাবার": U("photo-1544787219-7f47ccb76574"),
  "ওষুধ ও স্বাস্থ্যসামগ্রী": U("photo-1584308666744-24d5c474f2ae"),
  "গৃহস্থালি ও পরিষ্কার-পরিচ্ছন্নতার পণ্য": U("photo-1563453392212-326f5e854473"),
  "কৃষি উপকরণ ও অন্যান্য": U("photo-1500382017468-9049fed747ef"),
  "ইলেকট্রনিকস ও দৈনন্দিন ব্যবহার্য পণ্য": U("photo-1498049794561-7780e7231661"),
};

const KEYWORD_IMAGES: Array<[string, string]> = [
  ["চাল", CATEGORY_IMAGES["চাল"]],
  ["ধান", CATEGORY_IMAGES["চাল"]],
  ["ডাল", CATEGORY_IMAGES["ডাল"]],
  ["তেল", CATEGORY_IMAGES["তেল"]],
  ["আটা", CATEGORY_IMAGES["গম ও আটা-ময়দা"]],
  ["ময়দা", CATEGORY_IMAGES["গম ও আটা-ময়দা"]],
  ["গম", CATEGORY_IMAGES["গম ও আটা-ময়দা"]],
  ["সবজি", CATEGORY_IMAGES["সবজি"]],
  ["আলু", CATEGORY_IMAGES["সবজি"]],
  ["পেঁয়াজ", CATEGORY_IMAGES["সবজি"]],
  ["রসুন", CATEGORY_IMAGES["সবজি"]],
  ["টমেটো", CATEGORY_IMAGES["সবজি"]],
  ["মরিচ", CATEGORY_IMAGES["সবজি"]],
  ["ফল", CATEGORY_IMAGES["ফলমূল"]],
  ["আম", CATEGORY_IMAGES["ফলমূল"]],
  ["কলা", CATEGORY_IMAGES["ফলমূল"]],
  ["মাছ", CATEGORY_IMAGES["মাছ ও সামুদ্রিক খাবার"]],
  ["ইলিশ", CATEGORY_IMAGES["মাছ ও সামুদ্রিক খাবার"]],
  ["রুই", CATEGORY_IMAGES["মাছ ও সামুদ্রিক খাবার"]],
  ["মাংস", CATEGORY_IMAGES["মাংস, ডিম ও দুধ"]],
  ["মুরগি", CATEGORY_IMAGES["মাংস, ডিম ও দুধ"]],
  ["ডিম", U("photo-1582722872445-44dc5f7e3c8f")],
  ["দুধ", U("photo-1550583724-b2692b85b150")],
  ["চা", CATEGORY_IMAGES["পানীয় ও প্যাকেটজাত খাবার"]],
  ["বিদ্যুৎ", CATEGORY_IMAGES["বিদ্যুৎ ও জ্বালানি"]],
  ["গ্যাস", CATEGORY_IMAGES["বিদ্যুৎ ও জ্বালানি"]],
  ["এলপিজি", CATEGORY_IMAGES["বিদ্যুৎ ও জ্বালানি"]],
  ["ওষুধ", CATEGORY_IMAGES["ওষুধ ও স্বাস্থ্যসামগ্রী"]],
  ["প্যারাসিটামল", CATEGORY_IMAGES["ওষুধ ও স্বাস্থ্যসামগ্রী"]],
  ["সাবান", CATEGORY_IMAGES["গৃহস্থালি ও পরিষ্কার-পরিচ্ছন্নতার পণ্য"]],
  ["সার", CATEGORY_IMAGES["কৃষি উপকরণ ও অন্যান্য"]],
  ["বীজ", CATEGORY_IMAGES["কৃষি উপকরণ ও অন্যান্য"]],
];

export const HERO_IMAGE = U("photo-1542838132-92c53300491e"); // বাজারের সবজির দোকান

export function imageForProduct(nameBn: string, category: string): string {
  for (const [kw, url] of KEYWORD_IMAGES) {
    if (nameBn.includes(kw)) return url;
  }
  return CATEGORY_IMAGES[category] ?? HERO_IMAGE;
}
