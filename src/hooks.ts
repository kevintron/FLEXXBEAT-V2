import { useEffect, useState } from 'react'
export function useStored<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => {
    try { const v = localStorage.getItem('fb:' + key); return v ? JSON.parse(v) : initial } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem('fb:' + key, JSON.stringify(value)) } catch {} }, [key, value])
  return [value, set] as const
}
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    let lock: WakeLockSentinel | undefined, off = false
    navigator.wakeLock?.request('screen').then(l => { if (off) void l.release(); else lock = l }).catch(() => {})
    return () => { off = true; void lock?.release() }
  }, [active])
}
