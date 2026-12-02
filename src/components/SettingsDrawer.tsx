// ===== لوحة الإعدادات المنسدلة (من الترس ⚙️) =====
// تفضيلات سريعة: المظهر، صوت القارئ (أصوات بشرية)، اللغة، روابط الحساب والقاموس
import { motion } from 'framer-motion'
import type { Profile } from '../types'
import { cn } from '../lib/utils'
import { speak, type VoiceStyle } from '../lib/tts'
import { playSfx } from '../lib/sounds'
import { isIOS } from '../lib/pwaInstall'

export type ThemeMode = 'light' | 'dark' | 'sepia'

const THEMES: { id: ThemeMode; icon: string; label: string }[] = [
  { id: 'light', icon: '☀️', label: 'النهاري' },
  { id: 'dark', icon: '🌙', label: 'الليلي' },
  { id: 'sepia', icon: '🌾', label: 'مريح للعين' },
]

const VOICE_QUICK: { id: VoiceStyle; icon: string; label: string; desc: string }[] = [
  { id: 'auto', icon: '✨', label: 'تلقائي', desc: 'أفضل صوت لمتصفحك' },
  { id: 'male', icon: '👨', label: 'رجل', desc: 'أصوات بشرية رجالية' },
  { id: 'female', icon: '👩', label: 'امرأة', desc: 'أصوات بشرية نسائية' },
]

export function SettingsDrawer({
  open,
  onClose,
  profile,
  theme,
  onTheme,
  onUpdateProfile,
  onGoTab,
  onResetRequest,
  canInstall = false,
  onInstall,
}: {
  open: boolean
  onClose: () => void
  profile: Profile
  theme: ThemeMode
  onTheme: (t: ThemeMode) => void
  onUpdateProfile: (p: Profile) => void
  onGoTab: (tab: 'dictionary' | 'profile') => void
  onResetRequest?: () => void
  canInstall?: boolean
  onInstall?: () => void
}) {
  function pickStyle(style: VoiceStyle) {
    onUpdateProfile({ ...profile, voiceStyle: style })
    // استمع فوراً بالنمط الجديد (دون انتظار التحديث)
    speak('Hello! This is your new voice.', { style })
    playSfx('star')
  }

  return (
    <motion.div
      className="fixed inset-0 z-40"
      initial={{ opacity: 0 }}
      animate={{ opacity: open ? 1 : 0 }}
      style={{ pointerEvents: open ? 'auto' : 'none' }}
    >
      {/* خلفية معتمة */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* اللوحة */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: open ? 0 : '-100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-black text-gray-800">⚙️ الإعدادات</h3>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 font-black text-gray-500"
          >
            ✕
          </button>
        </div>

        {/* الملف الشخصي */}
        <button
          onClick={() => {
            onGoTab('profile')
            onClose()
          }}
          className="mb-3 flex items-center gap-3 rounded-2xl border-2 border-black/5 p-3 text-right transition-colors hover:bg-gray-50"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#e8f5dc] to-[#c9e9a8] text-2xl">
            {profile.avatar}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-black text-gray-800">{profile.name}</p>
            <p className="text-xs font-bold text-gray-400">الملف الشخصي والمتجر والإنجازات</p>
          </div>
          <span className="text-gray-300">‹</span>
        </button>

        {/* القاموس */}
        <button
          onClick={() => {
            onGoTab('dictionary')
            onClose()
          }}
          className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-black/5 p-3 text-right transition-colors hover:bg-gray-50"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-2xl">
            📖
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-black text-gray-800">القاموس</p>
            <p className="text-xs font-bold text-gray-400">البحث وحفظ الكلمات</p>
          </div>
          <span className="text-gray-300">‹</span>
        </button>

        {/* المظهر */}
        <p className="mb-2 text-sm font-black text-gray-600">🎨 المظهر</p>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onTheme(t.id)
                playSfx('star')
              }}
              className={cn(
                'flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-xs font-black transition-colors',
                theme === t.id
                  ? 'border-[#58cc02] bg-[#58cc02]/10 text-[#3f9e00]'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300',
              )}
            >
              <span className="text-xl">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* صوت القارئ */}
        <p className="mb-2 text-sm font-black text-gray-600">🎙️ صوت القارئ</p>
        <div className="mb-1 grid grid-cols-3 gap-2">
          {VOICE_QUICK.map((v) => (
            <button
              key={v.id}
              onClick={() => pickStyle(v.id)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-2xl border-2 px-1 py-2.5 text-xs font-black transition-colors',
                profile.voiceStyle === v.id
                  ? 'border-[#1cb0f6] bg-blue-50 text-blue-600'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300',
              )}
            >
              <span className="text-xl">{v.icon}</span>
              {v.label}
            </button>
          ))}
        </div>
        <p className="mb-4 text-[10px] font-semibold text-gray-400">
          💡 رجل/امرأة = أصوات بشرية حقيقية من مكتبات مجانية — إن لم تتوفر الكلمة تُقرأ بصوت
          متصفحك. وتلقائي يختار أفضل صوت لمتصفحك (إيدج/كروم/سفاري)
        </p>

        {/* اللغة */}
        <p className="mb-2 text-sm font-black text-gray-600">🌍 اللغة</p>
        <div className="mb-4 grid grid-cols-2 gap-2">
          <button className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#58cc02] bg-[#58cc02]/10 px-2 py-2.5 text-sm font-black text-[#3f9e00]">
            🇱🇾 العربية
          </button>
          <button
            disabled
            className="flex cursor-not-allowed items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-gray-200 px-2 py-2.5 text-sm font-black text-gray-300"
          >
            🇬🇧 English <span className="text-[9px]">قريباً</span>
          </button>
        </div>

        {/* تثبيت التطبيق */}
        <p className="mb-2 text-sm font-black text-gray-600">📲 التطبيق</p>
        {canInstall ? (
          <button
            onClick={onInstall}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#58cc02] to-[#4cb504] px-3 py-3 text-sm font-black text-white shadow-[0_4px_0_#3f9e00] active:translate-y-[3px] active:shadow-none"
          >
            <img src="/icon-192.png" alt="" className="h-6 w-6 rounded-lg" />
            ثبّت التطبيق على جهازك
          </button>
        ) : (
          <div className="mb-4 rounded-2xl border-2 border-dashed border-gray-200 p-3 text-[11px] font-bold leading-relaxed text-gray-400">
            {isIOS()
              ? '📱 على آيفون: اضغط زر المشاركة (المربع مع سهم) في سفاري ← «إضافة إلى الشاشة الرئيسية»'
              : '📱 إن لم يظهر زر التثبيت، استخدم قائمة المتصفح ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»'}
          </div>
        )}

        {/* البدء من جديد */}
        {onResetRequest && (
          <button
            onClick={() => {
              onClose()
              onResetRequest()
            }}
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-red-200 bg-red-50/50 px-3 py-2.5 text-sm font-black text-red-500 transition-colors hover:bg-red-50"
          >
            🗑️ البدء من جديد
          </button>
        )}

        <p className="mt-auto pt-4 text-center text-[10px] font-bold text-gray-400">
          <span dir="ltr">X.com.ly</span> — طريقك المختصر لإتقان الإنجليزية 🎈
        </p>
      </motion.div>
    </motion.div>
  )
}
