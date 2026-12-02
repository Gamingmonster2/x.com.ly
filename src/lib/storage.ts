// ===== التخزين المحلي (localStorage) =====
import type { Profile } from '../types'
import { PATH } from '../data/curriculum'
import { levelFromXP, todayStr, yesterdayStr } from './utils'

const KEY = 'x_profile_v2'

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const p = JSON.parse(raw) as Profile
    // تصحيح المستوى حسب XP + قيم افتراضية للحقول الجديدة
    p.level = levelFromXP(p.xp)
    if (!p.voiceStyle) p.voiceStyle = 'auto'
    if (!p.lessonStars) p.lessonStars = {}
    if (!p.dailyLog) p.dailyLog = { date: todayStr(), count: 0 }
    if (!p.avatars) p.avatars = []
    return p
  } catch {
    return null
  }
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* تجاهل */
  }
}

export function clearProfile() {
  localStorage.removeItem(KEY)
}

export function createProfile(name: string, startLevel: number, googleEmail: string | null = null): Profile {
  const p: Profile = {
    name: name.trim(),
    level: startLevel,
    xp: (startLevel - 1) * 400,
    coins: 50, // هدية ترحيبية
    streak: 1,
    lastVisit: todayStr(),
    completedLessons: [],
    lessonStars: {},
    dailyLog: { date: todayStr(), count: 0 },
    conversationsWon: 0,
    jumpsPassed: 0,
    avatar: '🎈',
    avatars: [],
    heartBonus: 0,
    savedWords: [],
    speechRate: 1,
    voiceName: null,
    voiceStyle: 'auto',
    dailyGoal: null,
    googleEmail,
  }
  saveProfile(p)
  return p
}

// تحديث سلسلة الأيام المتتالية
export function refreshStreak(p: Profile): Profile {
  const today = todayStr()
  if (p.lastVisit === today) return p
  if (p.lastVisit === yesterdayStr()) {
    p.streak += 1
  } else {
    p.streak = 1
  }
  p.lastVisit = today
  saveProfile(p)
  return p
}

// إضافة خبرة وإكمال درس + نجوم + عملات + عداد دروس اليوم
export function completeLesson(
  p: Profile,
  lessonId: string,
  xpGain: number,
  stars: number,
  coinsGain: number,
): Profile {
  p.xp += xpGain
  p.level = levelFromXP(p.xp)
  p.coins += coinsGain
  if (!p.completedLessons.includes(lessonId)) {
    p.completedLessons.push(lessonId)
  }
  if (stars > 0) {
    p.lessonStars = { ...p.lessonStars, [lessonId]: Math.max(p.lessonStars[lessonId] ?? 0, stars) }
  }
  // عداد دروس اليوم
  const today = todayStr()
  if (p.dailyLog.date === today) {
    p.dailyLog.count += 1
  } else {
    p.dailyLog = { date: today, count: 1 }
  }
  saveProfile(p)
  return p
}

// إتمام محادثة بنجاح
export function addConversationWin(p: Profile): Profile {
  p.conversationsWon += 1
  p.coins += 2
  saveProfile(p)
  return p
}

// ===== مكافآت الدروس (نفس الصيغة في التخزين وفي شاشة النتائج) =====
export function lessonRewards(stars: number): { coins: number } {
  return { coins: stars > 0 ? 5 + (stars === 3 ? 5 : 0) : 0 }
}

// ===== تخطي قفل: فتح كل الدروس حتى الدرس المستهدف =====
// method: 'test' → مكافأة XP وعملات | 'coins' → خصم عملات
// يعيد null إذا كانت العملات غير كافية
export function jumpUnlock(
  p: Profile,
  lessonId: string,
  opts: { method: 'test' | 'coins' } = { method: 'test' },
): Profile | null {
  const idx = PATH.findIndex((l) => l.id === lessonId)
  if (idx === -1) return p
  if (opts.method === 'coins') {
    if (p.coins < 40) return null
    p.coins -= 40
  } else {
    p.xp += 15
    p.level = levelFromXP(p.xp)
    p.coins += 10
    p.jumpsPassed += 1
  }
  for (let i = 0; i <= idx; i++) {
    const id = PATH[i].id
    if (!p.completedLessons.includes(id)) {
      p.completedLessons.push(id)
    }
  }
  saveProfile(p)
  return p
}

// ===== المتجر =====
export function buyHeart(p: Profile): Profile | null {
  if (p.heartBonus >= 2 || p.coins < 150) return null
  p.coins -= 150
  p.heartBonus += 1
  saveProfile(p)
  return p
}

export function buyAvatar(p: Profile, id: string, price: number): Profile | null {
  if (p.avatars.includes(id) || p.coins < price) return null
  p.coins -= price
  p.avatars.push(id)
  saveProfile(p)
  return p
}

export function setAvatar(p: Profile, icon: string): Profile {
  p.avatar = icon
  saveProfile(p)
  return p
}

// حفظ كلمة في القاموس الشخصي
export function toggleSavedWord(p: Profile, en: string): Profile {
  if (p.savedWords.includes(en)) {
    p.savedWords = p.savedWords.filter((w) => w !== en)
  } else {
    p.savedWords.push(en)
  }
  saveProfile(p)
  return p
}
