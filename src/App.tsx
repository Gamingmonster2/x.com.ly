import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Profile, Tab } from './types'
import { loadProfile, createProfile, refreshStreak, completeLesson, jumpUnlock } from './lib/storage'
import { loadVoices, setGlobalRate } from './lib/tts'
import { newUnlocked, type Achievement } from './lib/achievements'
import type { Lesson } from './data/curriculum'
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

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile())
  const [tab, setTab] = useState<Tab>('home')
  const [stage, setStage] = useState<'landing' | 'test' | 'app'>('landing')
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null)
  const [pendingName, setPendingName] = useState('')
  const [toast, setToast] = useState<Achievement[]>([])

  useEffect(() => {
    loadVoices()
    if (profile) {
      setProfile(refreshStreak(profile))
      setStage('app')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (profile) setGlobalRate(profile.speechRate)
  }, [profile?.speechRate, profile])

  function showAchievements(fresh: Achievement[]) {
    if (!fresh.length) return
    setToast(fresh)
    setTimeout(() => setToast([]), 5000)
  }

  function updateProfile(p: Profile) {
    if (profile) showAchievements(newUnlocked(profile, p))
    setProfile(p)
  }

  function handleStart(name: string, startLevel: number | 'test') {
    if (startLevel === 'test') {
      setPendingName(name)
      setStage('test')
      return
    }
    setProfile(createProfile(name, startLevel))
    setStage('app')
    setTab('home')
  }

  function handleTestFinish(level: number) {
    setProfile(createProfile(pendingName, level))
    setStage('app')
    setTab('home')
  }

  function handleLessonComplete(xp: number, stars: number, coins: number) {
    if (!profile || !activeLesson) return
    const p = completeLesson(profile, activeLesson.id, xp, stars, coins)
    updateProfile(p)
    setActiveLesson(null)
    setTab('home')
  }

  function handleJump(lessonId: string, method: 'test' | 'coins'): boolean {
    if (!profile) return false
    const p = jumpUnlock(profile, lessonId, { method })
    if (!p) return false
    updateProfile(p)
    return true
  }

  function handleReset() {
    setProfile(null)
    setStage('landing')
    setActiveLesson(null)
    setTab('home')
  }

  if (stage === 'landing') {
    return <Landing onStart={handleStart} />
  }

  if (stage === 'test') {
    return <PlacementTest name={pendingName} onFinish={handleTestFinish} />
  }

  if (!profile) return null

  return (
    <div className="min-h-dvh">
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

      {activeLesson ? (
        <div className="min-h-dvh">
          <Header profile={profile} />
          <LessonView
            lesson={activeLesson}
            profileName={profile.name}
            heartsCount={7 + profile.heartBonus}
            onExit={() => setActiveLesson(null)}
            onComplete={handleLessonComplete}
          />
        </div>
      ) : (
        <div className="min-h-dvh pb-24">
          <Header profile={profile} mood="happy" />
          <main className="mx-auto max-w-3xl">
            {tab === 'home' && (
              <Path
                profile={profile}
                onStartLesson={setActiveLesson}
                onUpdateProfile={updateProfile}
                onJump={handleJump}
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
    </div>
  )
}
