# বাংলাদেশ তথ্যভান্ডার (Bangladesh Information Vault)

বাংলাদেশের বাজারদর, অর্থনীতি, উন্নয়ন সূচক, দেশ-তুলনা ও ফ্যাক্ট-চেকের ড্যাশবোর্ড —
Muse-এ হোস্ট করা মূল সাইটের **Vercel-এ deploy-যোগ্য সংস্করণ**, যাতে বাইরের হোস্টিংয়েও
প্রতি ২ ঘণ্টার অটো-আপডেট চলতে থাকে।

## প্রযুক্তি

- **Next.js 14** (App Router, TypeScript) + Tailwind CSS
- **Prisma + PostgreSQL** (Neon / Vercel Postgres)
- **Vercel Cron** → `/api/cron/refresh` প্রতি ২ ঘণ্টায় (Asia/Dhaka সময়ে ০০, ০২, …, ২২টা)

## ডেটা

`prisma/data.json`-এ মূল সাইট থেকে এক্সট্র্যাক্ট করা যাচাইকৃত ডেটা আছে:

| টেবিল | সারি |
|---|---|
| products | ২,২৯৭ |
| price_points | ২৩৪ (৮৪টি পণ্যের; প্রতিটিতে সূত্র + তারিখ) |
| indicators | ৬০ |
| country_indicators | ৩৭২ (৭ দেশ) |
| fact_checks | ৫ |
| polls / poll_options | ৩ / ১২ |
| news_items | ১৪ |

যেসব পণ্যের যাচাইকৃত দাম নেই, সেগুলোর পেজে "যাচাইকৃত দাম এখনো যোগ হয়নি" দেখায় —
কোনো দাম বানানো হয়নি।

## Deploy — ধাপে ধাপে

### ১. Neon ডাটাবেজ তৈরি

1. [neon.tech](https://neon.tech)-এ ফ্রি অ্যাকাউন্ট খুলুন → **New Project** (নাম: `tathya-bhandar`)।
2. Project dashboard থেকে **Connection string** কপি করুন (pooled connection, `?sslmode=require` সহ)।
   এটাই আপনার `DATABASE_URL`।

### ২. Vercel-এ প্রজেক্ট import

1. এই ফোল্ডারটি একটি GitHub রিপোতে push করুন।
2. [vercel.com](https://vercel.com) → **Add New → Project** → রিপোটি import করুন।
3. Framework Preset: **Next.js** (স্বয়ংক্রিয়ভাবে ধরা পড়বে)।

### ৩. Environment variables

Vercel Project → **Settings → Environment Variables**-এ যোগ করুন:

| নাম | মান |
|---|---|
| `DATABASE_URL` | ধাপ ১-এর Neon connection string |
| `CRON_SECRET` | লম্বা এলোমেলো গোপন মান (যেমন পাসওয়ার্ড জেনারেটর দিয়ে তৈরি ৩২+ অক্ষর) |
| `DAM_PRICE_URL` | (ঐচ্ছিক) DAM দৈনিক বাজারদর পেজের URL — দিলে cron সেখান থেকে দাম যাচাই করে |

### ৪. ডাটাবেজে টেবিল + seed

নিজের কম্পিউটারে (`.env`-এ আসল `DATABASE_URL` বসিয়ে):

```bash
npm install
npm run db:setup     # prisma db push (টেবিল তৈরি) + seed (data.json থেকে ডেটা)
```

> Seed নিরাপদ: ডাটাবেজে ইতিমধ্যে পণ্য থাকলে দ্বিতীয়বার চালালে কিছু বদলায় না।

### ৫. Deploy

Vercel-এ **Deploy** চাপুন (অথবা `git push` করলেই স্বয়ংক্রিয় deploy হবে)।

### ৬. Cron যাচাই

1. Vercel Project → **Settings → Cron Jobs**-এ দেখুন: `/api/cron/refresh` — `0 */2 * * *`।
   (UTC-র এই সময়সূচি ঢাকা সময়ে ঠিক ০০, ০২, …, ২২টায়ই চলে, কারণ ঢাকা UTC+6।)
2. হাতে পরীক্ষা: ব্রাউজার/curl দিয়ে —
   `https://<আপনার-ডোমেইন>/api/cron/refresh` — Header: `Authorization: Bearer <CRON_SECRET>`
   সফল হলে JSON-এ `ok: true` ও কতটি মান বদলেছে তা দেখাবে।
3. প্রতিটি রানের লগ ডাটাবেজের `refresh_logs` টেবিলেও জমা হয়।

## অটো-আপডেট যেভাবে কাজ করে

- **World Bank Open API** থেকে ৭ দেশের (বাংলাদেশ, ভারত, পাকিস্তান, শ্রীলঙ্কা, মিয়ানমার, নেপাল, ভুটান)
  জিডিপি প্রবৃদ্ধি, মূল্যস্ফীতি, মাথাপিছু জিডিপি, রেমিট্যান্স ও বেকারত্বের সর্বশেষ মান টানা হয়।
- **DAM দৈনিক বাজারদর** (`DAM_PRICE_URL` দিলে): পেজের টেবিল থেকে শুধু সেই সারি নেওয়া হয় যেখানে
  ক্যাটালগের হুবহু পণ্যের নাম ও স্পষ্ট দাম মেলে।
- সূত্রে নতুন/বদলানো মান থাকলেই কেবল সংরক্ষণ হয়; নতুন কিছু না থাকলে **পুরনো যাচাইকৃত মানই থাকে**।
  ব্যর্থ রান কখনো ভালো ডেটা মোছে না।

## লোকাল ডেভেলপমেন্ট

```bash
cp .env.example .env   # আসল মান বসান
npm install
npm run db:setup
npm run dev            # http://localhost:3000
```

## এমবেড

Deploy-এর পর যেকোনো সাইটে iframe দিয়ে বসানো যাবে:

```html
<iframe src="https://<আপনার-ডোমেইন>" width="100%" height="900" style="border:0" loading="lazy"></iframe>
```

## কৃতিত্ব

Developed by [Joy Shill](https://joyshill.vercel.app/) — AI Vibe Coder / Website Developer
