import { useEffect, useState } from 'react'

/**
 * Millisekunden, seit `active` zuletzt auf `true` gewechselt ist – `0`,
 * solange `active` false ist. Tickt im Abstand von `intervalMs`.
 *
 * Genutzt für persona-gerechtes Warte-Feedback (Mikrofon-Freigabe, Kontakt-
 * Handshake): nach X Sekunden beruhigender Hinweis, nach Y Sekunden Retry.
 */
export function useElapsedWhile(active: boolean, intervalMs = 500): number {
  const [elapsed, setElapsed] = useState(0)
  const [wasActive, setWasActive] = useState(active)

  // Reset beim Flankenwechsel direkt im Render (statt in einem Effect), damit
  // nie ein veralteter Wert aus der letzten Warte-Phase aufblitzt.
  if (active !== wasActive) {
    setWasActive(active)
    setElapsed(0)
  }

  useEffect(() => {
    if (!active) return
    const start = Date.now()
    const id = setInterval(() => setElapsed(Date.now() - start), intervalMs)
    return () => clearInterval(id)
  }, [active, intervalMs])

  return active ? elapsed : 0
}
