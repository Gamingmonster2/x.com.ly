// ===== صور Twemoji احترافية (مفتوحة المصدر — Twitter Emoji، رخصة CC-BY 4.0) =====
// تعرض أي إيموجي كصورة SVG واضحة وموحدة على كل الأجهزة بدل رموز الدردشة البسيطة
import { useMemo, useState } from 'react'
import { cn } from '../lib/utils'

function codePoints(char: string): string {
  return Array.from(char)
    .map((ch) => ch.codePointAt(0)!.toString(16))
    .filter((cp) => cp !== 'fe0f') // إزالة محدد التباين
    .join('-')
}

export function Emoji({
  char,
  size = 32,
  className,
}: {
  char: string
  size?: number
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const src = useMemo(
    () => `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${codePoints(char)}.svg`,
    [char],
  )

  if (failed) {
    // احتياطي: الإيموجي النصي إن تعذر تحميل الصورة
    return (
      <span
        className={cn('inline-flex items-center justify-center leading-none', className)}
        style={{ fontSize: size * 0.9 }}
      >
        {char}
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={char}
      width={size}
      height={size}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
      className={cn('inline-block shrink-0 select-none', className)}
      style={{ width: size, height: size }}
    />
  )
}
