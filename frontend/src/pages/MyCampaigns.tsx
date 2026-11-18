import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { deadlineHint, fmtDateTime, typeLabel } from '../lib/constants'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { CampaignStatus, CampaignSummary } from '../types'
import { StatusBadge } from '../components/CampaignCard'
import { EmptyState, Loading, PageError, SlotDots } from '../components/ui'
import { buttonClass } from '../lib/style'

const GROUPS: { title: string; statuses: CampaignStatus[] }[] = [
  { title: 'Draft', statuses: ['Draft'] },
  { title: 'Sedang merekrut', statuses: ['Open'] },
  { title: 'Berjalan', statuses: ['In Progress'] },
  { title: 'Ditutup dan selesai', statuses: ['Closed', 'Completed'] },
]

export default function MyCampaigns() {
  usePageTitle('Campaign saya')
  const { data, error, reload } = useApi<CampaignSummary[]>('/me/campaigns')

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-heading-lg font-bold text-ink">Campaign saya</h1>
          <p className="mt-1 text-body text-ink-muted">Campaign yang Anda buat sebagai creator.</p>
        </div>
        <Link to="/campaigns/new" className={buttonClass('primary')}>
          <Plus size={16} aria-hidden="true" />
          Buat campaign
        </Link>
      </div>

      {error ? (
        <PageError error={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <EmptyState
          title="Anda belum membuat campaign"
          description="Buat campaign untuk merekrut anggota tim lomba, proyek, atau kelompok belajar."
          action={
            <Link to="/campaigns/new" className={buttonClass('primary')}>
              Buat campaign pertama
            </Link>
          }
        />
      ) : (
        GROUPS.map((g) => {
          const items = data.filter((c) => g.statuses.includes(c.effective_status))
          if (items.length === 0) return null
          return (
            <section key={g.title} aria-labelledby={`group-${g.title}`}>
              <h2 id={`group-${g.title}`} className="text-heading-sm font-semibold text-ink">
                {g.title} <span className="font-medium text-ink-muted">({items.length})</span>
              </h2>
              <ul className="mt-2 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
                {items.map((c) => {
                  const total = c.roles.reduce((n, r) => n + r.slots_needed, 0)
                  return (
                    <li key={c.campaign_id}>
                      {/* Fokus memakai outline global (R-32); outline-offset negatif agar tidak terpotong overflow. */}
                      <Link
                        to={`/campaigns/${c.campaign_id}`}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-muted focus-visible:-outline-offset-2"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{c.title}</p>
                          <p className="text-caption text-ink-muted">
                            {typeLabel(c.type)} · deadline {fmtDateTime(c.registration_deadline)}
                            {c.is_accepting_applications && ` (${deadlineHint(c.registration_deadline)})`}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-caption">
                          {(c.active_applications_count ?? 0) > 0 && (
                            <span className="rounded-pill bg-warning-soft px-2 py-0.5 font-semibold text-warning">{c.active_applications_count} lamaran menunggu</span>
                          )}
                          <span className="inline-flex items-center gap-1.5 tabular-nums text-ink-muted">
                            <SlotDots filled={total - c.total_remaining_slots} total={total} />
                            {c.total_remaining_slots} slot tersisa
                          </span>
                          <StatusBadge status={c.effective_status} />
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })
      )}
    </div>
  )
}
