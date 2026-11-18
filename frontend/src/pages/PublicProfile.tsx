import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { goalLabel, levelColor } from '../lib/constants'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { PublicUser } from '../types'
import ExternalLink from '../components/ExternalLink'
import { Badge, Card, EmptyState, Loading, PageError } from '../components/ui'
import { buttonClass, initials } from '../lib/style'

export default function PublicProfile() {
  const { id } = useParams()
  const { user: me } = useAuth()
  const { data: profile, error, reload } = useApi<PublicUser>(`/users/${id}`)
  usePageTitle(profile ? profile.full_name : 'Profil')

  if (error) return <PageError error={error} onRetry={reload} />
  if (!profile) return <Loading />

  const isMe = me?.user_id === profile.user_id

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <header className="flex flex-wrap items-start gap-4">
        <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-pill bg-primary-soft text-heading-md font-bold text-primary">
          {initials(profile.full_name)}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-heading-lg font-bold text-ink">{profile.full_name}</h1>
          <p className="mt-1 text-ink-muted">
            {[profile.study_program, profile.cohort_year && `Angkatan ${profile.cohort_year}`, profile.domicile].filter(Boolean).join(' · ') ||
              'Profil belum dilengkapi'}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {profile.open_to_collaborate ? (
              <Badge className="bg-success-soft text-success">Terbuka untuk kolaborasi</Badge>
            ) : (
              <Badge>Sedang tidak mencari kolaborasi</Badge>
            )}
            <span className="text-caption text-ink-muted">Kelengkapan profil {profile.completeness_percentage}%</span>
          </div>
        </div>
        {isMe && (
          <Link to="/profile/edit" className={buttonClass('secondary', 'sm')}>
            Edit profil saya
          </Link>
        )}
      </header>

      <Card>
        {profile.bio ? <p className="text-ink">{profile.bio}</p> : <p className="text-ink-muted">Belum menulis bio.</p>}
        <dl className="mt-4 grid grid-cols-2 gap-3 text-body sm:grid-cols-3">
          <div>
            <dt className="text-caption text-ink-muted">Minat</dt>
            <dd className="font-semibold text-ink">{profile.interest_category ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-caption text-ink-muted">Mode</dt>
            <dd className="font-semibold text-ink">{profile.preferred_mode ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-caption text-ink-muted">Tujuan</dt>
            <dd className="font-semibold text-ink">{goalLabel(profile.goal)}</dd>
          </div>
        </dl>
      </Card>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card as="section">
          <h2 className="text-heading-sm font-semibold text-ink">Skill</h2>
          {profile.skills.length === 0 ? (
            <p className="mt-2 text-body-sm text-ink-muted">Belum ada skill.</p>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <li key={s.skill_id}>
                  <Badge className={levelColor[s.proficiency_level ?? 'Beginner']}>
                    {s.skill_name} · {s.proficiency_level}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card as="section" tone="quiet">
          <h2 className="text-heading-sm font-semibold text-ink">Ketersediaan umum</h2>
          {profile.availability_summary.length === 0 ? (
            <p className="mt-2 text-body-sm text-ink-muted">Belum diisi.</p>
          ) : (
            <dl className="mt-2 space-y-1 text-body-sm">
              {profile.availability_summary.map((a) => (
                <div key={a.day} className="flex gap-3">
                  <dt className="w-16 shrink-0 font-semibold text-ink">{a.day_name}</dt>
                  <dd className="text-ink-muted">{a.periods.join(', ')}</dd>
                </div>
              ))}
            </dl>
          )}
        </Card>
      </div>

      <Card as="section">
        <h2 className="text-heading-sm font-semibold text-ink">Portofolio</h2>
        {profile.portfolios.length === 0 ? (
          <div className="mt-3">
            <EmptyState title="Belum ada portofolio" description="Skill pengguna ini masih self-declared." />
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {profile.portfolios.map((p) => (
              <li key={p.portfolio_id} className="py-3">
                <p className="font-semibold text-ink">{p.title}</p>
                {p.description && <p className="text-body-sm text-ink-muted">{p.description}</p>}
                <div className="mt-1 flex flex-wrap items-center gap-2 text-caption">
                  {p.project_url && <ExternalLink href={p.project_url} />}
                  {p.project_date && <Badge>{p.project_date}</Badge>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
