// ===== النطق الصوتي: مصادر متعددة مجانية بدون تسجيل دخول =====
// 1) أصوات بشرية: StreamElements + TikTok TTS (بدون مفتاح — تدوير لتوزيع الضغط)
// 2) Google Translate TTS — احتياطي
// 3) صوت المتصفح speechSynthesis — احتياطي نهائي (مع كشف المتصفح لأفضل صوت)
// 4) DictionaryAPI.dev — صوت الكلمات من القواميس المفتوحة

export type VoiceStyle = 'auto' | 'male' | 'female'

let cachedVoices: SpeechSynthesisVoice[] = []
let globalRate = 1
let globalVoiceName: string | null = null
let globalStyle: VoiceStyle = 'auto'

export function setGlobalRate(r: number) {
  globalRate = Math.min(1.5, Math.max(0.5, r))
}

export function setGlobalVoice(name: string | null) {
  globalVoiceName = name
}

export function setGlobalVoiceStyle(s: VoiceStyle) {
  globalStyle = s
}

export function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  cachedVoices = window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices()
  }
  // إيدج/كروم أحياناً يتأخرون بتحميل قائمة الأصوات — إعادة المحاولة
  setTimeout(() => {
    cachedVoices = window.speechSynthesis.getVoices()
  }, 300)
  setTimeout(() => {
    cachedVoices = window.speechSynthesis.getVoices()
  }, 1500)
}

// ===== تصنيف الأصوات (رجل/امرأة) =====
export type VoiceCategory = 'male' | 'female' | 'other'

export interface VoiceOption {
  name: string
  lang: string
  category: VoiceCategory
}

const FEMALE_RE = /female|woman|girl|samantha|victoria|karen|moira|tessa|fiona|zira|jenny|aria|libby|sonia|susan|catherine|allison|ava|siri|nicky|martha|hazel|heera|michelle|linda|julie|joanna|kendra|kimberly|salli|ivy|penelope|emma|amy|nicole|serena|ruth|paula|maisie|natasha|hanna|ryan\b|angela|olivia|jennifer|ashley|sabina|daria/i
const MALE_RE = /male|\bman\b|\bguy\b|daniel|david|mark\b|\balex\b|fred|tom\b|james|rishi|\baaron\b|george|oliver|eric|prabhat|matthew|joey|justin|bruce|\bbrian\b|russell|eddy|reggie|ruben|steve|peter|henry|roy|christopher|roger|steffan|thomas|andrew|mario|richard|mads|garrett|arthur|evan|nathan|liam|\bjack\b|william|harry/i

export function classifyVoice(name: string): VoiceCategory {
  if (FEMALE_RE.test(name)) return 'female'
  if (MALE_RE.test(name)) return 'male'
  return 'other'
}

// كشف المتصفح لأفضل تجربة صوت
function detectBrowser(): 'edge' | 'chrome' | 'safari' | 'firefox' | 'other' {
  if (typeof navigator === 'undefined') return 'other'
  const ua = navigator.userAgent
  if (/edg\//i.test(ua)) return 'edge'
  if (/chrome|crios/i.test(ua)) return 'chrome'
  if (/safari/i.test(ua)) return 'safari'
  if (/firefox|fxios/i.test(ua)) return 'firefox'
  return 'other'
}

// قائمة الأصوات الإنجليزية المتاحة (مصنفة — بدون أصوات أطفال)
export function getEnglishVoiceOptions(): VoiceOption[] {
  const order: Record<VoiceCategory, number> = { female: 0, male: 1, other: 2 }
  return cachedVoices
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .map((v) => ({ name: v.name, lang: v.lang, category: classifyVoice(v.name) }))
    .sort((a, b) => order[a.category] - order[b.category] || a.name.localeCompare(b.name))
}

function pickEnglishVoice(gender?: 'male' | 'female' | null): SpeechSynthesisVoice | null {
  let en = cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  if (!en.length) return null
  if (gender) {
    const g = en.filter((v) => classifyVoice(v.name) === gender)
    if (g.length) en = g
  }
  // تفضيلات حسب المتصفح
  const prefs: Record<'edge' | 'chrome' | 'safari' | 'firefox' | 'other', RegExp[]> = {
    edge: [
      /microsoft aria online/i, /microsoft jenny online/i, /microsoft sonia online/i,
      /microsoft libby online/i, /microsoft natasha online/i, /microsoft ana online/i,
      /microsoft michelle online/i, /microsoft christopher online/i, /microsoft roger online/i,
      /microsoft guy online/i, /microsoft steffan online/i, /microsoft thomas online/i,
      /microsoft andrew online/i, /microsoft zira/i, /microsoft david/i, /microsoft mark/i,
    ],
    chrome: [/google uk english female/i, /google us english/i, /google uk english male/i],
    safari: [/samantha/i, /aria/i, /daniel/i, /alex/i],
    firefox: [],
    other: [],
  }
  const browserPrefs = prefs[detectBrowser()] ?? []
  for (const p of [...browserPrefs, /google/i, /natural/i, /microsoft/i]) {
    const found = en.find((v) => p.test(v.name))
    if (found) return found
  }
  const enGB = en.find((v) => v.lang === 'en-GB')
  const enUS = en.find((v) => v.lang === 'en-US')
  return enGB || enUS || en[0]
}

// ===== دعم العربية =====
const ARABIC_RE = /[\u0600-\u06FF]/

export function isArabicText(text: string): boolean {
  return ARABIC_RE.test(text)
}

function pickArabicVoice(): SpeechSynthesisVoice | null {
  const ar = cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('ar'))
  if (!ar.length) return null
  const prefs = [/google/i, /salma|zeina|shakir|naayf|maged|tarik|jamila|laila|mariam|youssef|amira|hoda|fatima|ali|ahmad/i, /microsoft/i]
  for (const p of prefs) {
    const found = ar.find((v) => p.test(v.name))
    if (found) return found
  }
  return ar[0]
}

