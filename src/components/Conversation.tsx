// ===== المحادثة: سيناريوهات واقعية تفاعلية =====
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SCENARIOS, type Scenario } from '../data/conversations'
import type { Profile } from '../types'
import { BalloonX } from './BalloonX'
import { Emoji } from './Emoji'
import { SpeakButtons } from './SpeakButtons'
import { GlowCard, ProgressBar, Reveal, SectionTitle, burstConfetti } from './ui'
import { cn } from '../lib/utils'
import { speak } from '../lib/tts'
import { playSfx } from '../lib/sounds'
import { addConversationWin } from '../lib/storage'

export function Conversation({
  profile,
  onUpdateProfile,
}: {
  profile: Profile
  onUpdateProfile: (p: Profile) => void
}) {
  const [scenario, setScenario] = useState<Scenario | null>(null)

  if (!scenario) {
    return (
      <div className="px-4 pb-6">
        <div className="mt-4">
          <SectionTitle
            icon="🗣️"
            title="المحادثة"
            subtitle="تدرّب على مواقف حقيقية — اختر سيناريو وابدأ الحوار"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SCENARIOS.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.05}>
              <button onClick={() => setScenario(s)} className="w-full">
                <GlowCard className="flex items-center gap-4 p-5 transition-transform hover:-translate-y-1">
                  <span
                    className="flex h-14 w-14 items-center justify-center rounded-2xl"
                    style={{ background: `${s.color}1a` }}
                  >
                    <Emoji char={s.icon} size={34} />
                  </span>
                  <div className="text-right">
                    <p className="text-lg font-black text-gray-800">{s.title}</p>
                    <p className="text-xs font-bold text-gray-400">{s.steps.length} جمل من الحوار</p>
                  </div>
                </GlowCard>
              </button>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-center text-sm font-bold text-gray-400">
          <BalloonX mood="idle" size={44} float={false} />
          المحادثة هي أقصر طريق من «أعرف كلمات» إلى «أتحدث اللغة»!
        </div>
      </div>
    )
  }

  return (
    <ChatRunner
      scenario={scenario}
      name={profile.name}
      onExit={() => setScenario(null)}
      onWin={() => onUpdateProfile(addConversationWin({ ...profile, xp: profile.xp + 20 }))}
    />
  )
}

