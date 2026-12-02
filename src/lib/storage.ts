// ===== التخزين المحلي (localStorage) =====
import type { Profile } from '../types'
import { levelFromXP, todayStr, yesterdayStr } from './utils'

const KEY = 'x_profile_v2'

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const p = JSON.parse(raw) as Profile
    // تصحيح المستوى حسب XP
    p.level = levelFromXP(p.xp)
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

export function createProfile(name: string, startLevel: number): Profile {
  const p: Profile = {
    name: name.trim(),
    level: startLevel,
    xp: (startLevel - 1) * 400,
    streak: 1,
    lastVisit: todayStr(),
    completedLessons: [],
    lessonStars: {},
    dailyLog: { date: todayStr(), count: 0 },
    conversationsWon: 0,
    savedWords: [],
    speechRate: 1,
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

// إضافة خبرة وإكمال درس + نجوم + عداد دروس اليوم
export function completeLesson(
  p: Profile,
  lessonId: string,
  xpGain: number,
  stars: number,
): Profile {
  p.xp += xpGain
  p.level = levelFromXP(p.xp)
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