export function getArabicVoiceOptions(): VoiceOption[] {
  return cachedVoices
    .filter((v) => v.lang.toLowerCase().startsWith('ar'))
    .map((v) => ({ name: v.name, lang: v.lang, category: 'other' as VoiceCategory }))
}

// ===== تشغيل صوت من رابط مع تأكيد حقيقي للنجاح =====
// يعيد true فقط عندما يبدأ الصوت بالتحميل فعلاً (canplay) — وإلا fallback للمصدر التالي
function playAudioUrl(url: string, timeoutMs = 4000): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false
    const done = (ok: boolean) => {
      if (!settled) {
        settled = true
        clearTimeout(timer)
        resolve(ok)
      }
    }
    const timer = setTimeout(() => done(false), timeoutMs)
    try {
      const audio = new Audio()
      audio.oncanplay = () => done(true) // بدأ التحميل والتشغيل فعلاً
      audio.onerror = () => done(false)
      audio.src = url
      audio.play().catch(() => done(false))
    } catch {
      done(false)
    }
  })
}

// رابط صوت جوجل المجاني
export function googleTtsUrl(text: string, lang = 'en'): string {
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(
    text,
  )}&tl=${lang}`
}

// ===== الأصوات البشرية (بدون مفتاح) =====
// StreamElements — مباشر من متصفح المستخدم (طلبات موزعة على عناوين IP مختلفة)
const SE_VOICES: Record<'male' | 'female', string[]> = {
  male: ['Brian', 'Matthew', 'Russell', 'Joey'],
  female: ['Amy', 'Emma', 'Joanna', 'Nicole', 'Ivy', 'Kendra', 'Kimberly', 'Salli'],
}

// TikTok — عبر بروكسي Cloudflare (تخزين مؤقت 24 ساعة — المصدر الأساسي)
const TT_VOICES: Record<'male' | 'female', string[]> = {
  male: ['en_us_006', 'en_us_002', 'en_us_003', 'en_uk_001'],
  female: ['en_us_001', 'en_us_007', 'en_uk_003'],
}

// تدوير الأصوات حسب النص لتوزيع الضغط على المصادر
function hashStr(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

// ===== روابط الصوت: بروكسي Cloudflare + مصادر مباشرة موزعة =====

// المصدر 1: TikTok — صوت بشري طبيعي (عبر بروكسي Cloudflare مع كاش 24 ساعة)
function tiktokProxyUrl(text: string, gender: 'male' | 'female'): string {
  const list = TT_VOICES[gender]
  const voice = list[hashStr(text) % list.length]
  return `/tts/tt?voice=${encodeURIComponent(voice)}&text=${encodeURIComponent(text)}`
}

// المصدر 2: StreamElements — مباشر من متصفح المستخدم (الطلبات موزعة على المستخدمين)
function streamElementsDirectUrl(text: string, gender: 'male' | 'female'): string {
  const list = SE_VOICES[gender]
  const voice = list[hashStr(text) % list.length]
  return `https://api.streamelements.com/kappa/v2/speech?voice=${encodeURIComponent(
    voice,
  )}&text=${encodeURIComponent(text)}`
}

// المصدر 3: جوجل (عبر البروكسي)
function googleProxyUrl(text: string, lang = 'en'): string {
  return `/tts/gt?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`
}

// 🚀 تحميل مسبق: يسخّن ذاكرة Cloudflare قبل أن يحتاجها المستخدم
export function prefetchTts(text: string, style?: VoiceStyle) {
  try {
    const clean = text.replace(/[^\w\s'.,!?؛:؟\-]/g, ' ').trim()
    if (!clean || isArabicText(clean)) return
    const st = style ?? globalStyle
    if (st === 'auto') return
    const urls = [tiktokProxyUrl(clean, st)]
    urls.forEach((u) => fetch(u, { method: 'GET' }).catch(() => {}))
  } catch {
    /* تجاهل */
  }
}

export function getGlobalVoiceStyle(): VoiceStyle {
  return globalStyle
}

// المصدر 3: المتصفح
function speakWithSynthesis(
  text: string,
  rate: number,
  onEnd?: () => void,
  gender?: 'male' | 'female' | null,
): boolean {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false
  try {
    window.speechSynthesis.cancel()
    const isAr = isArabicText(text)
    const u = new SpeechSynthesisUtterance(text)
    u.lang = isAr ? 'ar-SA' : 'en-US'
    u.rate = rate
    let voice: SpeechSynthesisVoice | null = null
    if (isAr) {
      voice = pickArabicVoice()
    } else {
      voice = globalVoiceName
        ? cachedVoices.find((v) => v.name === globalVoiceName) ?? pickEnglishVoice(gender)
        : pickEnglishVoice(gender)
    }
    if (voice) u.voice = voice
    u.onend = () => onEnd?.()
    u.onerror = () => onEnd?.()
    window.speechSynthesis.speak(u)
    return true
  } catch {
    return false
  }
}

// المصدر 4: جوجل — ينتظر التأكيد الحقيقي
function speakWithGoogle(text: string): Promise<boolean> {
  const lang = isArabicText(text) ? 'ar' : 'en'
  return playAudioUrl(googleProxyUrl(text, lang), 3000)
}

// المصدر 5: قاموس الكلمات
async function dictionaryAudioUrl(word: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
    )
    if (!res.ok) return null
    const data = (await res.json()) as Array<{
      phonetics?: Array<{ audio?: string }>
    }>
    return data[0]?.phonetics?.find((p) => p.audio)?.audio ?? null
  } catch {
    return null
  }
}

// ===== الدالة الموحدة: سلسلة مصادر حقيقية مع تأكيد نجاح كل مصدر =====
export async function speak(
  text: string,
  opts: { rate?: number; onEnd?: () => void; style?: VoiceStyle } = {},
): Promise<void> {
  const { rate = globalRate, onEnd, style } = opts
  const clean = text.replace(/[^\w\s'.,!?؛:؟\-]/g, ' ').trim()
  if (!clean) return
  const st = style ?? globalStyle

  // 1) نمط رجل/امرأة: أصوات بشرية أولاً (إن كانت إنجليزية)
  if (st !== 'auto' && !isArabicText(clean)) {
    // TikTok عبر بروكسي Cloudflare (مخزّن مؤقتاً)
    if (await playAudioUrl(tiktokProxyUrl(clean, st), 4500)) {
      onEnd?.()
      return
    }
    // StreamElements مباشرة (موزع على المستخدمين)
    if (await playAudioUrl(streamElementsDirectUrl(clean, st), 3500)) {
      onEnd?.()
      return
    }
  }

  // 2) صوت المتصفح (مع تفضيل الجنس المختار)
  if (speakWithSynthesis(clean, rate, onEnd, st === 'auto' ? null : st)) return

  // 3) جوجل
  if (await speakWithGoogle(clean)) {
    onEnd?.()
    return
  }

  // 4) قاموس الكلمات الإنجليزية
  if (!clean.includes(' ') && !isArabicText(clean)) {
    const dict = await dictionaryAudioUrl(clean)
    if (dict && (await playAudioUrl(dict, 3000))) {
      onEnd?.()
      return
    }
  }
  onEnd?.()
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
  }
}
