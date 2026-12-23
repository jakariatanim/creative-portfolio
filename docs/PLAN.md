# প্রজেক্ট প্ল্যান v2.2: Freelancer Portfolio ও Admin CMS

## ০. চূড়ান্ত সিদ্ধান্ত

| বিষয় | সিদ্ধান্ত |
|---|---|
| উদ্দেশ্য | ব্যক্তিগত **পোর্টফোলিও ও প্র্যাকটিস প্রজেক্ট**: শিক্ষক, interviewer, GitHub ও LinkedIn-এ দেখানো; VPS ও ক্লায়েন্ট কাজের জন্য স্ট্যাক আয়ত্ত করা |
| Voice | Freelancer, প্রথম পুরুষে ("I", "My work") |
| প্রধান সার্ভিস | **Video Editing** |
| হাইলাইট করা ৩টি | **Video Editing, Graphic Design, Meta Marketing** |
| Web Development | ডিফল্টে লুকানো, `/admin` থেকে চালু করা যাবে |
| Framework | **Next.js (App Router, TypeScript) + Tailwind CSS** |
| Database | **Drizzle ORM + libSQL** (লোকালে SQLite ফাইল, প্রোডাকশনে Turso) |
| Auth | Username + Password, PBKDF2, `HttpOnly` signed session cookie |
| Media | Cloudinary (সরাসরি ব্রাউজার থেকে upload), YouTube Unlisted |
| হোস্টিং | **Vercel Hobby (ফ্রি)** |
| ভাষা | English only |

### Vercel Hobby-র সীমা
Hobby প্ল্যান শুধু **ব্যক্তিগত বা non-commercial** ব্যবহারের জন্য। প্র্যাকটিস ও চাকরি/শিক্ষার পোর্টফোলিও হিসেবে এটি ধরে নিয়ে প্ল্যান করা হয়েছে। **সাইটটি দিয়ে পেইড কাজ নেওয়া শুরু করলে (Hire Me, ক্লায়েন্ট ইনকোয়ারি) এটি commercial গণ্য হতে পারে।** তখন VPS-এ সরাতে হবে অথবা Vercel Pro নিতে হবে।

---

## ১. সাফল্যের মাপকাঠি

- কোড না ছুঁয়ে `/admin` থেকে সব ফ্রন্টএন্ড কনটেন্ট ও সেকশন দেখানো/লুকানো যায়। *(লেআউট ও ডিজাইন বদলাতে কোড লাগবে।)*
- প্রতিটি কেস স্টাডির নিজস্ব শেয়ারযোগ্য লিংক।
- কোনো ইনকোয়ারি হারায় না, ইমেইল ফেল করলেও।
- মোবাইলে Lighthouse Performance, SEO ও Accessibility ৯০+।
- GitHub থেকে clone করে README দেখে অন্য কেউ লোকালে চালাতে পারে।

---

## ২. আর্কিটেকচার

```mermaid
flowchart LR
  Visitor["ভিজিটর"] --> Pages["Next.js Server Components"]
  Admin["অ্যাডমিন"] --> Panel["/admin"]
  Panel --> API["/api/admin/*"]
  API --> Guard["Session + Zod যাচাই"]
  Visitor --> Contact["POST /api/contact"]
  Pages --> Data["Drizzle"]
  Guard --> Data
  Contact --> Data
  Data --> DB[("libSQL: file / Turso")]
  Panel -- "signed direct upload" --> Cloud["Cloudinary"]
  Contact --> Mail["Resend / SMTP"]
  Pages --> YT["YouTube embed"]
```

- পাবলিক পেইজ সার্ভারে রেন্ডার হয়ে ক্যাশ হবে; অ্যাডমিন সেভ করলেই **revalidate**।
- প্রতিটি অ্যাডমিন API নিজে session যাচাই করবে। শুধু `proxy.ts`-এর ওপর নির্ভর করা যাবে না।

### VPS-এ সরানো সহজ রাখার নিয়ম
- Vercel-নির্ভর সেবা (Blob, KV, Cron ইত্যাদি) ব্যবহার করা যাবে না।
- Database URL ও সব secret environment variable থেকে আসবে।
- `next build` ও `next start` দিয়ে লোকালে প্রোডাকশন মোড পরীক্ষা করা হবে।

---

## ৩. পাবলিক সাইট

### পেইজ
`/`, `/work/[slug]`, `/privacy`, 404 ও error পেইজ।

### `/`-এর ডিফল্ট ক্রম
1. **Header:** লোগো/নাম, মেনু, CTA
2. **Hero:** headline, পরিচয়, ছবি, showreel, Availability Badge, দুটি CTA, Download CV
3. **Client Logos**
4. **Services:** Video Editing (প্রথমে), Graphic Design, Meta Marketing
5. **Portfolio:** `All | Video Editing | Graphic Design | Meta Marketing` ফিল্টার ও সার্চ
6. **How I Work**
7. **Testimonials**
8. **About, Skills/Tools, Education, Certifications**
9. **FAQ**
10. **Contact** ও Floating WhatsApp

