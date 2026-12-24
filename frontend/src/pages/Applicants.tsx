import { useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { APPLICATION_STATUS_LABEL, PROFICIENCIES, STATUS_LABEL, fmtDateTime, fmtScore, goalLabel } from '../lib/constants'
import { useConfirm } from '../lib/confirm'
import { errorMessage, fieldErrors } from '../lib/errors'
import { cx } from '../lib/style'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { ApplicationStatus, ReviewApplication, ReviewBoard, ReviewRole } from '../types'
import ExternalLink from '../components/ExternalLink'
import MatchBreakdown, { MatchGlyph, Score } from '../components/MatchBreakdown'
import { Alert, Button, EmptyState, Loading, PageError, SlotDots } from '../components/ui'

type Action = 'review' | 'accept' | 'reject'

const isDecidable = (s: ApplicationStatus) => s === 'Pending' || s === 'Reviewed'
const isClosed = (s: ApplicationStatus) => s === 'Rejected' || s === 'Withdrawn'

const backClass = 'inline-flex min-h-11 items-center gap-2 text-label font-semibold text-ink-muted hover:text-ink'

/**
 * Dasbor pelamar untuk creator (PRD 6.2): daftar per role di kiri, bukti dan keputusan di kanan.
 * Pilihan disimpan di URL (?pelamar=id) agar tombol back di HP kembali ke daftar.
 */
export default function Applicants() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { data, error, reload, setData } = useApi<ReviewBoard>(`/campaigns/${id}/applications`)
  usePageTitle(data ? `Pelamar ${data.title}` : 'Pelamar')
  const [notice, setNotice] = useState<string | null>(null)

  if (error) return <PageError error={error} onRetry={reload} />
  if (!data) return <Loading />

  const all = data.roles.flatMap((role) => role.applications.map((application) => ({ role, application })))
  const picked = all.find((x) => String(x.application.application_id) === params.get('pelamar'))
  const selected = picked ?? all.find((x) => isDecidable(x.application.status)) ?? all[0]

  // Setelah satu keputusan, muat ulang papan agar kuota dan status lain ikut terbarui.
  const afterDecision = (message: string) => {
    setNotice(message)
    api<ReviewBoard>(`/campaigns/${id}/applications`).then(setData, () => reload())
  }

  return (
    <div className="flex flex-col gap-6">
      <div className={cx('flex-col items-start gap-2', picked ? 'hidden lg:flex' : 'flex')}>
        <Link to={`/campaigns/${data.campaign_id}`} className={backClass}>
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke campaign
        </Link>
        <h1 className="text-heading-lg font-bold text-ink">Pelamar</h1>
        <p className="text-body text-ink-muted">
          {data.title}, {all.length} lamaran untuk {data.roles.length} role. Campaign {STATUS_LABEL[data.effective_status].toLowerCase()}.
        </p>
      </div>

      {notice && (
        <Alert tone="success" action={<Button variant="ghost" size="sm" onClick={() => setNotice(null)}>Tutup</Button>}>
          {notice}
        </Alert>
      )}

      {!selected ? (
        <EmptyState title="Belum ada lamaran" description="Lamaran yang masuk akan muncul di sini, diurutkan dari skor kecocokan tertinggi." />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
          <nav aria-label="Daftar pelamar" className={cx('overflow-hidden rounded-card border border-line bg-surface', picked && 'hidden lg:block')}>
            {data.roles.map((role) => (
              <RoleGroup key={role.role_id} role={role} selectedId={selected.application.application_id} />
            ))}
          </nav>
          <div className={cx('min-w-0', !picked && 'hidden lg:block')}>
            <Link to="?" className={cx(backClass, 'mb-2 lg:hidden')}>
              <ArrowLeft size={16} aria-hidden="true" />
              Semua pelamar
            </Link>
            <ApplicantDetail key={selected.application.application_id} application={selected.application} role={selected.role} onDecided={afterDecision} />
          </div>
        </div>
      )}
    </div>
  )
}

