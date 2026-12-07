// ===== مولّد صفحات SEO: كلمة/درس/وحدة/حرف/جمل/محادثة + خريطة الموقع =====
// تُولَّد ديناميكياً من بيانات الموقع — آلاف الصفحات القابلة للفهرسة في جوجل
import { WORD_BANK, type Word } from '../src/data/words'
import { UNITS, type Lesson } from '../src/data/curriculum'
import { LETTERS } from '../src/data/letters'
import { SENTENCE_CATEGORIES } from '../src/data/sentences'
import { SCENARIOS } from '../src/data/conversations'

const BASE = 'https://x.com.ly'

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// ===== فهارس سريعة =====
function slugOf(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const WORD_INDEX = new Map<string, Word>()
for (const w of WORD_BANK) WORD_INDEX.set(slugOf(w.en), w)

const LESSON_INDEX = new Map<string, Lesson>()
for (const u of UNITS) {
  for (const l of u.lessons) {
    LESSON_INDEX.set(`${l.level}-${slugOf(l.group)}`, l)
  }
}

const UNIT_INDEX = new Map<string, (typeof UNITS)[number]>()
for (const u of UNITS) UNIT_INDEX.set(u.id.replace(':', '-'), u)

const LETTER_INDEX = new Map<string, (typeof LETTERS)[number]>()
for (const l of LETTERS) LETTER_INDEX.set(l.letter.toLowerCase(), l)

const SENTENCE_INDEX = new Map<string, (typeof SENTENCE_CATEGORIES)[number]>()
for (const c of SENTENCE_CATEGORIES) SENTENCE_INDEX.set(c.id, c)

const SCENARIO_INDEX = new Map<string, (typeof SCENARIOS)[number]>()
for (const s of SCENARIOS) SCENARIO_INDEX.set(s.id, s)

// ===== قالب HTML مشترك =====
function layout(opts: {
  title: string
  desc: string
  path: string
  jsonLd?: object
  body: string
}): Response {
  const canonical = `${BASE}${opts.path}`
  const jsonLd = opts.jsonLd ? `<script type="application/ld+json">${JSON.stringify(opts.jsonLd)}</script>` : ''
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.desc)}" />
<link rel="canonical" href="${canonical}" />
<meta property="og:title" content="${esc(opts.title)}" />
<meta property="og:description" content="${esc(opts.desc)}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${canonical}" />
<meta property="og:image" content="${BASE}/icon-512.png" />
<meta property="og:site_name" content="X.com.ly" />
<meta name="twitter:card" content="summary" />
<link rel="icon" type="image/svg+xml" href="/logo.svg" />
${jsonLd}
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Cairo', 'Segoe UI', sans-serif; background: #f6f9f3; color: #1f2937; line-height: 1.8; }
.wrap { max-width: 720px; margin: 0 auto; padding: 20px 16px 60px; }
header { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
header .brand { font-weight: 900; font-size: 1.2rem; }
header .brand b { color: #58cc02; font-size: 1.5rem; }
.cta { display: inline-block; margin-right: auto; background: #58cc02; color: #fff; font-weight: 900; padding: 8px 18px; border-radius: 12px; text-decoration: none; box-shadow: 0 4px 0 #3f9e00; }
h1 { font-size: 1.6rem; margin-bottom: 6px; }
.lead { color: #6b7280; font-weight: 600; margin-bottom: 18px; }
.card { background: #fff; border-radius: 16px; padding: 14px 16px; margin-bottom: 10px; border: 2px solid rgba(0,0,0,.05); }
.card a { color: #1cb0f6; font-weight: 700; text-decoration: none; }
.word-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.pill { background: #eefce8; color: #3f9e00; border-radius: 99px; padding: 2px 10px; font-size: .75rem; font-weight: 700; display: inline-block; margin-left: 6px; }
.nav-links { display: flex; justify-content: space-between; margin-top: 22px; gap: 10px; }
.nav-links a { background: #fff; border: 2px solid rgba(0,0,0,.06); padding: 8px 16px; border-radius: 12px; text-decoration: none; font-weight: 700; color: #374151; }
.footer { margin-top: 26px; text-align: center; color: #9ca3af; font-size: .8rem; font-weight: 600; }
</style>
</head>
<body>
<div class="wrap">
<header>
  <span class="brand"><b>X</b>.com.ly</span>
  <a class="cta" href="/">🎈 ابدأ التعلم مجاناً</a>
</header>
${opts.body}
<div class="footer">X.com.ly — طريقك المختصر لإتقان الإنجليزية</div>
</div>
</body>
</html>`
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  })
}

// ===== صفحة كلمة =====
export function wordPage(slug: string): Response {
  const w = WORD_INDEX.get(slug)
  if (!w) return new Response('Not found', { status: 404 })
  const title = `كلمة ${w.en} بالإنجليزية — معناها ${w.ar}`
  const desc = `ما معنى كلمة ${w.en} بالإنجليزية؟ تعني: ${w.ar} — من نوع ${w.type}، المستوى ${w.level}. تعلم نطقها ومعناها مع X.com.ly.`
  const lesson = `${w.level}-${slugOf(w.group)}`
  const body = `
<h1>كلمة ${esc(w.en)} بالإنجليزية</h1>
<p class="lead">تعني بالعربية: <b>${esc(w.ar)}</b></p>
<div class="card">
  <span class="pill">${esc(w.type)}</span>
  <span class="pill">المستوى ${w.level}</span>
  <span class="pill">مجموعة ${esc(w.group)}</span>
  <p style="margin-top:8px;font-size:1.15rem"><span style="font-size:1.6rem">${w.icon}</span> <b dir="ltr">${esc(w.en)}</b> ← ${esc(w.ar)}</p>
</div>
<div class="nav-links">
  <a href="/lesson/${lesson}">📚 درس ${esc(w.group)}</a>
  <a href="/">🏠 الرئيسية</a>
</div>`
  return layout({
    title,
    desc,
    path: `/word/${slug}`,
    body,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'DefinedTerm',
      name: w.en,
      description: `معنى كلمة ${w.en} بالإنجليزية هو ${w.ar}`,
      inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'منهج X.com.ly لتعليم الإنجليزية' },
    },
  })
}

// ===== صفحة درس =====
export function lessonPage(slug: string): Response {
  const l = LESSON_INDEX.get(slug)
  if (!l) return new Response('Not found', { status: 404 })
  const title = `درس ${l.group} — تعلم ${l.words.length} كلمات إنجليزية (المستوى ${l.level})`
  const desc = `درس ${l.group}: تعلم كلمات إنجليزية مترابطة مثل ${l.words
    .slice(0, 4)
    .map((w) => `${w.en} (${w.ar})`)
    .join('، ')} والمزيد.`
  const unitUrl = l.unitId.replace(':', '-')
  const words = l.words
    .map(
      (w) => `<div class="card"><a href="/word/${slugOf(w.en)}">${w.icon} <b dir="ltr">${esc(w.en)}</b></a> — ${esc(w.ar)}</div>`,
    )
    .join('')
  const body = `
<h1>درس ${esc(l.group)}</h1>
<p class="lead">${l.words.length} كلمات مترابطة من المستوى ${l.level} — بمعانيها العربية</p>
<div class="word-list">${words}</div>
<div class="nav-links">
  <a href="/unit/${unitUrl}">📦 الوحدة</a>
  <a href="/">🏠 الرئيسية</a>
</div>`
  return layout({
    title,
    desc,
    path: `/lesson/${slug}`,
    body,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: title,
      description: desc,
      provider: { '@type': 'Organization', name: 'X.com.ly', url: BASE },
    },
  })
}

// ===== صفحة وحدة =====
export function unitPage(slug: string): Response {
  const u = UNIT_INDEX.get(slug)
  if (!u) return new Response('Not found', { status: 404 })
  const title = `وحدة ${u.title} — تعلم ${u.lessons.length} دروساً إنجليزية`
  const desc = `وحدة ${u.title} (${u.titleEn}): ${u.lessons.length} درساً مترابطاً لتعلم الإنجليزية من الصفر. ابدأ الآن مجاناً.`
  const lessons = u.lessons
    .map(
      (l) => `<div class="card"><a href="/lesson/${l.level}-${slugOf(l.group)}">${l.icon} <b>${esc(l.group)}</b></a> <span class="pill">${l.words.length} كلمات</span></div>`,
    )
    .join('')
  const body = `
<h1>وحدة ${esc(u.title)}</h1>
<p class="lead">${esc(u.titleEn)} — ${u.lessons.length} درساً متدرجاً</p>
<div class="word-list">${lessons}</div>
<div class="nav-links"><a href="/">🏠 الرئيسية</a></div>`
  return layout({ title, desc, path: `/unit/${slug}`, body })
}

// ===== صفحة حرف =====
export function letterPage(slug: string): Response {
  const l = LETTER_INDEX.get(slug)
  if (!l) return new Response('Not found', { status: 404 })
  const title = `حرف ${l.letter} بالإنجليزية — نطقه وكلمة مثال`
  const desc = `تعلم حرف ${l.letter} (${l.small}) بالإنجليزية: يُنطق «${l.nameAr}» وكلمة مثال: ${l.word} (${l.wordAr}).`
  const idx = LETTERS.findIndex((x) => x.letter === l.letter)
  const prev = LETTERS[idx - 1]
  const next = LETTERS[idx + 1]
  const body = `
<h1>حرف ${esc(l.letter)}${esc(l.small)} بالإنجليزية</h1>
<p class="lead">يُنطق «${esc(l.nameAr)}» — ${l.vowel ? 'حرف متحرك' : 'حرف ساكن'}</p>
<div class="card" style="text-align:center;font-size:3rem"><b dir="ltr">${esc(l.letter)}${esc(l.small)}</b> ${l.icon}</div>
<div class="card"><b dir="ltr">${esc(l.word)}</b> — ${esc(l.wordAr)}</div>
<div class="nav-links">
  ${prev ? `<a href="/letter/${prev.letter.toLowerCase()}">→ ${esc(prev.letter)} السابق</a>` : '<span></span>'}
  ${next ? `<a href="/letter/${next.letter.toLowerCase()}">التالي ${esc(next.letter)} ←</a>` : '<span></span>'}
</div>`
  return layout({ title, desc, path: `/letter/${slug}`, body })
}

// ===== صفحة قسم جمل =====
export function sentencesPage(id: string): Response {
  const c = SENTENCE_INDEX.get(id)
  if (!c) return new Response('Not found', { status: 404 })
  const title = `جمل إنجليزية: ${c.title} — مع الترجمة العربية`
  const desc = `تعلم ${c.sentences.length} جملة إنجليزية من قسم ${c.title} مع ترجمتها العربية — ${c.sentences
    .slice(0, 4)
    .map((s) => s.en)
    .join('، ')}`
  const rows = c.sentences
    .map(
      (s, i) => `<div class="card" id="s${i + 1}"><b dir="ltr">${esc(s.en)}</b><br />${esc(s.ar)}</div>`,
    )
    .join('')
  const body = `
<h1>جمل إنجليزية: ${esc(c.title)}</h1>
<p class="lead">${c.sentences.length} جملة شائعة مع الترجمة العربية</p>
${rows}
<div class="nav-links"><a href="/">🏠 الرئيسية</a></div>`
  return layout({ title, desc, path: `/sentences/${id}`, body })
}

// ===== صفحة محادثة =====
export function scenarioPage(id: string): Response {
  const s = SCENARIO_INDEX.get(id)
  if (!s) return new Response('Not found', { status: 404 })
  const title = `محادثة إنجليزية: ${s.title} — حوار كامل مترجم`
  const desc = `تدرب على محادثة ${s.title} بالإنجليزية: ${s.steps.length} جمل حوار مترجمة للعربية — ${s.steps[0].bot}`
  const rows = s.steps
    .map(
      (st) => `<div class="card"><b dir="ltr">${esc(st.bot)}</b><br />${esc(st.botAr)}</div>`,
    )
    .join('')
  const body = `
<h1>محادثة: ${esc(s.title)}</h1>
<p class="lead">حوار كامل مترجم — تدرب عليه في التطبيق</p>
${rows}
<div class="nav-links"><a href="/">🏠 الرئيسية</a></div>`
  return layout({ title, desc, path: `/scenarios/${id}`, body })
}

// ===== robots.txt =====
export function robots(): Response {
  const txt = `User-agent: *
Allow: /
Sitemap: ${BASE}/sitemap.xml
`
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

// ===== خريطة الموقع =====
export function sitemap(): Response {
  const urls: Array<[string, string, string]> = []
  urls.push(['/', '1.0', 'daily'])
  for (const [slug] of WORD_INDEX) urls.push([`/word/${slug}`, '0.6', 'weekly'])
  for (const [slug] of LESSON_INDEX) urls.push([`/lesson/${slug}`, '0.7', 'weekly'])
  for (const [slug] of UNIT_INDEX) urls.push([`/unit/${slug}`, '0.8', 'weekly'])
  for (const [slug] of LETTER_INDEX) urls.push([`/letter/${slug}`, '0.7', 'monthly'])
  for (const [id] of SENTENCE_INDEX) urls.push([`/sentences/${id}`, '0.8', 'weekly'])
  for (const [id] of SCENARIO_INDEX) urls.push([`/scenarios/${id}`, '0.7', 'weekly'])

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ([p, pr, cf]) => `  <url>
    <loc>${BASE}${p}</loc>
    <changefreq>${cf}</changefreq>
    <priority>${pr}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
