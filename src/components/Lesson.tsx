// ===== الدرس التفاعلي: أصوات + نجوم + احتفال عند الإتمام =====
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Lesson } from '../data/curriculum'
import { lessonXP } from '../data/curriculum'
import { WORD_BANK } from '../data/words'
import type { Mood } from '../types'
import { BalloonX } from './BalloonX'
import { Emoji } from './Emoji'
import { RealImage } from './RealImage'
import { hasRealImage } from '../data/realImages'
import { SpeakButtons } from './SpeakButtons'
import { BigButton, ProgressBar, burstConfetti } from './ui'
import { cn, pickN, shuffle } from '../lib/utils'
import { speak, prefetchTts } from '../lib/tts'
import { playSfx } from '../lib/sounds'
import { lessonRewards } from '../lib/storage'

interface Q {
  word: (typeof WORD_BANK)[number]
  options: string[]
  correct: string
  real: boolean // مزيج عشوائي: صورة حقيقية أو إيموجي
}

export function LessonView({
  lesson,
  profileName,
  heartsCount = 7,
  onExit,
  onExitRequest,
  onComplete,
}: {
  lesson: Lesson
  profileName: string
  heartsCount?: number // 7 قلوب + القلوب الإضافية المشتراة
  onExit: () => void
  onExitRequest?: () => void // طلب خروج ودّي (رسالة تأكيد)
  onComplete: (xp: number, stars: number, coins: number) => void
}) {
  const startRef = useRef(Date.now())
  const questions = useMemo<Q[]>(
    () =>
      lesson.words.map((word) => {
        const distractors = pickN(
          WORD_BANK.filter((w) => w.en !== word.en && w.level <= word.level + 1).map((w) => w.ar),
          3,
        )
        // مزيج عشوائي: أحياناً صورة حقيقية وأحياناً إيموجي
        const real = hasRealImage(word.en) && Math.random() < 0.55
        return { word, options: shuffle([word.ar, ...distractors]), correct: word.ar, real }
      }),
    [lesson],
  )

  const [idx, setIdx] = useState(0)
  const [hearts, setHearts] = useState(heartsCount)
  const [correctCount, setCorrectCount] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ mood: Mood; key: number } | null>(null)
  const [starKey, setStarKey] = useState<number | null>(null)
  const [phase, setPhase] = useState<'quiz' | 'fail' | 'results'>('quiz')

  const q = questions[idx]
  const answered = picked !== null

  // 🎧 تشغيل تلقائي عند الانتقال لكل كلمة جديدة + تحميل مسبق للكلمة التالية
  useEffect(() => {
    if (phase !== 'quiz') return
    const t = setTimeout(() => speak(q.word.en), 350)
    // تسخين ذاكرة Cloudflare للكلمة التالية (طلبات صامتة)
    if (idx + 1 < questions.length) {
      prefetchTts(questions[idx + 1].word.en)
    }
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, phase])

  function showFeedback(mood: Mood) {
    setFeedback({ mood, key: Date.now() })
    setTimeout(() => setFeedback(null), 800)
  }

  function pick(opt: string) {
    if (answered || phase !== 'quiz') return
    setPicked(opt)
    const correct = opt === q.correct
    if (correct) {
      setCorrectCount((c) => c + 1)
      playSfx('correct') // نغمة نجاح خفيفة (بدون انفجار)
      setStarKey(Date.now()) // نجوم تظهر بشكل طبيعي
      showFeedback('happy')
    } else {
      const newHearts = hearts - 1
      setHearts(newHearts)
      playSfx('wrong') // صوت خطأ خفيف «نو»
      speak(q.word.en) // ينطق الكلمة ليتعلمها
      showFeedback('angry')
      if (newHearts <= 0) {
        setTimeout(() => setPhase('fail'), 900)
        return
      }
    }
    setTimeout(() => {
      if (idx + 1 < questions.length) {
        setIdx(idx + 1)
        setPicked(null)
      } else {
        finishLesson(correct)
      }
    }, 900)
  }

  function finishLesson(lastCorrect: boolean) {
    const finalCorrect = correctCount + (lastCorrect ? 1 : 0)
    const accuracy = Math.round((finalCorrect / questions.length) * 100)
    setPhase('results')
    if (accuracy >= 60) {
      // احتفال كبير بأشكال مختلفة + صوت إتمام (مثل أعياد الميلاد)
      setTimeout(() => {
        burstConfetti()
        playSfx('complete')
      }, 350)
    }
  }

  // ===== شاشة الرسوب =====
  if (phase === 'fail') {
    return (
      <div className="flex min-h-[calc(100dvh-100px)] flex-col items-center justify-center px-4 py-8 text-center">
        <BalloonX mood="sad" size={140} />
        <h2 className="mt-4 text-2xl font-black text-gray-800">لا بأس يا {profileName}!</h2>
        <p className="mt-2 max-w-xs font-semibold text-gray-500">
          نفدت قلوبك، لكن التعلم رحلة — أعد المحاولة وستنجح بالتأكيد 💪
        </p>
        <div className="mt-6 flex w-full max-w-xs flex-col gap-3">
          <BigButton
            onClick={() => {
              setIdx(0)
              setHearts(heartsCount)
              setCorrectCount(0)
              setPicked(null)
              setPhase('quiz')
            }}
          >
            🔄 حاول مجدداً
          </BigButton>
          <BigButton color="#e5e5e5" onClick={onExit}>
            العودة للمسار
          </BigButton>
        </div>
      </div>
    )
  }

  // ===== شاشة النتائج =====
  if (phase === 'results') {
    const xp = lessonXP(lesson)
    const accuracy = Math.round((correctCount / questions.length) * 100)
    const passed = accuracy >= 60
    const stars = !passed
      ? 0
      : correctCount === questions.length && hearts === 3
        ? 3
        : accuracy >= 80
          ? 2
          : 1

    return (
      <div className="flex min-h-[calc(100dvh-100px)] flex-col items-center justify-center px-4 py-8 text-center">
        <BalloonX mood={passed ? 'love' : 'sad'} size={120} />
        <h2 className="mt-3 text-3xl font-black text-gray-800">
          {passed ? 'درس مكتمل! 🎉' : 'اقتربت!'}
        </h2>
        <p className="mt-1 font-bold text-gray-500">
          {passed ? `أحسنت يا ${profileName}!` : 'راجع الدرس وحاول من جديد'}
        </p>

        {/* النجوم المكتسبة */}
        {passed && (
          <div className="mt-4 flex gap-2">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                initial={{ scale: 0, rotate: -120, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ delay: 0.35 + i * 0.35, type: 'spring', stiffness: 260, damping: 12 }}
                onAnimationStart={() => i === 0 && setTimeout(() => playSfx('star'), 400)}
                className={cn('text-5xl', i < stars ? '' : 'opacity-25 grayscale')}
              >
                ⭐
              </motion.span>
            ))}
          </div>
        )}

        <div className="mt-5 grid w-full max-w-xs grid-cols-2 gap-3">
          <Stat label="الإجابات الصحيحة" value={`${correctCount}/${questions.length}`} color="#58cc02" />
          <Stat label="الدقة" value={`${accuracy}%`} color="#1cb0f6" />
          <Stat label="نقاط الخبرة" value={`+${xp} XP`} color="#ffc800" />
          <Stat label="عملات" value={`+${lessonRewards(stars).coins} 💰`} color="#f5a623" />
        </div>

        <p className="mt-4 text-sm font-bold text-gray-400">
          ⏱️ استغرقت {Math.max(1, Math.round((Date.now() - startRef.current) / 60000))} دقيقة • 📚
          تعلمت {lesson.words.length} كلمات جديدة
        </p>

        <div className="mt-6 w-full max-w-xs">
          <BigButton
            onClick={() =>
              onComplete(passed ? xp : Math.floor(xp / 3), passed ? stars : 0, lessonRewards(stars).coins)
            }
          >
            {passed ? 'متابعة 🚀' : 'إعادة الدرس 🔄'}
          </BigButton>
        </div>
      </div>
    )
  }

  // ===== شاشة الاختبار =====
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 py-5">
      {/* الرأس */}
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={onExitRequest ?? onExit}
          className="rounded-xl px-3 py-1.5 text-sm font-black text-gray-400 transition-colors hover:bg-gray-100"
        >
          ✕ خروج
        </button>
        <div className="flex items-center gap-2 text-center">
          <span className="text-2xl">{lesson.icon}</span>
          <span className="text-sm font-extrabold text-gray-600">{lesson.titleEn}</span>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-sm font-black text-red-500">
          ❤️ {hearts}
        </span>
      </div>

      <ProgressBar value={(idx + (answered ? 1 : 0)) / questions.length} className="mb-4" />

      {/* رد فعل البالون */}
      <div className="pointer-events-none flex h-16 items-center justify-center">
        <AnimatePresence>
          {feedback && (
            <motion.div
              key={feedback.key}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <BalloonX mood={feedback.mood} size={72} float={false} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* السؤال — مستطيل طولي مركّز */}
      <div className="relative flex flex-1 flex-col justify-center rounded-[28px] border-2 border-black/5 bg-white p-6 shadow-sm">
        {/* نجوم الإجابة الصحيحة */}
        <AnimatePresence>
          {starKey && (
            <motion.div
              key={starKey}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const angle = (i * 60 * Math.PI) / 180
                return (
                  <motion.span
                    key={i}
                    className="absolute text-2xl"
                    initial={{ opacity: 1, scale: 0.2, x: 0, y: 0 }}
                    animate={{
                      opacity: 0,
                      scale: 1.3,
                      x: Math.cos(angle) * 85,
                      y: Math.sin(angle) * 75 - 15,
                    }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  >
                    ⭐
                  </motion.span>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-sm font-bold text-gray-400">ما معنى هذه الكلمة؟</p>
        <div className="mt-4 flex items-center justify-center gap-4">
          {q.real ? (
            <RealImage word={q.word.en} size={110} />
          ) : (
            <Emoji char={q.word.icon} size={64} />
          )}
          <h3 className="text-3xl font-black tracking-tight text-gray-800">{q.word.en}</h3>
          <SpeakButtons text={q.word.en} />
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3">
          {q.options.map((opt) => {
            const isCorrect = opt === q.correct
            const isPicked = opt === picked
            return (
              <motion.button
                key={opt}
                whileTap={answered ? undefined : { scale: 0.95, y: 2 }}
                onClick={() => pick(opt)}
                className={cn(
                  'answer-btn',
                  !answered && 'answer-btn-idle',
                  answered && isCorrect && 'answer-btn-correct',
                  answered && isPicked && !isCorrect && 'answer-btn-wrong',
                  answered && !isPicked && !isCorrect && 'answer-btn-dimmed',
                )}
              >
                <span className="flex items-center justify-center gap-2">
                  {opt}
                  {answered && isCorrect && <span className="text-xl">✓</span>}
                  {answered && isPicked && !isCorrect && <span className="text-xl">✗</span>}
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-2xl border-2 border-black/5 bg-white p-4">
      <p className="text-2xl font-black" style={{ color }}>
        {value}
      </p>
      <p className="mt-0.5 text-xs font-bold text-gray-400">{label}</p>
    </div>
  )
}
