// ===== الشريط العلوي =====
import { BalloonX } from './BalloonX'
import type { Profile } from '../types'
import { leagueOf } from '../lib/utils'

export function Header({
  profile,
  mood = 'idle',
  goalRemaining = null,
  onLogoClick,
  onGear,
}: {
  profile: Profile
  mood?: 'idle' | 'happy'
  goalRemaining?: string | null
  onLogoClick?: () => void
  onGear?: () => void
}) {
  const league = leagueOf(profile.level)
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-1 px-3 py-2.5">
        <button
          onClick={onLogoClick}
          className="flex shrink-0 items-center gap-2 rounded-xl transition-transform active:scale-95"
          title="الصفحة الرئيسية"
        >
          <BalloonX mood={mood} size={40} float={false} />
          <span dir="ltr" className="hidden text-right leading-tight sm:block">
            <span className="block text-base font-black tracking-tight text-gray-800">
              <span className="text-xl text-[#58cc02]">X</span>
              <span className="text-xs text-gray-400">.com.ly</span>
            </span>
            <span className="block text-[9px] font-medium text-gray-400">
              طريقك المختصر للإنجليزية
            </span>
          </span>
        </button>

        <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold sm:text-sm">
          {goalRemaining && (
            <span className="flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-purple-600 sm:px-3">
              ⏱ {goalRemaining}
            </span>
          )}
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-600 sm:px-3">
            💰 {profile.coins}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-orange-600 sm:px-3">
            🔥 {profile.streak}
          </span>
          <span className="hidden items-center gap-1 rounded-full bg-yellow-50 px-3 py-1 text-yellow-600 sm:flex">
            ⚡ {profile.xp}
          </span>
          <span
            className="hidden items-center gap-1 rounded-full px-3 py-1 md:flex"
            style={{ background: `${league.color}18`, color: league.color }}
          >
            {league.icon} {league.name}
          </span>
          <button
            onClick={onGear}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-lg text-gray-500 transition-transform hover:rotate-45 active:scale-90"
            title="الإعدادات"
          >
            ⚙️
          </button>
        </div>
      </div>
    </header>
  )
}
