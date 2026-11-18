import { Link } from 'react-router-dom'
import { APPLICATION_STATUS_COLOR, APPLICATION_STATUS_LABEL } from '../lib/constants'
import { buttonClass } from '../lib/style'
import { useApi } from '../lib/useApi'
import type { MyApplication, Recommendation } from '../types'
import { ScorePill } from './MatchBreakdown'
import { Badge, Button, Spinner } from './ui'

function Block({ title, children, extra }: { title: string; children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-heading-sm font-semibold text-ink">{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  )
}

function Pending() {
  return (
    <p role="status" className="flex items-center gap-2 text-body-sm text-ink-muted">
      <Spinner small /> Memuat...
    </p>
  )
}

function Failed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-body-sm text-ink-muted">
      Gagal memuat.
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  )
}

/** Rekomendasi (PRD 8.2 langkah 2) dan ringkasan tracker lamaran untuk pengguna login. */
export default function ForYouPanel() {
  const recs = useApi<Recommendation[]>('/me/recommendations', { limit: 3 })
  const apps = useApi<MyApplication[]>('/me/applications')
  const active = apps.data?.filter((a) => a.status === 'Pending' || a.status === 'Reviewed') ?? []

  return (
    <>
      <Block title="Rekomendasi untukmu">
        {recs.error ? (
          <Failed onRetry={recs.reload} />
        ) : !recs.data ? (
          <Pending />
        ) : recs.data.length === 0 ? (
          <p className="text-body-sm text-ink-muted">Belum ada role terbuka yang bisa direkomendasikan. Lengkapi skill dan jadwal agar rekomendasi lebih akurat.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {recs.data.map((r) => (
              <li key={r.campaign.campaign_id} className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-start gap-2">
                  <Link to={`/campaigns/${r.campaign.campaign_id}`} className="min-w-0 flex-1 text-body-sm font-semibold text-ink hover:text-primary hover:underline pointer-coarse:min-h-11">
                    {r.campaign.title}
                  </Link>
                  <ScorePill score={r.match.score} />
                </div>
                <span className="text-caption text-ink-muted">
                  Role {r.role.role_name} · {r.match.reasons.find((x) => x.status === 'ok')?.text ?? r.match.reasons[0]?.text}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <Block
        title="Status lamaran"
        extra={active.length > 0 && <Badge className="bg-warning-soft text-warning">{active.length} aktif</Badge>}
      >
        {apps.error ? (
          <Failed onRetry={apps.reload} />
        ) : !apps.data ? (
          <Pending />
        ) : apps.data.length === 0 ? (
          <p className="text-body-sm text-ink-muted">Belum ada lamaran. Pilih role yang cocok lalu klik "Lamar role ini".</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {apps.data.slice(0, 3).map((a) => (
              <li key={a.application_id} className="flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <span className="block truncate text-body-sm font-semibold text-ink">{a.campaign.title}</span>
                  <span className="text-caption text-ink-muted">{a.role.role_name}</span>
                </span>
                <Badge className={APPLICATION_STATUS_COLOR[a.status]}>{APPLICATION_STATUS_LABEL[a.status]}</Badge>
              </li>
            ))}
          </ul>
        )}
        <Link to="/me/applications" className={buttonClass('secondary', 'sm')}>
          Buka Lamaran saya
        </Link>
      </Block>
    </>
  )
}
