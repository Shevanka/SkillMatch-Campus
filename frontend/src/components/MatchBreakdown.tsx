import { CircleAlert, CircleCheck, CircleX } from 'lucide-react'
import { fmtScore, scoreTone } from '../lib/constants'
import { cx } from '../lib/style'
import type { MatchComponentKey, MatchReason, MatchResult } from '../types'

const ORDER: MatchComponentKey[] = ['skill', 'proficiency', 'schedule', 'goal', 'mode', 'completeness']

const REASON_ICON = {
  ok: { icon: CircleCheck, className: 'text-success', sr: 'Terpenuhi' },
  partial: { icon: CircleAlert, className: 'text-warning', sr: 'Sebagian' },
  missing: { icon: CircleX, className: 'text-danger', sr: 'Belum terpenuhi' },
} as const

/** Pill skor 0–100; warna + label teks, bukan warna saja. */
export function ScorePill({ score, size = 'md' }: { score: number; size?: 'md' | 'lg' }) {
  const tone = scoreTone(score)
  return (
    <span
      className={cx('inline-flex items-baseline gap-0.5 whitespace-nowrap rounded-pill font-bold tabular-nums', tone.bg, tone.text, size === 'lg' ? 'px-3 py-1 text-heading-md' : 'px-2 py-0.5 text-body-sm')}
      title={tone.label}
    >
      {fmtScore(score)}
      <span className={size === 'lg' ? 'text-caption font-semibold' : 'text-[11px] font-semibold'}>/100</span>
      <span className="sr-only">, {tone.label.toLowerCase()}</span>
    </span>
  )
}

export function ReasonList({ reasons, limit }: { reasons: MatchReason[]; limit?: number }) {
  const shown = limit ? reasons.slice(0, limit) : reasons
  return (
    <ul className="flex flex-col gap-1.5">
      {shown.map((r, i) => {
        const { icon: Icon, className, sr } = REASON_ICON[r.status]
        return (
          <li key={i} className="flex items-start gap-2 text-body-sm text-ink">
            <Icon size={16} className={cx('mt-0.5 shrink-0', className)} aria-hidden="true" />
            <span>
              <span className="sr-only">{sr}: </span>
              {r.text}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** Rincian skor: enam komponen PRD 7.2 dengan poin, lalu alasan (PRD 7.5). */
export default function MatchBreakdown({ match }: { match: MatchResult }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2.5">
        {ORDER.map((key) => {
          const c = match.components[key]
          const bar = c.value >= 0.75 ? 'bg-success' : c.value >= 0.45 ? 'bg-warning' : 'bg-danger'
          return (
            <div key={key} className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-body-sm">
                <span className="font-medium text-ink">{c.label}</span>
                <span className="ml-auto text-caption tabular-nums text-ink-muted">
                  {c.points.toLocaleString('id-ID', { maximumFractionDigits: 1 })}/{c.weight} poin
                </span>
              </div>
              <div
                role="meter"
                aria-label={`${c.label}: ${Math.round(c.points)} dari ${c.weight} poin`}
                aria-valuemin={0}
                aria-valuemax={c.weight}
                aria-valuenow={c.points}
                className="h-1.5 overflow-hidden rounded-pill bg-muted"
              >
                <span className={cx('block h-full rounded-pill transition-[width] duration-200', bar)} style={{ width: `${Math.round(c.value * 100)}%` }} />
              </div>
            </div>
          )
        })}
      </div>
      <div>
        <p className="mb-2 text-label font-semibold text-ink">Alasan</p>
        <ReasonList reasons={match.reasons} />
      </div>
      <p className="text-caption text-ink-muted">Skor hanya membantu. Keputusan akhir tetap di tangan creator.</p>
    </div>
  )
}
