import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { GOALS, MODES, PROFICIENCIES } from '../lib/constants'
import { useApi } from '../lib/useApi'
import type { Me, Proficiency, Skill } from '../types'
import AvailabilityEditor, { type TimeSlot } from '../components/AvailabilityEditor'
import SkillPicker, { type SkillChoice } from '../components/SkillPicker'
import { Check, Circle } from 'lucide-react'
import { Alert, Badge, Button, Card, Checkbox, Field, Input, Select, Textarea } from '../components/ui'
import { usePageTitle } from '../lib/usePageTitle'
import { useConfirm } from '../lib/confirm'
import { errorMessage, fieldErrors } from '../lib/errors'
import ExternalLink from '../components/ExternalLink'

export default function ProfileEdit() {
  usePageTitle('Profil dan skill')
  const { user } = useAuth()
  const location = useLocation()
  const welcome = (location.state as { welcome?: boolean } | null)?.welcome

  if (!user) return null

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_296px]">
      <div className="flex min-w-0 flex-col gap-6">
        <div>
          <h1 className="text-heading-lg font-bold text-ink">Profil dan skill</h1>
          <p className="mt-1 text-body text-ink-muted">Profil yang lengkap membantu creator menilai kecocokan Anda.</p>
        </div>
        {welcome && <Alert tone="success">Akun berhasil dibuat. Lengkapi profil minimum agar dapat membuat dan melamar campaign.</Alert>}
        <BasicInfoForm />
        <SkillsSection />
        <AvailabilitySection />
        <PortfolioSection />
      </div>
      <aside className="lg:sticky lg:top-[88px]" aria-label="Kelengkapan profil">
        <CompletenessCard me={user} />
      </aside>
    </div>
  )
}

