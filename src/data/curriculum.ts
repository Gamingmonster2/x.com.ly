// ===== المنهج التعليمي: وحدات موضوعية → دروس → مسار متدرج (مثل دولينجو) =====
import { WORD_BANK, type Word } from './words'

export interface Lesson {
  id: string
  level: number
  group: string
  unitId: string
  titleEn: string
  titleAr: string
  icon: string
  words: Word[]
}

export interface Unit {
  id: string
  title: string
  titleEn: string
  icon: string
  color: string
  keywords: string[]
  lessons: Lesson[]
}

// ===== تعريف الوحدات الموضوعية (الترتيب = أولوية المطابقة) =====
const UNIT_DEFS: Omit<Unit, 'lessons'>[] = [
  { id: 'greetings', title: 'التحيات', titleEn: 'Greetings', icon: '🎈', color: '#58cc02', keywords: ['greeting', 'hello', 'hi ', 'good morning', 'good evening', 'good night', 'thank', 'please', 'sorry', 'welcome', 'bye', 'excuse'] },
  { id: 'numbers', title: 'الأرقام', titleEn: 'Numbers', icon: '🔢', color: '#2d7ff9', keywords: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'twenty', 'thirty', 'hundred', 'thousand', 'million', 'number', 'half', 'quarter', 'first', 'second', 'third', 'zero'] },
  { id: 'colors', title: 'الألوان', titleEn: 'Colors', icon: '🎨', color: '#e040fb', keywords: ['red', 'blue', 'green', 'yellow', 'white', 'black', 'pink', 'purple', 'brown', 'gray', 'grey', 'gold', 'silver', 'crimson', 'scarlet', 'navy', 'azure', 'violet', 'indigo', 'turquoise', 'cyan', 'magenta', 'beige', 'maroon', 'lavender', 'orange'] },
  { id: 'fruits', title: 'الفواكه', titleEn: 'Fruits', icon: '🍎', color: '#ff5e62', keywords: ['apple', 'pear', 'peach', 'mango', 'banana', 'grapes', 'watermelon', 'avocado', 'orange', 'lemon', 'lime', 'grapefruit', 'strawberry', 'cherry', 'pineapple', 'fig', 'melon', 'fruit', 'date', 'coconut', 'pomegranate', 'apricot'] },
  { id: 'animals', title: 'الحيوانات', titleEn: 'Animals', icon: '🐾', color: '#ff9700', keywords: ['cat', 'kitten', 'lion', 'tiger', 'dog', 'puppy', 'wolf', 'fox', 'fish', 'bird', 'duck', 'cow', 'sheep', 'horse', 'rabbit', 'chicken', 'mouse', 'elephant', 'monkey', 'bear', 'camel', 'goat', 'snake', 'frog', 'bee', 'butterfly', 'shark', 'whale', 'penguin', 'zebra', 'eagle', 'animal', 'pet'] },
  { id: 'family', title: 'العائلة', titleEn: 'Family', icon: '👨‍👩‍👧', color: '#00c3a5', keywords: ['mother', 'father', 'sister', 'brother', 'baby', 'grandmother', 'grandfather', 'grand', 'family', 'parent', 'aunt', 'uncle', 'cousin', 'son', 'daughter', 'wife', 'husband', 'child', 'kids', 'twin'] },
  { id: 'home', title: 'المنزل', titleEn: 'Home', icon: '🏠', color: '#b06ab3', keywords: ['house', 'room', 'kitchen', 'door', 'window', 'chair', 'bed', 'table', 'home', 'wall', 'roof', 'floor', 'bathroom', 'garden', 'garage', 'stair', 'sofa', 'lamp', 'mirror', 'blanket', 'pillow', 'carpet', 'curtain', 'apartment'] },
  { id: 'clothes', title: 'الملابس', titleEn: 'Clothes', icon: '👕', color: '#1db0f5', keywords: ['shirt', 'shoe', 'dress', 'hat', 'coat', 'jacket', 'pants', 'sock', 'skirt', 'glove', 'scarf', 'belt', 'clothes', 'wear', 'trousers', 'sweater', 'boots', 'jeans', 'uniform', 'pocket'] },
  { id: 'food', title: 'الطعام والشراب', titleEn: 'Food & Drinks', icon: '🍽️', color: '#ff7043', keywords: ['milk', 'yogurt', 'cheese', 'butter', 'egg', 'bread', 'toast', 'croissant', 'baguette', 'rice', 'meat', 'soup', 'salad', 'tea', 'coffee', 'sugar', 'salt', 'cake', 'juice', 'drink', 'food', 'meal', 'breakfast', 'lunch', 'dinner', 'cook', 'sweet', 'delicious', 'hungry', 'thirsty', 'taste', 'restaurant', 'menu', 'plate', 'fork', 'spoon', 'knife', 'cup', 'glass', 'bottle'] },
  { id: 'body', title: 'جسم الإنسان', titleEn: 'Body', icon: '🧍', color: '#f6c343', keywords: ['head', 'hand', 'eye', 'ear', 'nose', 'mouth', 'leg', 'arm', 'hair', 'face', 'foot', 'teeth', 'tooth', 'heart', 'body', 'finger', 'shoulder', 'knee', 'back', 'stomach', 'neck', 'skin', 'bone', 'blood', 'brain', 'smile', 'laugh'] },
  { id: 'school', title: 'المدرسة', titleEn: 'School', icon: '🏫', color: '#a5673f', keywords: ['pen', 'pencil', 'book', 'school', 'teacher', 'student', 'class', 'lesson', 'exam', 'desk', 'paper', 'write', 'read', 'study', 'learn', 'library', 'homework', 'math', 'science', 'question', 'answer', 'grade', 'university', 'college', 'education'] },
  { id: 'nature', title: 'الطبيعة', titleEn: 'Nature', icon: '🌿', color: '#2e9b4e', keywords: ['sun', 'sunrise', 'sunset', 'sunshine', 'moon', 'crescent', 'moonlight', 'eclipse', 'water', 'rain', 'river', 'ocean', 'tree', 'palm', 'oak', 'pine', 'sky', 'cloud', 'star', 'sea', 'lake', 'mountain', 'forest', 'flower', 'grass', 'leaf', 'snow', 'wind', 'nature', 'earth', 'sand', 'stone', 'rock', 'valley', 'desert', 'island', 'beach'] },
  { id: 'time', title: 'الوقت', titleEn: 'Time', icon: '⏰', color: '#7c4dff', keywords: ['time', 'hour', 'minute', 'second', 'day', 'night', 'morning', 'evening', 'week', 'month', 'year', 'today', 'tomorrow', 'yesterday', 'now', 'later', 'early', 'late', 'clock', 'date', 'calendar', 'future', 'past', 'moment', 'midnight', 'noon', 'weekend', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] },
  { id: 'weather', title: 'الطقس والفصول', titleEn: 'Weather & Seasons', icon: '🌦️', color: '#4fc3f7', keywords: ['weather', 'storm', 'snow', 'wind', 'cloud', 'rainy', 'sunny', 'fog', 'season', 'spring', 'summer', 'autumn', 'winter', 'forecast', 'temperature', 'thunder', 'lightning', 'climate', 'umbrella'] },
  { id: 'emotions', title: 'المشاعر', titleEn: 'Emotions', icon: '😊', color: '#ec407a', keywords: ['happy', 'sad', 'angry', 'afraid', 'excited', 'smile', 'laugh', 'cry', 'love', 'hate', 'fear', 'joy', 'worry', 'proud', 'shy', 'tired', 'bored', 'surprised', 'emotion', 'feeling', 'mood', 'nervous', 'calm', 'lonely', 'hope', 'miss'] },
  { id: 'verbs', title: 'الأفعال', titleEn: 'Verbs', icon: '🏃', color: '#0097a7', keywords: ['run', 'walk', 'go', 'come', 'eat', 'drink', 'sleep', 'speak', 'talk', 'say', 'tell', 'see', 'look', 'hear', 'listen', 'make', 'do', 'take', 'give', 'get', 'put', 'open', 'close', 'buy', 'sell', 'play', 'work', 'study', 'write', 'drive', 'fly', 'swim', 'jump', 'sit', 'stand', 'help', 'call', 'ask', 'answer', 'wait', 'try', 'start', 'stop', 'live', 'die', 'think', 'know', 'want', 'need', 'like', 'feel', 'become', 'leave', 'arrive', 'bring', 'carry', 'cut', 'build', 'break', 'fix', 'change', 'move', 'turn', 'show', 'teach', 'watch', 'wash', 'clean', 'push', 'pull', 'throw', 'catch', 'hold', 'forget', 'remember', 'meet', 'find', 'lose', 'win'] },
  { id: 'adjectives', title: 'الصفات', titleEn: 'Adjectives', icon: '✨', color: '#8d6e63', keywords: ['big', 'small', 'tall', 'short', 'long', 'new', 'old', 'young', 'good', 'bad', 'beautiful', 'ugly', 'rich', 'poor', 'hot', 'cold', 'warm', 'cool', 'fast', 'slow', 'easy', 'difficult', 'hard', 'soft', 'heavy', 'light', 'clean', 'dirty', 'full', 'empty', 'strong', 'weak', 'smart', 'kind', 'quiet', 'loud', 'safe', 'dangerous', 'important', 'special', 'different', 'same', 'free', 'busy', 'interesting', 'boring', 'famous', 'strange', 'wonderful', 'terrible', 'perfect', 'brave'] },
  { id: 'city', title: 'المدينة والمواصلات', titleEn: 'City & Transport', icon: '🚌', color: '#fb8c00', keywords: ['car', 'bus', 'van', 'truck', 'train', 'plane', 'taxi', 'bike', 'street', 'road', 'city', 'town', 'bridge', 'station', 'airport', 'traffic', 'driver', 'travel', 'trip', 'hotel', 'shop', 'market', 'bank', 'hospital', 'police', 'park', 'museum', 'building', 'cinema', 'address', 'map', 'direction'] },
  { id: 'jobs', title: 'الوظائف', titleEn: 'Jobs', icon: '👷', color: '#546e7a', keywords: ['doctor', 'engineer', 'farmer', 'pilot', 'nurse', 'police', 'lawyer', 'judge', 'soldier', 'worker', 'boss', 'manager', 'artist', 'singer', 'actor', 'writer', 'journalist', 'dentist', 'scientist', 'programmer', 'business', 'job', 'career', 'office', 'firefighter', 'chef', 'captain', 'president'] },
  { id: 'geo', title: 'الجغرافيا', titleEn: 'Geography', icon: '🗺️', color: '#26a69a', keywords: ['north', 'south', 'east', 'west', 'map', 'country', 'capital', 'continent', 'land', 'area', 'border', 'population', 'climate', 'globe', 'nation', 'world', 'region', 'territory'] },
  { id: 'tech', title: 'التقنية والأعمال', titleEn: 'Tech & Business', icon: '💻', color: '#3949ab', keywords: ['computer', 'phone', 'internet', 'email', 'website', 'software', 'hardware', 'data', 'program', 'code', 'screen', 'keyboard', 'network', 'robot', 'digital', 'online', 'company', 'money', 'price', 'cost', 'trade', 'office', 'meeting', 'project', 'plan', 'idea', 'goal', 'result', 'success', 'failure', 'cash', 'credit', 'dollar', 'euro', 'account', 'invest', 'budget', 'profit', 'salary', 'economy'] },
  { id: 'science', title: 'العلوم', titleEn: 'Science', icon: '🔬', color: '#5e35b1', keywords: ['physics', 'chemistry', 'biology', 'medicine', 'health', 'disease', 'atom', 'energy', 'force', 'light', 'sound', 'space', 'planet', 'gravity', 'experiment', 'research', 'theory', 'fact', 'laboratory', 'technology', 'invention', 'discovery', 'nature'] },
  { id: 'sports', title: 'الرياضة', titleEn: 'Sports', icon: '⚽', color: '#43a047', keywords: ['sport', 'football', 'soccer', 'basketball', 'tennis', 'swimming', 'race', 'team', 'player', 'game', 'win', 'lose', 'score', 'champion', 'gym', 'exercise', 'ball', 'match', 'stadium', 'medal', 'compete'] },
  { id: 'society', title: 'المجتمع والثقافة', titleEn: 'Society & Culture', icon: '🏛️', color: '#8e24aa', keywords: ['politics', 'government', 'law', 'justice', 'freedom', 'history', 'war', 'peace', 'country', 'culture', 'art', 'music', 'religion', 'tradition', 'society', 'media', 'news', 'vote', 'election', 'citizen', 'human', 'people', 'community', 'theater', 'painting', 'poem', 'story', 'museum', 'language', 'custom', 'holiday'] },
  { id: 'advanced', title: 'مفاهيم متقدمة', titleEn: 'Advanced Concepts', icon: '🧠', color: '#37474f', keywords: ['abstract', 'concept', 'philosophy', 'logic', 'reason', 'truth', 'reality', 'existence', 'knowledge', 'wisdom', 'courage', 'honesty', 'equality', 'respect', 'responsibility', 'patience', 'hope', 'dream', 'fate', 'destiny', 'soul', 'spirit', 'mind', 'thought', 'memory', 'imagination', 'creativity', 'experience', 'choice', 'decision', 'opinion', 'attitude', 'behavior', 'relationship'] },
]

