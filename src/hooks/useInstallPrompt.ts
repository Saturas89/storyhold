import { useState, useEffect } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type InstallState =
  | { type: 'android'; prompt: BeforeInstallPromptEvent }
  | { type: 'ios' }
  | { type: 'installed' }
  | { type: 'none' }

const DISMISSED_KEY = 'rm-install-dismissed'

function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in window.navigator && (window.navigator as { standalone?: boolean }).standalone === true)
  )
}

function isIOS(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !('MSStream' in window)
}

export function useInstallPrompt() {
  // Synchron ermittelbare Zustände (installiert / iOS) direkt als Startwert.
  const [state, setState] = useState<InstallState>(() => {
    if (isInstalled()) return { type: 'installed' }
    if (isIOS()) return { type: 'ios' }
    return { type: 'none' }
  })
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(DISMISSED_KEY) === '1',
  )

  useEffect(() => {
    if (isInstalled()) return

    const handler = (e: Event) => {
      e.preventDefault()
      setState({ type: 'android', prompt: e as BeforeInstallPromptEvent })
    }

    // iOS feuert kein beforeinstallprompt – dort bleibt es bei den
    // manuellen Anweisungen aus dem Startwert.
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function triggerInstall() {
    if (state.type !== 'android') return
    await state.prompt.prompt()
    const { outcome } = await state.prompt.userChoice
    if (outcome === 'accepted') setState({ type: 'installed' })
  }

  function dismiss() {
    localStorage.setItem(DISMISSED_KEY, '1')
    setDismissed(true)
  }

  const visible = !dismissed && (state.type === 'android' || state.type === 'ios')

  return { state, visible, triggerInstall, dismiss }
}
