// ===== النطق الصوتي: مصادر متعددة مجانية بدون تسجيل دخول =====
// 1) Web Speech API (speechSynthesis) — المصدر الأساسي
// 2) Google Translate TTS — احتياطي (رابط صوتي مباشر)
// 3) DictionaryAPI.dev — صوت الكلمات من القواميس المفتوحة

let cachedVoices: SpeechSynthesisVoice[] = []
let globalRate = 1
let globalVoiceName: string | null = null

// سرعة نطق عامة (تُضبط من الملف الشخصي)
export function setGlobalRate(r: number) {
  globalRate = Math.min(1.5, Math.max(0.5, r))
}

// ===== تصنيف الأصوات المتاحة (رجل/امرأة/طفل) =====
export type VoiceCategory = 'male' | 'female' | 'child' | 'other'

export interface VoiceOption {
  name: string
  lang: string
  category: VoiceCategory
}

const CHILD_RE = /kid|child|young|junior|little|small/i
const FEMALE_RE = /female|woman|girl|samantha|victoria|karen|moira|tessa|fiona|zira|jenny|aria|libby|sonia|susan|catherine|allison|ava|siri|nicky|martha|hazel|heera|michelle|linda|julie|joanna|kendra|kimberly|salli|ivy|penelope|emma|amy|nicole|serena|ruth|paula|google uk english female|google us english/i
const MALE_RE = /male|man\b|guy|daniel|david|mark|alex|fred|tom\b|james|rishi|ryan|aaron|george|oliver|eric|prabhat|matthew|joey|justin|bruce|brian|russell|eddy|reggie|ruben|steve|peter|henry|roy|google uk english male/i

export function classifyVoice(name: string): VoiceCategory {
  if (CHILD_RE.test(name)) return 'child'
  if (FEMALE_RE.test(name)) return 'female'
  if (MALE_RE.test(name)) return 'male'
  return 'other'
}

// قائمة الأصوات الإنجليزية المتاحة (مصنفة)
export function getEnglishVoiceOptions(): VoiceOption[] {
  const order: Record<VoiceCategory, number> = { child: 0, female: 1, male: 2, other: 3 }
  return cachedVoices
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .map((v) => ({ name: v.name, lang: v.lang, category: classifyVoice(v.name) }))
    .sort((a, b) => order[a.category] - order[b.category] || a.name.localeCompare(b.name))
}

// اختيار صوت محدد (null = تلقائي)
export function setGlobalVoice(name: string | null) {
  globalVoiceName = name
}

export function getGlobalVoiceName() {
  return globalVoiceName
}

export function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  cachedVoices = window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices()
  }
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  const en = cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  if (!en.length) return null
  // تفضيل الأصوات الطبيعية
  const prefs = [
    /google uk english female/i,
    /google us english/i,
    /samantha/i,
    /aria/i,
    /jenny/i,
    /microsoft (zira|aria|jenny|sonia|libby|guy)/i,
    /female/i,
  ]
  for (const p of prefs) {
    const found = en.find((v) => p.test(v.name))
    if (found) return found
  }
  const enGB = en.find((v) => v.lang === 'en-GB')
  const enUS = en.find((v) => v.lang === 'en-US')
  return enGB || enUS || en[0]
}

// ===== دعم العربية: أصوات عربية متاحة (للتعلم العكسي: إنجليزي → عربي) =====
const ARABIC_RE = /[\u0600-\u06FF]/

export function isArabicText(text: string): boolean {
  return ARABIC_RE.test(text)
}

function pickArabicVoice(): SpeechSynthesisVoice | null {
  const ar = cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('ar'))
  if (!ar.length) return null
  const prefs = [
    /google/i,
    /salma|zeina|shakir|naayf|maged|tarik|jamila|laila|mariam|youssef|amira|hoda|fatima|ali|ahmad/i,
    /microsoft/i,
  ]
  for (const p of prefs) {
    const found = ar.find((v) => p.test(v.name))
    if (found) return found
  }
  return ar[0]
}

// قائمة الأصوات العربية المتاحة
export function getArabicVoiceOptions(): VoiceOption[] {
  return cachedVoices
    .filter((v) => v.lang.toLowerCase().startsWith('ar'))
    .map((v) => ({ name: v.name, lang: v.lang, category: 'other' as VoiceCategory }))
}

// رابط صوت جوجل المجاني (يعمل بدون مفتاح API)
export function googleTtsUrl(text: string, lang = 'en'): string {
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(
    text,
  )}&tl=${lang}`
}

export function speakViaAudio(url: string, onEnd?: () => void) {
  const audio = new Audio(url)
  audio.onended = () => onEnd?.()
  audio.onerror = () => onEnd?.()
  audio.play().catch(() => onEnd?.())
}

// المصدر 1: speechSynthesis (يدعم الإنجليزية والعربية تلقائياً)
function speakWithSynthesis(text: string, rate: number, onEnd?: () => void): boolean {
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
        ? cachedVoices.find((v) => v.name === globalVoiceName) ?? pickEnglishVoice()
        : pickEnglishVoice()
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

// المصدر 2: جوجل (يدعم العربية: tl=ar)
function speakWithGoogle(text: string, onEnd?: () => void): boolean {
  try {
    const lang = isArabicText(text) ? 'ar' : 'en'
    speakViaAudio(googleTtsUrl(text, lang), onEnd)
    return true
  } catch {
    return false
  }
}

// المصدر 3: صوت القاموس (يتطلب جلب الرابط أولاً)
export async function speakWithDictionary(
  word: string,
  onEnd?: () => void,
): Promise<boolean> {
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
    )
    if (!res.ok) return false
    const data = (await res.json()) as Array<{
      phonetics?: Array<{ audio?: string }>
    }>
    const audioUrl = data[0]?.phonetics?.find((p) => p.audio)?.audio
    if (!audioUrl) return false
    speakViaAudio(audioUrl, onEnd)
    return true
  } catch {
    return false
  }
}

// ===== الدالة الموحدة: تجرب المصادر بالترتيب =====
export async function speak(
  text: string,
  opts: { rate?: number; onEnd?: () => void } = {},
): Promise<void> {
  const { rate = globalRate, onEnd } = opts
  const clean = text.replace(/[^\w\s'.,!?؛:؟\-]/g, ' ').trim()
  if (!clean) return

  // المصدر 1
  if (speakWithSynthesis(clean, rate, onEnd)) return
  // المصدر 2
  if (speakWithGoogle(clean, onEnd)) return
  // المصدر 3 (للكلمات الإنجليزية المفردة فقط)
  if (!clean.includes(' ') && !isArabicText(clean)) {
    const ok = await speakWithDictionary(clean, onEnd)
    if (ok) return
  }
  onEnd?.()
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
  }
}
