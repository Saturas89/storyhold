// ── Banner orchestration ──────────────────────────────────────────────────
//
// Manages all overlay/banner states that are independent of the main view:
//
//  ShareMigration  One-time notice for users with legacy online connections
//                  (v2.13 share model migration, REQ-022).
//  ReleaseNotes    What's-new modal triggered after an app update.
//  WelcomeBack     Re-engagement banner shown when user returns after ≥3 days.
//  reminderGate    Gate flag for the push-notification opt-in banner – only
//                  true when the user was absent for ≥1 day (prevents showing
//                  on the very first session).

import { useState, useEffect, useCallback, useMemo } from 'react'
import type { Friend } from '../types'

// ── Module-level constants ────────────────────────────────────────────────

const SHARE_MIGRATION_MARKER = 'rm-share-migration-v213'
const WELCOME_BACK_SESSION_KEY = 'rm-welcome-back-shown-this-session'

// ── Hook ─────────────────────────────────────────────────────────────────

interface UseBannersOptions {
  isLoaded: boolean
  friends: Friend[]
  streak: { lastAnswerDate: string | null }
  checkStreakReset: () => void
}

export interface BannerState {
  showShareMigration: boolean
  dismissShareMigration: () => void
  showReleaseNotes: boolean
  setShowReleaseNotes: (show: boolean) => void
  showWelcomeBack: boolean
  setShowWelcomeBack: (show: boolean) => void
  /** True once the welcome-back banner was shown in this tab session, used to
   *  prevent the reminder banner from immediately replacing it (#156). */
  welcomeBackShownThisSession: boolean
  /** Gate for the push-notification opt-in banner: absent ≥1 day. */
  reminderBannerGate: boolean
}

export function useBanners({
  isLoaded,
  friends,
  streak,
  checkStreakReset,
}: UseBannersOptions): BannerState {
  const [showReleaseNotes, setShowReleaseNotes] = useState(false)
  const [shareMigrationDismissed, setShareMigrationDismissed] = useState(false)
  const [showWelcomeBack, setShowWelcomeBack] = useState(false)
  const [welcomeBackShownThisSession, setWelcomeBackShownThisSession] = useState(() => {
    try { return sessionStorage.getItem(WELCOME_BACK_SESSION_KEY) === '1' } catch { return false }
  })

  // Share migration banner: one-time notice for users with legacy connections.
  // Fresh installs pre-set the marker so a future first connection doesn't
  // trigger the banner unnecessarily.
  // Sichtbarkeit wird abgeleitet; der Effect schreibt nur noch den Marker.
  const hasOnlineFriends = friends.some(f => f.online)
  const showShareMigration = useMemo(() => {
    if (!isLoaded || shareMigrationDismissed || !hasOnlineFriends) return false
    try {
      return !localStorage.getItem(SHARE_MIGRATION_MARKER)
    } catch {
      // localStorage unavailable (private mode etc.) – silently skip.
      return false
    }
  }, [isLoaded, shareMigrationDismissed, hasOnlineFriends])

  useEffect(() => {
    if (!isLoaded || hasOnlineFriends) return
    try {
      if (!localStorage.getItem(SHARE_MIGRATION_MARKER)) {
        localStorage.setItem(SHARE_MIGRATION_MARKER, new Date().toISOString())
      }
    } catch { /* private mode */ }
  }, [isLoaded, hasOnlineFriends])

  const dismissShareMigration = useCallback(() => {
    try { localStorage.setItem(SHARE_MIGRATION_MARKER, new Date().toISOString()) } catch { /* noop */ }
    setShareMigrationDismissed(true)
  }, [])

  // Welcome back banner: show when the user returns after ≥3 days absence.
  // Also resets the streak if the gap broke it.
  // Reference time captured once per mount – keeps render pure.
  const [now] = useState(() => Date.now())
  const welcomeBackDue = useMemo(() => {
    if (!isLoaded || !streak.lastAnswerDate) return false
    const today = new Date(now).toISOString().split('T')[0]
    const lastAnswer = new Date(streak.lastAnswerDate + 'T00:00:00')
    const todayDate = new Date(today + 'T00:00:00')
    const daysDiff = Math.floor((todayDate.getTime() - lastAnswer.getTime()) / (24 * 60 * 60 * 1000))
    return daysDiff >= 3
  }, [isLoaded, streak.lastAnswerDate, now])

  // Banner-State beim Wechsel auf „fällig" im Render setzen; Storage und
  // Streak-Reset sind Seiteneffekte und bleiben im Effect.
  const [prevWelcomeBackDue, setPrevWelcomeBackDue] = useState(false)
  if (prevWelcomeBackDue !== welcomeBackDue) {
    setPrevWelcomeBackDue(welcomeBackDue)
    if (welcomeBackDue) {
      setShowWelcomeBack(true)
      setWelcomeBackShownThisSession(true)
    }
  }
  useEffect(() => {
    if (!welcomeBackDue) return
    try { sessionStorage.setItem(WELCOME_BACK_SESSION_KEY, '1') } catch { /* private mode */ }
    checkStreakReset()
  }, [welcomeBackDue, checkStreakReset])

  // Reminder banner gate: only show the push-notification opt-in after ≥1 day
  // of absence. Showing it on the very first session creates no perceived value.
  const daysSinceLastAnswer = streak.lastAnswerDate
    ? Math.floor(
        (now - new Date(streak.lastAnswerDate + 'T00:00:00').getTime()) /
          (24 * 60 * 60 * 1000),
      )
    : null
  const reminderBannerGate = daysSinceLastAnswer !== null && daysSinceLastAnswer >= 1

  return {
    showShareMigration,
    dismissShareMigration,
    showReleaseNotes,
    setShowReleaseNotes,
    showWelcomeBack,
    setShowWelcomeBack,
    welcomeBackShownThisSession,
    reminderBannerGate,
  }
}
