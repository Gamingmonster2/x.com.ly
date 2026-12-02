// ===== الملف الشخصي: المستوى، الدوري، الإحصائيات، الإنجازات، الإعدادات =====
import { useState } from 'react'
import type { Profile } from '../types'
import { PATH } from '../data/curriculum'
import { ACHIEVEMENTS, unlockedList } from '../lib/achievements'
import { BalloonX } from './BalloonX'
import { GlowCard, ProgressBar, Reveal, SectionTitle } from './ui'
import { cn, leagueOf, levelProgress } from '../lib/utils'
import { clearProfile, saveProfile } from '../lib/storage'
import { playSfx } from '../lib/sounds'

export function ProfilePage({
  profile,
  onUpdateProfile,
  onReset,
}: {
  profile: Profile
  onUpdateProfile: (p: Profile) => void
  onReset: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [nameDraft, setNameDraft] = useState(profile.name)
  const league = leagueOf(profile.level)
  const learnedCount = profile.completedLessons.length
  const wordCount = new Set(
    PATH.filter((l) => profile.completedLessons.includes(l.id)).flatMap((l) => l.words.map((w) => w.en)),
  ).size
  const totalStars = Object.values(profile.lessonStars).reduce((a, b) => a + b, 0)
  const unlocked = unlockedList(profile)
  const unlockedIds = new Set(unlocked.map((a) => a.id))

  function saveName() {
    if (nameDraft.trim().length >= 2) {
      onUpdateProfile({ ...profile, name: nameDraft.trim() })
      setEditing(false)
    }
  }

  return (
    <div className="px-4 pb-6">
      <div className="mt-4">
        <SectionTitle icon="👤" title="حسابي" subtitle="تقدمك، مستواك، وإعداداتك" />
      </div>

      {/* بطاقة الهوية */}
      <Reveal>
        <GlowCard className="flex items-center gap-4 p-5">
          <BalloonX mood="excited" size={72} float={false} />
          <div className="flex-1">
            {editing ? (
              <div className="flex gap-2">
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#58cc02] px-3 py-1.5 font-bold text-gray-800 outline-none"
                />
                <button
                  onClick={saveName}
                  className="rounded-xl bg-[#58cc02] px-3 font-black text-white"
                >
                  ✓
                </button>
              </div>
            ) : (
              <h2 className="text-2xl font-black text-gray-800">{profile.name}</h2>
            )}
            <p className="mt-0.5 text-sm font-bold" style={{ color: league.color }}>
              {league.icon} دوري {league.name} — المستوى {profile.level}
            </p>
            <button
              onClick={() => setEditing(true)}
              className="mt-1 text-xs font-black text-[#1cb0f6]"
            >
              ✏️ تعديل الاسم
            </button>
          </div>
        </GlowCard>
      </Reveal>

      {/* التقدم */}
      <Reveal delay={0.05}>
        <GlowCard className="mt-4 p-4">
          <div className="mb-1.5 flex justify-between text-sm font-bold">
            <span className="text-gray-600">التقدم للمستوى {profile.level + 1}</span>
            <span className="text-gray-400">{profile.xp % 400} / 400 XP</span>
          </div>
          <ProgressBar value={levelProgress(profile.xp)} />
        </GlowCard>
      </Reveal>

      {/* الإحصائيات */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat icon="⚡" label="نقاط الخبرة" value={profile.xp} color="#ffc800" />
        <Stat icon="🔥" label="سلسلة الأيام" value={`${profile.streak} يوم`} color="#ff7b3d" />
        <Stat icon="📚" label="دروس مكتملة" value={learnedCount} color="#58cc02" />
        <Stat icon="🔤" label="كلمات تعلمتها" value={wordCount} color="#1cb0f6" />
        <Stat icon="⭐" label="النجوم" value={totalStars} color="#f5a623" />
        <Stat icon="🗣️" label="محادثات ناجحة" value={profile.conversationsWon} color="#ce82ff" />
      </div>

      {/* الإنجازات */}
      <Reveal delay={0.08}>
        <GlowCard className="mt-4 p-4">
          <p className="font-extrabold text-gray-800">
            🏅 الإنجازات ({unlocked.length}/{ACHIEVEMENTS.length})
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {ACHIEVEMENTS.map((a) => {
              const isUnlocked = unlockedIds.has(a.id)
              return (
                <div
                  key={a.id}
                  className={cn(
                    'flex items-center gap-2.5 rounded-2xl border-2 p-2.5',
                    isUnlocked ? 'border-yellow-200 bg-yellow-50/70' : 'border-gray-100 bg-gray-50 opacity-60',
                  )}
                >
                  <span className={cn('text-2xl', !isUnlocked && 'grayscale')}>
                    {isUnlocked ? a.icon : '🔒'}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-black text-gray-700">{a.title}</p>
                    <p className="text-[10px] font-semibold text-gray-400">{a.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </GlowCard>
      </Reveal>

      {/* الكلمات المحفوظة */}
      <Reveal delay={0.1}>
        <GlowCard className="mt-4 p-4">
          <p className="font-extrabold text-gray-800">⭐ الكلمات المحفوظة ({profile.savedWords.length})</p>
          {profile.savedWords.length === 0 ? (
            <p className="mt-2 text-sm font-semibold text-gray-400">
              احفظ الكلمات من القاموس أو كلمة اليوم لتجدها هنا
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.savedWords.map((w) => (
                <span
                  key={w}
                  className="rounded-full bg-yellow-50 px-3 py-1 text-sm font-bold text-yellow-600"
                  dir="ltr"
                >
                  {w}
                </span>
              ))}
            </div>
          )}
        </GlowCard>
      </Reveal>

      {/* الإعدادات */}
      <Reveal delay={0.15}>
        <GlowCard className="mt-4 p-4">
          <p className="font-extrabold text-gray-800">⚙️ الإعدادات</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm font-bold text-gray-600">سرعة النطق</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateProfile({ ...profile, speechRate: Math.max(0.5, profile.speechRate - 0.25) })}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 font-black text-gray-500"
              >
                −
              </button>
              <span className="w-12 text-center text-sm font-black text-gray-700">
                {profile.speechRate.toFixed(2)}×
              </span>
              <button
                onClick={() => onUpdateProfile({ ...profile, speechRate: Math.min(1.5, profile.speechRate + 0.25) })}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 font-black text-gray-500"
              >
                +
              </button>
            </div>
          </div>

          {/* تجربة الأصوات */}
          <div className="mt-4">
            <span className="text-sm font-bold text-gray-600">🔊 تجربة الأصوات (تتبدل عشوائياً)</span>
            <div className="mt-2 flex flex-wrap gap-2">
              <SfxBtn onClick={() => playSfx('correct')} label="🟢 نجاح" />
              <SfxBtn onClick={() => playSfx('wrong')} label="🔴 خطأ" />
              <SfxBtn onClick={() => playSfx('complete')} label="🎉 إتمام" />
              <SfxBtn onClick={() => playSfx('star')} label="⭐ نجمة" />
            </div>
          </div>

          {/* جوجل — قريباً */}
          <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-dashed border-gray-200 p-3">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
              <svg width="16" height="16" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
              </svg>
              مزامنة حساب جوجل
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-[10px] font-black text-gray-400">
              قريباً
            </span>
          </div>

          <button
            onClick={() => {
              if (confirm('هل تريد حذف كل تقدمك والبدء من جديد؟')) {
                clearProfile()
                saveProfile({ ...profile })
                onReset()
              }
            }}
            className={cn(
              'mt-3 w-full rounded-2xl py-3 text-sm font-black text-red-400 transition-colors hover:bg-red-50',
            )}
          >
            🗑️ حذف التقدم والبدء من جديد
          </button>
        </GlowCard>
      </Reveal>
    </div>
  )
}

function Stat({ icon, label, value, color }: { icon: string; label: string; value: number | string; color: string }) {
  return (
    <GlowCard className="p-4 text-center">
      <p className="text-2xl">{icon}</p>
      <p className="mt-1 text-xl font-black" style={{ color }}>
        {value}
      </p>
      <p className="text-xs font-bold text-gray-400">{label}</p>
    </GlowCard>
  )
}

function SfxBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="rounded-xl bg-gray-100 px-3 py-2 text-sm font-black text-gray-600 transition-all hover:bg-gray-200 active:scale-95"
    >
      {label}
    </button>
  )
}
