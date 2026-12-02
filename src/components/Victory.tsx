// ===== شاشة النصر: مكافأة خاصة عند إتمام وحدة كاملة أو جلسة طويلة =====
// الصوت الصوتي «You Win» يظهر هنا فقط — ليس عشوائياً
import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { BalloonX } from './BalloonX'

interface VictoryProps {
  title: string
  message: string
  onClose: () => void
}

export function Victory({ title, message, onClose }: VictoryProps) {
  // نجوم متساقطة عشوائية ثابتة لكل ظهور
  const stars = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.8,
        duration: 2.2 + Math.random() * 1.8,
        size: 18 + Math.random() * 26,
      })),
    [],
  )

  useEffect(() => {
    const colors = ['#ffd700', '#58cc02', '#1cb0f6', '#ce82ff', '#ff5e62']
    const end = Date.now() + 2600
    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors,
        shapes: ['star'],
      })
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors,
        shapes: ['star'],
      })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#1a2e05] via-[#2d4a0e] to-[#0f1a03] px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* نجوم متساقطة */}
      {stars.map((s) => (
        <motion.span
          key={s.id}
          className="pointer-events-none absolute top-[-40px]"
          style={{ left: `${s.left}%`, fontSize: s.size }}
          initial={{ y: -60, opacity: 0, rotate: 0 }}
          animate={{ y: '110vh', opacity: [0, 1, 1, 0.6], rotate: 360 }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: 'linear' }}
        >
          ⭐
        </motion.span>
      ))}

      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.2 }}
      >
        <BalloonX mood="love" size={150} float />
      </motion.div>

      <motion.h2
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.55 }}
        className="mt-4 text-4xl font-black text-yellow-300 drop-shadow-lg"
      >
        🏆 {title}
      </motion.h2>

      <motion.p
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-3 max-w-sm text-lg font-bold text-green-100"
      >
        {message}
      </motion.p>

      <motion.button
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.1 }}
        onClick={onClose}
        className="mt-8 rounded-2xl bg-yellow-400 px-10 py-4 text-lg font-black text-yellow-900 shadow-[0_6px_0_#b8860b] transition-all active:translate-y-[4px] active:shadow-none"
      >
        متابعة الرحلة 🚀
      </motion.button>
    </motion.div>
  )
}