function ChatRunner({
  scenario,
  name,
  onExit,
  onWin,
}: {
  scenario: Scenario
  name: string
  onExit: () => void
  onWin: () => void
}) {
  const steps = useMemo(() => scenario.steps, [scenario])
  const [idx, setIdx] = useState(0)
  const [messages, setMessages] = useState<Array<{ from: 'bot' | 'user'; text: string; ar?: string }>>([
    { from: 'bot', text: steps[0].bot, ar: steps[0].botAr },
  ])
  const [picked, setPicked] = useState<string | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [done, setDone] = useState(false)
  const [wrongFlash, setWrongFlash] = useState(false)

  const step = steps[idx]

  // 🎧 نطق تلقائي لأول جملة من الحوار
  useEffect(() => {
    const t = setTimeout(() => speak(steps[0].bot), 600)
    return () => clearTimeout(t)
  }, [steps])

  function choose(text: string, correct: boolean) {
    if (picked !== null || done) return
    setPicked(text)
    if (correct) {
      setCorrectCount((c) => c + 1)
      playSfx('correct')
    } else {
      setWrongFlash(true)
      playSfx('wrong')
      setTimeout(() => setWrongFlash(false), 600)
    }
    setTimeout(() => {
      const nextIdx = idx + 1
      setMessages((m) => [...m, { from: 'user', text }])
      if (nextIdx < steps.length) {
        setIdx(nextIdx)
        setPicked(null)
        setMessages((m) => [
          ...m,
          { from: 'bot', text: steps[nextIdx].bot, ar: steps[nextIdx].botAr },
        ])
        speak(steps[nextIdx].bot)
      } else {
        setDone(true)
        if (correctCount + (correct ? 1 : 0) >= Math.ceil(steps.length * 0.6)) {
          setTimeout(() => {
            burstConfetti()
            playSfx('complete')
            onWin()
          }, 400)
        }
      }
    }, 1000)
  }

  if (done) {
    const good = correctCount >= Math.ceil(steps.length * 0.6)
    return (
      <div className="flex min-h-[calc(100dvh-100px)] flex-col items-center justify-center px-4 py-8 text-center">
        <BalloonX mood={good ? 'love' : 'sad'} size={130} />
        <h2 className="mt-3 text-2xl font-black text-gray-800">
          {good ? `محادثة ناجحة يا ${name}! 🎉` : 'تحتاج تدريباً أكثر'}
        </h2>
        <p className="mt-1 font-bold text-gray-500">
          أجبت صحيحاً في {correctCount} من {steps.length} جمل
        </p>
        {good && <p className="mt-1 text-lg font-black text-yellow-500">+20 XP ⚡</p>}
        <div className="mt-6 flex w-full max-w-xs flex-col gap-3">
          <button
            onClick={onExit}
            className="rounded-2xl bg-[#58cc02] py-3 font-black text-white shadow-[0_4px_0_#3f9e00] active:translate-y-[3px] active:shadow-none"
          >
            سيناريو آخر
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-100px)] max-w-md flex-col px-4 py-5">
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={onExit}
          className="rounded-xl px-3 py-1.5 text-sm font-black text-gray-400 hover:bg-gray-100"
        >
          ✕ خروج
        </button>
        <span className="text-sm font-extrabold text-gray-600">
          {scenario.icon} {scenario.title}
        </span>
        <span className="text-sm font-black text-gray-400">✅ {correctCount}</span>
      </div>
      <ProgressBar value={idx / steps.length} className="mb-4" />

      {/* منطقة المحادثة */}
      <div className="flex-1 space-y-3 overflow-y-auto pb-4">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn('flex', m.from === 'bot' ? 'justify-start' : 'justify-end')}
          >
            <div
              className={cn(
                'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm font-bold shadow-sm',
                m.from === 'bot'
                  ? 'rounded-tr-sm bg-white text-gray-700'
                  : 'rounded-tl-sm bg-[#58cc02] text-white',
              )}
              dir={m.from === 'bot' ? 'ltr' : 'ltr'}
            >
              {m.text}
              {m.ar && <p className="mt-1 text-xs font-semibold opacity-60">{m.ar}</p>}
              {m.from === 'bot' && (
                <SpeakButtons text={m.text} size="sm" className="mt-1.5 justify-start" />
              )}
            </div>
          </motion.div>
        ))}

        <AnimatePresence>
          {wrongFlash && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-end"
            >
              <div className="rounded-2xl rounded-tl-sm bg-red-100 px-4 py-2 text-sm font-black text-red-500">
                ❌ إجابة غير مناسبة — جرّب مرة أخرى
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* الخيارات */}
      {picked === null && (
        <div className="space-y-2 border-t border-black/5 pt-3">
          <p className="text-center text-xs font-black text-gray-400">اختر ردّك المناسب 👇</p>
          {step.options.map((opt) => (
            <motion.button
              key={opt.text}
              whileTap={{ scale: 0.97 }}
              onClick={() => choose(opt.text, opt.correct)}
              className="w-full rounded-2xl border-2 border-gray-200 bg-white px-4 py-3 text-left text-sm font-bold text-gray-700 transition-colors hover:border-[#58cc02] hover:bg-[#58cc02]/5"
              dir="ltr"
            >
              {opt.text}
            </motion.button>
          ))}
        </div>
      )}
      {picked !== null && (
        <div className="flex items-center justify-center gap-2 py-2 text-sm font-black text-gray-400">
          <BalloonX mood={picked === step.options.find((o) => o.correct)?.text ? 'happy' : 'angry'} size={36} float={false} />
          ...
        </div>
      )}
    </div>
  )
}
