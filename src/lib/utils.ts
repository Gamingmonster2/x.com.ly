import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// خلط عشوائي
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// اختيار عدد عشوائي من مصفوفة
export function pickN<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, Math.min(n, arr.length))
}

// تاريخ اليوم بصيغة YYYY-MM-DD
export function todayStr(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

// تاريخ الأمس
export function yesterdayStr(): string {
  const d = new Date(Date.now() - 86400000)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

// المستوى (1-10) من نقاط الخبرة: كل 400 XP = مستوى
export function levelFromXP(xp: number): number {
  return Math.min(10, 1 + Math.floor(xp / 400))
}

// نسبة التقدم داخل المستوى الحالي
export function levelProgress(xp: number): number {
  if (levelFromXP(xp) >= 10) return 1
  return (xp % 400) / 400
}

// الدوري حسب المستوى
export function leagueOf(level: number): { name: string; icon: string; color: string } {
  if (level <= 3) return { name: 'مبتدئ', icon: '🥈', color: '#A0A0A0' }
  if (level <= 7) return { name: 'متوسط', icon: '🥇', color: '#FFD700' }
  return { name: 'محترف', icon: '💎', color: '#00d4ff' }
}