function CompletenessCard({ me }: { me: Me }) {
  const c = me.completeness
  return (
    <Card tone="quiet">
      <p className="text-label font-semibold text-ink">Kelengkapan profil</p>
      <p className="mt-1 text-[32px] font-bold leading-none tabular-nums text-primary">{c.percentage}%</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-line" role="meter" aria-label="Kelengkapan profil" aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.percentage}>
        <div className="h-full rounded-pill bg-primary transition-[width] duration-200" style={{ width: `${c.percentage}%` }} />
      </div>
      <ul className="mt-4 space-y-1.5 text-body-sm">
        {c.items.map((i) => (
          <li key={i.key} className={i.done ? 'flex items-center gap-2 text-ink' : 'flex items-center gap-2 text-ink-muted'}>
            {i.done ? <Check size={15} className="text-success" aria-hidden="true" /> : <Circle size={15} aria-hidden="true" />}
            {i.label}
            <span className="sr-only">{i.done ? '(sudah)' : '(belum)'}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        {c.is_minimum_complete ? (
          <Alert tone="success">Profil minimum lengkap.</Alert>
        ) : (
          <Alert tone="warning">Profil minimum: nama, prodi, angkatan, minimal satu skill, dan satu slot availability.</Alert>
        )}
      </div>
      <Link to={`/users/${me.user_id}`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline-offset-2 hover:underline">
        Lihat profil publik
      </Link>
    </Card>
  )
}

function BasicInfoForm() {
  const { user, setUser } = useAuth()
  const me = user!
  const [form, setForm] = useState({
    full_name: me.full_name,
    study_program: me.study_program ?? '',
    cohort_year: me.cohort_year?.toString() ?? '',
    domicile: me.domicile ?? '',
    interest_category: me.interest_category ?? '',
    bio: me.bio ?? '',
    preferred_mode: me.preferred_mode ?? '',
    goal: me.goal ?? '',
    open_to_collaborate: me.open_to_collaborate,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [saved, setSaved] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setSaved(false)
    setForm({ ...form, [k]: e.target.value })
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const updated = await api<Me>('/me/profile', {
        method: 'PATCH',
        body: {
          ...form,
          cohort_year: form.cohort_year ? Number(form.cohort_year) : null,
          preferred_mode: form.preferred_mode || null,
          goal: form.goal || null,
        },
      })
      setUser(updated)
      setSaved(true)
    } catch (err) {
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  const errs = fieldErrors(error)

  return (
    <Card>
      <h2 className="text-heading-sm font-semibold text-ink">Data dasar</h2>
      <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Nama lengkap *" error={errs.full_name}>
          <Input value={form.full_name} onChange={set('full_name')} invalid={!!errs.full_name} />
        </Field>
        <Field label="Email kampus">
          <Input value={me.email} disabled />
        </Field>
        <Field label="Program studi *" error={errs.study_program}>
          <Input value={form.study_program} onChange={set('study_program')} placeholder="Teknik Informatika" />
        </Field>
        <Field label="Angkatan *" error={errs.cohort_year}>
          <Input type="number" inputMode="numeric" value={form.cohort_year} onChange={set('cohort_year')} placeholder="2024" invalid={!!errs.cohort_year} />
        </Field>
        <Field label="Domisili umum" error={errs.domicile} hint="Kota saja, mis. Surabaya">
          <Input value={form.domicile} onChange={set('domicile')} />
        </Field>
        <Field label="Kategori minat" error={errs.interest_category}>
          <Input value={form.interest_category} onChange={set('interest_category')} placeholder="Product Design" />
        </Field>
        <Field label="Mode kolaborasi" error={errs.preferred_mode}>
          <Select value={form.preferred_mode} onChange={set('preferred_mode')}>
            <option value="">Pilih mode</option>
            {MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </Field>
        <Field label="Tujuan utama" error={errs.goal}>
          <Select value={form.goal} onChange={set('goal')}>
            <option value="">Pilih tujuan</option>
            {GOALS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Bio" error={errs.bio}>
            <Textarea rows={3} value={form.bio} onChange={set('bio')} maxLength={1000} />
          </Field>
        </div>
        <Checkbox
          className="sm:col-span-2"
          label="Terbuka untuk berkolaborasi"
          description="Ditampilkan di profil publik agar creator tahu Anda sedang mencari tim."
          checked={form.open_to_collaborate}
          onChange={(v) => setForm({ ...form, open_to_collaborate: v })}
        />
        <div className="flex items-center gap-3 sm:col-span-2">
          <Button type="submit" loading={saving}>
            Simpan data dasar
          </Button>
          {saved && <span role="status" className="text-body-sm font-semibold text-success">Tersimpan.</span>}
          {error != null && Object.keys(errs).length === 0 && <span role="alert" className="text-body-sm font-semibold text-danger">{errorMessage(error)}</span>}
        </div>
      </form>
    </Card>
  )
}

function SkillsSection() {
  const { user, setUser } = useAuth()
  const me = user!
  const { data: catalog, error: catalogError, reload: reloadCatalog } = useApi<Skill[]>('/skills')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function call(fn: () => Promise<Me>) {
    setBusy(true)
    setError(null)
    try {
      setUser(await fn())
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const add = (choice: SkillChoice, level: Proficiency) =>
    call(() => api<Me>('/me/skills', { method: 'POST', body: { ...choice, proficiency_level: level } })).then(() => {
      if ('skill_name' in choice) reloadCatalog()
    })

  return (
    <Card>
      <h2 className="text-heading-sm font-semibold text-ink">Skill dan tingkat kemahiran *</h2>
      <p className="mt-1 text-body-sm text-ink-muted">Pilih dari saran atau ketik skill Anda sendiri.</p>
      {error && (
        <div className="mt-3">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      {me.skills.length === 0 ? (
        <p className="mt-3 text-body-sm text-ink-muted">Belum ada skill. Tambahkan minimal satu skill.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {me.skills.map((s) => (
            <li key={s.skill_id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="text-body font-semibold text-ink">
                {s.skill_name}
                {s.category === 'Lainnya' && <Badge className="ml-2 border border-line bg-canvas text-ink-muted">custom</Badge>}
              </span>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-caption font-semibold text-ink-muted">
                  Tingkat
                <Select
                  className="w-36"
                  value={s.proficiency_level}
                  disabled={busy}
                  onChange={(e) => call(() => api<Me>('/me/skills', { method: 'POST', body: { skill_id: s.skill_id, proficiency_level: e.target.value } }))}
                >
                  {PROFICIENCIES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </Select>
                </label>
                <Button variant="ghost" size="sm" aria-label={`Hapus skill ${s.skill_name}`} disabled={busy} onClick={() => call(() => api<Me>(`/me/skills/${s.skill_id}`, { method: 'DELETE' }))}>
                  Hapus
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4">
        <SkillPicker catalog={catalog ?? []} catalogError={catalogError} onRetryCatalog={reloadCatalog} excludeIds={me.skills.map((s) => s.skill_id)} busy={busy} onAdd={add} />
      </div>
    </Card>
  )
}

function AvailabilitySection() {
  const { user, setUser } = useAuth()
  const me = user!
  const [slots, setSlots] = useState<TimeSlot[]>(me.availability)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [saved, setSaved] = useState(false)

  async function save() {
    setSaving(true)
    setError(null)
    try {
      const updated = await api<Me>('/me/availability', {
        method: 'PATCH',
        body: { slots: slots.map(({ day_of_week, start_time, end_time }) => ({ day_of_week, start_time, end_time })) },
      })
      setUser(updated)
      setSlots(updated.availability)
      setSaved(true)
    } catch (err) {
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  const errs = fieldErrors(error)

  return (
    <Card>
      <h2 className="text-heading-sm font-semibold text-ink">Availability mingguan *</h2>
      <p className="mt-1 text-body-sm text-ink-muted">
        Centang hari Anda tersedia, lalu atur jamnya. Profil publik hanya menampilkan hari dan bagian hari (pagi/siang/sore/malam), bukan jam persis.
      </p>
      <div className="mt-3">
        <AvailabilityEditor
          value={slots}
          errors={errs}
          onChange={(s) => {
            setSaved(false)
            setSlots(s)
          }}
        />
      </div>
      {errs.slots && <p role="alert" className="mt-2 text-body-sm font-semibold text-danger">{errs.slots}</p>}
      {error != null && Object.keys(errs).length === 0 && <p role="alert" className="mt-2 text-body-sm font-semibold text-danger">{errorMessage(error)}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button onClick={save} loading={saving}>
          Simpan availability
        </Button>
        {saved && <span role="status" className="text-body-sm font-semibold text-success">Tersimpan.</span>}
      </div>
    </Card>
  )
}

function PortfolioSection() {
  const { user, setUser } = useAuth()
  const me = user!
  const empty = { title: '', description: '', project_url: '', project_date: '' }
  const confirm = useConfirm()
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value })

  async function add(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      setUser(
        await api<Me>('/me/portfolios', {
          method: 'POST',
          body: { ...form, project_url: form.project_url || null, project_date: form.project_date || null, description: form.description || null },
        }),
      )
      setForm(empty)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: number) {
    if (!(await confirm({ title: 'Hapus portofolio ini?', action: 'Hapus portofolio', danger: true }))) return
    setBusy(true)
    try {
      setUser(await api<Me>(`/me/portfolios/${id}`, { method: 'DELETE' }))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const errs = fieldErrors(error)

  return (
    <Card>
      <h2 className="text-heading-sm font-semibold text-ink">Portofolio (bukti kemampuan)</h2>
      <p className="mt-1 text-body-sm text-ink-muted">Opsional, tetapi meningkatkan kelengkapan profil. Contoh: GitHub, Behance, Figma, Google Drive.</p>
      {me.portfolios.length > 0 && (
        <ul className="mt-3 divide-y divide-line">
          {me.portfolios.map((p) => (
            <li key={p.portfolio_id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{p.title}</p>
                {p.description && <p className="text-body-sm text-ink-muted">{p.description}</p>}
                <div className="mt-1 flex flex-wrap items-center gap-2 text-caption">
                  {p.project_url && <ExternalLink href={p.project_url} />}
                  {p.project_date && <Badge>{p.project_date}</Badge>}
                </div>
              </div>
              <Button variant="ghost" size="sm" aria-label={`Hapus portofolio ${p.title}`} disabled={busy} onClick={() => remove(p.portfolio_id)}>
                Hapus
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-2" noValidate>
        <Field label="Judul" error={errs.title}>
          <Input value={form.title} onChange={set('title')} invalid={!!errs.title} />
        </Field>
        <Field label="Tanggal proyek" error={errs.project_date}>
          <Input type="date" value={form.project_date} onChange={set('project_date')} invalid={!!errs.project_date} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="URL proyek" error={errs.project_url}>
            <Input type="url" placeholder="https://github.com/..." value={form.project_url} onChange={set('project_url')} invalid={!!errs.project_url} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Deskripsi" error={errs.description}>
            <Textarea rows={2} value={form.description} onChange={set('description')} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" variant="secondary" loading={busy} disabled={!form.title}>
            Tambah portofolio
          </Button>
        </div>
      </form>
    </Card>
  )
}
