import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APPLICATION_STATUS_LABEL, STATUS_COLOR, STATUS_LABEL, closesText, deadlineHint, deadlineTone, fmtDate, fmtScore, typeLabel } from '../lib/constants'
import { buttonClass, cx } from '../lib/style'
import type { CampaignStatus, CampaignSummary } from '../types'
import { MatchGlyph, Score } from './MatchBreakdown'
import { Badge, SlotDots } from './ui'

export function StatusBadge({ status }: { status: CampaignStatus }) {
  return <Badge className={STATUS_COLOR[status]}>{STATUS_LABEL[status]}</Badge>
}

/** "Kompetisi, hybrid di Surabaya, 8 jam per minggu" */
const metaText = (c: CampaignSummary) =>
  [
    typeLabel(c.type),
    c.mode.toLowerCase() + (c.location ? ` di ${c.location}` : ''),
    c.commitment_hours_per_week && `${c.commitment_hours_per_week} jam per minggu`,
  ]
    .filter(Boolean)
    .join(', ')

/** Nama role, jumlah, dan titik slot dalam kolom yang sejajar antar baris. */
function RoleSlots({ roles }: { roles: CampaignSummary['roles'] }) {
  return (
    <ul className="flex flex-col gap-1">
      {roles.map((r) => {
        const filled = r.slots_needed - r.remaining_slots
        const full = r.remaining_slots <= 0
        return (
          <li key={r.role_id} className="grid grid-cols-[minmax(0,1fr)_32px_56px] items-center gap-2 text-body-sm">
            <span className={full ? 'text-ink-muted' : 'text-ink'}>
              {r.role_name}
              {full && ' (penuh)'}
            </span>
            <span className="text-caption text-ink-muted">
              {filled}/{r.slots_needed}
              <span className="sr-only"> slot terisi</span>
            </span>
            {r.slots_needed <= 5 && <SlotDots filled={filled} total={r.slots_needed} />}
          </li>
        )
      })}
    </ul>
  )
}

/** Campaign paling cocok: satu-satunya kartu besar di halaman Jelajahi. */
export function FeaturedCampaign({ campaign: c }: { campaign: CampaignSummary }) {
  const m = c.my_match
  if (!m) return null
  return (
    <article className="grid overflow-hidden rounded-card border border-line bg-surface xl:grid-cols-[minmax(0,1fr)_402px]">
      <div className="flex min-w-0 flex-col gap-5 p-4 sm:p-6">
        <div className="flex flex-col gap-1.5">
          <p className="text-caption text-ink-muted">{metaText(c)}</p>
          <h3 className="text-heading-md font-bold">
            <Link to={`/campaigns/${c.campaign_id}`} className="text-ink hover:text-primary hover:underline">
              {c.title}
            </Link>
          </h3>
          <p className="text-body-sm text-ink-muted">oleh {c.creator.full_name}</p>
        </div>
        <p className="line-clamp-3 text-body text-ink">{c.description}</p>
        <div className="max-w-[352px]">
          <RoleSlots roles={c.roles} />
        </div>
        <p className={cx('text-label font-semibold', deadlineTone(c.registration_deadline) === 'text-danger' ? 'text-danger' : 'text-ink')}>
          {c.is_accepting_applications ? `Ditutup ${fmtDate(c.registration_deadline)}, ${deadlineHint(c.registration_deadline)}` : 'Pendaftaran sudah ditutup'}
        </p>
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-5 bg-primary-soft p-4 sm:p-6">
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-4">
            <MatchGlyph score={m.score} tight className="h-12" />
            <span className="flex flex-col">
              <span className="text-heading-lg font-bold text-ink">{fmtScore(m.score)}</span>
              <span className="text-caption text-ink-muted">dari 100</span>
            </span>
          </p>
          <div className="flex flex-col gap-2">
            <p className="text-body font-semibold text-ink">Paling cocok sebagai {m.role_name}</p>
            <ul className="flex flex-col gap-2">
              {/* Satu alasan per komponen agar skill, jadwal, dan tujuan sama-sama terlihat. */}
              {(['skill', 'schedule', 'goal'] as const)
                .flatMap((key) => m.reasons.find((r) => r.status === 'ok' && r.component === key) ?? [])
                .map((r) => (
                  <li key={r.text} className="flex gap-2 text-body-sm text-ink">
                    <Check size={16} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                    {r.text}
                  </li>
                ))}
            </ul>
          </div>
        </div>
        <Link to={`/campaigns/${c.campaign_id}`} className={buttonClass('primary')}>
          <span className="truncate">Lihat role {m.role_name}</span>
        </Link>
      </div>
    </article>
  )
}

