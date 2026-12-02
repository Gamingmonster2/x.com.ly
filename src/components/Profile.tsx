// ===== الملف الشخصي: المستوى، الدوري، الإحصائيات، الإنجازات، الإعدادات =====
import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Profile } from '../types'
import { PATH } from '../data/curriculum'
import { ACHIEVEMENTS, unlockedList } from '../lib/achievements'
import { GlowCard, Reveal, SectionTitle } from './ui'
import { cn, leagueOf, levelProgress } from '../lib/utils'
import { clearProfile, saveProfile, buyHeart, buyAvatar, setAvatar } from '../lib/storage'
import { playSfx } from '../lib/sounds'
import { getEnglishVoiceOptions, loadVoices, speak, type VoiceCategory } from '../lib/tts'

// الصور الرمزية المميزة في المتجر
const SHOP_AVATARS = [
  { id: 'gold', icon: '🥇', name: 'الذهبي', price: 100 },
  { id: 'fire', icon: '🔥', name: 'الناري', price: 150 },
  { id: 'diamond', icon: '💎', name: 'الماسي', price: 200 },
  { id: 'rocket', icon: '🚀', name: 'الصاروخ', price: 250 },
  { id: 'crown', icon: '👑', name: 'الملكي', price: 300 },
]

// الصور الرمزية المجانية
const FREE_AVATARS = ['🎈', '🌱', '⭐', '🙂', '🏆']

