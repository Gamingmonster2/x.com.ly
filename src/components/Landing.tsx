// ===== صفحة الدخول: الاسم + اختيار المسار أو اختبار تحديد المستوى =====
import { useState } from 'react'
import { motion } from 'framer-motion'
import { BalloonX } from './BalloonX'
import { BigButton, GlowCard, ShinyText } from './ui'
import { cn } from '../lib/utils'

export function Landing({
  onStart,
}: {
  onStart: (name: string, startLevel: number | 'test') => void
}) {
  const [name, setName] = useState('')
  const [path, setPath] = useState<number | 'test' | null>(null)

  const ready = name.trim().length >= 2 && path !== null

  return (
    <div className="flex min-h-[calc(100dvh-100px)] flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center text-center"
      >
        <BalloonX mood="excited" size={150} />
        <h1 className="mt-4 text-4xl font-black text-gray-800">
          <ShinyText className="text-[#58cc02]">X</ShinyText>
          <span className="mx-1 text-gray-300">.</span>com.ly
        </h1>
        <p className="mt-2 max-w-sm text-base font-semibold text-gray-500">
          تعلّم الإنجليزية من الصفر حتى الطلاقة — بمنهج متدرج منظم: كلمات، جمل، ومحادثات حقيقية.
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mt-8 w-full max-w-sm space-y-4"
      >
        <GlowCard className="p-5">
          <label className="mb-1.5 block text-sm font-bold text-gray-600">ما اسمك؟</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اكتب اسمك هنا..."
            className="w-full rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-lg font-bold text-gray-800 outline-none transition-colors focus:border-[#58cc02]"
          />

          <div className="mt-4 grid grid-cols-2 gap-2">
            <PathOption
              selected={path === 1}
              onClick={() => setPath(1)}
              icon="🌱"
              title="مبتدئ"
              desc="أبدأ من الصفر"
            />
            <PathOption
              selected={path === 4}
              onClick={() => setPath(4)}
              icon="🌿"
              title="متوسط"
              desc="أعرف الأساسيات"
            />
            <PathOption
              selected={path === 7}
              onClick={() => setPath(7)}
              icon="🌳"
              title="متقدم"
              desc="أجيد الإنجليزية"
            />
            <PathOption
              selected={path === 'test'}
              onClick={() => setPath('test')}
              icon="🎯"
              title="اختبار سريع"
              desc="حدد مستواي لي"
            />
          </div>

          <div className="mt-4">
            <BigButton disabled={!ready} onClick={() => ready && onStart(name, path!)}>
              🚀 ابدأ التعلم
            </BigButton>
          </div>

          {/* تسجيل دخول جوجل — سيُفعَّل لاحقاً */}
          <button
            disabled
            className="mt-3 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-200 py-3 text-sm font-bold text-gray-400"
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path
                fill="#FFC107"
                d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
              />
              <path
                fill="#FF3D00"
                d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
              />
              <path
                fill="#4CAF50"
                d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
              />
              <path
                fill="#1976D2"
                d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
              />
            </svg>
            الدخول بجوجل (قريباً)
          </button>
        </GlowCard>

        <p className="text-center text-xs font-medium text-gray-400">
          🎈 حرف X صديقك في الرحلة — يفرح معك ويتحمس عند كل إجابة صحيحة!
        </p>
      </motion.div>
    </div>
  )
}

function PathOption({
  selected,
  onClick,
  icon,
  title,
  desc,
}: {
  selected: boolean
  onClick: () => void
  icon: string
  title: string
  desc: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center gap-0.5 rounded-2xl border-2 px-2 py-3 transition-all',
        selected
          ? 'border-[#58cc02] bg-[#58cc02]/10 text-[#3f9e00]'
          : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300',
      )}
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-sm font-extrabold">{title}</span>
      <span className="text-[10px] font-semibold opacity-70">{desc}</span>
    </button>
  )
}
