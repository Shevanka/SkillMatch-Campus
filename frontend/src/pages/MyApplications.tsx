import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { APPLICATION_STATUS_COLOR, APPLICATION_STATUS_LABEL, fmtDateTime, typeLabel } from '../lib/constants'
import { useConfirm } from '../lib/confirm'
import { errorMessage } from '../lib/errors'
import { buttonClass } from '../lib/style'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { ApplicationStatus, MyApplication } from '../types'
import MatchBreakdown, { Score } from '../components/MatchBreakdown'
import { Alert, Badge, Button, EmptyState, Loading, PageError } from '../components/ui'

const FILTERS: { label: string; statuses: ApplicationStatus[] | null }[] = [
  { label: 'Semua', statuses: null },
  { label: 'Aktif', statuses: ['Pending', 'Reviewed'] },
  { label: 'Diterima', statuses: ['Accepted'] },
  { label: 'Selesai lainnya', statuses: ['Rejected', 'Withdrawn'] },
]

/** Urutan status PRD: Pending → Reviewed → Accepted/Rejected. */
const STEPS: ApplicationStatus[] = ['Pending', 'Reviewed', 'Accepted']

export default function MyApplications() {
  usePageTitle('Lamaran saya')
  const { data, error, reload, setData } = useApi<MyApplication[]>('/me/applications')
  const [filter, setFilter] = useState(0)

  const statuses = FILTERS[filter].statuses
  const items = data?.filter((a) => !statuses || statuses.includes(a.status)) ?? []

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-heading-lg font-bold text-ink">Lamaran saya</h1>
        <p className="mt-1 text-body text-ink-muted">Pantau status lamaran dan alasan skor kecocokan yang tersimpan saat Anda melamar.</p>
      </div>

      {error ? (
        <PageError error={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <EmptyState
          title="Anda belum melamar campaign"
          description="Temukan role yang cocok dengan skill dan jadwal Anda, lalu kirim motivasi singkat."
          action={
            <Link to="/campaigns" className={buttonClass('primary')}>
              Cari tim yang butuh skill Anda
            </Link>
          }
        />
      ) : (
        <>
          <div role="group" aria-label="Filter status lamaran" className="flex flex-wrap gap-2">
            {FILTERS.map((f, i) => {
              const count = data.filter((a) => !f.statuses || f.statuses.includes(a.status)).length
              const active = filter === i
              return (
                <button
                  key={f.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(i)}
                  className={
                    'min-h-9 rounded-pill border px-3 text-caption font-semibold transition-colors active:translate-y-px pointer-coarse:min-h-11 ' +
                    (active ? 'border-primary bg-primary text-on-primary' : 'border-line text-ink-muted hover:border-line-strong hover:text-ink')
                  }
                >
                  {f.label} ({count})
                </button>
              )
            })}
          </div>
          {items.length === 0 ? (
            <EmptyState title="Tidak ada lamaran dengan status ini" />
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((a) => (
                <li key={a.application_id}>
                  <ApplicationCard application={a} onChange={(next) => setData(data.map((x) => (x.application_id === next.application_id ? next : x)))} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

function ApplicationCard({ application: a, onChange }: { application: MyApplication; onChange: (a: MyApplication) => void }) {
  const confirm = useConfirm()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const active = a.status === 'Pending' || a.status === 'Reviewed'

  async function withdraw() {
    if (!(await confirm({ title: `Tarik lamaran ${a.role.role_name}?`, body: `Lamaran di "${a.campaign.title}" dibatalkan dan Anda tidak dapat melamar role ini lagi.`, action: 'Tarik lamaran', danger: true }))) return
    setBusy(true)
    setError(null)
    try {
      onChange(await api<MyApplication>(`/applications/${a.application_id}/withdraw`, { method: 'PATCH' }))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-caption font-semibold text-ink-muted">
            {typeLabel(a.campaign.type)} · oleh {a.campaign.creator.full_name}
          </p>
          <h2 className="mt-0.5 text-heading-sm font-semibold">
            <Link to={`/campaigns/${a.campaign.campaign_id}`} className="text-ink hover:text-primary hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
              {a.campaign.title}
            </Link>
          </h2>
          <p className="text-body-sm text-ink">
            Role <span className="font-semibold">{a.role.role_name}</span> · dikirim {fmtDateTime(a.applied_at)}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {a.match_score !== null && <Score score={a.match_score} />}
          <Badge className={APPLICATION_STATUS_COLOR[a.status]}>{APPLICATION_STATUS_LABEL[a.status]}</Badge>
        </div>
      </div>

      <StatusSteps status={a.status} />

      {a.status === 'Accepted' && (
        <Alert
          tone="success"
          action={
            <Link to={`/campaigns/${a.campaign.campaign_id}/team`} className={buttonClass('primary', 'sm')}>
              Buka workspace tim
            </Link>
          }
        >
          Selamat, Anda diterima sebagai anggota tim ini.
        </Alert>
      )}
      {error != null && <Alert tone="error">{errorMessage(error)}</Alert>}

      {open && (
        <div id={`app-${a.application_id}`} className="flex flex-col gap-5 rounded-control bg-canvas p-4">
          <div className="flex flex-col gap-3 text-body-sm">
            <div>
              <p className="text-label font-semibold text-ink">Motivasi</p>
              <p className="mt-1 whitespace-pre-line text-ink">{a.cover_letter}</p>
            </div>
            {a.role.screening_question && (
              <div>
                <p className="text-label font-semibold text-ink">{a.role.screening_question}</p>
                <p className="mt-1 whitespace-pre-line text-ink">{a.screening_answer || '-'}</p>
              </div>
            )}
          </div>
          {a.match_explanation ? <MatchBreakdown match={a.match_explanation} /> : <p className="text-body-sm text-ink-muted">Skor belum tersedia.</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" aria-expanded={open} aria-controls={`app-${a.application_id}`} onClick={() => setOpen(!open)}>
          {open ? 'Sembunyikan detail' : 'Lihat detail dan alasan skor'}
        </Button>
        {active && (
          <Button variant="secondary" size="sm" className="ml-auto" loading={busy} onClick={withdraw}>
            Tarik lamaran
          </Button>
        )}
      </div>
    </article>
  )
}

/** Progres Pending → Reviewed → Accepted; status akhir lain ditampilkan sebagai teks. */
function StatusSteps({ status }: { status: ApplicationStatus }) {
  if (status === 'Rejected' || status === 'Withdrawn') {
    return (
      <p className="text-body-sm text-ink-muted">
        {status === 'Rejected' ? 'Creator memutuskan tidak melanjutkan lamaran ini.' : 'Anda menarik lamaran ini.'}
      </p>
    )
  }
  const current = STEPS.indexOf(status)
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption" aria-label="Tahap lamaran">
      {STEPS.map((step, i) => (
        <li key={step} className="flex items-center gap-2">
          <span className={i <= current ? 'font-semibold text-primary' : 'text-ink-muted'} aria-current={i === current ? 'step' : undefined}>
            {i + 1}. {APPLICATION_STATUS_LABEL[step]}
          </span>
          {i < STEPS.length - 1 && <span aria-hidden="true" className={i < current ? 'h-px w-6 bg-primary' : 'h-px w-6 bg-line-strong'} />}
        </li>
      ))}
    </ol>
  )
}
