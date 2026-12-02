// ===== تسجيل الدخول بجوجل (Google Identity Services + One Tap) =====
// يعمل تلقائياً بعد ربط الدومين الأصلي لأن عميل OAuth مفعّل عليه
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: { client_id: string; callback: (r: { credential: string }) => void; auto_select?: boolean }) => void
          prompt: (cb?: (n: unknown) => void) => void
          renderButton: (el: HTMLElement, cfg: unknown) => void
        }
      }
    }
  }
}

export interface GoogleUser {
  name: string
  email: string
  picture: string
}

// معرّف العميل: من متغير البيئة أو من إعداد محلي (للتجربة قبل النشر)
export function googleClientId(): string {
  const env = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) ?? ''
  if (env) return env
  try {
    return localStorage.getItem('x_google_client_id') ?? ''
  } catch {
    return ''
  }
}

export function setLocalClientId(id: string) {
  try {
    localStorage.setItem('x_google_client_id', id.trim())
  } catch {
    /* تجاهل */
  }
}

function loadScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.google?.accounts) {
      resolve(true)
      return
    }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.defer = true
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.head.appendChild(s)
  })
}

// فك ترميز JWT (بدون تحقق — التحقق يتم عبر جوجل)
function decodeJwt(token: string): Record<string, string> {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return {}
  }
}

let initialized = false

// تهيئة جوجل — تعيد true عند النجاح
export async function initGoogleSignIn(
  onUser: (user: GoogleUser) => void,
): Promise<boolean> {
  const cid = googleClientId()
  if (!cid) return false
  const ok = await loadScript()
  if (!ok || !window.google) return false
  try {
    window.google.accounts.id.initialize({
      client_id: cid,
      callback: (r) => {
        const p = decodeJwt(r.credential)
        if (p.name) {
          onUser({
            name: p.name,
            email: p.email ?? '',
            picture: p.picture ?? '',
          })
        }
      },
      auto_select: false,
    })
    initialized = true
    return true
  } catch {
    return false
  }
}

// إظهار نافذة اختيار الحساب (One Tap في أعلى الصفحة)
export function googlePrompt() {
  try {
    window.google?.accounts.id.prompt()
  } catch {
    /* تجاهل */
  }
}

export function isGoogleReady(): boolean {
  return initialized
}
