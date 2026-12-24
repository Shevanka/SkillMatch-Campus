import { useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ApplyDialog from '../components/ApplyDialog'
import MatchBreakdown, { MatchBar, Score } from '../components/MatchBreakdown'
import { api } from '../api/client'
import { APPLICATION_STATUS_COLOR, APPLICATION_STATUS_LABEL, PROFICIENCIES, STATUS_LABEL, closesText, deadlineHint, deadlineTone, fmtDate, fmtDateTime, fmtTime, typeLabel } from '../lib/constants'
import { usePageTitle } from '../lib/usePageTitle'
import { useConfirm } from '../lib/confirm'
import { errorMessage, fieldErrors } from '../lib/errors'
import { useApi } from '../lib/useApi'
import type { CampaignDetail as Detail, CampaignRole, CampaignStatus, MatchPreview, RoleMatchPreview, Skill } from '../types'
import { StatusBadge } from '../components/CampaignList'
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
  // undefined = belum dipilih (buka role teratas), null = semua ditutup.
  const [openRole, setOpenRole] = useState<number | null | undefined>(undefined)
  const location = useLocation()

  if (error) return <PageError error={error} onRetry={reload} />
  if (!c) return <Loading />

  const matchOf = (r: CampaignRole) => preview.data?.roles.find((p) => p.role_id === r.role_id)
  // Role dengan skor tertinggi lebih dulu; tamu dan creator melihat urutan asli.
  const roles = preview.data ? [...c.roles].sort((x, y) => (matchOf(y)?.match.score ?? 0) - (matchOf(x)?.match.score ?? 0)) : c.roles
  const openId = openRole === undefined && preview.data ? roles[0]?.role_id : openRole
  const openedRole = roles.find((r) => r.role_id === openId)
  const canApplyOpened = openedRole !== undefined && matchOf(openedRole)?.can_apply === true
  const freeSlots = new Set(preview.data?.roles[0]?.match.reasons.filter((r) => r.status === 'ok').map((r) => r.text))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-2">
        <Link to="/campaigns" className="inline-flex min-h-11 items-center gap-2 text-label font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke Jelajahi
        </Link>
        <h1 className="text-heading-lg font-bold text-ink">{c.title}</h1>
        <p className="text-body text-ink-muted">
          {typeLabel(c.type)} yang dibuka oleh{' '}
          <Link to={`/users/${c.creator.user_id}`} className="font-semibold text-primary underline-offset-2 hover:underline">
            {c.creator.full_name}
          </Link>
          {c.creator.study_program && `, ${c.creator.study_program}`}.
          {c.is_accepting_applications && <span className="xl:hidden"> {closesText(c.registration_deadline)}.</span>}
        </p>
        {c.effective_status !== 'Open' && <StatusBadge status={c.effective_status} />}
      </div>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6">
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

          <section aria-label="Tentang campaign" className="flex flex-col gap-3 text-body text-ink">
            <p className="whitespace-pre-line">{c.description}</p>
            {c.expected_output && (
              <div>
                <h2 className="font-semibold">Target</h2>
                <p className="whitespace-pre-line">{c.expected_output}</p>
              </div>
            )}
          </section>

          <section aria-labelledby="roles-heading" className="flex flex-col gap-3">
            <div>
              <h2 id="roles-heading" className="text-heading-md font-bold text-ink">
                {preview.data ? 'Pilih role yang ingin dilamar' : 'Role yang dibutuhkan'}
              </h2>
              {preview.data && <p className="mt-1 text-body-sm text-ink-muted">Diurutkan dari skor tertinggi Anda. Keputusan akhir tetap di tangan creator.</p>}
            </div>
            {!user && c.is_accepting_applications && (
              <Alert
                action={
                  <Link to="/login" state={{ from: location.pathname }} className={buttonClass('primary', 'sm')}>
                    Masuk
                  </Link>
                }
              >
                Masuk untuk melihat skor kecocokan Anda dan melamar.
              </Alert>
            )}
            {roles.map((r) => (
              <RoleCard
                key={r.role_id}
                role={r}
                isOwner={c.is_owner}
                preview={matchOf(r)}
                userSkills={user?.skills ?? []}
                open={r.role_id === openId}
                onToggle={() => setOpenRole(r.role_id === openId ? null : r.role_id)}
                onApply={() => setApplying(r)}
              />
            ))}
          </section>

          {applying && preview.data && (
            <ApplyDialog
              role={applying}
              campaignTitle={c.title}
              match={matchOf(applying)!.match}
              onClose={() => setApplying(null)}
              onApplied={() => {
                setAppliedRole(applying.role_name)
                setApplying(null)
                preview.reload()
                window.scrollTo({ top: 0 })
              }}
            />
          )}
        </div>

        <aside className="xl:sticky xl:top-8" aria-label="Ringkasan campaign">
          <Card tone="quiet" className="flex flex-col gap-5">
            <dl className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
              <Info label="Pendaftaran ditutup">
                {fmtDateTime(c.registration_deadline)}
                {c.is_accepting_applications && <span className={cx('block text-caption', deadlineTone(c.registration_deadline))}>{deadlineHint(c.registration_deadline)}</span>}
              </Info>
              <Info label="Periode kolaborasi">
                {c.collaboration_start || c.collaboration_end ? `${fmtDate(c.collaboration_start)} – ${fmtDate(c.collaboration_end)}` : '-'}
              </Info>
              <Info label="Mode">{[c.mode, c.location].filter(Boolean).join(', ')}</Info>
              <Info label="Komitmen">{c.commitment_hours_per_week ? `${c.commitment_hours_per_week} jam per minggu` : '-'}</Info>
            </dl>
            <div className="border-t border-line-strong pt-5">
              <h2 className="text-caption text-ink-muted">Jadwal pertemuan</h2>
              {c.meeting_slots.length === 0 ? (
                <p className="mt-2 text-body text-ink">Fleksibel, disepakati bersama tim.</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2 text-body text-ink">
                  {c.meeting_slots.map((s, i) => {
                    const time = `${fmtTime(s.start_time)}–${fmtTime(s.end_time)}`
                    return (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-14 font-semibold">{s.day_name}</span>
                        <span className="flex-1">{time}</span>
                        {freeSlots.has(`Tersedia ${s.day_name} ${time}`) && (
                          <span className="inline-flex items-center gap-1.5 text-caption">
                            <Check size={16} className="text-success" aria-hidden="true" />
                            Anda bisa
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </Card>
        </aside>
      </div>

      {/* Di bawah 1280px tombol lamar role yang terbuka menempel di bawah layar. */}
      {openedRole && canApplyOpened && (
        <div className="sticky bottom-0 z-10 -mx-4 -mb-12 border-t border-line bg-surface px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 xl:hidden">
          <Button className="w-full" onClick={() => setApplying(openedRole)}>
            <span className="truncate">Lamar sebagai {openedRole.role_name}</span>
          </Button>
        </div>
      )}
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
  preview?: RoleMatchPreview
  userSkills: Skill[]
  open: boolean
  onToggle: () => void
  onApply: () => void
}

/** Skill yang membuat skor turun, ditulis sebagai kalimat pendek. */
function missingSkills(role: CampaignRole, mine: Skill[]): string[] {
  return role.skills.flatMap((s) => {
    const level = mine.find((x) => x.skill_id === s.skill_id)?.proficiency_level
    if (!level) return `${s.skill_name} (${s.is_required ? 'wajib' : 'opsional'})`
    if (PROFICIENCIES.indexOf(level) < PROFICIENCIES.indexOf(s.minimum_proficiency)) return `${s.skill_name} masih ${level}, minimum ${s.minimum_proficiency}`
    return []
  })
}

function RoleCard({ role: r, isOwner, preview, userSkills, open, onToggle, onApply }: RoleCardProps) {
  const blockers = preview?.blockers.filter((b) => b.code !== 'already_applied') ?? []
  const missing = preview ? missingSkills(r, userSkills) : []

  return (
    <article className={cx('@container flex flex-col gap-4 rounded-card border p-4 sm:p-6', preview && open ? 'border-primary' : 'border-line', r.is_filled ? 'bg-canvas' : 'bg-surface')}>
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h3 className={cx('text-heading-sm font-semibold', r.is_filled ? 'text-ink-muted' : 'text-ink')}>{r.role_name}</h3>
            <SlotDots filled={r.accepted_count} total={r.slots_needed} />
            <span className="text-caption text-ink-muted">
              {r.accepted_count}/{r.slots_needed} terisi
            </span>
          </div>
        </div>
        {preview && <Score score={preview.match.score} size="lg" />}
      </div>

      {r.requirements && <p className="text-body text-ink-muted">{r.requirements}</p>}

      {r.skills.length > 0 && (
        <p className="text-body-sm text-ink">
          <span className="font-semibold">Skill: </span>
          {r.skills.map((s) => `${s.skill_name} minimum ${s.minimum_proficiency} (${s.is_required ? 'wajib' : 'opsional'})`).join(', ')}.
          {r.strict_required_skills && ' Skill wajib harus terpenuhi untuk melamar.'}
        </p>
      )}

      {isOwner && <p className="text-caption text-ink-muted">{r.active_applications_count ?? 0} lamaran menunggu keputusan</p>}

      {preview && !open && <MatchBar match={preview.match} />}
      {preview && !open && missing.length > 0 && (
        <div className="text-body-sm text-ink">
          <p className="font-semibold">Yang kurang</p>
          <p>{missing.join('. ')}.</p>
        </div>
      )}

      {preview && !preview.can_apply && blockers.length > 0 && (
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

      {preview && (
        <div className="flex flex-wrap items-center gap-2">
          {preview.my_application && (
            <>
              <Badge className={APPLICATION_STATUS_COLOR[preview.my_application.status]}>
                Lamaran Anda: {APPLICATION_STATUS_LABEL[preview.my_application.status]}
              </Badge>
              <Link to="/me/applications" className={buttonClass('ghost')}>
                Buka Lamaran saya
              </Link>
            </>
          )}
          {preview.can_apply && (
            // Role yang terbuka memakai tombol di bilah bawah pada layar sempit.
            <div className={cx('min-w-0', open && 'hidden xl:block')}>
              <Button variant={open ? 'primary' : 'secondary'} onClick={onApply}>
                <span className="truncate">{open ? `Lamar sebagai ${r.role_name}` : 'Lamar role ini'}</span>
              </Button>
            </div>
          )}
          <Button variant="ghost" className={cx(open && preview.can_apply && '-ml-4 xl:ml-0')} aria-expanded={open} aria-controls={`match-${r.role_id}`} onClick={onToggle}>
            {open ? 'Tutup rincian' : 'Lihat rincian skor'}
          </Button>
        </div>
      )}

      {preview && (
        <div id={`match-${r.role_id}`} hidden={!open}>
          <MatchBreakdown match={preview.match} />
        </div>
      )}

      {r.screening_question && (open || !preview) && (
        <p className="text-body-sm text-ink-muted">Pertanyaan saat melamar: {r.screening_question}</p>
      )}
    </article>
  )
}

function OwnerPanel({ campaign: c, onChange }: { campaign: Detail; onChange: (c: Detail) => void }) {
  const confirm = useConfirm()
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
              onClick={async () => {
                if (t.to === 'Completed' && !(await confirm({ title: 'Tandai campaign selesai?', body: 'Campaign yang selesai tidak dapat diubah lagi.', action: 'Tandai selesai' }))) return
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
