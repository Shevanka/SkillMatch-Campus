import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { APPLICATION_STATUS_COLOR, APPLICATION_STATUS_LABEL, STATUS_LABEL, fmtDateTime, goalLabel, levelColor } from '../lib/constants'
import { errorMessage, fieldErrors } from '../lib/errors'
import { cx } from '../lib/style'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { ReviewApplication, ReviewBoard, ReviewRole } from '../types'
import ExternalLink from '../components/ExternalLink'
import MatchBreakdown, { ReasonList, ScorePill } from '../components/MatchBreakdown'
import { Alert, Badge, Button, EmptyState, Loading, PageError, SlotDots } from '../components/ui'

type Action = 'review' | 'accept' | 'reject'

/** Dasbor pelamar untuk creator: per role, terurut dari skor tertinggi (PRD 6.2). */
export default function Applicants() {
  const { id } = useParams()
  const { data, error, reload, setData } = useApi<ReviewBoard>(`/campaigns/${id}/applications`)
  usePageTitle(data ? `Pelamar ${data.title}` : 'Pelamar')
  const [notice, setNotice] = useState<string | null>(null)

  if (error) return <PageError error={error} onRetry={reload} />
  if (!data) return <Loading />

  const total = data.roles.reduce((n, r) => n + r.applications.length, 0)

  // Setelah satu keputusan, muat ulang papan agar kuota dan status lain ikut terbarui.
  const afterDecision = (message: string) => {
    setNotice(message)
    api<ReviewBoard>(`/campaigns/${id}/applications`).then(setData, () => reload())
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to={`/campaigns/${data.campaign_id}`} className="inline-flex min-h-9 items-center gap-1.5 text-body-sm font-semibold text-ink-muted hover:text-ink pointer-coarse:min-h-11">
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke campaign
        </Link>
        <h1 className="mt-1 text-heading-lg font-bold text-ink">Pelamar</h1>
        <p className="mt-1 text-body text-ink-muted">
          {data.title} · {STATUS_LABEL[data.effective_status]} · {total} lamaran
        </p>
        <p className="mt-2 max-w-[70ch] text-body-sm text-ink-muted">
          Pelamar diurutkan dari skor kecocokan tertinggi. Skor hanya alat bantu; periksa motivasi, portofolio, dan alasan skor sebelum memutuskan.
        </p>
      </div>

      {notice && (
        <Alert tone="success" action={<Button variant="ghost" size="sm" onClick={() => setNotice(null)}>Tutup</Button>}>
          {notice}
        </Alert>
      )}

      {total === 0 ? (
        <EmptyState title="Belum ada lamaran" description="Lamaran yang masuk akan muncul di sini, diurutkan dari skor kecocokan tertinggi." />
      ) : (
        data.roles.map((role) => <RoleSection key={role.role_id} role={role} onDecided={afterDecision} />)
      )}
    </div>
  )
}

