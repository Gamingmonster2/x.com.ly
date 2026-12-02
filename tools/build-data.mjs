// ===== مولّد البيانات: يستخرج الكلمات من index.htmk مع مجموعاتها الموضوعية =====
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const src = fs.readFileSync(path.join(root, 'index.htmk'), 'utf8')
const lines = src.split(/\r?\n/)

// تحديد نطاق WORD_BANK
let start = -1, end = -1
for (let i = 0; i < lines.length; i++) {
  const t = lines[i].trim()
  if (t === 'const WORD_BANK = {') start = i + 1
  if (start !== -1 && t === '};') { end = i; break }
}
if (start === -1 || end === -1) {
  console.error('لم يتم العثور على نطاق WORD_BANK')
  process.exit(1)
}

const words = []
let level = 0
let group = ''
const levelThemes = {}

for (let i = start; i < end; i++) {
  const raw = lines[i]
  const t = raw.trim()

  // مستوى جديد: 1: [ // Title
  const lvlMatch = t.match(/^(\d+):\s*\[(?:\s*\/\/\s*(.*))?/)
  if (lvlMatch) {
    level = parseInt(lvlMatch[1], 10)
    group = ''
    levelThemes[level] = (lvlMatch[2] || '').trim()
    continue
  }

  // تعليق مجموعة: // Apple Group
  const grpMatch = t.match(/^\/\/\s*(.*?)\s*Group\s*$/)
  if (grpMatch) {
    group = grpMatch[1].trim()
    continue
  }

  // كلمة
  const en = raw.match(/en:\s*"([^"]+)"/)
  const ar = raw.match(/ar:\s*"([^"]+)"/)
  const icon = raw.match(/icon:\s*"([^"]+)"/)
  const type = raw.match(/type:\s*"([^"]+)"/)
  if (en && ar && icon && type) {
    words.push({
      en: en[1],
      ar: ar[1],
      icon: icon[1],
      type: type[1],
      group,
      level,
    })
  }
}

// ===== كلمات التحيات (مضافة يدوياً — المستوى 0) =====
const greetings = [
  { en: 'Hello', ar: 'مرحباً', icon: '👋', type: 'Expr', group: 'Greeting', level: 0 },
  { en: 'Hi', ar: 'أهلاً', icon: '✋', type: 'Expr', group: 'Greeting', level: 0 },
  { en: 'Good morning', ar: 'صباح الخير', icon: '🌅', type: 'Expr', group: 'Greeting', level: 0 },
  { en: 'Good afternoon', ar: 'طاب يومك', icon: '☀️', type: 'Expr', group: 'Greeting', level: 0 },
  { en: 'Good evening', ar: 'مساء الخير', icon: '🌆', type: 'Expr', group: 'Greeting', level: 0 },
  { en: 'Good night', ar: 'تصبح على خير', icon: '🌙', type: 'Expr', group: 'Greeting', level: 0 },
  { en: 'Thank you', ar: 'شكراً لك', icon: '🙏', type: 'Expr', group: 'Thanks', level: 0 },
  { en: 'Thanks', ar: 'شكراً', icon: '🙂', type: 'Expr', group: 'Thanks', level: 0 },
  { en: 'Please', ar: 'من فضلك', icon: '🥺', type: 'Expr', group: 'Thanks', level: 0 },
  { en: 'Excuse me', ar: 'عفواً', icon: '🙋', type: 'Expr', group: 'Thanks', level: 0 },
  { en: 'Sorry', ar: 'آسف', icon: '😔', type: 'Expr', group: 'Thanks', level: 0 },
  { en: "You're welcome", ar: 'على الرحب والسعة', icon: '😊', type: 'Expr', group: 'Thanks', level: 0 },
  { en: 'Yes', ar: 'نعم', icon: '✅', type: 'Expr', group: 'Basic', level: 0 },
  { en: 'No', ar: 'لا', icon: '❌', type: 'Expr', group: 'Basic', level: 0 },
  { en: 'Okay', ar: 'حسناً', icon: '👌', type: 'Expr', group: 'Basic', level: 0 },
  { en: 'Welcome', ar: 'أهلاً وسهلاً', icon: '🎉', type: 'Expr', group: 'Basic', level: 0 },
  { en: 'Goodbye', ar: 'وداعاً', icon: '👋', type: 'Expr', group: 'Basic', level: 0 },
  { en: 'Bye', ar: 'إلى اللقاء', icon: '🖐️', type: 'Expr', group: 'Basic', level: 0 },
]

const all = [...greetings, ...words]

// ===== كتابة src/data/words.ts =====
const out = [
  '// ===== بيانات الكلمات: مولّدة من النسخة الأصلية + تحيات مضافة =====',
  '// كل كلمة تنتمي لمجموعة موضوعية (group) ومستوى صعوبة (level)',
  '',
  'export interface Word {',
  '  en: string',
  '  ar: string',
  '  icon: string',
  '  type: string',
  '  group: string',
  '  level: number',
  '}',
  '',
  'export const WORD_BANK: Word[] = [',
  ...all.map((w) =>
    `  { en: ${JSON.stringify(w.en)}, ar: ${JSON.stringify(w.ar)}, icon: ${JSON.stringify(w.icon)}, type: ${JSON.stringify(w.type)}, group: ${JSON.stringify(w.group)}, level: ${w.level} },`,
  ),
  ']',
  '',
  '// مواضيع المستويات الأصلية (من تعليقات الكود القديم)',
  'export const LEVEL_THEMES: Record<number, string> = {',
  ...Object.entries(levelThemes).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`),
  '}',
  '',
].join('\n')

fs.mkdirSync(path.join(root, 'src', 'data'), { recursive: true })
fs.writeFileSync(path.join(root, 'src', 'data', 'words.ts'), out, 'utf8')

const groups = new Set(words.map((w) => `${w.level}:${w.group}`))
console.log(`✅ words.ts تم توليده: ${words.length} كلمة أصلية + ${greetings.length} تحية = ${all.length}`)
console.log(`✅ ${groups.size} مجموعة موضوعية (درس)`)
console.log('✅ مواضيع المستويات:', JSON.stringify(levelThemes, null, 0))
