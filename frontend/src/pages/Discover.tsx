import { useState, type FormEvent } from 'react'
import { BadgeCheck, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CAMPAIGN_TYPES, MODES } from '../lib/constants'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { CampaignSummary, Paginated, Skill } from '../types'
import CampaignCard, { SkillPill } from '../components/CampaignCard'
import ForYouPanel from '../components/ForYouPanel'
import { Button, EmptyState, Field, Input, Loading, PageError, Select } from '../components/ui'
import { buttonClass, cx } from '../lib/style'

const STATUS_OPTIONS = [
  { value: 'open', label: 'Masih dibuka' },
  { value: 'closed', label: 'Ditutup' },
  { value: 'in_progress', label: 'Berjalan' },
  { value: 'completed', label: 'Selesai' },
  { value: 'all', label: 'Semua status' },
]

const FILTER_KEYS = ['q', 'type', 'skill_id', 'mode', 'deadline_before', 'status', 'sort'] as const

const chipClass = (active: boolean) =>
  cx(
    'min-h-9 rounded-pill border px-3 text-caption font-semibold transition-colors active:translate-y-px pointer-coarse:min-h-11',
    active ? 'border-primary bg-primary text-on-primary' : 'border-line text-ink-muted hover:border-line-strong hover:text-ink',
  )

