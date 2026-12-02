// ===== شعار X البالوني: حرف X بتصميم بالون منتفخ ولامع مع تعابير =====
import { useId } from 'react'
import { motion } from 'framer-motion'
import type { Mood } from '../types'
import { cn } from '../lib/utils'

interface BalloonXProps {
  mood?: Mood
  size?: number
  float?: boolean
  className?: string
}

const MOODS: Record<
  Mood,
  { c1: string; c2: string; knot: string; face: 'none' | 'happy' | 'sad' | 'angry' | 'excited' | 'love' }
> = {
  idle: { c1: '#8ce55a', c2: '#3f9e00', knot: '#2f7a00', face: 'none' },
  happy: { c1: '#ffe066', c2: '#f5a623', knot: '#c47f00', face: 'happy' },
  sad: { c1: '#9ecbff', c2: '#3b82f6', knot: '#1e5bbf', face: 'sad' },
  angry: { c1: '#ff7b7b', c2: '#d63031', knot: '#9c1c1c', face: 'angry' },
  excited: { c1: '#ffa8f0', c2: '#d946ef', knot: '#a21caf', face: 'excited' },
  love: { c1: '#ff9eb5', c2: '#e84393', knot: '#b02370', face: 'love' },
}

function Face({ type }: { type: 'happy' | 'sad' | 'angry' | 'excited' | 'love' }) {
  if (type === 'happy') {
    return (
      <g>
        <circle cx="48" cy="52" r="4.2" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="72" cy="52" r="4.2" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="48" cy="52.6" r="2" fill="#3b2b1f" />
        <circle cx="72" cy="52.6" r="2" fill="#3b2b1f" />
        <path d="M52 63 Q60 73 68 63" stroke="#3b2b1f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <circle cx="44" cy="62" r="3" fill="#ff8fab" opacity=".8" />
        <circle cx="76" cy="62" r="3" fill="#ff8fab" opacity=".8" />
      </g>
    )
  }
  if (type === 'sad') {
    return (
      <g>
        <circle cx="48" cy="52" r="4.2" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="72" cy="52" r="4.2" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="48" cy="52.6" r="2" fill="#3b2b1f" />
        <circle cx="72" cy="52.6" r="2" fill="#3b2b1f" />
        <path d="M52 71 Q60 63 68 71" stroke="#3b2b1f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <circle cx="74" cy="66" r="2.2" fill="#7cc4ff" />
      </g>
    )
  }
  if (type === 'angry') {
    return (
      <g>
        <path d="M42 44 L55 50" stroke="#3b2b1f" strokeWidth="4" strokeLinecap="round" />
        <path d="M78 44 L65 50" stroke="#3b2b1f" strokeWidth="4" strokeLinecap="round" />
        <circle cx="48" cy="55" r="4.2" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="72" cy="55" r="4.2" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="48" cy="55.6" r="2" fill="#3b2b1f" />
        <circle cx="72" cy="55.6" r="2" fill="#3b2b1f" />
        <path d="M52 72 Q60 64 68 72" stroke="#3b2b1f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </g>
    )
  }
  if (type === 'excited') {
    return (
      <g>
        <circle cx="48" cy="52" r="5" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="72" cy="52" r="5" fill="#fff" stroke="rgba(0,0,0,.15)" />
        <circle cx="48" cy="52.6" r="2.6" fill="#3b2b1f" />
        <circle cx="72" cy="52.6" r="2.6" fill="#3b2b1f" />
        <path d="M38 40 l2.5 5 l5 -2.5 l-5 2.5 Z" fill="#fff" opacity=".9" />
        <path d="M78 40 l-2.5 5 l-5 -2.5 l5 2.5 Z" fill="#fff" opacity=".9" />
        <ellipse cx="60" cy="67" rx="5.5" ry="6" fill="#3b2b1f" />
        <ellipse cx="60" cy="70" rx="3" ry="2.2" fill="#ff7a90" />
      </g>
    )
  }
  return (
    <g>
      <path
        d="M8 15 C2 10 0 7.5 0 4.5 C0 1.8 2.2 0 4.5 0 C6 0 7.3 0.8 8 2 C8.7 0.8 10 0 11.5 0 C13.8 0 16 1.8 16 4.5 C16 7.5 14 10 8 15 Z"
        transform="translate(40,46) scale(0.55)"
        fill="#ff5b8a"
      />
      <path
        d="M8 15 C2 10 0 7.5 0 4.5 C0 1.8 2.2 0 4.5 0 C6 0 7.3 0.8 8 2 C8.7 0.8 10 0 11.5 0 C13.8 0 16 1.8 16 4.5 C16 7.5 14 10 8 15 Z"
        transform="translate(62,46) scale(0.55)"
        fill="#ff5b8a"
      />
      <path d="M52 64 Q60 72 68 64" stroke="#3b2b1f" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </g>
  )
}

export function BalloonX({ mood = 'idle', size = 120, float = true, className }: BalloonXProps) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const cfg = MOODS[mood]
  const gradId = `bx-g-${gid}`

  const shake = mood === 'angry'

  return (
    <motion.div
      className={cn('inline-block select-none', className)}
      style={{ width: size, height: (size * 140) / 120 }}
      animate={
        shake
          ? { x: [0, -5, 5, -4, 4, 0] }
          : float
            ? { y: [0, -7, 0] }
            : { y: 0 }
      }
      transition={
        shake
          ? { duration: 0.45, repeat: 2, ease: 'easeInOut' }
          : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      <motion.svg
        key={mood}
        viewBox="0 0 120 140"
        width={size}
        height={(size * 140) / 120}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: [1, 1.12, 1], opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{ filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.18))' }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={cfg.c1} />
            <stop offset="100%" stopColor={cfg.c2} />
          </linearGradient>
        </defs>

        {/* جسم حرف X المنتفخ */}
        <path d="M28 24 L92 116" stroke={`url(#${gradId})`} strokeWidth="26" strokeLinecap="round" />
        <path d="M92 24 L28 116" stroke={`url(#${gradId})`} strokeWidth="26" strokeLinecap="round" />

        {/* لمعة البالون */}
        <ellipse cx="38" cy="40" rx="9" ry="5" fill="#fff" opacity="0.45" transform="rotate(-48 38 40)" />
        <path d="M33 32 L44 43" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.4" />
        <path d="M30 62 L38 54" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.25" />

        {/* عقدة البالون */}
        <path d="M52 112 L68 112 L60 126 Z" fill={cfg.knot} />
        <path d="M60 126 L60 132" stroke={cfg.knot} strokeWidth="2.5" strokeLinecap="round" />

        {/* الوجه */}
        {cfg.face !== 'none' && <Face type={cfg.face} />}
      </motion.svg>
    </motion.div>
  )
}