### কেস স্টাডি
**Problem ➔ Solution ➔ Result**, ক্লায়েন্ট, আমার ভূমিকা, টুল।

| সার্ভিস | অতিরিক্ত |
|---|---|
| Video Editing | 16:9 ও 9:16 ভিডিও, দৈর্ঘ্য, ধরন, ঐচ্ছিক before/after |
| Graphic Design | ছবির gallery, ঐচ্ছিক before/after |
| Meta Marketing | সময়কাল, মেট্রিক, অনুমতি পাওয়া স্ক্রিনশট |

- ভিডিওতে আগে thumbnail, ক্লিকে `youtube-nocookie.com` player। **Unlisted মানে private নয়।**
- প্র্যাকটিস বা কাল্পনিক প্রজেক্টে **"Practice / Concept"** লেবেল থাকবে। ভুয়া ক্লায়েন্ট, রিভিউ বা ফলাফল নয়।
- খালি সেকশন (যেমন Testimonials, Client Logos) নিজে থেকেই লুকানো থাকবে।

### SEO
প্রতি পেইজের title, description, `og:image` (LinkedIn preview), `sitemap.xml`, `robots.txt`, alt text।

---

## ৪. অ্যাডমিন প্যানেল (`/admin`)

| স্ক্রিন | নিয়ন্ত্রণ |
|---|---|
| **Header** | লোগো/নাম, মেনু আইটেম, CTA |
| **Hero** | লেখা, ছবি, showreel, CTA, badge, প্রতিটি অংশ Show/Hide |
| **Sections** | Show/Hide, ক্রম, হেডিং |
| **Services ও Categories** | যোগ/সম্পাদনা/লুকানো, lead ও highlight, ক্রম |
| **Projects ও Case Studies** | তথ্য, মিডিয়া, মেট্রিক, featured, Draft/Publish |
| **Skills/Tools** | যোগ/সম্পাদনা/ডিলিট, সার্ভিসের সাথে যুক্ত |
| **অন্যান্য** | Process Steps, Education, Certifications, Client Logos, Testimonials, FAQ |
| **Settings** | প্রোফাইল, যোগাযোগ, সোশ্যাল লিংক, CV, SEO, footer |
| **Inbox** | পড়া/না-পড়া, আর্কাইভ, ডিলিট, CSV export |
| **Account** | পাসওয়ার্ড পরিবর্তন |

ডিলিটের আগে নিশ্চিতকরণ। প্রজেক্ট আছে এমন ক্যাটাগরি ডিলিট করা যাবে না, শুধু লুকানো যাবে।

---

## ৫. ডেটাবেস ও API

### টেবিল
| গ্রুপ | টেবিল |
|---|---|
| সাইট | `site_settings`, `hero`, `nav_items`, `sections`, `social_links` |
| কাজ | `services`, `categories`, `projects`, `project_media`, `project_metrics`, `skills` |
| কনটেন্ট | `process_steps`, `education`, `certifications`, `client_logos`, `testimonials`, `faqs` |
| সিস্টেম | `messages`, `admin_users`, `rate_limits` |

### API
- **Public:** `POST /api/contact`
- **Auth:** `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`, `PUT /api/admin/password`
- **একক রেকর্ড** (`GET`, `PUT`): `/api/admin/settings`, `/api/admin/hero`
- **তালিকা** (`GET`, `POST`; `/:id`-তে `PUT`, `DELETE`): `/api/admin/{nav-items, social-links, services, categories, projects, skills, process-steps, education, certifications, client-logos, testimonials, faqs}`
- **Projects-এর ভেতরে:** `/api/admin/projects/:id/media`, `/api/admin/projects/:id/metrics`
- **Sections:** `GET /api/admin/sections`, `PUT /api/admin/sections/:key`
- **সাজানো:** `PUT /api/admin/reorder`
- **Messages:** `GET /api/admin/messages`, `PATCH` ও `DELETE /api/admin/messages/:id`, `GET /api/admin/messages/export`
- **Upload:** `POST /api/admin/upload/sign`

---

## ৬. Auth ও নিরাপত্তা

