import { CircleAlert, CircleCheck, CircleMinus } from 'lucide-react'
import { fmtScore } from '../lib/constants'
import { cx } from '../lib/style'
import type { MatchComponentKey, MatchReason, MatchResult } from '../types'

/** Urutan dan nama pendek enam komponen skor (PRD 7.2). */
const PARTS: [MatchComponentKey, string][] = [
  ['skill', 'Skill'],
  ['proficiency', 'Level'],
  ['schedule', 'Jadwal'],
  ['goal', 'Tujuan'],
  ['mode', 'Mode'],
  ['completeness', 'Profil'],
]

const REASON_ICON = {
  ok: { icon: CircleCheck, className: 'text-success', sr: 'Terpenuhi' },
  partial: { icon: CircleAlert, className: 'text-warning', sr: 'Sebagian' },
  missing: { icon: CircleMinus, className: 'text-ink-muted', sr: 'Belum terpenuhi' },
} as const

const fmtPoints = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 })

/**
 * Motif identitas skor: dua lingkaran logo yang makin beririsan saat skor naik.
 * Skor 100 membentuk logo utuh. `tight` memotong ruang kosong di kanan (untuk pemakaian tunggal).
 */
export function MatchGlyph({ score, tight, className }: { score: number; tight?: boolean; className?: string }) {
  const r = 8.9
  const stroke = 2.2
  const s = Math.max(0, Math.min(100, score))
  const gap = 2 * r - (r * s) / 100
  const left = r + stroke / 2
  const right = left + gap
  const mid = (left + right) / 2
  const half = Math.sqrt(Math.max(0, r * r - (gap * gap) / 4))
  const width = tight ? right + left : 4 * r + stroke

  return (
    <svg viewBox={`0 0 ${width} 20`} className={cx('w-auto shrink-0', className ?? 'h-5')} aria-hidden="true">
      <path d={`M${mid} ${10 - half}A${r} ${r} 0 0 1 ${mid} ${10 + half}A${r} ${r} 0 0 1 ${mid} ${10 - half}Z`} className="fill-accent" />
      <g fill="none" strokeWidth={stroke} className="stroke-primary">
        <circle cx={left} cy="10" r={r} />
        <circle cx={right} cy="10" r={r} />
      </g>
    </svg>
  )
}

/** Lambang + angka skor. Angkanya selalu tertulis, jadi lambang bukan satu-satunya penanda. */
export function Score({ score, size = 'sm', note }: { score: number; size?: 'sm' | 'lg'; note?: string }) {
  if (size === 'lg') {
    return (
      <span className="flex shrink-0 items-center gap-3">
        <MatchGlyph score={score} className="h-8" />
        <span className="flex flex-col whitespace-nowrap">
          <span className="text-heading-md font-bold text-ink">{fmtScore(score)}</span>
          <span className="text-caption text-ink-muted">dari 100</span>
        </span>
      </span>
    )
  }
  return (
    <span className="flex min-w-0 items-center gap-3">
      <MatchGlyph score={score} />
      <span className="flex min-w-0 flex-col">
        <span className="whitespace-nowrap text-body font-semibold text-ink">{fmtScore(score)} dari 100</span>
        {note && <span className="text-caption text-ink-muted">{note}</span>}
      </span>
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

/** Satu bar untuk enam komponen; lebar tiap ruas sama dengan bobotnya. Perlu induk `@container`; disembunyikan bila sempit. */
export function MatchBar({ match }: { match: MatchResult }) {
  const label = PARTS.map(([key, name]) => `${name} ${fmtPoints(match.components[key].points)} dari ${match.components[key].weight}`).join(', ')
  return (
    <div role="img" aria-label={`Asal skor: ${label}`} className="hidden gap-[3px] @min-[640px]:flex">
      {PARTS.map(([key, name]) => {
        const c = match.components[key]
        return (
          <span key={key} className="flex min-w-0 flex-col gap-1" style={{ flex: `${c.weight} 1 0` }}>
            <span className="block h-2.5 border border-control bg-muted">
              <span className="block h-full bg-primary" style={{ width: `${Math.round(c.value * 100)}%` }} />
            </span>
            <span className="whitespace-nowrap text-caption text-ink-muted">{name}</span>
          </span>
        )
      })}
    </div>
  )
}

/** Rincian skor: bar, lalu poin dan alasan per komponen (PRD 7.5). */
export default function MatchBreakdown({ match }: { match: MatchResult }) {
  const grouped = match.reasons.some((r) => r.component)
  return (
    <div className="@container flex flex-col gap-3">
      <MatchBar match={match} />
      <ul className="divide-y divide-line">
        {PARTS.map(([key, name]) => {
          const c = match.components[key]
          const text = match.reasons
            .filter((r) => r.component === key)
            .map((r) => r.text)
            .join('. ')
          return (
            <li key={key} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 py-2.5 @min-[520px]:grid-cols-[96px_64px_minmax(0,1fr)]">
              <span className="text-body-sm font-semibold text-ink">{name}</span>
              <span className="text-body-sm text-ink">
                {fmtPoints(c.points)}/{c.weight}
              </span>
              {text && <span className="col-span-2 text-body-sm text-ink-muted @min-[520px]:col-span-1">{text}</span>}
            </li>
          )
        })}
      </ul>
      {/* Lamaran lama menyimpan alasan tanpa komponen, jadi ditampilkan sebagai daftar. */}
      {!grouped && <ReasonList reasons={match.reasons} />}
    </div>
  )
}