const COLUMNS = 'xl:grid-cols-[minmax(0,1fr)_324px_220px_110px] xl:gap-6'

/** Daftar ringkas: tabel sejajar di layar lebar, baris bertumpuk di layar sempit. */
export function CampaignRows({ campaigns, showHeader = true }: { campaigns: CampaignSummary[]; showHeader?: boolean }) {
  const scored = campaigns.some((c) => c.my_match)
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      {showHeader && (
        <div aria-hidden="true" className={cx('hidden border-b border-line px-6 py-2.5 text-caption font-semibold text-ink-muted xl:grid', COLUMNS)}>
          <span>Campaign</span>
          <span>Role dan slot</span>
          <span>{scored ? 'Skor tertinggi Anda' : 'Skill yang dicari'}</span>
          <span>Ditutup</span>
        </div>
      )}
      <ul className="divide-y divide-line">
        {campaigns.map((c) => (
          <CampaignRow key={c.campaign_id} campaign={c} />
        ))}
      </ul>
    </div>
  )
}

function CampaignRow({ campaign: c }: { campaign: CampaignSummary }) {
  const m = c.my_match
  const status = m?.application_status
  return (
    // Seluruh baris bisa diklik lewat ::after milik tautan judul.
    <li className={cx('relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-4 py-3.5 transition-colors hover:bg-muted sm:px-6 xl:items-center xl:py-4', COLUMNS)}>
      <div className="flex min-w-0 flex-col items-start gap-0.5">
        <h3 className="text-heading-sm font-semibold">
          <Link to={`/campaigns/${c.campaign_id}`} className="text-ink after:absolute after:inset-0">
            {c.title}
          </Link>
        </h3>
        <p className="text-caption text-ink-muted">{metaText(c)}</p>
        <p className="text-caption text-ink-muted xl:hidden">{c.roles.map((r) => r.role_name).join(', ')}</p>
        {c.effective_status !== 'Open' && <StatusBadge status={c.effective_status} />}
        <p className={cx('text-caption font-semibold xl:hidden', deadlineTone(c.registration_deadline) === 'text-danger' && c.is_accepting_applications ? 'text-danger' : 'text-ink')}>
          {closesText(c.registration_deadline)}
          {status && `. Lamaran Anda: ${APPLICATION_STATUS_LABEL[status].toLowerCase()}`}
        </p>
      </div>
      <div className="hidden xl:block">
        <RoleSlots roles={c.roles} />
      </div>
      {m ? (
        <>
          <div className="hidden xl:block">
            <Score score={m.score} note={status ? `Lamaran ${APPLICATION_STATUS_LABEL[status].toLowerCase()}` : m.role_name} />
          </div>
          <p className="flex flex-col items-end gap-1 xl:hidden">
            <MatchGlyph score={m.score} />
            <span className="whitespace-nowrap text-caption font-semibold text-ink">{fmtScore(m.score)} dari 100</span>
          </p>
        </>
      ) : (
        <p className={cx('text-caption text-ink-muted', !c.is_owner && 'hidden xl:block')}>{c.is_owner ? 'Campaign Anda' : c.skills.join(', ')}</p>
      )}
      <div className="hidden flex-col xl:flex">
        <span className="text-body-sm text-ink">{fmtDate(c.registration_deadline)}</span>
        <span className={cx('text-caption', c.is_accepting_applications ? deadlineTone(c.registration_deadline) : 'text-ink-muted')}>{deadlineHint(c.registration_deadline)}</span>
      </div>
    </li>
  )
}
