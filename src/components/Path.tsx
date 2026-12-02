// ===== المسار التعليمي: وحدات موضوعية → دروس متدرجة (نمط دولينجو) =====
import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  UNITS,
  PATH,
  nextLesson,
  isUnlocked,
  lessonXP,
  wordOfTheDay,
  type Lesson as LessonType,
} from '../data/curriculum'
import type { Profile } from '../types'
import { BalloonX } from './BalloonX'
import { JumpTest } from './JumpTest'
import { Emoji } from './Emoji'
import { RealImage } from './RealImage'
import { hasRealImage } from '../data/realImages'
import { GlowCard, ProgressBar, Reveal, SectionTitle } from './ui'
import { cn, levelProgress } from '../lib/utils'
import { speak } from '../lib/tts'
import { toggleSavedWord } from '../lib/storage'

export function Path({
  profile,
  onStartLesson,
  onUpdateProfile,
  onJump,
  onSetGoal,
}: {
  profile: Profile
  onStartLesson: (lesson: LessonType) => void
  onUpdateProfile: (p: Profile) => void
  onJump: (lessonId: string, method: 'test' | 'coins') => boolean
  onSetGoal: (minutes: number | null) => void
}) {
  const [collapsedUnits, setCollapsedUnits] = useState<Set<string>>(new Set())
  const [jumpLesson, setJumpLesson] = useState<LessonType | null>(null)
  const [jumpMode, setJumpMode] = useState<'choose' | 'test'>('choose')
  const [buyMsg, setBuyMsg] = useState<string | null>(null)
  const next = useMemo(() => nextLesson(profile.completedLessons), [profile.completedLessons])
  const wod = useMemo(() => wordOfTheDay(profile.completedLessons), [profile.completedLessons])

  const doneCount = profile.completedLessons.length
  const totalLessons = PATH.length

  function toggleUnit(id: string) {
    setCollapsedUnits((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  function openJump(lesson: LessonType) {
    setJumpLesson(lesson)
    setJumpMode('choose')
    setBuyMsg(null)
  }

  function closeJump() {
    setJumpLesson(null)
    setBuyMsg(null)
  }

  function handleJumpPass() {
    if (!jumpLesson) return
    onJump(jumpLesson.id, 'test')
    closeJump()
  }

  function handleJumpBuy() {
    if (!jumpLesson) return
    const ok = onJump(jumpLesson.id, 'coins')
    if (!ok) {
      setBuyMsg('💰 عملاتك غير كافية — تحتاج 40 عملة، أكمل دروساً لتجمعها')
    } else {
      closeJump()
    }
  }

  // أول وحدة تحتوي الدرس التالي تبقى مفتوحة تلقائياً
  const nextUnitId = next ? UNITS.find((u) => u.id === next.unitId)?.id : null

  return (
    <div className="px-4 pb-6">
      {/* بطاقة الترحيب */}
      <Reveal>
        <div className="mt-4 flex items-center gap-4">
          <BalloonX mood="happy" size={72} />
          <div className="flex-1">
            <h2 className="text-xl font-black text-gray-800">أهلاً {profile.name} 👋</h2>
            <p className="text-sm font-semibold text-gray-500">
              أكملت <span className="text-[#58cc02]">{doneCount}</span> من {totalLessons} درساً —
              تابع رحلتك!
            </p>
          </div>
        </div>
      </Reveal>

      {/* تقدم المستوى */}
      <Reveal delay={0.05}>
        <GlowCard className="mt-4 p-4">
          <div className="mb-1.5 flex items-center justify-between text-sm font-bold">
            <span className="text-gray-600">المستوى {profile.level}</span>
            <span className="text-gray-400">⚡ {profile.xp} XP</span>
          </div>
          <ProgressBar value={levelProgress(profile.xp)} />
          <p className="mt-1.5 text-[11px] font-semibold text-gray-400">
            كل 400 نقطة ترفعك مستوى جديداً
          </p>
        </GlowCard>
      </Reveal>

      {/* هدف الجلسة */}
      <Reveal delay={0.08}>
        <GlowCard className="mt-4 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-extrabold text-gray-700">🎯 هدف جلسة اليوم</p>
              <p className="text-[11px] font-semibold text-gray-400">
                عند إتمام الهدف تصلك رسالة تحفيزية بعدد ما تعلمته
              </p>
            </div>
            <span className="text-2xl">⏱️</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {[5, 10, 15, 30].map((m) => (
              <button
                key={m}
                onClick={() => onSetGoal(m)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-sm font-black transition-colors',
                  profile.dailyGoal === m
                    ? 'bg-[#58cc02] text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
                )}
              >
                {m} دقيقة
              </button>
            ))}
            <button
              onClick={() => onSetGoal(null)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-black transition-colors',
                profile.dailyGoal === null ? 'bg-gray-300 text-white' : 'bg-gray-100 text-gray-400',
              )}
            >
              بلا هدف
            </button>
          </div>
        </GlowCard>
      </Reveal>

      {/* كلمة اليوم */}
      {wod && (
        <Reveal delay={0.1}>
          <GlowCard className="mt-4 flex items-center gap-4 p-4">
            {hasRealImage(wod.en) ? (
              <RealImage word={wod.en} size={64} />
            ) : (
              <Emoji char={wod.icon} size={56} />
            )}
            <div className="flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#1cb0f6]">
                كلمة اليوم
              </p>
              <p className="text-xl font-black text-gray-800">{wod.en}</p>
              <p className="text-sm font-semibold text-gray-500">{wod.ar}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <IconBtn onClick={() => speak(wod.en)}>🔊</IconBtn>
              <IconBtn
                active={profile.savedWords.includes(wod.en)}
                onClick={() => onUpdateProfile(toggleSavedWord(profile, wod.en))}
              >
                ⭐
              </IconBtn>
            </div>
          </GlowCard>
        </Reveal>
      )}

      {/* زر المتابعة */}
      {next && (
        <Reveal delay={0.15}>
          <button
            onClick={() => onStartLesson(next)}
            className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#58cc02] px-6 py-4 text-lg font-black text-white shadow-[0_5px_0_#3f9e00] transition-all active:translate-y-[3px] active:shadow-none"
          >
            <Emoji char={next.icon} size={30} />
            متابعة الدرس: {next.titleEn}
            <span className="text-sm font-bold opacity-80">(+{lessonXP(next)} XP)</span>
          </button>
        </Reveal>
      )}

      {/* الوحدات والمسار */}
      <div className="mt-6">
        <SectionTitle
          icon="🗺️"
          title="المسار التعليمي"
          subtitle="وحدات موضوعية مترابطة — من التحيات حتى المفاهيم المتقدمة"
        />
      </div>

      <div className="space-y-4">
        {UNITS.map((unit, ui) => {
          const isNextUnit = unit.id === nextUnitId
          const isOpen = isNextUnit || !collapsedUnits.has(unit.id)
          const completed = unit.lessons.filter((l) => profile.completedLessons.includes(l.id)).length

          return (
            <Reveal key={unit.id} delay={Math.min(ui * 0.03, 0.2)}>
              <GlowCard className={cn('p-4', isNextUnit && 'ring-2 ring-[#58cc02]/40')}>
                <button
                  onClick={() => toggleUnit(unit.id)}
                  className="flex w-full items-center gap-3 text-right"
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{ background: `${unit.color}1a` }}
                  >
                    <Emoji char={unit.icon} size={30} />
                  </span>
                  <div className="flex-1">
                    <p className="font-extrabold text-gray-800">
                      {unit.title}
                      {isNextUnit && (
                        <span className="mr-2 rounded-full bg-[#58cc02]/15 px-2 py-0.5 text-[10px] font-black text-[#3f9e00]">
                          أنت هنا
                        </span>
                      )}
                    </p>
                    <p className="text-xs font-semibold text-gray-400">
                      {completed}/{unit.lessons.length} درساً — {unit.titleEn}
                    </p>
                  </div>
                  <span
                    className={cn('text-gray-300 transition-transform', isOpen && 'rotate-180')}
                  >
                    ▼
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-4 grid grid-cols-2 gap-y-2">
                    {unit.lessons.map((lesson, li) => {
                      const done = profile.completedLessons.includes(lesson.id)
                      const unlocked = isUnlocked(lesson.id, profile.completedLessons)
                      const row = Math.floor(li / 2)
                      const col = li % 2
                      return (
                        <div
                          key={lesson.id}
                          className="flex justify-center"
                          style={{
                            transform:
                              row % 2 === 1
                                ? col === 0
                                  ? 'translateX(46px)'
                                  : 'translateX(-46px)'
                                : undefined,
                          }}
                        >
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() =>
                              unlocked ? onStartLesson(lesson) : openJump(lesson)
                            }
                            className={cn(
                              'relative flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full border-b-4 transition-all',
                              done && 'border-[#3f9e00] bg-[#a8e063] text-white',
                              !done && unlocked && 'border-[#3f9e00] bg-white text-[#58cc02]',
                              !unlocked && 'cursor-pointer border-gray-200 bg-gray-100 text-gray-300',
                            )}
                            style={{
                              boxShadow: unlocked ? '0 3px 0 rgba(0,0,0,0.08)' : undefined,
                            }}
                          >
                            <Emoji
                              char={lesson.icon}
                              size={40}
                              className={cn('transition-all', !unlocked && 'opacity-80 grayscale')}
                            />
                            <span className="mt-0.5 max-w-[72px] truncate text-[10px] font-extrabold">
                              {lesson.titleEn}
                            </span>
                            {(profile.lessonStars[lesson.id] ?? 0) > 0 && (
                              <span className="mt-0.5 text-[8px] leading-none tracking-tighter text-yellow-500">
                                {'★'.repeat(profile.lessonStars[lesson.id] ?? 0)}
                              </span>
                            )}
                            {done && (
                              <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] text-[#3f9e00] shadow">
                                ✓
                              </span>
                            )}
                            {!unlocked && (
                              <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] shadow">
                                🔒
                              </span>
                            )}
                          </motion.button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </GlowCard>
            </Reveal>
          )
        })}
      </div>

      {/* انتهاء المسار */}
      {!next && (
        <div className="mt-8 flex flex-col items-center text-center">
          <BalloonX mood="love" size={130} />
          <p className="mt-3 text-xl font-black text-gray-800">🎉 مبروك! أكملت المسار كاملاً</p>
          <p className="text-sm font-semibold text-gray-500">
            أنت الآن من المحترفين — استمر بالمحادثات والجمل
          </p>
        </div>
      )}

      {/* نافذة الدرس المقفل */}
      <AnimatePresence>
        {jumpLesson && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={jumpMode === 'choose' ? closeJump : undefined}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
            >
              {jumpMode === 'choose' ? (
                <div className="text-center">
                  <span className="text-5xl">{jumpLesson.icon}</span>
                  <h3 className="mt-2 text-xl font-black text-gray-800">🔒 درس مقفل</h3>
                  <p className="mt-1 text-sm font-semibold text-gray-500">
                    «{jumpLesson.titleEn}» — أكمل الدروس قبله بالترتيب، أو افتحه الآن بإحدى
                    الطريقتين:
                  </p>

                  {buyMsg && (
                    <p className="mt-3 rounded-2xl bg-red-50 px-3 py-2 text-sm font-bold text-red-500">
                      {buyMsg}
                    </p>
                  )}

                  <div className="mt-4 space-y-2.5">
                    <button
                      onClick={() => setJumpMode('test')}
                      className="w-full rounded-2xl bg-[#58cc02] py-3 font-black text-white shadow-[0_4px_0_#3f9e00] active:translate-y-[3px] active:shadow-none"
                    >
                      🎯 اختبار التخطي (مجاني)
                    </button>
                    <p className="text-[11px] font-bold text-gray-400">
                      ⚠️ 3 إجابات خاطئة = تخسر الاختبار ويبقى القفل مغلقاً
                    </p>
                    <button
                      onClick={handleJumpBuy}
                      className="w-full rounded-2xl bg-yellow-400 py-3 font-black text-white shadow-[0_4px_0_#c98a00] active:translate-y-[3px] active:shadow-none"
                    >
                      💰 فتح فوري بـ 40 عملة (لديك {profile.coins})
                    </button>
                    <button
                      onClick={closeJump}
                      className="w-full rounded-2xl bg-gray-100 py-2.5 font-black text-gray-500"
                    >
                      إغلاق
                    </button>
                  </div>
                </div>
              ) : (
                <JumpTest
                  lesson={jumpLesson}
                  onPass={handleJumpPass}
                  onExit={closeJump}
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function IconBtn({
  children,
  onClick,
  active,
}: {
  children: React.ReactNode
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-xl text-lg transition-transform active:scale-90',
        active ? 'bg-yellow-100' : 'bg-gray-100 hover:bg-gray-200',
      )}
    >
      {children}
    </button>
  )
}
