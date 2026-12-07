// ===== بروكسي الصوت على Cloudflare: تخزين مؤقت 24 ساعة (Cache API) =====
// يحمي المصادر الخارجية من الحظر: الطلب الأول فقط يصل للخادم الخارجي،
// وكل الطلبات التالية تُقدَّم من شبكة Cloudflare العالمية.
// المسارات: /tts/se (StreamElements) | /tts/tt (TikTok) | /tts/gt (Google Translate)

import * as seo from './seo'

const CACHE_TTL = 86400 // 24 ساعة
const MAX_TEXT = 300 // حد أقصى لطول النص (حماية من الإساءة)

// بعض الخدمات ترفض الطلبات بدون User-Agent متصفح
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'

async function fetchUpstream(url: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers)
  headers.set('User-Agent', UA)
  headers.set('Accept', '*/*')
  let res: Response
  try {
    res = await fetch(url, { ...init, headers })
  } catch {
    // إعادة محاولة واحدة بعد مهلة قصيرة
    await new Promise((r) => setTimeout(r, 400))
    res = await fetch(url, { ...init, headers })
  }
  return res
}

function decodeBase64(b64: string): Uint8Array {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

// ===== أصوات Edge (مايكروسوفت) العصبية — بدون مفتاح (مثل مكتبة edge-tts مفتوحة المصدر) =====
const EDGE_TRUSTED = '6A5AA1D4EAFF4E9FB37E23D68491D6F4'
const EDGE_VERSION = '1-130.0.2849.68'
const EDGE_ORIGIN = 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold'
const EDGE_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

async function edgeTts(text: string, voice: string): Promise<Response> {
  // 1) توكن مؤقت
  const tokenRes = await fetchUpstream('https://edge.microsoft.com/translate/auth', {
    headers: {
      Authority: 'edge.microsoft.com',
      'Sec-MS-GEC': EDGE_TRUSTED,
      'Sec-MS-GEC-Version': EDGE_VERSION,
      Origin: EDGE_ORIGIN,
      'User-Agent': EDGE_UA,
    },
  })
  if (!tokenRes.ok) throw new Error(`token ${tokenRes.status}`)
  const token = await tokenRes.text()
  if (!token) throw new Error('no token')

  // 2) التوليف الصوتي
  const ssml = `<speak version='1.0' xml:lang='en-US'><voice name='${voice}'>${escapeXml(text)}</voice></speak>`
  const url =
    `https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${EDGE_TRUSTED}` +
    `&Sec-MS-GEC=${encodeURIComponent(token)}&Sec-MS-GEC-Version=${EDGE_VERSION}` +
    `&ConnectionId=${crypto.randomUUID().replace(/-/g, '')}`
  const res = await fetchUpstream(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      Origin: EDGE_ORIGIN,
      'User-Agent': EDGE_UA,
    },
    body: ssml,
  })
  if (!res.ok) throw new Error(`tts ${res.status}`)
  return new Response(res.body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': `public, max-age=${CACHE_TTL}, s-maxage=${CACHE_TTL}`,
    },
  })
}

async function handleTts(request: Request, url: URL, ctx: ExecutionContext): Promise<Response> {
  const text = (url.searchParams.get('text') || '').trim()
  if (!text || text.length > MAX_TEXT) {
    return new Response('Bad request', { status: 400 })
  }

  const cacheKey = new Request(url.toString(), { method: 'GET' })
  const cache = caches.default

  // 1) من ذاكرة Cloudflare المؤقتة
  const hit = await cache.match(cacheKey)
  if (hit) return hit

  try {
    let response: Response

    if (url.pathname === '/tts/edge') {
      // أصوات Edge العصبية (مايكروسوفت) — بشرية احترافية
      const voice = url.searchParams.get('voice') || 'en-US-AriaNeural'
      try {
        response = await edgeTts(text, voice)
      } catch (e) {
        console.error('edge upstream', String(e))
        return new Response('Upstream error', { status: 502 })
      }
    } else if (url.pathname === '/tts/se') {
      // StreamElements — صوت بشري مباشر
      const voice = url.searchParams.get('voice') || 'Brian'
      const upstream = `https://api.streamelements.com/kappa/v2/speech?voice=${encodeURIComponent(
        voice,
      )}&text=${encodeURIComponent(text)}`
      const res = await fetchUpstream(upstream)
      if (!res.ok) {
        console.error('se upstream', res.status)
        return new Response('Upstream error', { status: 502 })
      }
      response = new Response(res.body, {
        headers: {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': `public, max-age=${CACHE_TTL}, s-maxage=${CACHE_TTL}`,
        },
      })
    } else if (url.pathname === '/tts/gt') {
      // Google Translate
      const lang = url.searchParams.get('lang') || 'en'
      const upstream = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(
        text,
      )}&tl=${encodeURIComponent(lang)}`
      const res = await fetchUpstream(upstream)
      if (!res.ok) {
        console.error('gt upstream', res.status)
        return new Response('Upstream error', { status: 502 })
      }
      response = new Response(res.body, {
        headers: {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': `public, max-age=${CACHE_TTL}, s-maxage=${CACHE_TTL}`,
        },
      })
    } else if (url.pathname === '/tts/tt') {
      // TikTok TTS (عبر البروكسي العام — نفك الترميز هنا ونخزن النتيجة)
      const voice = url.searchParams.get('voice') || 'en_us_006'
      const res = await fetchUpstream('https://tiktok-tts.weilnet.workers.dev/api/generation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
      })
      if (!res.ok) {
        console.error('tt upstream', res.status)
        return new Response('Upstream error', { status: 502 })
      }
      const data = (await res.json()) as { success?: boolean; data?: string }
      if (!data?.success || !data?.data) return new Response('No audio', { status: 502 })
      response = new Response(decodeBase64(data.data), {
        headers: {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': `public, max-age=${CACHE_TTL}, s-maxage=${CACHE_TTL}`,
        },
      })
    } else {
      return new Response('Not found', { status: 404 })
    }

    // 2) تخزين في ذاكرة Cloudflare المؤقتة (24 ساعة)
    ctx.waitUntil(cache.put(cacheKey, response.clone()))
    return response
  } catch {
    return new Response('Upstream error', { status: 502 })
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)
    const p = url.pathname

    // ===== صفحات SEO (قابلة للفهرسة في جوجل) =====
    if (p === '/robots.txt') return seo.robots()
    if (p === '/sitemap.xml') return seo.sitemap()
    if (p.startsWith('/word/')) return seo.wordPage(decodeURIComponent(p.slice(6)))
    if (p.startsWith('/lesson/')) return seo.lessonPage(decodeURIComponent(p.slice(8)))
    if (p.startsWith('/unit/')) return seo.unitPage(decodeURIComponent(p.slice(6)))
    if (p.startsWith('/letter/')) return seo.letterPage(decodeURIComponent(p.slice(8)))
    if (p.startsWith('/sentences/')) return seo.sentencesPage(decodeURIComponent(p.slice(11)))
    if (p.startsWith('/scenarios/')) return seo.scenarioPage(decodeURIComponent(p.slice(11)))

    // ===== بروكسي الصوت =====
    if (url.pathname.startsWith('/tts/')) {
      return handleTts(request, url, ctx)
    }
    // بقية الطلبات: الأصول الثابتة تُقدَّم تلقائياً من إعدادات assets
    return new Response('Not found', { status: 404 })
  },
}
