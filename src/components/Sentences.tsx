// ===== قسم الجمل: جمل شائعة مصنفة + تدريب =====
import { useState } from 'react'
import { motion } from 'framer-motion'
import { SENTENCE_CATEGORIES } from '../data/sentences'
import { BalloonX } from './BalloonX'
import { Emoji } from './Emoji'
import { GlowCard, ProgressBar, Reveal, SectionTitle } from './ui'
import { cn, pickN, shuffle } from '../lib/utils'
import { speak } from '../lib/tts'
import { playSfx } from '../lib/sounds'

export function Sentences() {
  const [catId, setCatId] = useState(SENTENCE_CATEGORIES[0].id)
  const [mode, setMode] = useState<'browse' | 'quiz'>('browse')

  const cat = SENTENCE_CATEGORIES.find((c) => c.id === catId)!

  return (
    <div className="px-4 pb-6">
      <div className="mt-4">
        <SectionTitle
          icon="💬"
          title="الجمل الشائعة"
          subtitle="جمل حقيقية تستخدمها يومياً — مصنفة حسب الموقف"
        />
      </div>

      {/* التصنيفات */}
      <div className="mb-4 flex flex-wrap gap-2">
        {SENTENCE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCatId(c.id)
              setMode('browse')
            }}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-bold transition-colors',
              catId === c.id ? 'bg-[#58cc02] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
            )}
          >
            {c.icon} {c.title}
          </button>
        ))}
      </div>

      {/* تبديل الوضع */}
      <div className="mb-4 flex rounded-2xl bg-gray-100 p-1">
        {(
          [
            ['browse', '📚 تصفح'],
            ['quiz', '🎯 تدريب'],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              'flex-1 rounded-xl py-2 text-sm font-black transition-all',
              mode === m ? 'bg-white text-[#3f9e00] shadow' : 'text-gray-500',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'browse' ? (
        <div className="space-y-2.5">
          {cat.sentences.map((s, i) => (
            <Reveal key={s.en} delay={Math.min(i * 0.03, 0.25)}>
              <GlowCard className="flex items-center gap-3 p-4">
                <Emoji char={cat.icon} size={30} />
                <div className="flex-1">
                  <p className="font-extrabold text-gray-800" dir="ltr">
                    {s.en}
                  </p>
                  <p className="text-sm font-semibold text-gray-500">{s.ar}</p>
                </div>
                <button
                  onClick={() => speak(s.en)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-500 transition-transform active:scale-90"
                  aria-label="استمع"
                >
                  🔊
                </button>
              </GlowCard>
            </Reveal>
          ))}
        </div>
      ) : (
        <QuizMode cat={cat} />
      )}
    </div>
  )
}

// ===== وضع التدريب: اختر الترجمة الصحيحة =====
function QuizMode({ cat }: { cat: (typeof SENTENCE_CATEGORIES)[number] }) {
  const [questions, setQuestions] = useState(() =>
    pickN(cat.sentences, 5).map((s) => ({
      s,
      options: shuffle([
        s.ar,
        ...pickN(
          cat.sentences.filter((x) => x.en !== s.en).map((x) => x.ar),
          2,
        ),
      ]),
    })),
  )
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const q = questions[idx]
  const answered = picked !== null

  function pick(opt: string) {
    if (answered) return
    setPicked(opt)
    if (opt === q.s.ar) {
      setScore((s) => s + 1)
      playSfx('correct')
      speak(q.s.en)
    } else {
      playSfx('wrong')
    }
    setTimeout(() => {
      if (idx + 1 < questions.length) {
        setIdx(idx + 1)
        setPicked(null)
      } else setDone(true)
    }, 900)
  }

  function restart() {
    setQuestions(
      pickN(cat.sentences, 5).map((s) => ({
        s,
        options: shuffle([
          s.ar,
          ...pickN(
            cat.sentences.filter((x) => x.en !== s.en).map((x) => x.ar),
            2,
          ),
        ]),
      })),
    )
    setIdx(0)
    setPicked(null)
    setScore(0)
    setDone(false)
  }

  if (done) {
    const ratio = score / questions.length
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <BalloonX mood={ratio >= 0.6 ? 'happy' : 'sad'} size={120} />
        <h3 className="mt-3 text-2xl font-black text-gray-800">
          {ratio >= 0.6 ? 'رائع!' : 'حاول مجدداً'}
        </h3>
        <p className="mt-1 font-bold text-gray-500">
          نتيجتك: {score} من {questions.length}
        </p>
        <button
          onClick={restart}
          className="mt-5 rounded-2xl bg-[#58cc02] px-8 py-3 font-black text-white shadow-[0_4px_0_#3f9e00] active:translate-y-[3px] active:shadow-none"
        >
          🔄 تدريب جديد
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-gray-400">
        <span>
          السؤال {idx + 1} / {questions.length}
        </span>
        <span>✅ {score}</span>
      </div>
      <ProgressBar value={(idx + (answered ? 1 : 0)) / questions.length} className="mb-5" />

      <GlowCard className="p-6">
        <div className="flex items-center justify-center gap-3">
          <p dir="ltr" className="text-2xl font-black text-gray-800">
            {q.s.en}
          </p>
          <button
            onClick={() => speak(q.s.en)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-500 active:scale-90"
          >
            🔊
          </button>
        </div>
        <p className="mt-1 text-center text-xs font-bold text-gray-400">اختر الترجمة الصحيحة</p>

        <div className="mt-5 grid grid-cols-1 gap-2.5">
          {q.options.map((opt) => {
            const isCorrect = opt === q.s.ar
            const isPicked = opt === picked
            return (
              <motion.button
                key={opt}
                whileTap={answered ? undefined : { scale: 0.97 }}
                onClick={() => pick(opt)}
                className={cn(
                  'rounded-2xl border-2 px-4 py-3.5 font-bold transition-all',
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
      </GlowCard>
    </div>
  )
}
