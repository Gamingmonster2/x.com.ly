// ===== الشريط العلوي =====
import { BalloonX } from './BalloonX'
import type { Profile } from '../types'
import { leagueOf } from '../lib/utils'

export function Header({ profile, mood = 'idle' }: { profile: Profile; mood?: 'idle' | 'happy' }) {
  const league = leagueOf(profile.level)
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-2.5">
        <div className="flex items-center gap-2">
          <BalloonX mood={mood} size={44} float={false} />
          <div className="leading-tight">
            <div className="text-lg font-black tracking-tight text-gray-800">
              <span className="text-[#58cc02]">X</span>.com.ly
            </div>
            <div className="text-[10px] font-medium text-gray-400">طريقك المختصر للإنجليزية</div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm font-bold">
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