function RoleSection({ role, onDecided }: { role: ReviewRole; onDecided: (message: string) => void }) {
  const [showClosed, setShowClosed] = useState(false)
  const active = role.applications.filter((a) => a.status === 'Pending' || a.status === 'Reviewed')
  const accepted = role.applications.filter((a) => a.status === 'Accepted')
  const closed = role.applications.filter((a) => a.status === 'Rejected' || a.status === 'Withdrawn')
  const full = role.remaining_slots === 0

  return (
    <section aria-labelledby={`role-${role.role_id}`} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line pb-2">
        <h2 id={`role-${role.role_id}`} className="text-heading-md font-bold text-ink">
          {role.role_name}
        </h2>
        <SlotDots filled={role.accepted_count} total={role.slots_needed} />
        <span className={cx('text-caption font-semibold tabular-nums', full ? 'text-ink-muted' : 'text-success')}>
          {role.accepted_count}/{role.slots_needed} diterima{full && ' · role penuh'}
        </span>
        <span className="ml-auto text-caption text-ink-muted">{active.length} menunggu keputusan</span>
      </div>

      {role.applications.length === 0 ? (
        <p className="text-body-sm text-ink-muted">Belum ada pelamar untuk role ini.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {[...accepted, ...active].map((a, i) => (
            <li key={a.application_id}>
              <ApplicantCard application={a} role={role} rank={a.status === 'Accepted' ? null : i - accepted.length + 1} roleFull={full} onDecided={onDecided} />
            </li>
          ))}
        </ul>
      )}

      {closed.length > 0 && (
        <div>
          <Button variant="ghost" size="sm" aria-expanded={showClosed} onClick={() => setShowClosed(!showClosed)}>
            {showClosed ? 'Sembunyikan' : 'Tampilkan'} {closed.length} lamaran ditolak atau ditarik
          </Button>
          {showClosed && (
            <ul className="mt-2 flex flex-col gap-3">
              {closed.map((a) => (
                <li key={a.application_id}>
                  <ApplicantCard application={a} role={role} rank={null} roleFull={full} onDecided={onDecided} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

interface CardProps {
  application: ReviewApplication
  role: ReviewRole
  rank: number | null
  roleFull: boolean
  onDecided: (message: string) => void
}

function ApplicantCard({ application: a, role, rank, roleFull, onDecided }: CardProps) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<Action | null>(null)
  const [error, setError] = useState<unknown>(null)
  const u = a.applicant
  const decidable = a.status === 'Pending' || a.status === 'Reviewed'

  async function decide(action: Action) {
    if (action === 'accept' && !window.confirm(`Terima ${u.full_name} sebagai ${role.role_name}? Ia akan masuk ke tim dan mendapat akses workspace.`)) return
    if (action === 'reject' && !window.confirm(`Tolak lamaran ${u.full_name}? Keputusan ini tidak dapat dibatalkan.`)) return
    setBusy(action)
    setError(null)
    try {
      await api(`/applications/${a.application_id}/${action}`, { method: 'PATCH' })
      const verb = { review: 'ditandai sedang ditinjau', accept: 'diterima dan masuk ke tim', reject: 'ditolak' }[action]
      onDecided(`${u.full_name} ${verb}. Pelamar sudah menerima notifikasi.`)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(null)
    }
  }

  const errs = Object.values(fieldErrors(error))

  return (
    <article className={cx('flex flex-col gap-3 rounded-card border p-5', a.status === 'Accepted' ? 'border-success bg-surface' : decidable ? 'border-line bg-surface' : 'border-line bg-canvas')}>
      <div className="flex flex-wrap items-start gap-3">
        {rank !== null && (
          <span className="grid size-8 shrink-0 place-items-center rounded-pill bg-muted text-label font-bold tabular-nums text-ink-muted" title="Peringkat skor di role ini">
            <span className="sr-only">Peringkat </span>
            {rank}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-heading-sm font-semibold">
            <Link to={`/users/${u.user_id}`} className="text-ink hover:text-primary hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
              {u.full_name}
            </Link>
          </h3>
          <p className="text-body-sm text-ink-muted">
            {[u.study_program, u.cohort_year && `Angkatan ${u.cohort_year}`, `profil ${u.completeness_percentage}% lengkap`].filter(Boolean).join(' · ')}
          </p>
          <p className="text-caption text-ink-muted">Melamar {fmtDateTime(a.applied_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          {a.match_score !== null && <ScorePill score={a.match_score} />}
          <Badge className={APPLICATION_STATUS_COLOR[a.status]}>{APPLICATION_STATUS_LABEL[a.status]}</Badge>
        </div>
      </div>

      {a.match_explanation && <ReasonList reasons={a.match_explanation.reasons.filter((r) => r.status !== 'ok').slice(0, 2).concat(a.match_explanation.reasons.filter((r) => r.status === 'ok').slice(0, 2))} />}

      {a.cover_letter && (
        <blockquote className="border-l-2 border-line-strong pl-3 text-body-sm italic text-ink">{a.cover_letter}</blockquote>
      )}

      {open && (
        <div id={`applicant-${a.application_id}`} className="grid gap-5 rounded-control bg-canvas p-4 md:grid-cols-2">
          <div className="flex flex-col gap-4 text-body-sm">
            {role.screening_question && (
              <div>
                <p className="text-label font-semibold text-ink">{role.screening_question}</p>
                <p className="mt-1 whitespace-pre-line text-ink">{a.screening_answer || '-'}</p>
              </div>
            )}
            <div>
              <p className="text-label font-semibold text-ink">Skill</p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {u.skills.map((s) => (
                  <li key={s.skill_id}>
                    <Badge className={levelColor[s.proficiency_level]}>
                      {s.skill_name} · {s.proficiency_level}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-label font-semibold text-ink">Portofolio</p>
              {u.portfolios.length === 0 ? (
                <p className="mt-1 text-ink-muted">Belum ada portofolio; skill masih self-declared.</p>
              ) : (
                <ul className="mt-1 flex flex-col gap-1">
                  {u.portfolios.map((p) => (
                    <li key={p.portfolio_id}>
                      <span className="text-ink">{p.title}</span> {p.project_url && <ExternalLink href={p.project_url} />}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="text-label font-semibold text-ink">Ketersediaan umum</p>
              <p className="mt-1 text-ink-muted">
                {u.availability_summary.length === 0 ? 'Belum diisi.' : u.availability_summary.map((d) => `${d.day_name} (${d.periods.join(', ')})`).join(' · ')}
              </p>
              <p className="mt-1 text-ink-muted">
                Mode {u.preferred_mode ?? '-'} · tujuan {goalLabel(u.goal)}
              </p>
            </div>
          </div>
          {a.match_explanation ? <MatchBreakdown match={a.match_explanation} /> : <p className="text-body-sm text-ink-muted">Skor belum tersedia.</p>}
        </div>
      )}

      {error != null && <Alert tone="error">{errs.length > 0 ? errs.join(' ') : errorMessage(error)}</Alert>}

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <Button variant="ghost" size="sm" aria-expanded={open} aria-controls={`applicant-${a.application_id}`} onClick={() => setOpen(!open)}>
          {open ? 'Sembunyikan bukti' : 'Lihat bukti dan alasan skor'}
        </Button>
        {decidable && (
          <div className="ml-auto flex flex-wrap gap-2">
            {a.status === 'Pending' && (
              <Button variant="secondary" size="sm" loading={busy === 'review'} disabled={busy !== null} onClick={() => decide('review')}>
                Tandai ditinjau
              </Button>
            )}
            <Button variant="secondary" size="sm" loading={busy === 'reject'} disabled={busy !== null} onClick={() => decide('reject')}>
              Tolak
            </Button>
            <Button size="sm" loading={busy === 'accept'} disabled={busy !== null || roleFull} title={roleFull ? 'Semua slot role ini sudah terisi' : undefined} onClick={() => decide('accept')}>
              Terima
            </Button>
          </div>
        )}
      </div>
      {decidable && roleFull && <p className="text-caption text-ink-muted">Role sudah penuh. Lamaran ini masih bisa ditolak.</p>}
    </article>
  )
}

