// ===== القاموس: بحث + تصفح حسب المستوى + حفظ الكلمات + تعريفات =====
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { WORD_BANK } from '../data/words'
import { UNITS } from '../data/curriculum'
import type { Profile } from '../types'
import { Emoji } from './Emoji'
import { GlowCard, SectionTitle } from './ui'
import { cn } from '../lib/utils'
import { speak } from '../lib/tts'
import { toggleSavedWord } from '../lib/storage'

interface Def {
  phonetic: string
  def: string
  example: string
}

const DEF_CACHE = new Map<string, Def | null>()

async function fetchDefinition(word: string): Promise<Def | null> {
  if (DEF_CACHE.has(word)) return DEF_CACHE.get(word)!
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`)
    if (!res.ok) {
      DEF_CACHE.set(word, null)
      return null
    }
    const data = (await res.json()) as Array<{
      phonetic?: string
      meanings?: Array<{ definitions?: Array<{ definition?: string; example?: string }> }>
    }>
    const phonetic = data[0]?.phonetic ?? ''
    const def = data[0]?.meanings?.[0]?.definitions?.[0]?.definition ?? ''
    const example = data[0]?.meanings?.[0]?.definitions?.[0]?.example ?? ''
    const result = { phonetic, def, example }
    DEF_CACHE.set(word, result)
    return result
  } catch {
    DEF_CACHE.set(word, null)
    return null
  }
}

export function Dictionary({
  profile,
  onUpdateProfile,
}: {
  profile: Profile
  onUpdateProfile: (p: Profile) => void
}) {
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'all' | 'saved'>('all')
  const [openDef, setOpenDef] = useState<string | null>(null)
  const [defs, setDefs] = useState<Record<string, Def | null>>({})

  const savedWords = useMemo(
    () => WORD_BANK.filter((w) => profile.savedWords.includes(w.en)),
    [profile.savedWords],
  )

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = view === 'saved' ? savedWords : WORD_BANK
    if (q) {
      list = list.filter(
        (w) => w.en.toLowerCase().includes(q) || w.ar.includes(q) || w.group.toLowerCase().includes(q),
      )
    }
    return list.slice(0, 80)
  }, [query, view, savedWords])

  async function toggleDef(word: string) {
    if (openDef === word) {
      setOpenDef(null)
      return
    }
    setOpenDef(word)
    if (!(word in defs)) {
      const d = await fetchDefinition(word)
      setDefs((prev) => ({ ...prev, [word]: d }))
    }
  }

  return (
    <div className="px-4 pb-6">
      <div className="mt-4">
        <SectionTitle
          icon="📖"
          title="القاموس"
          subtitle={`${WORD_BANK.length} كلمة منظمة في ${UNITS.length} وحدة موضوعية`}
        />
      </div>

      {/* البحث */}
      <div className="mb-3 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالإنجليزية أو العربية..."
          className="flex-1 rounded-2xl border-2 border-gray-200 bg-white px-4 py-2.5 font-bold text-gray-700 outline-none transition-colors focus:border-[#58cc02]"
        />
        <button
          onClick={() => setView(view === 'all' ? 'saved' : 'all')}
          className={cn(
            'rounded-2xl px-4 font-black transition-colors',
            view === 'saved' ? 'bg-yellow-400 text-white' : 'bg-gray-100 text-gray-500',
          )}
        >
          ⭐ ({profile.savedWords.length})
        </button>
      </div>

      <div className="space-y-2">
        {results.map((w) => {
          const saved = profile.savedWords.includes(w.en)
          const def = defs[w.en]
          return (
            <GlowCard key={`${w.en}-${w.level}`} className="p-3">
              <div className="flex items-center gap-3">
                <Emoji char={w.icon} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-extrabold text-gray-800" dir="ltr">
                      {w.en}
                    </p>
                    <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[9px] font-black text-gray-400">
                      {w.type}
                    </span>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-black text-blue-400">
                      م{w.level}
                    </span>
                  </div>
                  <p className="truncate text-sm font-semibold text-gray-500">{w.ar}</p>
                </div>
                <button
                  onClick={() => speak(w.en)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-500 active:scale-90"
                >
                  🔊
                </button>
                <button
                  onClick={() => onUpdateProfile(toggleSavedWord(profile, w.en))}
                  className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl active:scale-90', saved ? 'bg-yellow-100' : 'bg-gray-100')}
                >
                  ⭐
                </button>
                <button
                  onClick={() => toggleDef(w.en)}
                  className="shrink-0 rounded-xl px-2 py-1 text-[11px] font-black text-[#1cb0f6] hover:bg-blue-50"
                >
                  {openDef === w.en ? 'إخفاء' : 'تعريف'}
                </button>
              </div>

              {openDef === w.en && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2 rounded-2xl bg-gray-50 p-3 text-sm">
                    {def === undefined && (
                      <p className="font-bold text-gray-400">جاري جلب التعريف...</p>
                    )}
                    {def === null && <p className="font-bold text-gray-400">لا يوجد تعريف متاح</p>}
                    {def && (
                      <>
                        {def.phonetic && (
                          <p className="font-bold text-[#1cb0f6]" dir="ltr">
                            {def.phonetic}
                          </p>
                        )}
                        <p className="mt-1 font-semibold text-gray-700" dir="ltr">
                          {def.def}
                        </p>
                        {def.example && (
                          <p className="mt-1 font-semibold italic text-gray-500" dir="ltr">
                            “{def.example}”
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </GlowCard>
          )
        })}
        {results.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-4xl">🔍</p>
            <p className="mt-2 font-black text-gray-400">لا توجد نتائج</p>
          </div>
        )}
      </div>
    </div>
  )
}
