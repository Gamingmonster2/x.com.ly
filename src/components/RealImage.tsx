// ===== صورة حقيقية من ويكيميديا كومنز (مجانية، بدون مفتاح API، مصغرة مضغوطة) =====
// تعرض داخل إطار زجاجي أنيق — مع إيموجي احتياطي إن تعذر التحميل
import { useEffect, useState } from 'react'
import { REAL_IMAGE_QUERIES } from '../data/realImages'
import { Emoji } from './Emoji'
import { cn } from '../lib/utils'

const cache = new Map<string, string | null>()

async function fetchImageUrl(query: string): Promise<string | null> {
  if (cache.has(query)) return cache.get(query)!
  try {
    // 1) البحث عن ملف مناسب في كومنز
    const searchUrl =
      'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' +
      encodeURIComponent(`${query} filetype:bitmap`) +
      '&srnamespace=6&srlimit=1&format=json&origin=*'
    const sRes = await fetch(searchUrl)
    const sData = await sRes.json()
    const title = sData?.query?.search?.[0]?.title
    if (!title) {
      cache.set(query, null)
      return null
    }
    // 2) جلب صورة مصغرة (400px — خفيفة ومضغوطة)
    const imgUrl =
      'https://commons.wikimedia.org/w/api.php?action=query&titles=' +
      encodeURIComponent(title) +
      '&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*'
    const iRes = await fetch(imgUrl)
    const iData = await iRes.json()
    const pages = iData?.query?.pages
    if (!pages) {
      cache.set(query, null)
      return null
    }
    const page = Object.values(pages)[0] as { imageinfo?: Array<{ thumburl?: string }> }
    const thumb = page.imageinfo?.[0]?.thumburl
    cache.set(query, thumb ?? null)
    return thumb ?? null
  } catch {
    cache.set(query, null)
    return null
  }
}

export function RealImage({
  word,
  size = 120,
  className,
}: {
  word: string
  size?: number
  className?: string
}) {
  const query = REAL_IMAGE_QUERIES[word]
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!query) return
    let alive = true
    fetchImageUrl(query).then((u) => {
      if (alive) setUrl(u)
    })
    return () => {
      alive = false
    }
  }, [query])

  if (!query || !url) {
    // أثناء التحميل أو عند الفشل: الإيموجي الاحترافي
    return (
      <Emoji char={wordEmojiFallback(word)} size={size} className={cn('shrink-0', className)} />
    )
  }

  return (
    <span className={cn('glass-frame inline-block shrink-0', className)}>
      <img
        src={url}
        alt={word}
        loading="lazy"
        draggable={false}
        style={{ width: size, height: size }}
        className="rounded-xl object-cover"
      />
    </span>
  )
}

// إيموجي احتياطي تقريبي حسب طبيعة الكلمة (إن فشلت الصورة)
function wordEmojiFallback(word: string): string {
  const map: Record<string, string> = {
    Cat: '🐱', Kitten: '🐈', Lion: '🦁', Tiger: '🐯', Dog: '🐶', Puppy: '🐕', Wolf: '🐺',
    Fox: '🦊', Fish: '🐟', Bird: '🐦', Duck: '🦆', Cow: '🐮', Sheep: '🐑', Horse: '🐴',
    Rabbit: '🐰', Elephant: '🐘', Monkey: '🐵', Camel: '🐪', Snake: '🐍', Bee: '🐝',
    Butterfly: '🦋', Shark: '🦈', Whale: '🐳', Penguin: '🐧', Zebra: '🦓', Eagle: '🦅',
    Apple: '🍎', Pear: '🍐', Peach: '🍑', Mango: '🥭', Banana: '🍌', Grapes: '🍇',
    Watermelon: '🍉', Orange: '🍊', Lemon: '🍋', Strawberry: '🍓', Cherry: '🍒',
    Pineapple: '🍍', Sun: '☀️', Sunrise: '🌅', Sunset: '🌇', Moon: '🌙', Water: '💧',
    Rain: '🌧️', River: '🌊', Ocean: '🌊', Tree: '🌳', Palm: '🌴', Oak: '🌳', Pine: '🌲',
    Sky: '🌌', Cloud: '☁️', Star: '⭐', Sea: '🌊', Lake: '🏞️', Mountain: '⛰️', Forest: '🌲',
    Flower: '🌸', Leaf: '🍃', Snow: '❄️', Desert: '🏜️', Island: '🏝️', Beach: '🏖️',
    Milk: '🥛', Cheese: '🧀', Bread: '🍞', Croissant: '🥐', Coffee: '☕', Tea: '🍵',
    Cake: '🍰', Juice: '🧃', Egg: '🥚', Car: '🚗', Bus: '🚌', Train: '🚆', Plane: '✈️',
    Ship: '🚢', Boat: '⛵', House: '🏠', Key: '🔑', Clock: '⏰', Book: '📖', Pen: '🖊️',
    Camera: '📷', Phone: '📱', Computer: '💻', Guitar: '🎸', Piano: '🎹',
  }
  return map[word] ?? '🖼️'
}
