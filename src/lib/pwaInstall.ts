// ===== إدارة تثبيت التطبيق (PWA) =====
// يلتقط حدث beforeinstallprompt ويعرض زر تثبيت واضح

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
let listeners: Array<(can: boolean) => void> = []

export function onInstallStateChange(cb: (can: boolean) => void): () => void {
  listeners.push(cb)
  cb(!!deferredPrompt)
  return () => {
    listeners = listeners.filter((l) => l !== cb)
  }
}

function notify() {
  listeners.forEach((l) => l(!!deferredPrompt))
}

export function initPwaInstall() {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    notify()
  })
}

export function canInstallNow(): boolean {
  return !!deferredPrompt
}

export async function promptInstall(): Promise<boolean> {
  if (!deferredPrompt) return false
  try {
    await deferredPrompt.prompt()
    await deferredPrompt.userChoice
    deferredPrompt = null
    notify()
    return true
  } catch {
    return false
  }
}

// آيفون لا يدعم beforeinstallprompt — نعرض تعليمات يدوية
export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  )
}
