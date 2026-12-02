// ===== الحروف الإنجليزية =====
export interface Letter {
  letter: string
  small: string
  nameAr: string
  word: string
  wordAr: string
  icon: string
  vowel: boolean
}

export const LETTERS: Letter[] = [
  { letter: 'A', small: 'a', nameAr: 'إيه', word: 'Apple', wordAr: 'تفاحة', icon: '🍎', vowel: true },
  { letter: 'B', small: 'b', nameAr: 'بي', word: 'Banana', wordAr: 'موز', icon: '🍌', vowel: false },
  { letter: 'C', small: 'c', nameAr: 'سي', word: 'Cat', wordAr: 'قطة', icon: '🐱', vowel: false },
  { letter: 'D', small: 'd', nameAr: 'دي', word: 'Dog', wordAr: 'كلب', icon: '🐶', vowel: false },
  { letter: 'E', small: 'e', nameAr: 'إي', word: 'Egg', wordAr: 'بيضة', icon: '🥚', vowel: true },
  { letter: 'F', small: 'f', nameAr: 'إف', word: 'Fish', wordAr: 'سمكة', icon: '🐟', vowel: false },
  { letter: 'G', small: 'g', nameAr: 'جي', word: 'Grapes', wordAr: 'عنب', icon: '🍇', vowel: false },
  { letter: 'H', small: 'h', nameAr: 'إتش', word: 'House', wordAr: 'منزل', icon: '🏠', vowel: false },
  { letter: 'I', small: 'i', nameAr: 'آي', word: 'Ice', wordAr: 'ثلج', icon: '🧊', vowel: true },
  { letter: 'J', small: 'j', nameAr: 'جاي', word: 'Juice', wordAr: 'عصير', icon: '🧃', vowel: false },
  { letter: 'K', small: 'k', nameAr: 'كاي', word: 'Key', wordAr: 'مفتاح', icon: '🔑', vowel: false },
  { letter: 'L', small: 'l', nameAr: 'إل', word: 'Lion', wordAr: 'أسد', icon: '🦁', vowel: false },
  { letter: 'M', small: 'm', nameAr: 'إم', word: 'Moon', wordAr: 'قمر', icon: '🌙', vowel: false },
  { letter: 'N', small: 'n', nameAr: 'إن', word: 'Night', wordAr: 'ليل', icon: '🌃', vowel: false },
  { letter: 'O', small: 'o', nameAr: 'أو', word: 'Orange', wordAr: 'برتقال', icon: '🍊', vowel: true },
  { letter: 'P', small: 'p', nameAr: 'بي', word: 'Pear', wordAr: 'كمثرى', icon: '🍐', vowel: false },
  { letter: 'Q', small: 'q', nameAr: 'كيو', word: 'Queen', wordAr: 'ملكة', icon: '👑', vowel: false },
  { letter: 'R', small: 'r', nameAr: 'آر', word: 'Rain', wordAr: 'مطر', icon: '🌧️', vowel: false },
  { letter: 'S', small: 's', nameAr: 'إس', word: 'Sun', wordAr: 'شمس', icon: '☀️', vowel: false },
  { letter: 'T', small: 't', nameAr: 'تي', word: 'Tree', wordAr: 'شجرة', icon: '🌳', vowel: false },
  { letter: 'U', small: 'u', nameAr: 'يو', word: 'Umbrella', wordAr: 'مظلة', icon: '☂️', vowel: true },
  { letter: 'V', small: 'v', nameAr: 'في', word: 'Van', wordAr: 'حافلة صغيرة', icon: '🚐', vowel: false },
  { letter: 'W', small: 'w', nameAr: 'دبليو', word: 'Water', wordAr: 'ماء', icon: '💧', vowel: false },
  { letter: 'X', small: 'x', nameAr: 'إكس', word: 'X-ray', wordAr: 'أشعة إكس', icon: '🩻', vowel: false },
  { letter: 'Y', small: 'y', nameAr: 'واي', word: 'Yogurt', wordAr: 'زبادي', icon: '🥛', vowel: false },
  { letter: 'Z', small: 'z', nameAr: 'زد', word: 'Zebra', wordAr: 'حمار وحشي', icon: '🦓', vowel: false },
]