// ===== بناء الدروس من البيانات =====
function buildLessons(): Lesson[] {
  const lessons: Lesson[] = []
  const grouped = new Map<string, Word[]>()

  for (const w of WORD_BANK) {
    const key = `${w.level}:${w.group}`
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(w)
  }

  for (const [key, words] of grouped) {
    const [levelStr, group] = key.split(':')
    const level = parseInt(levelStr, 10)
    const first = words[0]
    lessons.push({
      id: key,
      level,
      group,
      unitId: matchUnit(group),
      titleEn: group,
      titleAr: first.ar,
      icon: first.icon,
      words,
    })
  }
  return lessons
}

// مطابقة المجموعة لأول وحدة موضوعية تناسبها
function matchUnit(group: string): string {
  const g = group.toLowerCase()
  for (const unit of UNIT_DEFS) {
    for (const kw of unit.keywords) {
      if (g.includes(kw)) return unit.id
    }
  }
  return `lv:${''}` // سيُستبدل بوحدة المستوى
}

// ===== الوحدات النهائية + المسار =====
export const LESSONS: Lesson[] = buildLessons()

export const UNITS: Unit[] = (() => {
  const units: Unit[] = UNIT_DEFS.map((u) => ({ ...u, lessons: [] }))

  for (const lesson of LESSONS) {
    const unit = units.find((u) => u.id === lesson.unitId)
    if (unit) unit.lessons.push(lesson)
  }

  // دروس بدون وحدة → وحدة مستوى احتياطية
  const fallbacks = new Map<string, Lesson[]>()
  for (const lesson of LESSONS) {
    if (!units.some((u) => u.id === lesson.unitId)) {
      const key = `lv:${lesson.level}`
      if (!fallbacks.has(key)) fallbacks.set(key, [])
      fallbacks.get(key)!.push(lesson)
      lesson.unitId = key
    }
  }
  for (const [key, lessons] of fallbacks) {
    const lv = parseInt(key.split(':')[1], 10)
    units.push({
      id: key,
      title: `مفردات المستوى ${lv}`,
      titleEn: `Level ${lv} Vocabulary`,
      icon: '📦',
      color: '#90a4ae',
      keywords: [],
      lessons,
    })
  }

  // ترتيب الدروس داخل كل وحدة: حسب المستوى ثم الترتيب الأصلي
  for (const unit of units) {
    unit.lessons.sort((a, b) => a.level - b.level)
  }

  // ترتيب الوحدات على المسار: حسب أصغر مستوى داخلها، ثم ترتيب التعريف
  const defOrder = new Map(UNIT_DEFS.map((u, i) => [u.id, i]))
  units.sort((a, b) => {
    const minA = a.lessons.length ? Math.min(...a.lessons.map((l) => l.level)) : 0
    const minB = b.lessons.length ? Math.min(...b.lessons.map((l) => l.level)) : 0
    if (minA !== minB) return minA - minB
    return (defOrder.get(a.id) ?? 999) - (defOrder.get(b.id) ?? 999)
  })

  return units.filter((u) => u.lessons.length > 0)
})()

// المسار المسطح: كل الدروس بالترتيب (للترقيم والتقدم)
export const PATH: Lesson[] = UNITS.flatMap((u) => u.lessons)

export function lessonIndex(id: string): number {
  return PATH.findIndex((l) => l.id === id)
}

export function nextLesson(completedIds: string[]): Lesson | null {
  const done = new Set(completedIds)
  return PATH.find((l) => !done.has(l.id)) ?? null
}

export function isUnlocked(lessonId: string, completedIds: string[]): boolean {
  const idx = lessonIndex(lessonId)
  if (idx <= 0) return true
  return completedIds.includes(PATH[idx - 1].id)
}

// نقاط الخبرة لكل درس: 10 أساس + 2 لكل كلمة
export function lessonXP(lesson: Lesson): number {
  return 10 + lesson.words.length * 2
}

// كلمة اليوم: أول كلمة من الدرس التالي غير المكتمل
export function wordOfTheDay(completedIds: string[]): Word | null {
  const next = nextLesson(completedIds)
  if (!next) return null
  return next.words[0]
}
