// ===== صفحة الدخول: نافذة احترافية + اختيار اللغة + دخول جوجل =====
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BalloonX } from './BalloonX'
import { BigButton, ShinyText } from './ui'
import { cn } from '../lib/utils'
import { initGoogleSignIn, googlePrompt, googleClientId, type GoogleUser } from '../lib/googleAuth'
import { playSfx } from '../lib/sounds'

export function Landing({
  onStart,
}: {
  onStart: (name: string, startLevel: number | 'test', googleEmail?: string | null) => void
}) {
  const [name, setName] = useState('')
  const [path, setPath] = useState<number | 'test' | null>(null)
  const [googleUser, setGoogleUser] = useState<GoogleUser | null>(null)
  const [googleBusy, setGoogleBusy] = useState(false)

  const ready = name.trim().length >= 2 && path !== null
  const hasClientId = !!googleClientId()

  // 📱 دخول تلقائي بجوجل بعد 10 ثوانٍ (One Tap يظهر أعلى الصفحة)
  useEffect(() => {
    if (!hasClientId) return
    const t = setTimeout(() => {
      initGoogleSignIn((u) => {
        setGoogleUser(u)
        setName(u.name)
        playSfx('star')
      }).then((ok) => {
        if (ok) googlePrompt()
      })
    }, 10000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleGoogleClick() {
    if (googleBusy) return
    setGoogleBusy(true)
    const ok = await initGoogleSignIn((u) => {
      setGoogleUser(u)
      setName(u.name)
      playSfx('star')
    })
    if (ok) googlePrompt()
    setGoogleBusy(false)
  }

  function start() {
    if (!ready) return
    onStart(name, path!, googleUser?.email ?? null)
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10">
      {/* زخارف خلفية */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#58cc02]/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-[#1cb0f6]/10 blur-3xl" />
      </div>

      {/* شريط اللغة */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute right-4 top-4 flex items-center gap-1.5"
      >
        <button
          className={cn(
            'rounded-full px-3 py-1.5 text-xs font-black transition-colors',
            'bg-[#58cc02] text-white shadow',
          )}
        >
          العربية
        </button>
        <button
          disabled
          className={cn(
            'flex cursor-not-allowed items-center gap-1 rounded-full bg-white/70 px-3 py-1.5 text-xs font-black text-gray-400 backdrop-blur',
          )}
        >
          English <span className="rounded-full bg-gray-200 px-1.5 py-0.5 text-[8px] text-gray-500">قريباً</span>
        </button>
      </motion.div>

      {/* النافذة الاحترافية */}
      <motion.div
        initial={{ y: 28, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative w-full max-w-md rounded-[28px] border border-white/60 bg-white/80 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.14)] backdrop-blur-xl sm:p-7"
      >
        {/* الشعار */}
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.15 }}
          >
            <BalloonX mood="excited" size={110} />
          </motion.div>
          <h1 dir="ltr" className="mt-3 flex items-baseline justify-center gap-1 text-gray-800">
            <ShinyText className="text-5xl font-black text-[#58cc02]">X</ShinyText>
            <span className="text-2xl font-black text-gray-400">.com.ly</span>
          </h1>
          <p className="mt-1.5 text-sm font-black text-gray-500">
            طريقك المختصر لإتقان الإنجليزية
          </p>
          <p className="mt-2 max-w-xs text-[13px] font-semibold leading-relaxed text-gray-400">
            منهج متدرج منظم: من الحروف والتحيات حتى المحادثات الحقيقية — تعلّم كل يوم دقائق
            معدودة وستفاجأ بنفسك
          </p>
        </div>

        {/* الاسم */}
        <div className="mt-5">
          <label className="mb-1.5 block text-sm font-black text-gray-600">ما اسمك؟</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ready && onStart(name, path!)}
            placeholder="اكتب اسمك هنا..."
            className="w-full rounded-2xl border-2 border-gray-200 bg-white/80 px-4 py-3 text-lg font-bold text-gray-800 outline-none transition-all placeholder:text-gray-300 focus:border-[#58cc02] focus:shadow-[0_0_0_4px_rgba(88,204,2,0.12)]"
          />
        </div>

        {/* اختيار المسار */}
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-black text-gray-600">
            ما مستواك في الإنجليزية؟
          </label>
          <div className="grid grid-cols-2 gap-2">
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
              title="لست متأكداً"
              desc="اختبار يحدد لي"
            />
          </div>
        </div>

        {/* زر البدء */}
        <div className="mt-5">
          <BigButton disabled={!ready} onClick={start}>
            {googleUser ? `🚀 متابعة كـ ${googleUser.name.split(' ')[0]}` : '🚀 ابدأ رحلة التعلم'}
          </BigButton>
        </div>

        {/* الفاصل */}
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-[11px] font-black text-gray-400">أو</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        {/* دخول جوجل */}
        {googleUser ? (
          <div className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#58cc02]/30 bg-[#58cc02]/5 py-3 text-sm font-black text-[#3f9e00]">
            ✅ تم تسجيل الدخول بجوجل — {googleUser.email}
          </div>
        ) : (
          <button
            onClick={handleGoogleClick}
            disabled={!hasClientId || googleBusy}
            className={cn(
              'flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 py-3 text-sm font-black transition-all',
              hasClientId
                ? 'border-gray-200 bg-white text-gray-600 hover:border-[#58cc02] hover:bg-[#58cc02]/5 active:scale-[0.98]'
                : 'cursor-not-allowed border-dashed border-gray-200 bg-white text-gray-400',
            )}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
            </svg>
            {hasClientId ? 'المتابعة بحساب جوجل' : 'دخول جوجل (ينشط مع الدومين)'}
          </button>
        )}

        <p className="mt-4 text-center text-[11px] font-bold leading-relaxed text-gray-400">
          🎈 صديقك البالون <span className="text-[#58cc02]">X</span> يرافقك في كل خطوة — يفرح
          معك ويتحمس عند كل إجابة صحيحة!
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
          ? 'border-[#58cc02] bg-[#58cc02]/10 text-[#3f9e00] shadow-[0_3px_0_#3f9e00]'
          : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300',
      )}
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-sm font-extrabold">{title}</span>
      <span className="text-[10px] font-semibold opacity-70">{desc}</span>
    </button>
  )
}
