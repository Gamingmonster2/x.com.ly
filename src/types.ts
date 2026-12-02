// ===== أنواع عامة =====
export type Mood = 'idle' | 'happy' | 'sad' | 'angry' | 'excited' | 'love'

export type Tab = 'home' | 'letters' | 'sentences' | 'chat' | 'dictionary' | 'profile'

export interface Profile {
  name: string
  level: number // 1-10 (مشتق من XP)
  xp: number // إجمالي نقاط الخبرة
  streak: number // أيام متتالية
  lastVisit: string // YYYY-MM-DD
  completedLessons: string[] // معرفات الدروس المكتملة
  lessonStars: Record<string, number> // معرف الدرس → عدد النجوم (1-3)
  dailyLog: { date: string; count: number } // دروس اليوم (لإنجاز 5 دروس يومياً)
  conversationsWon: number // محادثات مكتملة بنجاح
  savedWords: string[] // كلمات محفوظة في القاموس
  speechRate: number // سرعة النطق 0.5-1.5
}
