import { ArrowRight, CalendarClock, Check, Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { STATUS_COLOR, STATUS_LABEL, deadlineHint, deadlineTone, fmtDate, typeLabel } from '../lib/constants'
import type { CampaignStatus, CampaignSummary } from '../types'
import { Badge, SlotDots } from './ui'
import { cx } from '../lib/style'

export function StatusBadge({ status }: { status: CampaignStatus }) {
  return <Badge className={STATUS_COLOR[status]}>{STATUS_LABEL[status]}</Badge>
}

/** Skill dengan tanda centang bila pengguna yang login memilikinya. */
export function SkillPill({ name, owned }: { name: string; owned?: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-pill border px-2 py-0.5 text-caption font-medium',
        owned ? 'border-primary-soft bg-primary-soft text-primary' : 'border-line bg-canvas text-ink-muted',
      )}
    >
      {owned && <Check size={12} aria-hidden="true" />}
      {name}
      {owned && <span className="sr-only">(Anda punya skill ini)</span>}
    </span>
  )
}

export default function CampaignCard({ campaign: c, ownedSkills = [] }: { campaign: CampaignSummary; ownedSkills?: string[] }) {
  const open = c.is_accepting_applications
  const owned = new Set(ownedSkills.map((s) => s.toLowerCase()))
  const totalSlots = c.roles.reduce((n, r) => n + r.slots_needed, 0)

  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface p-5 transition-colors focus-within:border-line-strong hover:border-line-strong">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-ink-muted">
          <Badge>{typeLabel(c.type)}</Badge>
          {c.effective_status !== 'Open' && <StatusBadge status={c.effective_status} />}
          <span className="inline-flex items-center gap-1">
            <MapPin size={12} aria-hidden="true" />
            {c.mode}
            {c.location ? `, ${c.location}` : ''}
          </span>
          {c.commitment_hours_per_week && (
            <span className="inline-flex items-center gap-1">
              <Clock size={12} aria-hidden="true" />
              {c.commitment_hours_per_week} jam/minggu
            </span>
          )}
        </div>
        <h3 className="min-w-0 text-heading-sm font-semibold">
          <Link to={`/campaigns/${c.campaign_id}`} className="rounded-sm text-ink hover:text-primary hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
            {c.title}
          </Link>
        </h3>
        <p className="text-caption text-ink-muted">oleh {c.creator.full_name}</p>
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-ink-muted">
          <span className="text-label font-semibold">Role</span>
          <span className="tabular-nums">
            {totalSlots - c.total_remaining_slots}/{totalSlots} slot terisi
          </span>
        </div>
        <ul className="flex flex-col gap-1.5">
          {c.roles.map((r) => {
            const full = r.remaining_slots <= 0
            return (
              <li key={r.role_id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-control border border-line px-3 py-2">
                <span className={cx('text-body-sm font-semibold', full ? 'text-ink-muted' : 'text-ink')}>{r.role_name}</span>
                <SlotDots filled={r.slots_needed - r.remaining_slots} total={r.slots_needed} />
                <span className={cx('ml-auto text-caption font-semibold tabular-nums', full ? 'text-ink-muted' : 'text-success')}>
                  {full ? 'Penuh' : `${r.remaining_slots} slot tersisa`}
                </span>
              </li>
            )
          })}
        </ul>
        {c.skills.length > 0 && (
          <ul className="flex flex-wrap gap-1" aria-label="Skill yang dibutuhkan">
            {c.skills.map((s) => (
              <li key={s}>
                <SkillPill name={s} owned={owned.has(s.toLowerCase())} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <span className={cx('inline-flex items-center gap-1.5 text-caption font-semibold', open ? deadlineTone(c.registration_deadline) : 'text-ink-muted')}>
          <CalendarClock size={14} aria-hidden="true" />
          Deadline {fmtDate(c.registration_deadline)}
          {open && ` · ${deadlineHint(c.registration_deadline)}`}
        </span>
        <Link
          to={`/campaigns/${c.campaign_id}`}
          className="inline-flex min-h-9 items-center gap-1 rounded-control px-2.5 text-label font-semibold text-ink hover:bg-muted pointer-coarse:min-h-11"
          aria-label={`Lihat role ${c.title}`}
        >
          Lihat role
          {/* Panah: menandai perpindahan ke halaman detail, satu-satunya tautan aksi di kartu. */}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
