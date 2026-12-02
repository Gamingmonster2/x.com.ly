// ===== أنواع عامة =====
export type Mood = 'idle' | 'happy' | 'sad' | 'angry' | 'excited' | 'love'

export type Tab = 'home' | 'letters' | 'sentences' | 'chat' | 'dictionary' | 'profile'

export interface Profile {
  name: string
  level: number // 1-10 (مشتق من XP)
  xp: number // إجمالي نقاط الخبرة
  coins: number // عملات المتجر
  streak: number // أيام متتالية
  lastVisit: string // YYYY-MM-DD
  completedLessons: string[] // معرفات الدروس المكتملة
  lessonStars: Record<string, number> // معرف الدرس → عدد النجوم (1-3)
  dailyLog: { date: string; count: number } // دروس اليوم (لإنجاز 5 دروس يومياً)
  conversationsWon: number // محادثات مكتملة بنجاح
  jumpsPassed: number // اختبارات تخطي ناجحة
  avatar: string // الصورة الرمزية الحالية (إيموجي)
  avatars: string[] // الصور الرمزية المميزة المشتراة
  heartBonus: number // قلوب إضافية دائمة (0-2)
  savedWords: string[] // كلمات محفوظة في القاموس
  speechRate: number // سرعة النطق 0.5-1.5
  voiceName: string | null // صوت المتصفح المحدد (null = تلقائي)
  voiceStyle: 'auto' | 'male' | 'female' // نمط الصوت: تلقائي/رجال/نساء (أصوات بشرية)
  dailyGoal: number | null // هدف الجلسة بالدقائق (null = بلا هدف)
  googleEmail: string | null // بريد جوجل المرتبط (إن سجّل بجوجل)
}