const HEART_PRICE = 150
const HEART_MAX = 2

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
  const [shopMsg, setShopMsg] = useState<string | null>(null)
  const [voicesTick, setVoicesTick] = useState(0) // لإعادة تحميل قائمة الأصوات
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

  function handleBuyHeart() {
    const p = buyHeart(profile)
    if (!p) {
      setShopMsg(
        profile.heartBonus >= HEART_MAX
          ? 'وصلت للحد الأقصى من القلوب الإضافية'
          : `عملاتك غير كافية — تحتاج ${HEART_PRICE} عملة`,
      )
    } else {
      setShopMsg(null)
      onUpdateProfile(p)
      playSfx('complete')
    }
  }

  function handleBuyAvatar(id: string, price: number) {
    const p = buyAvatar(profile, id, price)
    if (!p) {
      setShopMsg(`عملاتك غير كافية — تحتاج ${price} عملة`)
    } else {
      setShopMsg(null)
      onUpdateProfile(p)
      playSfx('complete')
    }
  }

  function handleSetAvatar(icon: string) {
    onUpdateProfile(setAvatar(profile, icon))
    playSfx('star')
  }

  const voiceOptions = getEnglishVoiceOptions()

  const VOICE_GROUPS: { category: VoiceCategory; label: string; icon: string }[] = [
    { category: 'child', label: 'أصوات أطفال', icon: '🧒' },
    { category: 'female', label: 'أصوات نساء', icon: '👩' },
    { category: 'male', label: 'أصوات رجال', icon: '👨' },
    { category: 'other', label: 'أصوات أخرى', icon: '🎙️' },
  ]

  function pickVoice(name: string | null) {
    onUpdateProfile({ ...profile, voiceName: name })
    speak('Hello, nice to meet you')
    playSfx('star')
  }

  function refreshVoices() {
    loadVoices()
    setTimeout(() => setVoicesTick((t) => t + 1), 400)
  }

  return (
    <div className="px-4 pb-6">
      <div className="mt-4">
        <SectionTitle icon="👤" title="حسابي" subtitle="تقدمك، مستواك، وإعداداتك" />
      </div>

      {/* بطاقة البطل */}
      <Reveal>
        <GlowCard className="overflow-hidden">
          <div className="bg-gradient-to-br from-[#58cc02] via-[#4fb904] to-[#2f7a00] p-5 text-white">
            <div className="flex items-center gap-4">
              <div className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-full border-4 border-white/70 bg-white/20 text-5xl shadow-lg backdrop-blur-sm">
                {profile.avatar}
              </div>
              <div className="min-w-0 flex-1">
                {editing ? (
                  <div className="flex gap-2">
                    <input
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      className="w-full rounded-xl border-2 border-white/60 bg-white/20 px-3 py-1.5 font-bold text-white placeholder-white/70 outline-none"
                    />
                    <button
                      onClick={saveName}
                      className="rounded-xl bg-white px-3 font-black text-[#3f9e00]"
                    >
                      ✓
                    </button>
                  </div>
                ) : (
                  <h2 className="truncate text-2xl font-black">{profile.name}</h2>
                )}
                <p className="mt-0.5 text-sm font-bold text-white/90">
                  {league.icon} دوري {league.name} — المستوى {profile.level}
                </p>
                {profile.googleEmail && (
                  <p className="mt-0.5 text-[11px] font-bold text-white/80">
                    ✓ مرتبط بجوجل: {profile.googleEmail}
                  </p>
                )}
                <button
                  onClick={() => setEditing(true)}
                  className="mt-1 rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-black text-white transition-colors hover:bg-white/30"
                >
                  ✏️ تعديل الاسم
                </button>
              </div>
              <div className="shrink-0 text-center">
                <p className="text-4xl font-black drop-shadow">{profile.level}</p>
                <p className="text-[10px] font-black text-white/80">المستوى</p>
              </div>
            </div>

            {/* شريط التقدم */}
            <div className="mt-4">
              <div className="flex justify-between text-[11px] font-black text-white/85">
                <span>التقدم للمستوى {profile.level + 1}</span>
                <span>{profile.xp % 400} / 400 XP</span>
              </div>
              <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-black/20">
                <motion.div
                  className="h-full rounded-full bg-white"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, levelProgress(profile.xp) * 100)}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* شرائح سريعة */}
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-black">
              <span className="rounded-full bg-white/20 px-3 py-1">⚡ {profile.xp} XP</span>
              <span className="rounded-full bg-white/20 px-3 py-1">🔥 {profile.streak} يوم</span>
              <span className="rounded-full bg-white/20 px-3 py-1">💰 {profile.coins}</span>
              <span className="rounded-full bg-white/20 px-3 py-1">⭐ {totalStars}</span>
            </div>
          </div>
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
        <Stat icon="💰" label="العملات" value={profile.coins} color="#f59e0b" />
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

      {/* المتجر */}
      <Reveal delay={0.12}>
        <GlowCard className="mt-4 p-4">
          <div className="flex items-center justify-between">
            <p className="font-extrabold text-gray-800">🛒 المتجر</p>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-black text-amber-600">
              💰 {profile.coins}
            </span>
          </div>

          {shopMsg && (
            <p className="mt-2 rounded-2xl bg-red-50 px-3 py-2 text-sm font-bold text-red-500">
              {shopMsg}
            </p>
          )}

          {/* القلب الإضافي */}
          <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-black/5 p-3">
            <span className="text-3xl">❤️</span>
            <div className="flex-1">
              <p className="text-sm font-black text-gray-700">قلب إضافي دائم</p>
              <p className="text-[11px] font-semibold text-gray-400">
                تبدأ كل درس بقلب إضافي — لديك {profile.heartBonus} من {HEART_MAX}
              </p>
            </div>
            <button
              onClick={handleBuyHeart}
              disabled={profile.heartBonus >= HEART_MAX}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-black text-white shadow-[0_3px_0_#c98a00] active:translate-y-[2px] active:shadow-none',
                profile.heartBonus >= HEART_MAX ? 'bg-gray-300 shadow-none' : 'bg-yellow-400',
              )}
            >
              {profile.heartBonus >= HEART_MAX ? 'الأقصى' : `${HEART_PRICE} 💰`}
            </button>
          </div>

          {/* الصور الرمزية المميزة */}
          <p className="mt-4 text-sm font-black text-gray-700">🖼️ الصور الرمزية المميزة</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {SHOP_AVATARS.map((a) => {
              const owned = profile.avatars.includes(a.id)
              return (
                <div
                  key={a.id}
                  className={cn(
                    'flex items-center gap-2 rounded-2xl border-2 p-2.5',
                    owned ? 'border-yellow-200 bg-yellow-50/60' : 'border-black/5',
                  )}
                >
                  <span className="text-3xl">{a.icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-gray-700">{a.name}</p>
                    {owned ? (
                      <button
                        onClick={() => handleSetAvatar(a.icon)}
                        className="text-[10px] font-black text-[#1cb0f6]"
                      >
                        تفعيل
                      </button>
                    ) : (
                      <button
                        onClick={() => handleBuyAvatar(a.id, a.price)}
                        className="text-[10px] font-black text-amber-600"
                      >
                        {a.price} 💰
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* اختيار الصورة الرمزية */}
          <p className="mt-4 text-sm font-black text-gray-700">🎈 صورتك الحالية</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...FREE_AVATARS, ...profile.avatars.map((id) => SHOP_AVATARS.find((a) => a.id === id)?.icon ?? '🎈')].map(
              (icon) => (
                <button
                  key={icon}
                  onClick={() => handleSetAvatar(icon)}
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-full border-2 text-2xl transition-transform active:scale-90',
                    profile.avatar === icon ? 'border-[#58cc02] bg-[#58cc02]/10' : 'border-gray-200 bg-white',
                  )}
                >
                  {icon}
                </button>
              ),
            )}
          </div>
        </GlowCard>
      </Reveal>

      {/* الإعدادات */}
      <Reveal delay={0.15}>
        <GlowCard className="mt-4 p-4">
          <p className="font-extrabold text-gray-800">⚙️ الإعدادات</p>

          {/* اختيار صوت النطق */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-600">🎙️ صوت النطق (رجل / امرأة / طفل)</span>
              <button
                onClick={refreshVoices}
                className="rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-black text-gray-500 hover:bg-gray-200"
              >
                🔄 تحديث
              </button>
            </div>

            <button
              onClick={() => pickVoice(null)}
              className={cn(
                'mt-2 w-full rounded-xl border-2 px-3 py-2 text-right text-sm font-bold transition-colors',
                profile.voiceName === null
                  ? 'border-[#58cc02] bg-[#58cc02]/10 text-[#3f9e00]'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300',
              )}
            >
              ✨ تلقائي (أفضل صوت متاح)
            </button>

            {VOICE_GROUPS.map((g) => {
              const list = voiceOptions.filter((v) => v.category === g.category)
              if (!list.length) return null
              return (
                <div key={g.category} className="mt-2">
                  <p className="text-[11px] font-black text-gray-400">
                    {g.icon} {g.label}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {list.map((v) => (
                      <button
                        key={v.name}
                        onClick={() => pickVoice(v.name)}
                        className={cn(
                          'rounded-full border-2 px-3 py-1 text-[11px] font-bold transition-colors',
                          profile.voiceName === v.name
                            ? 'border-[#1cb0f6] bg-blue-50 text-blue-600'
                            : 'border-gray-200 text-gray-500 hover:border-gray-300',
                        )}
                        title={`${v.name} — ${v.lang}`}
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
            <p className="mt-1.5 text-[10px] font-semibold text-gray-400">
              الأصوات المتاحة حسب متصفحك ونظامك — بعض الأنظمة لا توفر أصوات أطفال
            </p>
          </div>

          {/* سرعة النطق */}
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
