// ===== النطق الصوتي: مصادر متعددة مجانية بدون تسجيل دخول =====
// 1) Web Speech API (speechSynthesis) — المصدر الأساسي
// 2) Google Translate TTS — احتياطي (رابط صوتي مباشر)
// 3) DictionaryAPI.dev — صوت الكلمات من القواميس المفتوحة

let cachedVoices: SpeechSynthesisVoice[] = []
let globalRate = 1

// سرعة نطق عامة (تُضبط من الملف الشخصي)
export function setGlobalRate(r: number) {
  globalRate = Math.min(1.5, Math.max(0.5, r))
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

// المصدر 1: speechSynthesis
function speakWithSynthesis(text: string, rate: number, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = rate
    const voice = pickEnglishVoice()
    if (voice) u.voice = voice
    u.onend = () => onEnd?.()
    u.onerror = () => onEnd?.()
    window.speechSynthesis.speak(u)
    return true
  } catch {
    return false
  }
}

// المصدر 2: جوجل
function speakWithGoogle(text: string, onEnd?: () => void): boolean {
  try {
    speakViaAudio(googleTtsUrl(text), onEnd)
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
  // المصدر 3 (للكلمات المفردة فقط)
  if (!clean.includes(' ')) {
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
