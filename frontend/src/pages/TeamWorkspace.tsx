import { useState, type FormEvent } from 'react'
import { ArrowLeft, CalendarClock, FolderGit2, KanbanSquare, MessagesSquare } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { STATUS_LABEL, fmtDateTime, toLocalInput } from '../lib/constants'
import { errorMessage, fieldErrors } from '../lib/errors'
import { initials } from '../lib/style'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { TeamWorkspace as Team } from '../types'
import ExternalLink from '../components/ExternalLink'
import { Alert, Badge, Button, Card, Field, Input, Loading, PageError } from '../components/ui'

const LINKS = [
  { key: 'communication_url', label: 'Grup komunikasi', hint: 'WhatsApp, Discord, atau Microsoft Teams', icon: MessagesSquare },
  { key: 'repository_url', label: 'Repository', hint: 'GitHub, GitLab, atau folder proyek', icon: FolderGit2 },
  { key: 'task_board_url', label: 'Task board', hint: 'Trello, Notion, atau GitHub Projects', icon: KanbanSquare },
] as const

/** Workspace privat tim (PRD 6.2), hanya untuk anggota. */
export default function TeamWorkspace() {
  const { id } = useParams()
  const { data: team, error, reload, setData } = useApi<Team>(`/campaigns/${id}/team`)
  usePageTitle(team ? `Workspace ${team.team_name}` : 'Workspace tim')
  const [editing, setEditing] = useState(false)

  if (error) return <PageError error={error} onRetry={reload} />
  if (!team) return <Loading />

  const empty = LINKS.every((l) => !team[l.key]) && !team.first_meeting_at

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <Link to={`/campaigns/${team.campaign.campaign_id}`} className="inline-flex min-h-9 items-center gap-1.5 text-body-sm font-semibold text-ink-muted hover:text-ink pointer-coarse:min-h-11">
          <ArrowLeft size={16} aria-hidden="true" />
          {team.campaign.title}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-heading-lg font-bold text-ink">{team.team_name}</h1>
          <Badge className="bg-primary-soft text-primary">{STATUS_LABEL[team.campaign.effective_status]}</Badge>
        </div>
        <p className="mt-1 text-body text-ink-muted">Workspace ini hanya terlihat oleh anggota tim.</p>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card as="section">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-heading-sm font-semibold text-ink">Tautan dan pertemuan</h2>
            {team.can_edit && !editing && (
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                Ubah
              </Button>
            )}
          </div>
          {editing ? (
            <WorkspaceForm
              team={team}
              onCancel={() => setEditing(false)}
              onSaved={(t) => {
                setData(t)
                setEditing(false)
              }}
            />
          ) : (
            <dl className="mt-4 flex flex-col gap-4">
              {empty && (
                <p className="text-body-sm text-ink-muted">
                  {team.can_edit ? 'Belum ada tautan. Tambahkan grup komunikasi dan jadwal pertemuan pertama untuk tim.' : 'Creator belum menambahkan tautan workspace.'}
                </p>
              )}
              {LINKS.map(({ key, label, icon: Icon }) =>
                team[key] ? (
                  <div key={key} className="flex items-start gap-3">
                    <Icon size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-caption font-semibold text-ink-muted">{label}</dt>
                      <dd className="break-all text-body-sm">
                        <ExternalLink href={team[key]!} />
                      </dd>
                    </div>
                  </div>
                ) : null,
              )}
              {team.first_meeting_at && (
                <div className="flex items-start gap-3">
                  <CalendarClock size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <dt className="text-caption font-semibold text-ink-muted">Pertemuan pertama</dt>
                    <dd className="text-body font-semibold text-ink">{fmtDateTime(team.first_meeting_at)}</dd>
                  </div>
                </div>
              )}
            </dl>
          )}
        </Card>

        <Card as="section" tone="quiet">
          <h2 className="text-heading-sm font-semibold text-ink">Anggota ({team.members.length})</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {team.members.map((m) => (
              <li key={m.user_id} className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-pill bg-primary-soft text-label font-bold text-primary">
                  {initials(m.full_name)}
                </span>
                <span className="min-w-0">
                  <Link to={`/users/${m.user_id}`} className="block truncate text-body font-semibold text-ink hover:text-primary hover:underline">
                    {m.full_name}
                  </Link>
                  <span className="text-caption text-ink-muted">
                    {m.is_creator ? 'Creator' : m.role_name}
                    {m.study_program && ` · ${m.study_program}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}

function WorkspaceForm({ team, onCancel, onSaved }: { team: Team; onCancel: () => void; onSaved: (t: Team) => void }) {
  const [form, setForm] = useState({
    team_name: team.team_name,
    communication_url: team.communication_url ?? '',
    repository_url: team.repository_url ?? '',
    task_board_url: team.task_board_url ?? '',
    first_meeting_at: team.first_meeting_at ? toLocalInput(team.first_meeting_at) : '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const errs = fieldErrors(error)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onSaved(
        await api<Team>(`/teams/${team.team_id}/workspace`, {
          method: 'PATCH',
          body: {
            team_name: form.team_name,
            communication_url: form.communication_url || null,
            repository_url: form.repository_url || null,
            task_board_url: form.task_board_url || null,
            first_meeting_at: form.first_meeting_at ? new Date(form.first_meeting_at).toISOString() : null,
          },
        }),
      )
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-4">
      {error != null && Object.keys(errs).length === 0 && <Alert tone="error">{errorMessage(error)}</Alert>}
      <Field label="Nama tim" error={errs.team_name}>
        <Input value={form.team_name} maxLength={150} onChange={(e) => setForm({ ...form, team_name: e.target.value })} invalid={!!errs.team_name} />
      </Field>
      {LINKS.map(({ key, label, hint }) => (
        <Field key={key} label={label} hint={hint} error={errs[key]}>
          <Input type="url" placeholder="https://" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} invalid={!!errs[key]} />
        </Field>
      ))}
      <Field label="Pertemuan pertama" error={errs.first_meeting_at}>
        <Input type="datetime-local" value={form.first_meeting_at} onChange={(e) => setForm({ ...form, first_meeting_at: e.target.value })} />
      </Field>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit" loading={busy}>
          Simpan workspace
        </Button>
      </div>
    </form>
  )
}
