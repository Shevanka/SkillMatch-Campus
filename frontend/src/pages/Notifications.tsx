import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { fmtDateTime } from '../lib/constants'
import { errorMessage } from '../lib/errors'
import { buttonClass, cx } from '../lib/style'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { AppNotification, NotificationList } from '../types'
import { Alert, Button, EmptyState, Loading, PageError } from '../components/ui'

const TYPE_LABEL: Record<string, string> = {
  application_received: 'Lamaran masuk',
  application_reviewed: 'Sedang ditinjau',
  application_accepted: 'Diterima',
  application_rejected: 'Belum diterima',
}

/** Pusat notifikasi (PRD 9 no. 12). */
export default function Notifications() {
  usePageTitle('Notifikasi')
  const { data, error, reload, setData } = useApi<NotificationList>('/me/notifications')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<unknown>(null)

  if (error) return <PageError error={error} onRetry={reload} />
  if (!data) return <Loading />

  const markAll = async () => {
    setBusy(true)
    setActionError(null)
    try {
      await api('/me/notifications/read-all', { method: 'POST' })
      setData({ unread_count: 0, data: data.data.map((n) => ({ ...n, is_read: true })) })
      window.dispatchEvent(new Event('notifications:changed'))
    } catch (err) {
      setActionError(err)
    } finally {
      setBusy(false)
    }
  }

  const markOne = (n: AppNotification) => {
    if (n.is_read) return
    setData({ unread_count: Math.max(0, data.unread_count - 1), data: data.data.map((x) => (x.notification_id === n.notification_id ? { ...x, is_read: true } : x)) })
    api(`/notifications/${n.notification_id}/read`, { method: 'PATCH' })
      .then(() => window.dispatchEvent(new Event('notifications:changed')))
      .catch(() => reload())
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-heading-lg font-bold text-ink">Notifikasi</h1>
          <p className="mt-1 text-body text-ink-muted">{data.unread_count > 0 ? `${data.unread_count} belum dibaca` : 'Semua sudah dibaca'}</p>
        </div>
        {data.unread_count > 0 && (
          <Button variant="secondary" loading={busy} onClick={markAll}>
            Tandai semua dibaca
          </Button>
        )}
      </div>

      {actionError != null && <Alert tone="error">{errorMessage(actionError)}</Alert>}

      {data.data.length === 0 ? (
        <EmptyState
          title="Belum ada notifikasi"
          description="Kabar tentang lamaran yang Anda kirim atau terima akan muncul di sini."
          action={
            <Link to="/campaigns" className={buttonClass('primary')}>
              Cari tim yang butuh skill Anda
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
          {data.data.map((n) => {
            const body = (
              <>
                {/* Titik + teks "baru": status belum dibaca tidak bergantung pada warna saja. */}
                <span aria-hidden="true" className={cx('mt-2 size-2 shrink-0 rounded-pill', n.is_read ? 'bg-transparent' : 'bg-accent')} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 text-caption font-semibold text-ink-muted">
                    {TYPE_LABEL[n.type] ?? 'Info'}
                    {!n.is_read && <span className="text-accent-ink">· baru</span>}
                    <span className="font-medium">· {fmtDateTime(n.created_at)}</span>
                  </span>
                  <span className={cx('mt-0.5 block text-body', n.is_read ? 'text-ink-muted' : 'font-semibold text-ink')}>{n.message}</span>
                </span>
              </>
            )
            return (
              <li key={n.notification_id}>
                {n.link ? (
                  <Link to={n.link} onClick={() => markOne(n)} className="flex gap-3 px-4 py-3.5 transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                    {body}
                  </Link>
                ) : (
                  <button type="button" onClick={() => markOne(n)} className="flex w-full gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2">
                    {body}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
