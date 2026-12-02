// ===== قسم الحروف: تعلم الأبجدية مع النطق =====
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LETTERS, type Letter } from '../data/letters'
import { BalloonX } from './BalloonX'
import { Emoji } from './Emoji'
import { SpeakButtons } from './SpeakButtons'
import { GlowCard, Reveal, SectionTitle } from './ui'
import { cn } from '../lib/utils'
import { speak } from '../lib/tts'

export function Letters() {
  const [selected, setSelected] = useState<Letter | null>(null)
  const [filter, setFilter] = useState<'all' | 'vowels' | 'consonants'>('all')

  // 🎧 نطق تلقائي عند فتح نافذة الحرف
  useEffect(() => {
    if (selected) speak(selected.letter)
  }, [selected])

  const filtered = LETTERS.filter((l) =>
    filter === 'all' ? true : filter === 'vowels' ? l.vowel : !l.vowel,
  )

  return (
    <div className="px-4 pb-6">
      <div className="dark-panel mt-4 p-4 sm:p-6">
        <SectionTitle
          icon="🔤"
          title="الحروف الإنجليزية"
          subtitle="الأبجدية كاملة — استمع لكل حرف بنطق واضح وكرره بصوت عالٍ"
        />

      {/* فلتر */}
      <div className="mb-4 flex gap-2">
        {(
          [
            ['all', 'الكل'],
            ['vowels', 'الحروف المتحركة (5)'],
            ['consonants', 'الساكنة (21)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-bold transition-colors',
              filter === id ? 'bg-[#58cc02] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* شبكة الحروف */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {filtered.map((l, i) => (
          <Reveal key={l.letter} delay={Math.min(i * 0.02, 0.25)}>
            <GlowCard
              className={cn(
                'flex cursor-pointer flex-col items-center py-4 transition-transform hover:-translate-y-1',
                l.vowel && 'ring-1 ring-blue-100',
              )}
            >
              <button onClick={() => setSelected(l)} className="flex w-full flex-col items-center">
                <span className={cn('text-3xl font-black', l.vowel ? 'text-blue-500' : 'text-gray-800')}>
                  {l.letter}
                  <span className="text-lg text-gray-400">{l.small}</span>
                </span>
                <Emoji char={l.icon} size={34} className="mt-0.5" />
                <span className="mt-1 text-xs font-extrabold text-gray-600">{l.nameAr}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    speak(l.letter)
                  }}
                  className="mt-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-sm text-blue-500 active:scale-90"
                  aria-label="استمع للحرف"
                >
                  🔊
                </button>
              </button>
            </GlowCard>
          </Reveal>
        ))}
      </div>

      {/* نافذة الحرف */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl"
            >
              <div className="flex items-center justify-center gap-3">
                <span className="text-7xl font-black text-gray-800">
                  {selected.letter}
                  <span className="text-3xl text-gray-400">{selected.small}</span>
                </span>
              </div>
              <p className="mt-1 text-lg font-black text-gray-500">تُنطق «{selected.nameAr}»</p>

              <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-gray-50 p-4">
                <Emoji char={selected.icon} size={56} />
                <div className="text-right">
                  <p className="text-xl font-black text-gray-800">{selected.word}</p>
                  <p className="text-sm font-semibold text-gray-500">{selected.wordAr}</p>
                </div>
              </div>

              <div className="mt-4 flex justify-center gap-2">
                <button
                  onClick={() => speak(selected.letter)}
                  className="flex-1 rounded-2xl bg-[#58cc02] py-3 font-black text-white shadow-[0_4px_0_#3f9e00] active:translate-y-[3px] active:shadow-none"
                >
                  🔊 الحرف
                </button>
                <button
                  onClick={() => speak(selected.word)}
                  className="flex-1 rounded-2xl bg-blue-500 py-3 font-black text-white shadow-[0_4px_0_#1e5bbf] active:translate-y-[3px] active:shadow-none"
                >
                  🔊 الكلمة
                </button>
              </div>
              <div className="mt-3 flex items-center justify-center gap-3">
                <SpeakButtons text={selected.letter} size="sm" />
                <span className="text-xs font-bold text-gray-400">
                  استمع للحرف 🐢 ببطء إن كان سريعاً
                </span>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="mt-3 w-full rounded-2xl bg-gray-100 py-2.5 font-black text-gray-500"
              >
                إغلاق
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

        <div className="mt-6 flex items-center justify-center gap-2 text-center text-sm font-bold text-gray-400">
          <BalloonX mood="idle" size={44} float={false} />
          تعلّم حرفاً واحداً كل يوم — في 26 يوماً تعرف الأبجدية كاملة!
        </div>
      </div>
    </div>
  )
}