function RoleGroup({ role, selectedId }: { role: ReviewRole; selectedId: number }) {
  // Lamaran yang sudah selesai tetap terlihat, tetapi di urutan terakhir.
  const applications = [...role.applications].sort((a, b) => Number(isClosed(a.status)) - Number(isClosed(b.status)))
  return (
    <section aria-labelledby={`role-${role.role_id}`} className="border-b border-line last:border-b-0">
      <div className="flex items-center gap-2 bg-muted px-4 py-3">
        <h2 id={`role-${role.role_id}`} className="min-w-0 flex-1 text-label font-semibold text-ink">
          {role.role_name}
        </h2>
        <SlotDots filled={role.accepted_count} total={role.slots_needed} />
        <span className="whitespace-nowrap text-caption text-ink-muted">
          {role.accepted_count}/{role.slots_needed} terisi
        </span>
      </div>
      {applications.length === 0 ? (
        <p className="px-4 py-3.5 text-body-sm text-ink-muted">Belum ada pelamar untuk role ini.</p>
      ) : (
        <ul className="divide-y divide-line">
          {applications.map((a) => {
            const active = a.application_id === selectedId
            return (
              <li key={a.application_id}>
                <Link
                  to={`?pelamar=${a.application_id}`}
                  aria-current={active ? 'true' : undefined}
                  className={cx('flex items-center gap-3 px-4 py-3.5 transition-colors focus-visible:-outline-offset-2', active ? 'lg:bg-primary-soft' : 'hover:bg-muted')}
                >
                  <MatchGlyph score={a.match_score ?? 0} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className={cx('text-body font-semibold', isClosed(a.status) ? 'text-ink-muted' : 'text-ink')}>{a.applicant.full_name}</span>
                    <span className="text-caption text-ink-muted">{[a.applicant.study_program, a.applicant.cohort_year].filter(Boolean).join(', ')}</span>
                  </span>
                  <span className="flex flex-col items-end whitespace-nowrap">
                    <span className="text-body font-semibold text-ink">{a.match_score === null ? 'Tanpa skor' : `${fmtScore(a.match_score)} dari 100`}</span>
                    <span className="text-caption text-ink-muted">{APPLICATION_STATUS_LABEL[a.status]}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-label font-semibold text-ink">{title}</h3>
      {children}
    </section>
  )
}

/** Skill pelamar disandingkan dengan minimum role, termasuk skill role yang tidak dimiliki. */
function SkillTable({ application: a, role }: { application: ReviewApplication; role: ReviewRole }) {
  const have = a.applicant.skills
  const rows = [
    ...role.skills.map((need) => ({ id: need.skill_id, name: need.skill_name, need, level: have.find((s) => s.skill_id === need.skill_id)?.proficiency_level })),
    ...have.filter((s) => !role.skills.some((n) => n.skill_id === s.skill_id)).map((s) => ({ id: s.skill_id, name: s.skill_name, need: undefined, level: s.proficiency_level })),
  ]
  return (
    <table className="w-full table-fixed text-left text-body-sm">
      <thead className="border-b border-line-strong text-caption font-semibold text-ink-muted">
        <tr>
          <th className="w-[34%] py-2 pr-3 font-semibold">Skill</th>
          <th className="w-[30%] py-2 pr-3 font-semibold">Level pelamar</th>
          <th className="py-2 font-semibold">Minimum role</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map(({ id, name, need, level }) => {
          const met = need && level && PROFICIENCIES.indexOf(level) >= PROFICIENCIES.indexOf(need.minimum_proficiency)
          return (
            <tr key={id} className="align-top">
              <td className="break-words py-2.5 pr-3 text-ink">{name}</td>
              <td className={cx('py-2.5 pr-3', level ? 'text-ink' : 'text-ink-muted')}>{level ?? 'Tidak ada'}</td>
              <td className="py-2.5 text-ink-muted">
                {need ? (
                  <span className="flex flex-wrap gap-x-1.5 @min-[520px]:flex-nowrap">
                    {met && <Check size={16} className="mt-0.5 shrink-0 text-success" aria-label="Terpenuhi" />}
                    <span>
                      {need.minimum_proficiency}, {need.is_required ? 'wajib' : 'opsional'}
                    </span>
                  </span>
                ) : (
                  'Tidak diminta'
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function ApplicantDetail({ application: a, role, onDecided }: { application: ReviewApplication; role: ReviewRole; onDecided: (message: string) => void }) {
  const confirm = useConfirm()
  const [busy, setBusy] = useState<Action | null>(null)
  const [error, setError] = useState<unknown>(null)
  const u = a.applicant
  const firstName = u.full_name.split(' ')[0]
  const roleFull = role.remaining_slots === 0
  const lastSlot = role.remaining_slots === 1

  async function decide(action: Action) {
    if (action === 'accept') {
      const body = `${firstName} masuk ke tim, mendapat akses workspace, dan menerima notifikasi.${lastSlot ? ' Slot role ini menjadi penuh.' : ''}`
      if (!(await confirm({ title: `Terima ${firstName} sebagai ${role.role_name}?`, body, action: `Terima ${firstName}` }))) return
    }
    if (action === 'reject') {
      const body = `${firstName} menerima notifikasi. Keputusan ini tidak dapat dibatalkan.`
      if (!(await confirm({ title: `Tolak lamaran ${firstName}?`, body, action: `Tolak ${firstName}`, danger: true }))) return
    }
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
    <article className="@container rounded-card border border-line bg-surface">
      <div className="flex flex-col gap-6 p-4 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <h2 className="text-heading-md font-bold text-ink">{u.full_name}</h2>
            <p className="text-body-sm text-ink-muted">
              {[u.study_program, u.cohort_year && `angkatan ${u.cohort_year}`].filter(Boolean).join(', ')}. Melamar {role.role_name} pada {fmtDateTime(a.applied_at)}.
            </p>
            <Link to={`/users/${u.user_id}`} className="text-label font-semibold text-primary hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
              Buka profil
            </Link>
          </div>
          {a.match_score !== null && <Score score={a.match_score} size="lg" />}
        </div>

        {a.cover_letter && (
          <Section title="Motivasi">
            {/* Tanda kutip menggantung di luar garis kiri teks. */}
            <blockquote className="relative whitespace-pre-line break-words text-body text-ink before:absolute before:right-full before:content-['“'] after:content-['”']">{a.cover_letter}</blockquote>
          </Section>
        )}
        {role.screening_question && (
          <Section title={role.screening_question}>
            <p className="whitespace-pre-line break-words text-body text-ink">{a.screening_answer || 'Tidak dijawab.'}</p>
          </Section>
        )}

        <SkillTable application={a} role={role} />

        <Section title="Portofolio">
          {u.portfolios.length === 0 ? (
            <p className="text-body text-ink-muted">Belum ada portofolio, jadi level skill hanya berdasarkan pengakuan pelamar.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {u.portfolios.map((p) => (
                <li key={p.portfolio_id} className="grid items-center gap-x-4 text-body text-ink @min-[520px]:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
                  <span className="break-words">{p.title}</span>
                  {p.project_url && <ExternalLink href={p.project_url} />}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Ketersediaan umum">
          <p className="text-body text-ink">{u.availability_summary.length === 0 ? 'Belum diisi.' : u.availability_summary.map((d) => `${d.day_name} (${d.periods.join(', ')})`).join(', ')}</p>
          <p className="text-body-sm text-ink-muted">
            Mode {u.preferred_mode?.toLowerCase() ?? 'belum diisi'}, tujuan {goalLabel(u.goal).toLowerCase()}, profil {u.completeness_percentage}% lengkap.
          </p>
        </Section>

        <Section title="Asal skor">
          {a.match_explanation ? <MatchBreakdown match={a.match_explanation} /> : <p className="text-body-sm text-ink-muted">Skor belum tersedia.</p>}
          <p className="text-body-sm text-ink-muted">Skor hanya membantu. Baca motivasi dan portofolio sebelum memutuskan.</p>
        </Section>

        {error != null && <Alert tone="error">{errs.length > 0 ? errs.join(' ') : errorMessage(error)}</Alert>}
      </div>

      {isDecidable(a.status) ? (
        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 rounded-b-card border-t border-line bg-surface px-4 py-3 sm:px-7 sm:py-4">
          <p className={cx('w-full text-body-sm text-ink-muted xl:w-auto xl:flex-1', !roleFull && 'hidden sm:block')}>
            {roleFull ? 'Role sudah penuh. Lamaran ini masih bisa ditolak.' : lastSlot ? `Menerima ${firstName} akan memenuhi slot role ini.` : `Tersisa ${role.remaining_slots} slot untuk role ini.`}
          </p>
          <Button variant="ghost" className="max-sm:px-3" loading={busy === 'reject'} disabled={busy !== null} onClick={() => decide('reject')}>
            Tolak
          </Button>
          {a.status === 'Pending' && (
            <Button variant="secondary" className="max-sm:px-3" loading={busy === 'review'} disabled={busy !== null} onClick={() => decide('review')}>
              Tandai ditinjau
            </Button>
          )}
          <Button className="max-sm:px-3" loading={busy === 'accept'} disabled={busy !== null || roleFull} onClick={() => decide('accept')}>
            <span className="truncate">Terima {firstName}</span>
          </Button>
        </div>
      ) : (
        <p className="border-t border-line px-4 py-4 text-body-sm text-ink-muted sm:px-7">
          Status lamaran: <span className="font-semibold text-ink">{APPLICATION_STATUS_LABEL[a.status]}</span>
        </p>
      )}
    </article>
  )
}
