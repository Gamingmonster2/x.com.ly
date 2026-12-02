// ===== أزرار الاستماع: 🔊 عادي + 🐢 بطيء (لمن لا يفهم الكلام السريع) =====
import { speak } from '../lib/tts'
import { cn } from '../lib/utils'

export function SpeakButtons({
  text,
  size = 'md',
  className,
}: {
  text: string
  size?: 'sm' | 'md'
  className?: string
}) {
  const btn = size === 'sm' ? 'h-8 w-8 rounded-lg text-sm' : 'h-11 w-11 rounded-2xl text-lg'
  return (
    <div className={cn('flex shrink-0 items-center gap-1.5', className)}>
      <button
        onClick={() => speak(text)}
        className={cn(
          'flex items-center justify-center bg-blue-50 text-blue-500 transition-transform active:scale-90',
          btn,
        )}
        aria-label="استمع"
      >
        🔊
      </button>
      <button
        onClick={() => speak(text, { rate: 0.55 })}
        className={cn(
          'flex items-center justify-center bg-green-50 text-green-600 transition-transform active:scale-90',
          btn,
        )}
        aria-label="استمع ببطء"
        title="استمع ببطء 🐢"
      >
        🐢
      </button>
    </div>
  )
}
