import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { CAMPAIGN_TYPES, MODES, PROFICIENCIES, toLocalInput } from '../lib/constants'
import { errorMessage, fieldErrors } from '../lib/errors'
import { useApi } from '../lib/useApi'
import type { CampaignDetail, CampaignType, Mode, Proficiency, Skill } from '../types'
import AvailabilityEditor, { type TimeSlot } from '../components/AvailabilityEditor'
import SkillPicker, { type SkillChoice } from '../components/SkillPicker'
import { Plus } from 'lucide-react'
import { Alert, Button, Card, Checkbox, Field, Input, Loading, PageError, Select, Textarea } from '../components/ui'
import { buttonClass } from '../lib/style'
import { usePageTitle } from '../lib/usePageTitle'

interface SkillDraft {
  key: string
  skill_id?: number
  skill_name: string
  minimum_proficiency: Proficiency
  is_required: boolean
}

interface RoleDraft {
  key: string
  role_id?: number
  role_name: string
  slots_needed: string
  requirements: string
  screening_question: string
  strict_required_skills: boolean
  skills: SkillDraft[]
  locked?: boolean
}

let seq = 0
const newKey = () => `k${++seq}`

const emptyRole = (): RoleDraft => ({
  key: newKey(),
  role_name: '',
  slots_needed: '1',
  requirements: '',
  screening_question: '',
  strict_required_skills: false,
  skills: [],
})

/** Route /campaigns/new dan /campaigns/:id/edit */
export default function CampaignForm() {
  const { id } = useParams()
  const { data, error, reload } = useApi<CampaignDetail>(id ? `/campaigns/${id}` : null)
  usePageTitle(id ? 'Edit campaign' : 'Buat campaign')

  if (!id) return <CampaignFormBody />
  if (error) return <PageError error={error} onRetry={reload} />
  if (!data) return <Loading />
  if (!data.is_owner) return <PageError error={new Error('Hanya creator campaign yang dapat mengedit campaign ini.')} />
  return <CampaignFormBody initial={data} />
}

