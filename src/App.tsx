import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Profile, Tab } from './types'
import {
  loadProfile,
  createProfile,
  refreshStreak,
  completeLesson,
  jumpUnlock,
  saveProfile,
} from './lib/storage'
import { loadVoices, setGlobalRate, setGlobalVoice, setGlobalVoiceStyle } from './lib/tts'
import { playSfx } from './lib/sounds'
import { newUnlocked, type Achievement } from './lib/achievements'
import { UNITS, type Lesson } from './data/curriculum'
import { Header } from './components/Header'
import { BottomNav } from './components/BottomNav'
import { Landing } from './components/Landing'
import { PlacementTest } from './components/PlacementTest'
import { Path } from './components/Path'
import { LessonView } from './components/Lesson'
import { Letters } from './components/Letters'
import { Sentences } from './components/Sentences'
import { Dictionary } from './components/Dictionary'
import { Conversation } from './components/Conversation'
import { ProfilePage } from './components/Profile'
import { Victory } from './components/Victory'
import { BalloonX } from './components/BalloonX'
import { SettingsDrawer, type ThemeMode } from './components/SettingsDrawer'
import { initPwaInstall, onInstallStateChange, promptInstall, isIOS, isStandalone } from './lib/pwaInstall'

const LONG_SESSION_MS = 30 * 60 * 1000 // 30 دقيقة

const THEME_KEY = 'x_theme'

function readTheme(): ThemeMode {
  try {
    const t = localStorage.getItem(THEME_KEY)
    if (t === 'dark' || t === 'sepia' || t === 'light') return t
  } catch {
    /* تجاهل */
  }
  return 'light'
}

