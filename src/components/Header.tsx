// ===== الشريط العلوي =====
import { BalloonX } from './BalloonX'
import type { Profile } from '../types'
import { leagueOf } from '../lib/utils'

export function Header({
  profile,
  mood = 'idle',
  goalRemaining = null,
  onLogoClick,
}: {
  profile: Profile
  mood?: 'idle' | 'happy'
  goalRemaining?: string | null
  onLogoClick?: () => void
}) {
  const league = leagueOf(profile.level)
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5">
        <button
          onClick={onLogoClick}
          className="flex items-center gap-2 rounded-xl transition-transform active:scale-95"
          title="الصفحة الرئيسية"
        >
          <BalloonX mood={mood} size={44} float={false} />
          <span className="text-right leading-tight">
            <span className="block text-lg font-black tracking-tight text-gray-800">
              <span className="text-[#58cc02]">X</span>.com.ly
            </span>
            <span className="block text-[10px] font-medium text-gray-400">
              طريقك المختصر للإنجليزية
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2 text-sm font-bold">
          {goalRemaining && (
            <span className="flex items-center gap-1 rounded-full bg-purple-50 px-3 py-1 text-purple-600">
              ⏱ {goalRemaining}
            </span>
          )}
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-600">
            💰 {profile.coins}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-orange-600">
            🔥 {profile.streak}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-yellow-50 px-3 py-1 text-yellow-600">
            ⚡ {profile.xp}
          </span>
          <span
            className="hidden items-center gap-1 rounded-full px-3 py-1 sm:flex"
            style={{ background: `${league.color}18`, color: league.color }}
          >
            {league.icon} {league.name}
          </span>
        </div>
      </div>
    </header>
  )
}