### Login
- **PBKDF2-SHA256, অন্তত 600,000 iteration**, প্রতি পাসওয়ার্ডে আলাদা random salt; তুলনা `timingSafeEqual` দিয়ে।
- প্রথম অ্যাডমিন তৈরি ও পাসওয়ার্ড রিসেট command-line script দিয়ে। কোনো ডিফল্ট পাসওয়ার্ড নয়।
- **Cookie:** HMAC-signed (user id, মেয়াদ, `session_version`), `HttpOnly`, `Secure`, `SameSite=Lax`।
- Logout বা পাসওয়ার্ড বদলালে `session_version` বাড়বে, ফলে পুরোনো সব cookie বাতিল।
- ব্যর্থ login-এ rate limit, ডেটাবেসে গোনা।
- State বদলানো request-এ `Origin` যাচাই।

### Contact Form
Honeypot, rate limit, দৈর্ঘ্যসীমা। **আগে ডেটাবেসে সেভ, তারপর ইমেইল।** নিজের ডোমেইন না থাকলে অ্যালার্ট শুধু নিজের ইমেইলে পাঠানো হবে।

### Upload
- ব্রাউজার থেকে সরাসরি Cloudinary; সার্ভার শুধু login যাচাই করে signature দেয়।
- ফাইলের ধরন ও সাইজ সীমিত; SVG বন্ধ।
- Cloudinary-তে **Allow delivery of PDF and ZIP files** চালু করতে হবে।

### Database
- Production ও preview deployment-এর আলাদা ডেটাবেস।
- Migration versioned; নিয়মিত export ও একবার restore পরীক্ষা।

---

## ৭. GitHub-এ শেয়ার করার প্রস্তুতি

- `.env`, `*.db`, export ফাইল `.gitignore`-এ; শুরু থেকেই, যাতে history-তে না যায়।
- `.env.example`, এবং **কাল্পনিক ডেটার** seed script। আসল ফোন, ঠিকানা বা inbox ডেটা repo-তে নয়।
- CV-তে ব্যক্তিগত ঠিকানা বা ID নম্বর না রাখা।
- ক্লায়েন্টের কাজ দেখাতে অনুমতি।
- **README:** কী সমস্যা সমাধান করে, স্ক্রিনশট, আর্কিটেকচার, লোকালে চালানোর ধাপ, নেওয়া সিদ্ধান্ত ও কারণ (interview-তে কাজে লাগবে)।
- অ্যাডমিন দেখাতে স্ক্রিনশট বা ছোট ভিডিও; আসল লগইন কাউকে নয়।

---

## ৮. ডিজাইন গেট (কোডের আগে)

- `portfolio_design_previews.html`-এর ৪টি ডেমো থেকে একটি: Executive Clean, Modern Dark Studio, Warm Editorial, High-Contrast Bento।
- বাছাই করা ডিজাইনের Light ও Dark সংস্করণ।
- ৩৬০px থেকে ডেস্কটপ রেসপনসিভ, keyboard-এ ব্যবহারযোগ্য, পর্যাপ্ত contrast, `prefers-reduced-motion`।

---

## ৯. পরিধি

**থাকবে না:** বাংলা টগল, `.mp4` আপলোড, ই-কমার্স/পেমেন্ট, একাধিক role, ব্লগ, page builder।

---

## ১০. ধাপে ধাপে কাজ

| ধাপ | কাজ | শেষ হয়েছে বোঝা যাবে যখন |
|---|---|---|
| ০ | ডিজাইন বাছাই, কনটেন্ট সংগ্রহ | কনটেন্ট হাতে আছে |
| ১ | Setup, `.gitignore`, schema, migration, seed, Vercel + Turso ডিপ্লয় | লাইভ অ্যাপ ডেটাবেস পড়ে |
| ২ | পাবলিক পেইজ ও কেস স্টাডি | Seed ডেটায় সাইট সম্পূর্ণ |
| ৩ | Auth, অ্যাডমিন CRUD, upload | §৪-এর সব কাজ কোড ছাড়া হয় |
| ৪ | Contact, email, SEO | টেস্ট ইনকোয়ারি inbox ও ইমেইলে আসে |
| ৫ | QA, README, লঞ্চ | §১১-এর সব পরীক্ষা পাস |
| ৬ (ঐচ্ছিক) | প্র্যাকটিস: VPS-এ ডিপ্লয় (Node, reverse proxy, HTTPS) | একই কোড VPS-এ চলে |

---

## ১১. টেস্টিং

- `eslint .`, `tsc --noEmit`, `npm run build`।
- লগইন ছাড়া প্রতিটি অ্যাডমিন API-তে `401`; logout-এর পর পুরোনো cookie অচল।
- CRUD, validation, rate limit।
- **End-to-end:** login ➔ প্রজেক্ট যোগ ➔ পাবলিক পেইজে দেখা ➔ ইনকোয়ারি ➔ inbox।
- ডেস্কটপ (`1440x900`), মোবাইল (`390x844`) ও আসল ফোনে QA।
- Lighthouse, ভাঙা লিংক, LinkedIn preview।