export default function Discover() {
  usePageTitle('Jelajahi campaign')
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [keyword, setKeyword] = useState(params.get('q') ?? '')

  const query = Object.fromEntries([...FILTER_KEYS, 'page'].map((k) => [k, params.get(k) ?? undefined]))
  const { data, error, loading, reload } = useApi<Paginated<CampaignSummary>>('/campaigns', query)
  const { data: skills, error: skillsError, reload: reloadSkills } = useApi<Skill[]>('/skills')

  const setFilter = (key: string, value: string) => {
    // Baca dari URL saat ini, bukan dari render sebelumnya: perubahan cepat berurutan tidak saling menimpa.
    const next = new URLSearchParams(window.location.search)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setParams(next)
  }

  const goToPage = (n: number) => {
    const next = new URLSearchParams(window.location.search)
    next.set('page', String(n))
    setParams(next)
  }

  const submitSearch = (e: FormEvent) => {
    e.preventDefault()
    setFilter('q', keyword.trim())
  }

  const resetFilters = () => {
    setKeyword('')
    setParams(new URLSearchParams())
  }

  const activeFilters = FILTER_KEYS.filter((k) => params.get(k)).length
  const page = data?.meta.current_page ?? 1
  const type = params.get('type') ?? ''
  const mode = params.get('mode') ?? ''
  const ownedSkills = user?.skills.map((s) => s.skill_name) ?? []

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-heading-lg font-bold text-ink">Temukan tim yang butuh skill-mu</h1>
          <p className="max-w-[62ch] text-body text-ink-muted">
            Campaign lomba, proyek, riset, organisasi, dan study group dari mahasiswa lintas program studi.
          </p>
        </div>
        {user && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-caption text-ink-muted">
              <BadgeCheck size={14} className="text-primary" aria-hidden="true" />
              Profil {user.completeness.percentage}% lengkap
            </span>
            <Link to="/profile/edit" className={buttonClass('secondary', 'sm')}>
              Perbarui profil
            </Link>
          </div>
        )}
      </header>

      <section aria-label="Filter campaign" className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4">
        <form onSubmit={submitSearch} role="search" className="flex flex-col gap-1.5">
          <label htmlFor="discover-q" className="text-label font-semibold text-ink">
            Cari campaign
          </label>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <Input id="discover-q" type="search" className="pl-9" placeholder="Judul, deskripsi, atau nama role" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </div>
            <Button type="submit">Cari</Button>
          </div>
        </form>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-label font-semibold text-ink">Tipe</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!type} className={chipClass(!type)} onClick={() => setFilter('type', '')}>
              Semua
            </button>
            {CAMPAIGN_TYPES.map((t) => (
              <button key={t.value} type="button" aria-pressed={type === t.value} className={chipClass(type === t.value)} onClick={() => setFilter('type', t.value)}>
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[auto_repeat(4,minmax(0,1fr))]">
          <fieldset>
            <legend className="mb-1.5 text-label font-semibold text-ink">Mode</legend>
            <div className="inline-flex gap-0.5 rounded-control bg-muted p-[3px]">
              {[{ v: '', l: 'Semua' }, ...MODES.map((m) => ({ v: m, l: m }))].map(({ v, l }) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={mode === v}
                  onClick={() => setFilter('mode', v)}
                  className={cx(
                    'min-h-[38px] rounded-[6px] px-3 text-caption font-semibold transition-colors pointer-coarse:min-h-11',
                    mode === v ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.1)]' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <Field label="Skill" error={skillsError ? 'Daftar skill gagal dimuat.' : undefined}>
            <Select value={params.get('skill_id') ?? ''} onChange={(e) => setFilter('skill_id', e.target.value)} disabled={!!skillsError}>
              <option value="">Semua skill</option>
              {(skills ?? []).map((s) => (
                <option key={s.skill_id} value={s.skill_id}>
                  {s.skill_name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Deadline sebelum">
            <Input type="date" value={params.get('deadline_before') ?? ''} onChange={(e) => setFilter('deadline_before', e.target.value)} />
          </Field>
          <Field label="Status">
            <Select value={params.get('status') ?? 'open'} onChange={(e) => setFilter('status', e.target.value === 'open' ? '' : e.target.value)}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Urutkan">
            <Select value={params.get('sort') ?? 'deadline'} onChange={(e) => setFilter('sort', e.target.value === 'deadline' ? '' : e.target.value)}>
              <option value="deadline">Deadline terdekat</option>
              <option value="newest">Terbaru</option>
            </Select>
          </Field>
        </div>

        {(skillsError || activeFilters > 0) && (
          <div className="flex flex-wrap items-center gap-2">
            {skillsError != null && (
              <Button variant="secondary" size="sm" onClick={reloadSkills}>
                Muat ulang daftar skill
              </Button>
            )}
            {activeFilters > 0 && (
              <Button variant="ghost" size="sm" className="ml-auto" onClick={resetFilters}>
                <X size={14} aria-hidden="true" />
                Hapus {activeFilters} filter
              </Button>
            )}
          </div>
        )}
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_296px]">
        <section aria-labelledby="results-heading" className="flex min-w-0 flex-col gap-3">
          {error ? (
            <PageError error={error} onRetry={reload} />
          ) : loading || !data ? (
            <Loading label="Memuat campaign..." />
          ) : (
            <>
              <h2 id="results-heading" className="text-heading-sm font-semibold text-ink">
                {data.meta.total} campaign
              </h2>
              {data.data.length === 0 ? (
                <EmptyState
                  title="Belum ada campaign yang sesuai"
                  description={activeFilters > 0 ? 'Coba longgarkan filter, ganti tipe, atau hapus kata kunci pencarian.' : 'Belum ada campaign yang dibuka saat ini.'}
                  action={
                    activeFilters > 0 ? (
                      <Button onClick={resetFilters}>Tampilkan semua campaign</Button>
                    ) : (
                      user && (
                        <Link to="/campaigns/new" className={buttonClass('primary')}>
                          Buat campaign pertama
                        </Link>
                      )
                    )
                  }
                />
              ) : (
                <div className="flex flex-col gap-3">
                  {data.data.map((c) => (
                    <CampaignCard key={c.campaign_id} campaign={c} ownedSkills={ownedSkills} />
                  ))}
                </div>
              )}
              {data.meta.last_page > 1 && (
                <nav className="mt-3 flex flex-wrap items-center justify-center gap-3" aria-label="Halaman hasil">
                  <Button variant="secondary" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                    Sebelumnya
                  </Button>
                  <span className="text-body-sm text-ink-muted">
                    Halaman {page} dari {data.meta.last_page}
                  </span>
                  <Button variant="secondary" disabled={page >= data.meta.last_page} onClick={() => goToPage(page + 1)}>
                    Berikutnya
                  </Button>
                </nav>
              )}
            </>
          )}
        </section>

        <aside className="flex min-w-0 flex-col gap-4" aria-label="Ringkasan untuk Anda">
          {user && <ForYouPanel />}
          {user ? (
            <section className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
              <h2 className="text-heading-sm font-semibold text-ink">Skill di profilmu</h2>
              {ownedSkills.length === 0 ? (
                <p className="text-body-sm text-ink-muted">Tambahkan skill agar campaign yang membutuhkannya ditandai.</p>
              ) : (
                <>
                  <ul className="flex flex-wrap gap-1">
                    {ownedSkills.map((s) => (
                      <li key={s}>
                        <SkillPill name={s} owned />
                      </li>
                    ))}
                  </ul>
                  <p className="text-caption text-ink-muted">Skill bertanda centang di kartu campaign adalah skill yang sudah Anda miliki.</p>
                </>
              )}
              <Link to="/profile/edit" className={buttonClass('secondary', 'sm')}>
                Atur skill
              </Link>
            </section>
          ) : (
            <section className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
              <h2 className="text-heading-sm font-semibold text-ink">Lihat skill yang cocok</h2>
              <p className="text-body-sm text-ink-muted">Masuk dengan email kampus agar skill yang sudah Anda kuasai ditandai di setiap campaign.</p>
              <Link to="/login" className={buttonClass('secondary', 'sm')}>
                Masuk
              </Link>
            </section>
          )}

          <section className="flex flex-col gap-3 rounded-card bg-primary p-4 text-on-primary">
            <h2 className="text-heading-sm font-semibold">Punya ide tim sendiri?</h2>
            <p className="text-body-sm opacity-90">Buka rekrutmen dengan role, kuota, dan skill yang dibutuhkan.</p>
            <Link
              to={user ? '/campaigns/new' : '/register'}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-on-primary px-4 text-label font-bold text-primary transition-opacity hover:opacity-90 active:translate-y-px"
            >
              {user ? 'Buat campaign' : 'Daftar untuk membuat campaign'}
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
