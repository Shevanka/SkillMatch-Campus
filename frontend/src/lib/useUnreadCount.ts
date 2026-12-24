import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../api/client'
import type { NotificationList } from '../types'

/** Jumlah notifikasi belum dibaca; diperbarui tiap pindah halaman dan tiap menit. */
export function useUnreadCount(enabled: boolean): number {
  const location = useLocation()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const load = () =>
      api<NotificationList>('/me/notifications', { query: { unread: 1, limit: 1 } }).then(
        (r) => !cancelled && setCount(r.unread_count),
        () => {}, // Gagal memuat jumlah bukan error yang perlu ditampilkan; halamannya tetap bisa dibuka.
      )
    load()
    const timer = window.setInterval(load, 60_000)
    window.addEventListener('notifications:changed', load)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      window.removeEventListener('notifications:changed', load)
    }
  }, [location.pathname, enabled])

  return enabled ? count : 0
}
