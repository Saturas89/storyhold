import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useElapsedWhile } from './useElapsedWhile'

describe('useElapsedWhile', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('bleibt 0, solange inaktiv', () => {
    const { result } = renderHook(() => useElapsedWhile(false))
    act(() => { vi.advanceTimersByTime(2000) })
    expect(result.current).toBe(0)
  })

  it('zählt hoch, solange aktiv', () => {
    const { result } = renderHook(() => useElapsedWhile(true))
    act(() => { vi.advanceTimersByTime(1500) })
    expect(result.current).toBeGreaterThanOrEqual(1000)
  })

  it('setzt beim Deaktivieren und erneuten Aktivieren auf 0 zurück', () => {
    const { result, rerender } = renderHook(({ a }) => useElapsedWhile(a), { initialProps: { a: true } })
    act(() => { vi.advanceTimersByTime(3000) })
    expect(result.current).toBeGreaterThan(0)
    rerender({ a: false })
    expect(result.current).toBe(0)
    rerender({ a: true })
    expect(result.current).toBe(0)
  })
})
