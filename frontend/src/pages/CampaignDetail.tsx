import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ApplyDialog from '../components/ApplyDialog'
import MatchBreakdown, { ScorePill } from '../components/MatchBreakdown'
import { api } from '../api/client'
import { APPLICATION_STATUS_COLOR, APPLICATION_STATUS_LABEL, STATUS_LABEL, deadlineHint, deadlineTone, fmtDate, fmtDateTime, fmtTime, levelColor, typeLabel } from '../lib/constants'
import { usePageTitle } from '../lib/usePageTitle'
import { errorMessage, fieldErrors } from '../lib/errors'
import { useApi } from '../lib/useApi'
import type { CampaignDetail as Detail, CampaignRole, CampaignStatus, MatchPreview, RoleMatchPreview } from '../types'
import { StatusBadge } from '../components/CampaignCard'
import { Alert, Badge, Button, Card, Loading, PageError, SlotDots } from '../components/ui'
import { buttonClass, cx } from '../lib/style'

/** Transisi manual yang diizinkan backend (CampaignService::MANUAL_TRANSITIONS). */
const TRANSITIONS: Partial<Record<CampaignStatus, { to: CampaignStatus; label: string; variant: 'secondary' | 'danger' }[]>> = {
  Open: [{ to: 'Closed', label: 'Tutup pendaftaran', variant: 'secondary' }],
  Closed: [
    { to: 'Open', label: 'Buka kembali', variant: 'secondary' },
    { to: 'In Progress', label: 'Mulai kolaborasi', variant: 'secondary' },
    { to: 'Completed', label: 'Tandai selesai', variant: 'secondary' },
  ],
  'In Progress': [{ to: 'Completed', label: 'Tandai selesai', variant: 'secondary' }],
}

