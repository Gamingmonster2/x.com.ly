// ===== الإنجازات: مكافآت تظهر في الحساب عند تحقيق أهداف =====
import type { Profile } from '../types'

export interface Achievement {
  id: string
  icon: string
  title: string
  desc: string
  check: (p: Profile) => boolean
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-lesson', icon: '🎓', title: 'الخطوة الأولى', desc: 'أكمل درسك الأول', check: (p) => p.completedLessons.length >= 1 },
  { id: 'five-lessons', icon: '📚', title: 'مثابر', desc: 'أكمل 5 دروس', check: (p) => p.completedLessons.length >= 5 },
  { id: 'ten-lessons', icon: '📖', title: 'مجتهد', desc: 'أكمل 10 دروس', check: (p) => p.completedLessons.length >= 10 },
  { id: 'twenty-five-lessons', icon: '🏆', title: 'بطل المعرفة', desc: 'أكمل 25 درساً', check: (p) => p.completedLessons.length >= 25 },
  { id: 'fifty-lessons', icon: '🥇', title: 'أسطورة المسار', desc: 'أكمل 50 درساً', check: (p) => p.completedLessons.length >= 50 },
  { id: 'perfect-lesson', icon: '🌟', title: 'درس مثالي', desc: 'احصل على 3 نجوم في درس', check: (p) => Object.values(p.lessonStars).some((s) => s >= 3) },
  { id: 'five-a-day', icon: '⚡', title: 'مدمن تعلّم', desc: 'أكمل 5 دروس في يوم واحد', check: (p) => p.dailyLog.count >= 5 },
  { id: 'streak-3', icon: '🔥', title: 'على الطريق', desc: 'سلسلة 3 أيام متتالية', check: (p) => p.streak >= 3 },
  { id: 'streak-7', icon: '☄️', title: 'لا يتوقف', desc: 'سلسلة 7 أيام متتالية', check: (p) => p.streak >= 7 },
  { id: 'level-5', icon: '💎', title: 'نصف الطريق', desc: 'الوصول إلى المستوى 5', check: (p) => p.level >= 5 },
  { id: 'level-10', icon: '👑', title: 'أسطورة', desc: 'الوصول إلى المستوى 10', check: (p) => p.level >= 10 },
  { id: 'words-10', icon: '⭐', title: 'جامع الكلمات', desc: 'احفظ 10 كلمات في قاموسك', check: (p) => p.savedWords.length >= 10 },
  { id: 'first-chat', icon: '🗣️', title: 'متحدث', desc: 'أكمل أول محادثة بنجاح', check: (p) => p.conversationsWon >= 1 },
  { id: 'chats-4', icon: '🎤', title: 'محاور', desc: 'أكمل كل سيناريوهات المحادثة', check: (p) => p.conversationsWon >= 4 },
  { id: 'first-jump', icon: '🚀', title: 'متخطٍّ', desc: 'اجتز اختبار تخطي بنجاح', check: (p) => p.jumpsPassed >= 1 },
  { id: 'collector', icon: '🖼️', title: 'جامع الصور', desc: 'اشترِ صورتين رمزيتين مميزتين', check: (p) => p.avatars.length >= 2 },
  { id: 'heart-up', icon: '❤️‍🔥', title: 'قلب قوي', desc: 'اشترِ قلباً إضافياً دائماً', check: (p) => p.heartBonus >= 1 },
]

export function unlockedList(p: Profile): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.check(p))
}

export function newUnlocked(before: Profile, after: Profile): Achievement[] {
  const b = new Set(unlockedList(before).map((a) => a.id))
  return unlockedList(after).filter((a) => !b.has(a.id))
}
