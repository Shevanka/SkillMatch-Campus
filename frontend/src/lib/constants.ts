import type { ApplicationStatus, CampaignStatus, CampaignType, Goal, Mode, Proficiency } from '../types'

export const DAYS: Record<number, string> = {
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
  7: 'Minggu',
}

export const MODES: Mode[] = ['Online', 'Offline', 'Hybrid']
export const PROFICIENCIES: Proficiency[] = ['Beginner', 'Intermediate', 'Advanced']

export const GOALS: { value: Goal; label: string }[] = [
  { value: 'Study', label: 'Belajar (study group)' },
  { value: 'Competition', label: 'Kompetisi' },
  { value: 'Project', label: 'Proyek' },
  { value: 'Research', label: 'Riset' },
  { value: 'Organization', label: 'Organisasi' },
]

export const goalLabel = (g: Goal | null) => GOALS.find((x) => x.value === g)?.label ?? '-'

/** "19:00" -> "19.00" */
export const fmtTime = (t: string) => t.slice(0, 5).replace(':', '.')

export const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

/** Satu hue (primary) dengan intensitas naik sesuai level, bukan tiga warna berbeda. */
export const levelColor: Record<string, string> = {
  Beginner: 'bg-muted text-ink-muted',
  Intermediate: 'bg-primary-soft text-primary',
  Advanced: 'bg-primary text-on-primary',
}

export const CAMPAIGN_TYPES: { value: CampaignType; label: string }[] = [
  { value: 'Competition', label: 'Kompetisi' },
  { value: 'Project', label: 'Proyek' },
  { value: 'Study Group', label: 'Study Group' },
  { value: 'Research', label: 'Riset' },
  { value: 'Organization', label: 'Organisasi' },
]
export const typeLabel = (t: CampaignType) => CAMPAIGN_TYPES.find((x) => x.value === t)?.label ?? t

export const STATUS_LABEL: Record<CampaignStatus, string> = {
  Draft: 'Draft',
  Open: 'Dibuka',
  Closed: 'Ditutup',
  'In Progress': 'Berjalan',
  Completed: 'Selesai',
}

/** Status memakai warna semantik sistem; labelnya selalu tertulis, jadi warna bukan satu-satunya penanda. */
export const STATUS_COLOR: Record<CampaignStatus, string> = {
  Draft: 'border border-dashed border-control text-ink-muted',
  Open: 'bg-success-soft text-success',
  Closed: 'bg-warning-soft text-warning',
  'In Progress': 'bg-primary-soft text-primary',
  Completed: 'bg-muted text-ink-muted',
}

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const daysLeft = (iso: string) => Math.floor((new Date(iso).getTime() - Date.now()) / 86_400_000)

/** "3 hari lagi", "besok", "hari ini", "lewat" */
export function deadlineHint(iso: string): string {
  const ms = new Date(iso).getTime() - Date.now()
  if (ms < 0) return 'deadline lewat'
  const days = Math.floor(ms / 86_400_000)
  if (days === 0) return 'berakhir hari ini'
  if (days === 1) return 'berakhir besok'
  return `${days} hari lagi`
}

/** Kalimat utuh untuk tempat tanpa label "Ditutup", mis. "Ditutup 7 hari lagi". */
export function closesText(iso: string): string {
  const ms = new Date(iso).getTime() - Date.now()
  if (ms < 0) return 'Pendaftaran sudah ditutup'
  const days = Math.floor(ms / 86_400_000)
  if (days === 0) return 'Ditutup hari ini'
  if (days === 1) return 'Ditutup besok'
  return `Ditutup ${days} hari lagi`
}

/** Merah hanya saat benar-benar mendesak (3 hari atau kurang); teksnya selalu menyebut sisa hari. */
export const deadlineTone = (iso: string) => (daysLeft(iso) <= 3 ? 'text-danger' : 'text-ink-muted')

/** ISO -> nilai input datetime-local (waktu lokal). */
export function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  Pending: 'Menunggu',
  Reviewed: 'Ditinjau',
  Accepted: 'Diterima',
  Rejected: 'Ditolak',
  Withdrawn: 'Ditarik',
}

export const APPLICATION_STATUS_COLOR: Record<ApplicationStatus, string> = {
  Pending: 'bg-warning-soft text-warning',
  Reviewed: 'bg-primary-soft text-primary',
  Accepted: 'bg-success-soft text-success',
  Rejected: 'bg-danger-soft text-danger',
  Withdrawn: 'bg-muted text-ink-muted',
}

/** Mulai skor ini campaign masuk kelompok "Cocok dengan profil Anda". */
export const GOOD_MATCH = 55

/** Skor ditampilkan sebagai bilangan bulat; nilai persis tetap tersimpan di API. */
export const fmtScore = (n: number) => String(Math.round(n))
