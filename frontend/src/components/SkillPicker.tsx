import { useId, useState, type KeyboardEvent } from 'react'
import { PROFICIENCIES } from '../lib/constants'
import type { Proficiency, Skill } from '../types'
import { Alert, Button, Field, Input, Select } from './ui'

export type SkillChoice = { skill_id: number } | { skill_name: string }

interface Props {
  catalog: Skill[]
  /** Gagal memuat katalog: saran tidak tersedia, tetapi skill tetap bisa diketik manual. */
  catalogError?: unknown
  onRetryCatalog?: () => void
  /** skill_id yang sudah dipilih (disembunyikan dari saran). */
  excludeIds?: number[]
  busy?: boolean
  submitLabel?: string
  levelLabel?: string
  onAdd: (choice: SkillChoice, level: Proficiency) => Promise<void> | void
}

/**
 * Ketik nama skill: saran dari katalog muncul otomatis.
 * Nama yang cocok (tidak peka huruf besar/kecil) memakai skill katalog, selain itu menjadi skill custom baru.
 */
export default function SkillPicker({
  catalog,
  catalogError,
  onRetryCatalog,
  excludeIds = [],
  busy,
  submitLabel = 'Tambah',
  levelLabel = 'Tingkat kemahiran',
  onAdd,
}: Props) {
  const listId = useId()
  const [name, setName] = useState('')
  const [level, setLevel] = useState<Proficiency>('Intermediate')

  const trimmed = name.trim().replace(/\s+/g, ' ')
  const match = catalog.find((s) => s.skill_name.toLowerCase() === trimmed.toLowerCase())
  const alreadyChosen = match ? excludeIds.includes(match.skill_id) : false
  const suggestions = catalog.filter((s) => !excludeIds.includes(s.skill_id))

  async function submit() {
    if (trimmed.length < 2) return
    await onAdd(match ? { skill_id: match.skill_id } : { skill_name: trimmed }, level)
    setName('')
  }

  // Bukan <form>: komponen ini juga dipakai di dalam form campaign (form bersarang tidak valid).
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="space-y-2">
      {catalogError != null && (
        <Alert
          tone="warning"
          action={
            onRetryCatalog && (
              <Button variant="secondary" size="sm" onClick={onRetryCatalog}>
                Muat ulang saran
              </Button>
            )
          }
        >
          Saran skill gagal dimuat. Anda tetap bisa mengetik nama skill secara manual.
        </Alert>
      )}
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-end">
        <Field label="Nama skill">
          <Input
            list={listId}
            placeholder="Ketik skill, mis. Figma atau Unity"
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </Field>
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s.skill_id} value={s.skill_name}>
              {s.category ?? ''}
            </option>
          ))}
        </datalist>
        <Field label={levelLabel}>
          <Select value={level} onChange={(e) => setLevel(e.target.value as Proficiency)}>
            {PROFICIENCIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Field>
        <Button variant="secondary" onClick={submit} disabled={trimmed.length < 2} loading={busy}>
          {submitLabel}
        </Button>
      </div>
      {trimmed.length >= 2 && (
        <p className="text-caption text-ink-muted" aria-live="polite">
          {alreadyChosen
            ? `"${match!.skill_name}" sudah ada di daftar; tingkatnya akan diperbarui.`
            : match
              ? `Memakai skill katalog "${match.skill_name}".`
              : `"${trimmed}" belum ada di katalog dan akan ditambahkan sebagai skill baru.`}
        </p>
      )}
    </div>
  )
}
