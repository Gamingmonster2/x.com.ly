// ===== اختبار التخطي: 3 أخطاء = خسارة وبقاء القفل (مثل دولينجو) =====
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Lesson } from '../data/curriculum'
import { WORD_BANK } from '../data/words'
import { BalloonX } from './BalloonX'
import { Emoji } from './Emoji'
import { RealImage } from './RealImage'
import { hasRealImage } from '../data/realImages'
import { SpeakButtons } from './SpeakButtons'
import { ProgressBar } from './ui'
import { cn, pickN, shuffle } from '../lib/utils'
import { speak } from '../lib/tts'
import { playSfx } from '../lib/sounds'

interface Q {
  word: (typeof WORD_BANK)[number]
  options: string[]
  correct: string
}

const TEST_LIVES = 3 // 3 أخطاء = خسارة

export function JumpTest({
  lesson,
  onPass,
  onExit,
}: {
  lesson: Lesson
  onPass: () => void
  onExit: () => void
}) {
  const questions = useMemo<Q[]>(() => {
    const base = lesson.words.map((word) => {
      const distractors = pickN(
        WORD_BANK.filter((w) => w.en !== word.en && w.level <= word.level + 1).map((w) => w.ar),
        3,
      )
      return { word, options: shuffle([word.ar, ...distractors]), correct: word.ar }
    })
    // أضف كلمات من دروس لاحقة لتحدٍّ أكبر
    const extra = pickN(
      WORD_BANK.filter((w) => w.level > lesson.level).map((word) => {
        const distractors = pickN(
          WORD_BANK.filter((x) => x.en !== word.en && x.level <= word.level + 1).map((x) => x.ar),
          3,
        )
        return { word, options: shuffle([word.ar, ...distractors]), correct: word.ar }
      }),
      4,
    )
    return shuffle([...base, ...extra])
  }, [lesson])

  const [idx, setIdx] = useState(0)
  const [lives, setLives] = useState(TEST_LIVES)
  const [picked, setPicked] = useState<string | null>(null)
  const [phase, setPhase] = useState<'quiz' | 'fail' | 'pass'>('quiz')

  const q = questions[idx]
  const answered = picked !== null

  // 🎧 تشغيل تلقائي لكل كلمة جديدة
  useEffect(() => {
    if (phase !== 'quiz') return
    const t = setTimeout(() => speak(q.word.en), 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, phase])

  function pick(opt: string) {
    if (answered || phase !== 'quiz') return
    setPicked(opt)
    const correct = opt === q.correct
    if (correct) {
      playSfx('correct')
    } else {
      const newLives = lives - 1
      setLives(newLives)
      playSfx('wrong')
      if (newLives <= 0) {
        setTimeout(() => setPhase('fail'), 800)
        return
      }
    }
    setTimeout(() => {
      if (idx + 1 < questions.length) {
        setIdx(idx + 1)
        setPicked(null)
      } else {
        setPhase('pass')
        setTimeout(() => playSfx('complete'), 200)
      }
    }, 800)
  }

  if (phase === 'fail') {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <BalloonX mood="sad" size={110} />
        <h3 className="mt-3 text-xl font-black text-gray-800">لم يُفتح القفل 🔒</h3>
        <p className="mt-1 max-w-xs text-sm font-semibold text-gray-500">
          خسرت بأكثر من {TEST_LIVES} أخطاء — أكمل الدروس السابقة ثم عد للمحاولة من جديد
        </p>
        <button
          onClick={onExit}
          className="mt-5 rounded-2xl bg-gray-100 px-8 py-3 font-black text-gray-600"
        >
          حسناً
        </button>
      </div>
    )
  }

  if (phase === 'pass') {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <BalloonX mood="love" size={110} />
        <h3 className="mt-3 text-xl font-black text-gray-800">القفل مفتوح! 🎉</h3>
        <p className="mt-1 text-sm font-semibold text-gray-500">
          أحسنت! تم فتح هذا الدرس وكل ما قبله
        </p>
        <button
          onClick={onPass}
          className="mt-5 rounded-2xl bg-[#58cc02] px-8 py-3 font-black text-white shadow-[0_4px_0_#3f9e00] active:translate-y-[3px] active:shadow-none"
        >
          متابعة 🚀
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-black text-gray-400">
          اختبار التخطي — {lesson.titleEn}
        </span>
        <span className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-sm font-black text-red-500">
          ❤️ {lives}
        </span>
      </div>
      <ProgressBar value={idx / questions.length} className="mb-5" />

      <div className="relative rounded-3xl border-2 border-black/5 bg-white p-5">
        <AnimatePresence>
          {answered && picked === q.correct && (
            <motion.div
              key={`ok-${idx}`}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                initial={{ scale: 0.2 }}
                animate={{ scale: 1.4, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="text-6xl"
              >
                ✅
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-sm font-bold text-gray-400">ما معنى هذه الكلمة؟</p>
        <div className="mt-3 flex items-center justify-center gap-4">
          {hasRealImage(q.word.en) ? (
            <RealImage word={q.word.en} size={96} />
          ) : (
            <Emoji char={q.word.icon} size={56} />
          )}
          <h3 className="text-3xl font-black tracking-tight text-gray-800">{q.word.en}</h3>
          <SpeakButtons text={q.word.en} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5">
          {q.options.map((opt) => {
            const isCorrect = opt === q.correct
            const isPicked = opt === picked
            return (
              <motion.button
                key={opt}
                whileTap={answered ? undefined : { scale: 0.97 }}
                onClick={() => pick(opt)}
                className={cn(
                  'rounded-2xl border-2 px-4 py-3 font-bold transition-all',
                  !answered && 'border-gray-200 bg-white text-gray-700 hover:border-[#58cc02]',
                  answered && isCorrect && 'border-[#58cc02] bg-[#58cc02]/15 text-[#3f9e00]',
                  answered && isPicked && !isCorrect && 'border-red-300 bg-red-50 text-red-500',
                  answered && !isPicked && !isCorrect && 'border-gray-100 text-gray-300',
                )}
              >
                {opt}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
