import { CalendarClock, FolderCheck, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { deadlineHint, typeLabel } from '../lib/constants'
import { useApi } from '../lib/useApi'
import { usePageTitle } from '../lib/usePageTitle'
import type { CampaignSummary, Paginated } from '../types'
import { Button, SlotDots, Spinner } from '../components/ui'
import { buttonClass } from '../lib/style'

/** Isi profil yang dipakai untuk mencocokkan; semuanya fitur yang sudah ada. */
const PROFILE_PARTS = [
  { icon: UsersRound, title: 'Skill dan level', text: 'Beginner sampai Advanced, termasuk skill custom di luar katalog.' },
  { icon: CalendarClock, title: 'Jadwal mingguan', text: 'Hari dan jam luang. Profil publik hanya menampilkan pagi, siang, sore, atau malam.' },
  { icon: FolderCheck, title: 'Portofolio', text: 'Tautan GitHub, Behance, Figma, atau Drive sebagai bukti kemampuan.' },
]

export default function Landing() {
  usePageTitle(null)
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<Paginated<CampaignSummary>>('/campaigns', { sort: 'deadline' })
  const preview = data?.data.slice(0, 3) ?? []

  return (
    <div className="flex flex-col gap-12">
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <h1 className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[40px]">
            Cari anggota tim lomba, proyek, dan study group yang skill-nya pas.
          </h1>
          <p className="max-w-[54ch] text-[16px] leading-relaxed text-ink-muted">
            Creator membuka campaign dengan role, kuota, dan skill yang dibutuhkan. Mahasiswa melamar role yang cocok dengan skill, jadwal,
            dan portofolionya, tanpa menyebar broadcast di grup chat.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/campaigns" className={buttonClass('primary')}>
              Cari tim yang butuh skill Anda
            </Link>
            <Link to={user ? '/campaigns/new' : '/register'} className={buttonClass('secondary')}>
              {user ? 'Buka rekrutmen tim' : 'Daftar dengan email kampus'}
            </Link>
          </div>
        </div>

        <section aria-labelledby="live-heading" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="live-heading" className="text-heading-sm font-semibold text-ink">
              Sedang merekrut
            </h2>
            {data && <span className="text-caption text-ink-muted">{data.meta.total} campaign dibuka</span>}
          </div>
          {error ? (
            <div className="flex flex-wrap items-center gap-3 text-body-sm text-ink-muted">
              Daftar campaign gagal dimuat.
              <Button variant="secondary" size="sm" onClick={reload}>
                Coba lagi
              </Button>
            </div>
          ) : loading || !data ? (
            <div role="status" className="flex items-center gap-2 py-6 text-body-sm text-ink-muted">
              <Spinner small /> Memuat campaign...
            </div>
          ) : preview.length === 0 ? (
            <p className="py-4 text-body-sm text-ink-muted">Belum ada campaign yang dibuka. Jadilah yang pertama membuka rekrutmen.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {preview.map((c) => (
                <li key={c.campaign_id} className="py-3 first:pt-0 last:pb-0">
                  <Link to={`/campaigns/${c.campaign_id}`} className="group block rounded-control">
                    <span className="text-caption font-semibold text-ink-muted">
                      {typeLabel(c.type)} · {deadlineHint(c.registration_deadline)}
                    </span>
                    <span className="mt-0.5 block text-body font-semibold text-ink group-hover:text-primary group-hover:underline">{c.title}</span>
                  </Link>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {c.roles.map((r) => (
                      <li key={r.role_id} className="inline-flex items-center gap-1.5 text-caption text-ink-muted">
                        {r.role_name}
                        <SlotDots filled={r.slots_needed - r.remaining_slots} total={r.slots_needed} />
                        <span className="sr-only">
                          {r.remaining_slots} dari {r.slots_needed} slot tersisa
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
          <p className="text-caption text-ink-muted">Titik penuh menandai slot yang sudah diisi anggota tim.</p>
        </section>
      </section>

      <section aria-labelledby="profile-heading" className="grid gap-6 border-t border-line pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h2 id="profile-heading" className="text-heading-md font-bold text-ink">
            Yang dilihat creator dari profil Anda
          </h2>
          <p className="mt-2 text-body text-ink-muted">Email kampus tidak pernah ditampilkan di profil publik.</p>
        </div>
        <dl className="grid gap-5 sm:grid-cols-3">
          {PROFILE_PARTS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col gap-1.5">
              <dt className="flex items-center gap-2 text-body font-semibold text-ink">
                <Icon size={18} className="text-primary" aria-hidden="true" />
                {title}
              </dt>
              <dd className="text-body-sm text-ink-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
