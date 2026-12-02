// ===== مكونات UI بأسلوب Magic UI (يدوي — بدون تبعيات خارجية) =====
import { useEffect, useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { cn } from '../lib/utils'

// ===== كشف متحرك عند الظهور (مثل BoxReveal) =====
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

// ===== بطاقة بحدود متوهجة (مثل ShineBorder) =====
export function GlowCard({
  children,
  className,
  color = 'rgba(88,204,2,0.45)',
}: {
  children: ReactNode
  className?: string
  color?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--gx', `${e.clientX - r.left}px`)
      el.style.setProperty('--gy', `${e.clientY - r.top}px`)
    }
    el.addEventListener('mousemove', move)
    return () => el.removeEventListener('mousemove', move)
  }, [])

  return (
    <div
      ref={ref}
      className={cn('group relative overflow-hidden rounded-3xl border border-black/5 bg-white', className)}
      style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(220px circle at var(--gx,50%) var(--gy,50%), ${color}, transparent 65%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}

// ===== نص لامع متحرك =====
export function ShinyText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block bg-[linear-gradient(110deg,#333,45%,#fff,55%,#333)] bg-[length:200%_100%] bg-clip-text text-transparent animate-shine',
        className,
      )}
    >
      {children}
    </span>
  )
}

// ===== زر كبير ثلاثي الأبعاد (مثل دولينجو) =====
export function BigButton({
  children,
  onClick,
  color = '#58cc02',
  disabled,
  className,
}: {
  children: ReactNode
  onClick?: () => void
  color?: string
  disabled?: boolean
  className?: string
}) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.96, y: 2 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full rounded-2xl px-6 py-3.5 text-lg font-extrabold text-white transition-all',
        disabled ? 'cursor-not-allowed opacity-50' : 'active:translate-y-[3px]',
        className,
      )}
      style={{
        background: color,
        boxShadow: disabled ? 'none' : `0 5px 0 ${shade(color)}`,
        borderBottom: disabled ? 'none' : `3px solid ${shade(color, 0.35)}`,
      }}
    >
      {children}
    </motion.button>
  )
}

// تفتيح/تغميق لون
function shade(hex: string, amt = -0.22): string {
  const n = parseInt(hex.slice(1), 16)
  let r = (n >> 16) & 255
  let g = (n >> 8) & 255
  let b = n & 255
  const f = 1 + amt
  r = Math.min(255, Math.max(0, Math.round(r * f)))
  g = Math.min(255, Math.max(0, Math.round(g * f)))
  b = Math.min(255, Math.max(0, Math.round(b * f)))
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

// ===== شريط تقدم =====
export function ProgressBar({
  value,
  color = '#58cc02',
  className,
}: {
  value: number
  color?: string
  className?: string
}) {
  return (
    <div className={cn('h-3.5 w-full overflow-hidden rounded-full bg-black/10', className)}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  )
}

// ===== قصاصات احتفال كبير (نجوم وأشكال مختلفة — عند إتمام الدرس) =====
export function burstConfetti() {
  const colors = ['#58cc02', '#ffd900', '#1cb0f6', '#ff5e62', '#ce82ff', '#ff9600']
  const shapes: confetti.Shape[] = ['circle', 'square', 'star']
  confetti({
    particleCount: 90,
    spread: 100,
    origin: { y: 0.6 },
    colors,
    shapes,
    scalar: 1.1,
  })
  setTimeout(() => {
    confetti({ particleCount: 55, angle: 60, spread: 60, origin: { x: 0, y: 0.75 }, colors, shapes: ['star'] })
  }, 200)
  setTimeout(() => {
    confetti({ particleCount: 55, angle: 120, spread: 60, origin: { x: 1, y: 0.75 }, colors, shapes: ['star'] })
  }, 400)
  setTimeout(() => {
    confetti({ particleCount: 40, spread: 120, startVelocity: 35, origin: { y: 0.4 }, colors, shapes: ['circle', 'square'] })
  }, 650)
}

export function miniConfetti() {
  confetti({
    particleCount: 25,
    spread: 55,
    startVelocity: 22,
    origin: { y: 0.75 },
    colors: ['#58cc02', '#ffd900', '#1cb0f6'],
  })
}

// ===== عنوان قسم =====
export function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: string
  title: string
  subtitle?: string
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="text-3xl">{icon}</span>
      <div>
        <h2 className="text-xl font-extrabold text-gray-800">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
    </div>
  )
}