function readGoalFromStorage(): number | null {
  try {
    const ends = sessionStorage.getItem('x_goal_ends')
    const mins = sessionStorage.getItem('x_goal_mins')
    if (!ends || !mins) return null
    const end = parseInt(ends, 10)
    if (!isNaN(end) && end > Date.now()) return end
    return null
  } catch {
    return null
  }
}

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile())
  const [tab, setTab] = useState<Tab>('home')
  const [stage, setStage] = useState<'landing' | 'test' | 'app'>('landing')
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null)
  const [pendingName, setPendingName] = useState('')
  const [pendingGoogleEmail, setPendingGoogleEmail] = useState<string | null>(null)
  const [toast, setToast] = useState<Achievement[]>([])
  const [victory, setVictory] = useState<{ title: string; message: string } | null>(null)
  const [exitConfirm, setExitConfirm] = useState(false)
  const [goalEndsAt, setGoalEndsAt] = useState<number | null>(readGoalFromStorage)
  const [now, setNow] = useState(Date.now())
  const [theme, setTheme] = useState<ThemeMode>(readTheme)
  const [gearOpen, setGearOpen] = useState(false)
  const [resetConfirm, setResetConfirm] = useState(false)
  const [pwaCanInstall, setPwaCanInstall] = useState(false)
  const [pwaBanner, setPwaBanner] = useState(() => {
    try {
      return sessionStorage.getItem('x_pwa_dismissed') !== '1'
    } catch {
      return true
    }
  })
  const sessionStartRef = useRef(Date.now())
  const sessionWordsRef = useRef<Set<string>>(new Set())

  // 📲 جاهزية تثبيت التطبيق
  useEffect(() => {
    initPwaInstall()
    return onInstallStateChange(setPwaCanInstall)
  }, [])

  // 🎨 تطبيق الوضع على الصفحة
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* تجاهل */
    }
  }, [theme])

  useEffect(() => {
    loadVoices()
    if (profile) {
      setProfile(refreshStreak(profile))
      setStage('app')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (profile) {
      setGlobalRate(profile.speechRate)
      setGlobalVoice(profile.voiceName ?? null)
      setGlobalVoiceStyle(profile.voiceStyle ?? 'auto')
    }
  }, [profile])

  // ⏱ مؤقت هدف الجلسة
  useEffect(() => {
    if (!goalEndsAt) return
    const iv = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(iv)
  }, [goalEndsAt])

  // 🎯 اكتمال هدف الجلسة
  useEffect(() => {
    if (!goalEndsAt || now < goalEndsAt) return
    const minsStr = sessionStorage.getItem('x_goal_mins') ?? '?'
    const words = sessionWordsRef.current.size
    setGoalEndsAt(null)
    sessionStorage.removeItem('x_goal_ends')
    sessionStorage.removeItem('x_goal_mins')
    setTimeout(() => {
      playSfx('complete')
      setVictory({
        title: 'هدف اليوم مكتمل!',
        message: `أكملت ${minsStr} دقيقة من التعلم وتعلمت ${words} ${words === 1 ? 'كلمة' : 'كلمات'} جديدة — التزام رائع يا بطل!`,
      })
    }, 400)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, goalEndsAt])

  function startGoal(minutes: number | null) {
    if (!profile) return
    if (minutes === null) {
      setGoalEndsAt(null)
      sessionStorage.removeItem('x_goal_ends')
      sessionStorage.removeItem('x_goal_mins')
      saveProfile({ ...profile, dailyGoal: null })
      setProfile({ ...profile, dailyGoal: null })
      return
    }
    saveProfile({ ...profile, dailyGoal: minutes })
    setProfile({ ...profile, dailyGoal: minutes })
    const end = Date.now() + minutes * 60000
    sessionStorage.setItem('x_goal_ends', String(end))
    sessionStorage.setItem('x_goal_mins', String(minutes))
    setGoalEndsAt(end)
    setNow(Date.now())
    playSfx('star')
  }

  function showAchievements(fresh: Achievement[]) {
    if (!fresh.length) return
    setToast(fresh)
    setTimeout(() => setToast([]), 5000)
  }

  function updateProfile(p: Profile) {
    if (profile) showAchievements(newUnlocked(profile, p))
    setProfile(p)
  }

  function handleStart(name: string, startLevel: number | 'test', googleEmail?: string | null) {
    if (startLevel === 'test') {
      setPendingName(name)
      setPendingGoogleEmail(googleEmail ?? null)
      setStage('test')
      return
    }
    setProfile(createProfile(name, startLevel, googleEmail ?? null))
    setStage('app')
    setTab('home')
  }

  function handleTestFinish(level: number) {
    setProfile(createProfile(pendingName, level, pendingGoogleEmail))
    setStage('app')
    setTab('home')
  }

  function handleLessonComplete(xp: number, stars: number, coins: number) {
    if (!profile || !activeLesson) return
    // تتبع كلمات الجلسة (لرسالة الهدف)
    activeLesson.words.forEach((w) => sessionWordsRef.current.add(w.en))

    // هل كانت الوحدة كاملة قبل هذا الدرس؟
    const unit = UNITS.find((u) => u.lessons.some((l) => l.id === activeLesson.id))
    const wasUnitDone = unit
      ? unit.lessons.every((l) => profile.completedLessons.includes(l.id))
      : true

    const p = completeLesson(profile, activeLesson.id, xp, stars, coins)
    updateProfile(p)
    setActiveLesson(null)
    setTab('home')

    // 🏆 مكافأة النصر (الصوت الصوتي يظهر هنا فقط):
    // 1) إتمام وحدة كاملة لأول مرة
    if (unit && !wasUnitDone) {
      const isUnitDoneNow = unit.lessons.every((l) => p.completedLessons.includes(l.id))
      if (isUnitDoneNow) {
        setTimeout(() => {
          playSfx('victory')
          setVictory({
            title: 'أنت فزت!',
            message: `أكملت وحدة «${unit.title}» بالكامل — إنجاز عظيم يا بطل!`,
          })
        }, 700)
        return
      }
    }
    // 2) جلسة تعلم طويلة متواصلة (كل 30 دقيقة)
    const elapsed = Date.now() - sessionStartRef.current
    if (elapsed >= LONG_SESSION_MS) {
      sessionStartRef.current = Date.now()
      setTimeout(() => {
        playSfx('victory')
        setVictory({
          title: 'أنت فزت!',
          message: `لعبت ${Math.round(elapsed / 60000)} دقيقة متواصلة — هذا التزام الأبطال!`,
        })
      }, 700)
    }
  }

  function handleJump(lessonId: string, method: 'test' | 'coins'): boolean {
    if (!profile) return false
    const p = jumpUnlock(profile, lessonId, { method })
    if (!p) return false
    updateProfile(p)
    return true
  }

  function handleReset() {
    setResetConfirm(true)
  }

  function confirmReset() {
    // حذف كل الذاكرة المحلية (التقدم والتفضيلات) والبدء من جديد
    try {
      localStorage.clear()
      sessionStorage.clear()
    } catch {
      /* تجاهل */
    }
    window.location.reload()
  }

  if (stage === 'landing') {
    return <Landing onStart={handleStart} />
  }

  if (stage === 'test') {
    return <PlacementTest name={pendingName} onFinish={handleTestFinish} />
  }

  if (!profile) return null

  // الوقت المتبقي لهدف الجلسة
  let goalRemaining: string | null = null
  if (goalEndsAt) {
    const secs = Math.max(0, Math.ceil((goalEndsAt - now) / 1000))
    goalRemaining = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  }

  // هل يجب إظهار شريط التثبيت؟
  const showInstallBanner =
    pwaBanner && pwaCanInstall && !activeLesson && !isStandalone() && stage === 'app'

  async function handleInstall() {
    const ok = await promptInstall()
    if (ok) {
      playSfx('complete')
      setPwaBanner(false)
    }
  }

  function dismissInstallBanner() {
    setPwaBanner(false)
    try {
      sessionStorage.setItem('x_pwa_dismissed', '1')
    } catch {
      /* تجاهل */
    }
  }

  return (
    <div className="min-h-dvh">
      {/* شريط تثبيت التطبيق */}
      <AnimatePresence>
        {showInstallBanner && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            className="fixed inset-x-3 top-3 z-50"
          >
            <div className="mx-auto flex max-w-md items-center gap-3 rounded-2xl border-2 border-[#3f9e00] bg-gradient-to-l from-[#58cc02] to-[#4cb504] px-4 py-3 shadow-xl">
              <img src="/icon-192.png" alt="" className="h-10 w-10 rounded-xl shadow" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-white">📲 ثبّت <span dir="ltr">X.com.ly</span> على جهازك!</p>
                <p className="text-[11px] font-bold text-white/85">
                  يعمل كتطبيق حقيقي — أسرع وبلا متصفح
                </p>
              </div>
              <button
                onClick={handleInstall}
                className="shrink-0 rounded-xl bg-white px-3.5 py-2 text-sm font-black text-[#3f9e00] shadow active:scale-95"
              >
                تثبيت
              </button>
              <button
                onClick={dismissInstallBanner}
                className="shrink-0 text-white/80 active:scale-90"
                aria-label="إخفاء"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* شاشة النصر الخاصة */}
      <AnimatePresence>
        {victory && (
          <Victory
            title={victory.title}
            message={victory.message}
            onClose={() => setVictory(null)}
          />
        )}
      </AnimatePresence>

      {/* إشعار الإنجازات */}
      <AnimatePresence>
        {toast.length > 0 && (
          <motion.div
            className="fixed inset-x-0 top-3 z-50 flex justify-center px-4"
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
          >
            <div className="w-full max-w-sm space-y-2">
              {toast.map((a) => (
                <motion.div
                  key={a.id}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-3 rounded-2xl border-2 border-yellow-300 bg-white px-4 py-3 shadow-xl"
                >
                  <span className="text-3xl">{a.icon}</span>
                  <div>
                    <p className="text-sm font-black text-gray-800">🏅 إنجاز جديد!</p>
                    <p className="text-xs font-bold text-gray-500">
                      {a.title} — {a.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* تأكيد مغادرة الدرس */}
      <AnimatePresence>
        {exitConfirm && (
          <motion.div
            className="fixed inset-0 z-[55] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExitConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl"
            >
              <div className="flex justify-center">
                <BalloonX mood="sad" size={100} float={false} />
              </div>
              <h3 className="mt-2 text-xl font-black text-gray-800">هل تريد مغادرة الدرس؟</h3>
              <p className="mt-1 text-sm font-semibold text-gray-500">
                لن يُحفظ تقدمك في هذا الدرس — يمكنك العودة له في أي وقت
              </p>
              <div className="mt-5 space-y-2">
                <button
                  onClick={() => {
                    setExitConfirm(false)
                    setActiveLesson(null)
                    setTab('home')
                  }}
                  className="w-full rounded-2xl bg-red-50 py-3 font-black text-red-500 transition-colors hover:bg-red-100"
                >
                  🚪 نعم، أغادر
                </button>
                <button
                  onClick={() => setExitConfirm(false)}
                  className="w-full rounded-2xl bg-[#58cc02] py-3 font-black text-white shadow-[0_4px_0_#3f9e00] active:translate-y-[3px] active:shadow-none"
                >
                  💪 لا، أكمل الدرس
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* تأكيد البدء من جديد */}
      <AnimatePresence>
        {resetConfirm && (
          <motion.div
            className="fixed inset-0 z-[55] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResetConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs overflow-hidden rounded-3xl bg-white text-center shadow-2xl"
            >
              <div className="bg-gradient-to-br from-red-400 to-red-600 p-5 text-white">
                <span className="text-5xl">🗑️</span>
                <h3 className="mt-2 text-xl font-black">البدء من جديد؟</h3>
              </div>
              <div className="p-5">
                <p className="text-sm font-semibold text-gray-500">
                  سيتم حذف <span className="font-black text-red-500">كل تقدمك نهائياً</span> من
                  هذا المتصفح: المستوى، النجوم، الإنجازات، العملات، والكلمات المحفوظة — ولا يمكن
                  التراجع.
                </p>
                <div className="mt-5 space-y-2">
                  <button
                    onClick={confirmReset}
                    className="w-full rounded-2xl bg-red-500 py-3 font-black text-white shadow-[0_4px_0_#b91c1c] active:translate-y-[3px] active:shadow-none"
                  >
                    نعم، احذف كل شيء
                  </button>
                  <button
                    onClick={() => setResetConfirm(false)}
                    className="w-full rounded-2xl bg-gray-100 py-3 font-black text-gray-600"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {activeLesson ? (
        <div className="min-h-dvh">
          <LessonView
            lesson={activeLesson}
            profileName={profile.name}
            heartsCount={7 + profile.heartBonus}
            onExit={() => setActiveLesson(null)}
            onExitRequest={() => setExitConfirm(true)}
            onComplete={handleLessonComplete}
          />
        </div>
      ) : (
        <div className="min-h-dvh pb-24">
          <Header
            profile={profile}
            mood="happy"
            goalRemaining={goalRemaining}
            onLogoClick={() => setTab('home')}
            onGear={() => setGearOpen(true)}
          />
          <main className="mx-auto max-w-3xl">
            {tab === 'home' && (
              <Path
                profile={profile}
                onStartLesson={setActiveLesson}
                onUpdateProfile={updateProfile}
                onJump={handleJump}
                onSetGoal={startGoal}
              />
            )}
            {tab === 'letters' && <Letters />}
            {tab === 'sentences' && <Sentences />}
            {tab === 'chat' && <Conversation profile={profile} onUpdateProfile={updateProfile} />}
            {tab === 'dictionary' && (
              <Dictionary profile={profile} onUpdateProfile={updateProfile} />
            )}
            {tab === 'profile' && (
              <ProfilePage profile={profile} onUpdateProfile={updateProfile} onReset={handleReset} />
            )}
          </main>
          <BottomNav tab={tab} onChange={setTab} />
        </div>
      )}

      {/* لوحة الإعدادات */}
      <SettingsDrawer
        open={gearOpen}
        onClose={() => setGearOpen(false)}
        profile={profile}
        theme={theme}
        onTheme={setTheme}
        onUpdateProfile={updateProfile}
        onGoTab={(t) => setTab(t)}
        onResetRequest={handleReset}
        canInstall={pwaCanInstall}
        onInstall={handleInstall}
      />
    </div>
  )
}
