import { useState, type FormEvent } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CAMPAIGN_TYPES, GOOD_MATCH, MODES, fmtDate } from '../lib/constants'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { CampaignSummary, Paginated, Skill } from '../types'
import { CampaignRows, FeaturedCampaign } from '../components/CampaignList'
import { Alert, Button, EmptyState, Field, Loading, PageError, Select } from '../components/ui'
import { buttonClass, cx } from '../lib/style'

const STATUS_OPTIONS = [
  { value: 'open', label: 'Dibuka' },
  { value: 'closed', label: 'Ditutup' },
  { value: 'in_progress', label: 'Berjalan' },
  { value: 'completed', label: 'Selesai' },
  { value: 'all', label: 'Semua' },
]

const DEADLINE_DAYS = [7, 14, 30]

const FILTER_KEYS = ['q', 'type', 'skill_id', 'mode', 'deadline_before', 'status'] as const

/** Tanggal lokal N hari dari sekarang dalam format YYYY-MM-DD. */
const dateIn = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Discover() {
  usePageTitle('Jelajahi campaign')
  const { user, loading: authLoading } = useAuth()
  const [params, setParams] = useSearchParams()
  const [keyword, setKeyword] = useState(params.get('q') ?? '')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const defaultSort = user ? 'match' : 'deadline'
  const sort = params.get('sort') ?? defaultSort
  const query = { ...Object.fromEntries([...FILTER_KEYS, 'page'].map((k) => [k, params.get(k) ?? undefined])), sort }
  // Tunggu sesi dipulihkan agar daftar tidak dimuat dua kali (tanpa skor, lalu dengan skor).
  const { data, error, reload } = useApi<Paginated<CampaignSummary>>(authLoading ? null : '/campaigns', query)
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
    window.scrollTo({ top: 0 })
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
  const panelFilters = FILTER_KEYS.filter((k) => k !== 'q' && params.get(k)).length
  const page = data?.meta.current_page ?? 1
  const deadline = params.get('deadline_before') ?? ''
  const deadlineOptions = DEADLINE_DAYS.map((d) => ({ value: dateIn(d), label: `${d} hari lagi` }))

  // Pengelompokan hanya berlaku saat diurutkan dari skor; urutan lain ditampilkan apa adanya.
  const items = data?.data ?? []
  const grouped = user !== null && sort === 'match'
  const good = grouped ? items.filter((c) => (c.my_match?.score ?? 0) >= GOOD_MATCH) : []
  const others = items.filter((c) => !good.includes(c))
  const featured = page === 1 ? good.find((c) => !c.my_match?.application_status) : undefined
  const goodRows = good.filter((c) => c !== featured)

  const sortControl = (
    <label className="flex shrink-0 items-center gap-1.5 text-body-sm text-ink-muted">
      Urutkan:
      <select
        value={sort}
        onChange={(e) => setFilter('sort', e.target.value === defaultSort ? '' : e.target.value)}
        className="min-h-11 rounded-control bg-canvas pr-8 text-label font-semibold text-ink"
      >
        {user && <option value="match">Skor tertinggi</option>}
        <option value="deadline">Segera ditutup</option>
        <option value="newest">Terbaru</option>
      </select>
    </label>
  )

  return (
    <div className="flex flex-col gap-6 lg:gap-7">
      <header className="flex flex-col gap-1">
        <h1 className="text-heading-lg font-bold text-ink">Cari tim yang butuh skill Anda</h1>
        <p className="text-body text-ink-muted">
          {data && activeFilters === 0
            ? `${data.meta.total} campaign sedang dibuka oleh mahasiswa lintas program studi.`
            : data
              ? `${data.meta.total} campaign sesuai filter.`
              : 'Campaign lomba, proyek, riset, organisasi, dan study group.'}
        </p>
      </header>

      <section aria-label="Filter campaign" className="flex flex-col gap-3">
        <div className="grid items-end gap-3 xl:grid-cols-[minmax(0,1fr)_auto]">
          <form onSubmit={submitSearch} role="search" className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="discover-q" className="text-label font-semibold text-ink">
              Cari campaign
            </label>
            <div className="flex min-h-11 items-center rounded-control border border-control bg-surface has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus">
              <button type="submit" aria-label="Cari" className="grid size-[42px] shrink-0 place-items-center rounded-control text-ink-muted hover:text-ink">
                <Search size={16} aria-hidden="true" />
              </button>
              <input
                id="discover-q"
                type="search"
                enterKeyHint="search"
                placeholder="Judul, deskripsi, atau role"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value)
                  if (e.target.value === '' && params.get('q')) setFilter('q', '')
                }}
                className="min-w-0 flex-1 self-stretch bg-transparent pr-3 text-body text-ink outline-none focus-visible:outline-none"
              />
            </div>
          </form>

          <Button variant="secondary" className="justify-self-start md:hidden" aria-expanded={filtersOpen} aria-controls="filter-panel" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={16} aria-hidden="true" />
            Filter{panelFilters > 0 && ` (${panelFilters})`}
          </Button>

          <div id="filter-panel" className={cx('gap-3 md:grid md:grid-cols-5 xl:grid-cols-[124px_116px_150px_150px_120px]', filtersOpen ? 'grid grid-cols-2' : 'hidden')}>
            <Field label="Tipe">
              <Select value={params.get('type') ?? ''} onChange={(e) => setFilter('type', e.target.value)}>
                <option value="">Semua</option>
                {CAMPAIGN_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Mode">
              <Select value={params.get('mode') ?? ''} onChange={(e) => setFilter('mode', e.target.value)}>
                <option value="">Semua</option>
                {MODES.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </Select>
            </Field>
            <Field label="Skill">
              <Select value={params.get('skill_id') ?? ''} onChange={(e) => setFilter('skill_id', e.target.value)} disabled={!!skillsError}>
                <option value="">Semua skill</option>
                {(skills ?? []).map((s) => (
                  <option key={s.skill_id} value={s.skill_id}>
                    {s.skill_name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Ditutup sebelum">
              <Select value={deadline} onChange={(e) => setFilter('deadline_before', e.target.value)}>
                <option value="">Kapan saja</option>
                {deadlineOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
                {/* Tautan lama atau yang dibagikan bisa memuat tanggal di luar pilihan. */}
                {deadline && !deadlineOptions.some((o) => o.value === deadline) && <option value={deadline}>{fmtDate(deadline)}</option>}
              </Select>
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
          </div>
        </div>

        {skillsError != null && (
          <Alert tone="warning" action={<Button variant="secondary" size="sm" onClick={reloadSkills}>Muat ulang daftar skill</Button>}>
            Daftar skill gagal dimuat, jadi filter skill belum bisa dipakai.
          </Alert>
        )}
        {activeFilters > 0 && (
          <Button variant="ghost" size="sm" className="self-start" onClick={resetFilters}>
            <X size={14} aria-hidden="true" />
            Hapus {activeFilters} filter
          </Button>
        )}
      </section>

      {error ? (
        <PageError error={error} onRetry={reload} />
      ) : !data ? (
        <Loading label="Memuat campaign..." />
      ) : items.length === 0 ? (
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
        <>
          {!user && (
            <Alert action={<Link to="/login" className={buttonClass('secondary', 'sm')}>Masuk</Link>}>Masuk untuk melihat skor kecocokan Anda di setiap campaign.</Alert>
          )}

          {good.length > 0 && (
            <section aria-labelledby="good-heading" className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4">
                <h2 id="good-heading" className="text-heading-md font-bold text-ink">
                  Cocok dengan profil Anda
                </h2>
                {sortControl}
              </div>
              {featured && <FeaturedCampaign campaign={featured} />}
              {goodRows.length > 0 && <CampaignRows campaigns={goodRows} showHeader={!featured} />}
            </section>
          )}

          {others.length > 0 && (
            <section aria-labelledby="others-heading" className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4">
                <h2 id="others-heading" className="text-heading-md font-bold text-ink">
                  {good.length > 0 ? 'Campaign lain' : 'Semua campaign'}
                </h2>
                {good.length === 0 && sortControl}
                {grouped && (
                  <p className="w-full text-body-sm text-ink-muted">
                    Skor Anda di bawah {GOOD_MATCH}. Menambah skill dan jadwal di profil bisa menaikkannya.{' '}
                    <Link to="/profile/edit" className="font-semibold text-primary hover:underline">
                      Perbarui profil
                    </Link>
                  </p>
                )}
              </div>
              <CampaignRows campaigns={others} />
            </section>
          )}

          {data.meta.last_page > 1 && (
            <nav className="flex flex-wrap items-center justify-center gap-3" aria-label="Halaman hasil">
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
    </div>
  )
}
