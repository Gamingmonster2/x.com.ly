// ===== مؤثرات صوتية: مزيج عشوائي من عدة أصوات لكل حدث (من Pixabay) =====
// الأصوات محفوظة في public/sounds/ — كل حدث لديه عدة ملفات تتبدل عشوائياً
// بدون تكرار متتالي، مع نغمة احتياطية (Web Audio) إن تعذر التشغيل.

export type SfxName = 'correct' | 'wrong' | 'complete' | 'star' | 'victory'

const SFX: Record<SfxName, string[]> = {
  // 5 أصوات نجاح مختلفة
  correct: [1, 2, 3, 4, 5].map((i) => `/sounds/correct/${i}.mp3`),
  // 3 أصوات خطأ مختلفة
  wrong: [1, 2, 3].map((i) => `/sounds/wrong/${i}.mp3`),
  // صوت الاحتفال بالإتمام (آلات فقط — بدون صوت بشري)
  complete: [1].map((i) => `/sounds/complete/${i}.mp3`),
  // صوتان لرنّة النجمة
  star: [1, 2].map((i) => `/sounds/star/${i}.mp3`),
  // صوت «You Win» الصوتي — مكافأة خاصة فقط (إتمام وحدة أو جلسة طويلة)
  victory: [1].map((i) => `/sounds/victory/${i}.mp3`),
}

// تتبع آخر صوت لتجنب تكراره مباشرة
const lastIndex: Partial<Record<SfxName, number>> = {}

function pickRandom(list: string[], name: SfxName): string {
  if (list.length === 1) return list[0]
  let i = Math.floor(Math.random() * list.length)
  if (i === lastIndex[name]) {
    i = (i + 1) % list.length
  }
  lastIndex[name] = i
  return list[i]
}

let ctx: AudioContext | null = null

function audioCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
    }
    return ctx
  } catch {
    return null
  }
}

// نغمة احتياطية (Web Audio) تعمل فوراً بدون ملفات
function beep(freqs: number[], dur = 0.12, type: OscillatorType = 'sine') {
  const ac = audioCtx()
  if (!ac) return
  try {
    if (ac.state === 'suspended') ac.resume()
    let t = ac.currentTime + 0.02
    freqs.forEach((f) => {
      const o = ac.createOscillator()
      const g = ac.createGain()
      o.type = type
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      o.connect(g)
      g.connect(ac.destination)
      o.start(t)
      o.stop(t + dur + 0.05)
      t += dur * 0.85
    })
  } catch {
    /* تجاهل */
  }
}

// نغمات احتياطية مناسبة لكل حدث
const FALLBACKS: Record<SfxName, () => void> = {
  correct: () => beep([880, 1174.66], 0.12), // نغمة صاعدة خفيفة تحفيزية
  wrong: () => beep([311, 233], 0.18, 'triangle'), // «نو» خفيفة هابطة
  complete: () => beep([523.25, 659.25, 783.99, 1046.5], 0.15), // سلم صاعد احتفالي
  star: () => beep([1567.98], 0.16, 'triangle'), // رنّة نجمة عالية
  victory: () => beep([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.18), // انتصار ممتد
}

let muted = false

export function setSfxMuted(m: boolean) {
  muted = m
}

export function isSfxMuted() {
  return muted
}

export function playSfx(name: SfxName, volume = 0.9) {
  if (muted) return
  const src = pickRandom(SFX[name], name)
  let played = false
  const fallback = () => {
    if (!played) {
      played = true
      FALLBACKS[name]()
    }
  }
  try {
    const a = new Audio(src)
    a.volume = volume
    a.onerror = fallback
    const p = a.play()
    if (p && typeof p.catch === 'function') p.catch(fallback)
    // إن لم يبدأ التشغيل خلال مهلة (ملف غير موجود) → نغمة احتياطية
    setTimeout(() => {
      if (a.readyState < 2 && !played) fallback()
    }, 700)
  } catch {
    fallback()
  }
}
