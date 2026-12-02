// ===== اختبار تحديد المستوى =====
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { WORD_BANK } from '../data/words'
import { BalloonX } from './BalloonX'
import { BigButton, GlowCard, ProgressBar } from './ui'
import { pickN, shuffle, cn } from '../lib/utils'
import { speak } from '../lib/tts'

interface Q {
  word: (typeof WORD_BANK)[number]
  options: string[]
  correct: string
}

// أسئلة متدرجة الصعوبة: من المستويات 1،2،4،6،8
function buildQuestions(): Q[] {
  const picks = [1, 2, 4, 6, 8].flatMap((lv) =>
    pickN(
      WORD_BANK.filter((w) => w.level === lv),
      2,
    ),
  )
  return picks.map((word) => {
    const distractors = pickN(
      WORD_BANK.filter((w) => w.en !== word.en && w.level <= word.level + 1),
      3,
    ).map((w) => w.ar)
    const options = shuffle([word.ar, ...distractors])
    return { word, options, correct: word.ar }
  })
}

export function PlacementTest({
  name,
  onFinish,
}: {
  name: string
  onFinish: (level: number) => void
}) {
  const questions = useMemo(buildQuestions, [])
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const q = questions[idx]
  const answered = picked !== null

  function pick(opt: string) {
    if (answered) return
    setPicked(opt)
    if (opt === q.correct) setScore((s) => s + 1)
    if (opt === q.correct) speak(q.word.en)
    setTimeout(() => {
      if (idx + 1 < questions.length) {
        setIdx(idx + 1)
        setPicked(null)
      } else {
        setDone(true)
      }
    }, 900)
  }

  if (done) {
    const ratio = score / questions.length
    let level = 1
    if (ratio >= 0.9) level = 7
    else if (ratio >= 0.7) level = 5
    else if (ratio >= 0.5) level = 4
    else if (ratio >= 0.3) level = 2

    const levelNames: Record<number, string> = {
      1: 'مبتدئ',
      2: 'مبتدئ متقدم',
      4: 'متوسط',
      5: 'متوسط متقدم',
      7: 'متقدم',
    }

    return (
      <div className="mx-auto flex min-h-[calc(100dvh-100px)] max-w-sm flex-col items-center justify-center px-4 py-8 text-center">
        <BalloonX mood="happy" size={140} />
        <h2 className="mt-4 text-2xl font-black text-gray-800">أحسنت يا {name}!</h2>
        <p className="mt-2 text-lg font-bold text-gray-600">
          نتيجتك: <span className="text-[#58cc02]">{score}/{questions.length}</span>
        </p>
        <p className="mt-1 font-bold text-gray-500">
          مستواك المقترح: <span className="text-[#1cb0f6]">{levelNames[level]}</span>
        </p>
        <div className="mt-6 w-full">
          <BigButton onClick={() => onFinish(level)}>🎯 ابدأ من هذا المستوى</BigButton>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-100px)] max-w-md flex-col justify-center px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BalloonX mood="excited" size={40} float={false} />
          <span className="text-sm font-bold text-gray-500">اختبار تحديد المستوى</span>
        </div>
        <span className="text-sm font-black text-gray-400">
          {idx + 1} / {questions.length}
        </span>
      </div>
      <ProgressBar value={(idx + (answered ? 1 : 0)) / questions.length} className="mb-6" />

      <GlowCard className="p-6">
        <p className="text-center text-sm font-bold text-gray-400">ما معنى هذه الكلمة؟</p>
        <div className="mt-3 flex items-center justify-center gap-3">
          <h3 className="text-4xl font-black tracking-tight text-gray-800">{q.word.en}</h3>
          <button
            onClick={() => speak(q.word.en)}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-xl text-blue-500 transition-transform active:scale-90"
            aria-label="استمع"
          >
            🔊
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2.5">
          {q.options.map((opt) => {
            const isCorrect = opt === q.correct
            const isPicked = opt === picked
            return (
              <motion.button
                key={opt}
                whileTap={answered ? undefined : { scale: 0.97 }}
                onClick={() => pick(opt)}
                className={cn(
                  'rounded-2xl border-2 px-4 py-3.5 text-lg font-bold transition-all',
                  !answered && 'border-gray-200 bg-white text-gray-700 hover:border-[#58cc02] hover:bg-[#58cc02]/5',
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
      </GlowCard>
    </div>
  )
}