function CampaignFormBody({ initial }: { initial?: CampaignDetail }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: catalog, error: catalogError, reload: reloadCatalog } = useApi<Skill[]>('/skills')
  const isEdit = !!initial

  const [form, setForm] = useState({
    title: initial?.title ?? '',
    type: (initial?.type ?? 'Competition') as CampaignType,
    description: initial?.description ?? '',
    expected_output: initial?.expected_output ?? '',
    registration_deadline: initial ? toLocalInput(initial.registration_deadline) : '',
    collaboration_start: initial?.collaboration_start ?? '',
    collaboration_end: initial?.collaboration_end ?? '',
    mode: (initial?.mode ?? 'Hybrid') as Mode,
    location: initial?.location ?? '',
    commitment_hours_per_week: initial?.commitment_hours_per_week?.toString() ?? '',
  })
  const [slots, setSlots] = useState<TimeSlot[]>(initial?.meeting_slots.map(({ day_of_week, start_time, end_time }) => ({ day_of_week, start_time, end_time })) ?? [])
  const [roles, setRoles] = useState<RoleDraft[]>(
    initial?.roles.map((r) => ({
      key: newKey(),
      role_id: r.role_id,
      role_name: r.role_name,
      slots_needed: String(r.slots_needed),
      requirements: r.requirements ?? '',
      screening_question: r.screening_question ?? '',
      strict_required_skills: r.strict_required_skills,
      skills: r.skills.map((s) => ({ key: newKey(), ...s })),
      locked: r.accepted_count > 0 || (r.active_applications_count ?? 0) > 0,
    })) ?? [emptyRole()],
  )
  const [submitting, setSubmitting] = useState<'draft' | 'publish' | null>(null)
  const [error, setError] = useState<unknown>(null)

  const errs = fieldErrors(error)
  const profileIncomplete = user ? !user.completeness.is_minimum_complete : false

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value })
  const updateRole = (key: string, patch: Partial<RoleDraft>) => setRoles((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  function payload() {
    return {
      ...form,
      registration_deadline: form.registration_deadline ? new Date(form.registration_deadline).toISOString() : '',
      collaboration_start: form.collaboration_start || null,
      collaboration_end: form.collaboration_end || null,
      expected_output: form.expected_output || null,
      location: form.location || null,
      commitment_hours_per_week: form.commitment_hours_per_week ? Number(form.commitment_hours_per_week) : null,
      meeting_slots: slots,
      roles: roles.map((r) => ({
        role_id: r.role_id,
        role_name: r.role_name,
        slots_needed: Number(r.slots_needed),
        requirements: r.requirements || null,
        screening_question: r.screening_question || null,
        strict_required_skills: r.strict_required_skills,
        skills: r.skills.map((s) => ({
          ...(s.skill_id ? { skill_id: s.skill_id } : { skill_name: s.skill_name }),
          minimum_proficiency: s.minimum_proficiency,
          is_required: s.is_required,
        })),
      })),
    }
  }

  async function submit(e: FormEvent, mode: 'draft' | 'publish') {
    e.preventDefault()
    setSubmitting(mode)
    setError(null)
    try {
      const saved = isEdit
        ? await api<CampaignDetail>(`/campaigns/${initial!.campaign_id}`, { method: 'PATCH', body: payload() })
        : await api<CampaignDetail>('/campaigns', { method: 'POST', body: payload() })
      reloadCatalog()
      if (mode === 'publish') {
        try {
          await api(`/campaigns/${saved.campaign_id}/publish`, { method: 'POST' })
        } catch {
          // Tetap tersimpan sebagai Draft; halaman detail menampilkan tombol publikasi dan alasannya.
        }
      }
      navigate(`/campaigns/${saved.campaign_id}`)
    } catch (err) {
      setError(err)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(null)
    }
  }

  const generalErrors = [errs.profile, errs.roles, errs.meeting_slots, errs.status].filter(Boolean)

  return (
    <form onSubmit={(e) => submit(e, 'draft')} noValidate className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-heading-lg font-bold text-ink">{isEdit ? 'Edit campaign' : 'Buat campaign'}</h1>
        <p className="mt-1 text-body text-ink-muted">
          {isEdit ? 'Perubahan langsung berlaku untuk campaign ini.' : 'Campaign disimpan sebagai Draft dan baru muncul di halaman Jelajahi setelah dipublikasikan.'}
        </p>
      </div>

      {profileIncomplete && (
        <Alert tone="warning">
          Profil minimum Anda belum lengkap.{' '}
          <Link to="/profile/edit" className="font-medium underline">
            Lengkapi profil
          </Link>{' '}
          sebelum membuat campaign.
        </Alert>
      )}
      {error != null && (
        <Alert tone="error">
          {generalErrors.length > 0 ? generalErrors.join(' ') : Object.keys(errs).length > 0 ? 'Periksa kembali isian yang ditandai.' : errorMessage(error)}
        </Alert>
      )}

      <Card>
        <h2 className="text-heading-sm font-semibold text-ink">Informasi utama</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Judul *" error={errs.title}>
              <Input value={form.title} onChange={set('title')} maxLength={150} invalid={!!errs.title} placeholder="Tim Hackathon Smart Campus" />
            </Field>
          </div>
          <Field label="Tipe *" error={errs.type}>
            <Select value={form.type} onChange={set('type')}>
              {CAMPAIGN_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Deadline pendaftaran *" error={errs.registration_deadline}>
            <Input type="datetime-local" value={form.registration_deadline} onChange={set('registration_deadline')} invalid={!!errs.registration_deadline} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Deskripsi *" error={errs.description}>
              <Textarea rows={4} value={form.description} onChange={set('description')} invalid={!!errs.description} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Target / output" error={errs.expected_output} hint="Apa yang ingin dihasilkan tim, mis. prototype dan proposal.">
              <Textarea rows={2} value={form.expected_output} onChange={set('expected_output')} />
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-heading-sm font-semibold text-ink">Kolaborasi</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Mulai kolaborasi" error={errs.collaboration_start}>
            <Input type="date" value={form.collaboration_start} onChange={set('collaboration_start')} />
          </Field>
          <Field label="Selesai kolaborasi" error={errs.collaboration_end}>
            <Input type="date" value={form.collaboration_end} onChange={set('collaboration_end')} invalid={!!errs.collaboration_end} />
          </Field>
          <Field label="Mode *" error={errs.mode}>
            <Select value={form.mode} onChange={set('mode')}>
              {MODES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Select>
          </Field>
          <Field label="Lokasi umum" error={errs.location} hint="Kota atau kampus, kosongkan bila online.">
            <Input value={form.location} onChange={set('location')} />
          </Field>
          <Field label="Komitmen (jam per minggu)" error={errs.commitment_hours_per_week}>
            <Input type="number" min={0.5} step={0.5} value={form.commitment_hours_per_week} onChange={set('commitment_hours_per_week')} invalid={!!errs.commitment_hours_per_week} />
          </Field>
        </div>
        <h3 className="mt-6 text-label font-semibold text-ink">Jadwal pertemuan rutin</h3>
        <p className="mb-2 mt-0.5 text-body-sm text-ink-muted">Dipakai untuk menghitung kecocokan jadwal pelamar. Kosongkan bila jadwal fleksibel.</p>
        <AvailabilityEditor value={slots} onChange={setSlots} errors={errs} errorPrefix="meeting_slots" defaultRange={['19:00', '21:00']} />
      </Card>

      <section className="flex flex-col gap-4" aria-labelledby="roles-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="roles-title" className="text-heading-md font-bold text-ink">
            Role ({roles.length})
          </h2>
          <Button type="button" variant="secondary" onClick={() => setRoles([...roles, emptyRole()])} disabled={roles.length >= 10}>
            <Plus size={16} aria-hidden="true" />
            Tambah role
          </Button>
        </div>
        {roles.map((r, i) => (
          <RoleEditor
            key={r.key}
            index={i}
            role={r}
            catalog={catalog ?? []}
            catalogError={catalogError}
            onRetryCatalog={reloadCatalog}
            errs={errs}
            canRemove={roles.length > 1 && !r.locked}
            onChange={(patch) => updateRole(r.key, patch)}
            onRemove={() => setRoles(roles.filter((x) => x.key !== r.key))}
          />
        ))}
      </section>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap justify-end gap-3 border-t border-line bg-canvas px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <Link to={isEdit ? `/campaigns/${initial!.campaign_id}` : '/me/campaigns'} className={buttonClass('ghost')}>
          Batal
        </Link>
        {isEdit ? (
          <Button type="submit" loading={submitting === 'draft'}>
            Simpan perubahan
          </Button>
        ) : (
          <>
            <Button type="submit" variant="secondary" loading={submitting === 'draft'} disabled={profileIncomplete || submitting !== null}>
              Simpan sebagai draft
            </Button>
            <Button type="button" loading={submitting === 'publish'} disabled={profileIncomplete || submitting !== null} onClick={(e) => submit(e, 'publish')}>
              Simpan dan publikasikan
            </Button>
          </>
        )}
      </div>
    </form>
  )
}

interface RoleEditorProps {
  index: number
  role: RoleDraft
  catalog: Skill[]
  catalogError: unknown
  onRetryCatalog: () => void
  errs: Record<string, string>
  canRemove: boolean
  onChange: (patch: Partial<RoleDraft>) => void
  onRemove: () => void
}

function RoleEditor({ index: i, role: r, catalog, catalogError, onRetryCatalog, errs, canRemove, onChange, onRemove }: RoleEditorProps) {
  const p = `roles.${i}`
  const updateSkill = (key: string, patch: Partial<SkillDraft>) => onChange({ skills: r.skills.map((s) => (s.key === key ? { ...s, ...patch } : s)) })

  const addSkill = (choice: SkillChoice, level: Proficiency) => {
    const name = 'skill_id' in choice ? (catalog.find((s) => s.skill_id === choice.skill_id)?.skill_name ?? '') : choice.skill_name
    const existing = r.skills.find((s) => s.skill_name.toLowerCase() === name.toLowerCase())
    if (existing) return updateSkill(existing.key, { minimum_proficiency: level })
    onChange({ skills: [...r.skills, { key: newKey(), skill_id: 'skill_id' in choice ? choice.skill_id : undefined, skill_name: name, minimum_proficiency: level, is_required: true }] })
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-heading-sm font-semibold text-ink">Role {i + 1}</h3>
        {canRemove ? (
          <Button variant="ghost" size="sm" onClick={onRemove}>
            Hapus role
          </Button>
        ) : (
          r.locked && <span className="text-caption text-ink-muted">Sudah ada pelamar, role tidak dapat dihapus</span>
        )}
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_8rem]">
        <Field label="Nama role *" error={errs[`${p}.role_name`]}>
          <Input value={r.role_name} onChange={(e) => onChange({ role_name: e.target.value })} maxLength={100} invalid={!!errs[`${p}.role_name`]} placeholder="UI/UX Designer" />
        </Field>
        <Field label="Kuota *" error={errs[`${p}.slots_needed`]}>
          <Input type="number" min={1} max={50} value={r.slots_needed} onChange={(e) => onChange({ slots_needed: e.target.value })} invalid={!!errs[`${p}.slots_needed`]} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Requirement" error={errs[`${p}.requirements`]}>
            <Textarea rows={2} value={r.requirements} onChange={(e) => onChange({ requirements: e.target.value })} placeholder="Tugas dan ekspektasi untuk role ini" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Pertanyaan screening" error={errs[`${p}.screening_question`]} hint="Opsional. Pelamar menjawabnya saat melamar.">
            <Input value={r.screening_question} onChange={(e) => onChange({ screening_question: e.target.value })} maxLength={500} />
          </Field>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-label font-semibold text-ink">Skill yang dibutuhkan</p>
        {r.skills.length === 0 ? (
          <p className="mt-1 text-body-sm text-ink-muted">Belum ada skill. Tambahkan agar skor kecocokan pelamar lebih akurat.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line rounded-control border border-line">
            {r.skills.map((s, j) => (
              <li key={s.key} className="px-3 py-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="min-w-0 flex-1 text-body font-semibold text-ink">{s.skill_name}</span>
                  <label className="flex items-center gap-2 text-caption font-semibold text-ink-muted">
                    Minimum
                  <Select className="w-36" value={s.minimum_proficiency} onChange={(e) => updateSkill(s.key, { minimum_proficiency: e.target.value as Proficiency })}>
                    {PROFICIENCIES.map((lv) => (
                      <option key={lv} value={lv}>
                        min. {lv}
                      </option>
                    ))}
                  </Select>
                  </label>
                  <Checkbox className="py-0" label="Wajib" checked={s.is_required} onChange={(v) => updateSkill(s.key, { is_required: v })} />
                  <Button variant="ghost" size="sm" aria-label={`Hapus skill ${s.skill_name}`} onClick={() => onChange({ skills: r.skills.filter((x) => x.key !== s.key) })}>
                    Hapus
                  </Button>
                </div>
                {errs[`${p}.skills.${j}.skill_name`] && <p className="mt-1 text-caption font-medium text-danger">{errs[`${p}.skills.${j}.skill_name`]}</p>}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3">
          <SkillPicker
            catalog={catalog}
            catalogError={catalogError}
            onRetryCatalog={onRetryCatalog}
            levelLabel="Minimum"
            excludeIds={r.skills.flatMap((s) => (s.skill_id ? [s.skill_id] : []))}
            submitLabel="Tambah skill"
            onAdd={addSkill}
          />
        </div>
        <Checkbox
          className="mt-2"
          label="Skill wajib harus terpenuhi"
          description="Bila dicentang, pelamar tanpa semua skill wajib tidak direkomendasikan untuk role ini."
          checked={r.strict_required_skills}
          onChange={(v) => onChange({ strict_required_skills: v })}
        />
      </div>
    </Card>
  )
}
