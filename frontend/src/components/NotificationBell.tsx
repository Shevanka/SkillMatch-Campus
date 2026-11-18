import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api/client'
import type { NotificationList } from '../types'

/** Lonceng di header dengan jumlah notifikasi belum dibaca. */
export default function NotificationBell() {
  const location = useLocation()
  const [count, setCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    const load = () =>
      api<NotificationList>('/me/notifications', { query: { unread: 1, limit: 1 } }).then(
        (r) => !cancelled && setCount(r.unread_count),
        () => {}, // Gagal memuat jumlah bukan error yang perlu ditampilkan; lonceng tetap bisa dibuka.
      )
    load()
    const timer = window.setInterval(load, 60_000)
    window.addEventListener('notifications:changed', load)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      window.removeEventListener('notifications:changed', load)
    }
  }, [location.pathname])

  const label = count > 0 ? `Notifikasi, ${count} belum dibaca` : 'Notifikasi'

  return (
    <Link
      to="/notifications"
      aria-label={label}
      title={label}
      className="relative grid size-10 place-items-center rounded-control border border-line text-ink-muted transition-colors hover:bg-muted hover:text-ink active:translate-y-px pointer-coarse:size-11"
    >
      <Bell size={18} aria-hidden="true" />
      {count > 0 && (
        <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-pill bg-accent px-1 text-[11px] font-bold leading-5 text-on-primary">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}