export default function CampaignDetail() {
  const { id } = useParams()
  const { data: c, error, reload, setData } = useApi<Detail>(`/campaigns/${id}`)
  usePageTitle(c ? c.title : 'Campaign')
  const { user } = useAuth()
  // Preview skor hanya untuk pengguna login yang bukan creator (dihitung langsung, tidak disimpan).
  const preview = useApi<MatchPreview>(user && c && !c.is_owner ? `/campaigns/${id}/match` : null)
  const [applying, setApplying] = useState<CampaignRole | null>(null)
  const [appliedRole, setAppliedRole] = useState<string | null>(null)

  if (error) return <PageError error={error} onRetry={reload} />
  if (!c) return <Loading />

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_296px]">
      <div className="flex min-w-0 flex-col gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{typeLabel(c.type)}</Badge>
            <StatusBadge status={c.effective_status} />
          </div>
          <h1 className="mt-2 text-heading-lg font-bold text-ink">{c.title}</h1>
          <p className="mt-1 text-body text-ink-muted">
            Dibuat oleh{' '}
            <Link to={`/users/${c.creator.user_id}`} className="font-semibold text-primary underline-offset-2 hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
              {c.creator.full_name}
            </Link>
            {c.creator.study_program && <span> · {c.creator.study_program}</span>}
          </p>
        </div>

        <ClosedNotice c={c} />

        {c.is_team_member && (
          <Alert
            tone="success"
            action={
              <Link to={`/campaigns/${c.campaign_id}/team`} className={buttonClass('primary', 'sm')}>
                Buka workspace tim
              </Link>
            }
          >
            Anda anggota tim campaign ini.
          </Alert>
        )}

        {appliedRole && (
          <Alert
            tone="success"
            action={
              <Link to="/me/applications" className={buttonClass('secondary', 'sm')}>
                Lihat Lamaran saya
              </Link>
            }
          >
            Lamaran untuk {appliedRole} terkirim dengan status Menunggu.
          </Alert>
        )}
        {preview.error != null && <Alert tone="warning" action={<Button variant="secondary" size="sm" onClick={preview.reload}>Coba lagi</Button>}>Skor kecocokan gagal dimuat.</Alert>}

        {c.is_owner && <OwnerPanel campaign={c} onChange={setData} />}

        <Card as="section">
          <h2 className="text-heading-sm font-semibold text-ink">Tentang campaign</h2>
          <p className="mt-2 whitespace-pre-line text-ink">{c.description}</p>
          {c.expected_output && (
            <>
              <h3 className="mt-4 text-label font-semibold text-ink">Target / output</h3>
              <p className="mt-1 whitespace-pre-line text-ink">{c.expected_output}</p>
            </>
          )}
        </Card>

        <section aria-labelledby="roles-heading">
          <h2 id="roles-heading" className="text-heading-md font-bold text-ink">
            Role yang dibutuhkan
          </h2>
          <div className="mt-3 flex flex-col gap-3">
            {c.roles.map((r) => (
              <RoleCard
                key={r.role_id}
                role={r}
                isOwner={c.is_owner}
                isGuest={!user}
                accepting={c.is_accepting_applications}
                preview={preview.data?.roles.find((p) => p.role_id === r.role_id)}
                onApply={() => setApplying(r)}
              />
            ))}
          </div>
        </section>

        {applying && preview.data && (
          <ApplyDialog
            role={applying}
            campaignTitle={c.title}
            match={preview.data.roles.find((p) => p.role_id === applying.role_id)!.match}
            onClose={() => setApplying(null)}
            onApplied={() => {
              setAppliedRole(applying.role_name)
              setApplying(null)
              preview.reload()
            }}
          />
        )}
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-[88px]" aria-label="Ringkasan campaign">
        <Card tone="quiet">
          <dl className="space-y-3 text-body">
            <Info label="Deadline pendaftaran">
              {fmtDateTime(c.registration_deadline)}
              {c.is_accepting_applications && <span className={cx('block text-caption font-semibold', deadlineTone(c.registration_deadline))}>{deadlineHint(c.registration_deadline)}</span>}
            </Info>
            <Info label="Periode kolaborasi">
              {c.collaboration_start || c.collaboration_end ? `${fmtDate(c.collaboration_start)} – ${fmtDate(c.collaboration_end)}` : '-'}
            </Info>
            <Info label="Mode">
              {c.mode}
              {c.location && <span className="block text-ink-muted">{c.location}</span>}
            </Info>
            <Info label="Komitmen">{c.commitment_hours_per_week ? `${c.commitment_hours_per_week} jam per minggu` : '-'}</Info>
          </dl>
        </Card>
        <Card tone="quiet" as="section">
          <h2 className="text-label font-semibold text-ink">Jadwal pertemuan</h2>
          {c.meeting_slots.length === 0 ? (
            <p className="mt-2 text-body-sm text-ink-muted">Jadwal fleksibel, disepakati bersama tim.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-body">
              {c.meeting_slots.map((s, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span className="font-semibold text-ink">{s.day_name}</span>
                  <span className="tabular-nums text-ink-muted">
                    {fmtTime(s.start_time)}–{fmtTime(s.end_time)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </aside>
    </div>
  )
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-caption font-medium text-ink-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold text-ink">{children}</dd>
    </div>
  )
}

function ClosedNotice({ c }: { c: Detail }) {
  if (c.status === 'Draft') return <Alert tone="info">Campaign ini masih Draft dan belum terlihat di halaman Jelajahi.</Alert>
  if (c.is_accepting_applications) {
    return c.roles.every((r) => r.is_filled) ? <Alert tone="warning">Semua role sudah terisi.</Alert> : null
  }
  const reason =
    c.status === 'Open' ? 'Deadline pendaftaran sudah lewat.' : `Campaign berstatus ${STATUS_LABEL[c.effective_status]}.`
  return <Alert tone="warning">Pendaftaran ditutup. {reason}</Alert>
}

interface RoleCardProps {
  role: CampaignRole
  isOwner: boolean
  isGuest: boolean
  accepting: boolean
  preview?: RoleMatchPreview
  onApply: () => void
}

function RoleCard({ role: r, isOwner, isGuest, accepting, preview, onApply }: RoleCardProps) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const blockers = preview?.blockers.filter((b) => b.code !== 'already_applied') ?? []

  return (
    <article className={cx('rounded-card border p-5', r.is_filled ? 'border-line bg-canvas' : 'border-line bg-surface')}>
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className={cx('text-heading-sm font-semibold', r.is_filled ? 'text-ink-muted' : 'text-ink')}>{r.role_name}</h3>
          <SlotDots filled={r.accepted_count} total={r.slots_needed} />
          <span className={cx('text-caption font-semibold tabular-nums', r.is_filled ? 'text-ink-muted' : 'text-success')}>
            {r.is_filled ? 'Role terisi' : `Sisa ${r.remaining_slots} dari ${r.slots_needed} slot`}
          </span>
        </div>
        {preview && (
          <span className="flex items-center gap-2 text-caption font-semibold text-ink-muted">
            Kecocokan <ScorePill score={preview.match.score} />
          </span>
        )}
      </div>
      {r.requirements && <p className="mt-2 text-body text-ink">{r.requirements}</p>}

      {r.skills.length > 0 && (
        <div className="mt-3">
          <p className="text-caption font-semibold text-ink-muted">
            Skill{r.strict_required_skills && <span className="text-warning"> · skill wajib harus terpenuhi</span>}
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {r.skills.map((s) => (
              <li key={s.skill_id}>
                <Badge className={s.is_required ? levelColor[s.minimum_proficiency] : 'border border-line bg-surface text-ink-muted'}>
                  {s.skill_name} · min. {s.minimum_proficiency}
                  {!s.is_required && ' · opsional'}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      {r.screening_question && (
        <p className="mt-3 text-body-sm text-ink-muted">
          <span className="font-semibold text-ink">Pertanyaan screening: </span>
          {r.screening_question}
        </p>
      )}

      {isOwner && <p className="mt-3 text-caption text-ink-muted">{r.active_applications_count ?? 0} lamaran menunggu keputusan</p>}

      {preview && open && (
        <div id={`match-${r.role_id}`} className="mt-4 rounded-control bg-canvas p-4">
          <MatchBreakdown match={preview.match} />
        </div>
      )}

      {preview && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {preview.my_application ? (
            <>
              <Badge className={APPLICATION_STATUS_COLOR[preview.my_application.status]}>
                Lamaran Anda: {APPLICATION_STATUS_LABEL[preview.my_application.status]}
              </Badge>
              <Link to="/me/applications" className={buttonClass('ghost', 'sm')}>
                Buka Lamaran saya
              </Link>
            </>
          ) : preview.can_apply ? (
            <Button onClick={onApply}>Lamar role ini</Button>
          ) : (
            <ul className="flex flex-col gap-1 text-body-sm text-ink-muted">
              {blockers.map((b) => (
                <li key={b.code}>
                  {b.message}
                  {b.code === 'profile_incomplete' && (
                    <Link to="/profile/edit" className="ml-1 font-semibold text-primary underline-offset-2 hover:underline">
                      Lengkapi profil
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Button variant="ghost" size="sm" className="ml-auto" aria-expanded={open} aria-controls={`match-${r.role_id}`} onClick={() => setOpen(!open)}>
            {open ? 'Sembunyikan alasan skor' : 'Lihat alasan skor'}
          </Button>
        </div>
      )}

      {isGuest && accepting && !r.is_filled && (
        <div className="mt-4 border-t border-line pt-4">
          <Link to="/login" state={{ from: location.pathname }} className={buttonClass('secondary')}>
            Masuk untuk melihat skor dan melamar
          </Link>
        </div>
      )}
    </article>
  )
}

function OwnerPanel({ campaign: c, onChange }: { campaign: Detail; onChange: (c: Detail) => void }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<unknown>(null)

  async function run(key: string, fn: () => Promise<Detail>) {
    setBusy(key)
    setError(null)
    try {
      onChange(await fn())
    } catch (err) {
      setError(err)
    } finally {
      setBusy(null)
    }
  }

  const errs = Object.values(fieldErrors(error))

  return (
    <section aria-label="Kelola campaign" className="rounded-card bg-primary-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body font-semibold text-primary">Anda creator campaign ini.</p>
        <div className="flex flex-wrap gap-2">
          {c.status !== 'Draft' && (
            <Link to={`/campaigns/${c.campaign_id}/applicants`} className={buttonClass('primary')}>
              Lihat pelamar
              {(() => {
                const pending = c.roles.reduce((n, r) => n + (r.active_applications_count ?? 0), 0)
                return pending > 0 ? ` (${pending} menunggu)` : ''
              })()}
            </Link>
          )}
          {c.effective_status !== 'Completed' && (
            <Link to={`/campaigns/${c.campaign_id}/edit`} className={buttonClass('secondary')}>
              Edit
            </Link>
          )}
          {c.status === 'Draft' && (
            <Button loading={busy === 'publish'} onClick={() => run('publish', () => api<Detail>(`/campaigns/${c.campaign_id}/publish`, { method: 'POST' }))}>
              Publikasikan
            </Button>
          )}
          {(TRANSITIONS[c.effective_status] ?? []).map((t) => (
            <Button
              key={t.to}
              variant={t.variant}
              loading={busy === t.to}
              disabled={busy !== null}
              onClick={() => {
                if (t.to === 'Completed' && !window.confirm('Tandai campaign selesai? Campaign tidak dapat diubah lagi.')) return
                run(t.to, () => api<Detail>(`/campaigns/${c.campaign_id}/status`, { method: 'PATCH', body: { status: t.to } }))
              }}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </div>
      {error != null && (
        <div className="mt-3">
          <Alert tone="error">
            {errs.length > 0 ? errs.join(' ') : errorMessage(error)}
            {fieldErrors(error).profile && (
              <Link to="/profile/edit" className="ml-1 font-medium underline">
                Lengkapi profil
              </Link>
            )}
          </Alert>
        </div>
      )}
    </section>
  )
}
