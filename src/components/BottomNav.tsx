// ===== شريط التنقل السفلي =====
import type { Tab } from '../types'
import { cn } from '../lib/utils'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'المسار', icon: '🗺️' },
  { id: 'letters', label: 'الحروف', icon: '🔤' },
  { id: 'sentences', label: 'الجمل', icon: '💬' },
  { id: 'chat', label: 'المحادثة', icon: '🗣️' },
  { id: 'dictionary', label: 'القاموس', icon: '📖' },
  { id: 'profile', label: 'حسابي', icon: '👤' },
]

export function BottomNav({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-stretch justify-between px-2 py-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={cn(
              'flex min-w-[52px] flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold transition-colors',
              tab === t.id ? 'bg-[#58cc02]/10 text-[#3f9e00]' : 'text-gray-400 hover:text-gray-600',
            )}
          >
            <span className={cn('text-xl transition-transform', tab === t.id && 'scale-110')}>
              {t.icon}
            </span>
            {t.label}
          </button>
        ))}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  )
}
