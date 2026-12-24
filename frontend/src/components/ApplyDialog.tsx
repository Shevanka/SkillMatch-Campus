import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { api } from '../api/client'
import { errorMessage, fieldErrors } from '../lib/errors'
import type { CampaignRole, MatchResult, MyApplication } from '../types'
import { ReasonList, Score } from './MatchBreakdown'
import { Alert, Button, Field, Textarea } from './ui'

interface Props {
  role: CampaignRole
  campaignTitle: string
  match: MatchResult
  onClose: () => void
  onApplied: (application: MyApplication) => void
}

const MIN = 20
const MAX = 500

/** Form lamar dalam <dialog> modal: Escape dan tombol tutup membatalkan. */
export default function ApplyDialog({ role, campaignTitle, match, onClose, onApplied }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [cover, setCover] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  // Tanpa cleanup close(): event "close" akan memanggil onClose dan langsung melepas dialog
  // (terjadi pada mount ganda StrictMode). Dialog hilang sendiri saat komponen di-unmount.
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const created = await api<MyApplication>(`/roles/${role.role_id}/applications`, {
        method: 'POST',
        body: { cover_letter: cover.trim(), screening_answer: role.screening_question ? answer.trim() : null },
      })
      onApplied(created)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const errs = fieldErrors(error)
  const length = cover.trim().length

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="apply-title"
      className="m-auto w-[min(560px,calc(100vw-2rem))] max-h-[calc(100svh-2rem)] rounded-card border border-line bg-surface p-0 text-ink backdrop:bg-ink/40"
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4 p-5">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 id="apply-title" className="text-heading-md font-bold text-ink">
              Lamar {role.role_name}
            </h2>
            <p className="mt-0.5 text-body-sm text-ink-muted">{campaignTitle}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup form lamaran" className="grid size-11 shrink-0 place-items-center rounded-control border border-line hover:bg-muted active:translate-y-px">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-3 rounded-control bg-muted p-4 sm:flex-row sm:items-start sm:gap-5">
          <Score score={match.score} size="lg" />
          <div className="min-w-0">
            <p className="mb-1 text-label font-semibold text-ink">Skor ini ikut tersimpan bersama lamaran</p>
            <ReasonList reasons={match.reasons} limit={3} />
          </div>
        </div>

        {errs.application && <Alert tone="error">{errs.application}</Alert>}
        {error != null && Object.keys(errs).length === 0 && <Alert tone="error">{errorMessage(error)}</Alert>}

        <Field label="Motivasi *" error={errs.cover_letter} hint={`${length}/${MAX} karakter, minimal ${MIN}.`}>
          <Textarea
            rows={5}
            maxLength={MAX}
            value={cover}
            onChange={(e) => setCover(e.target.value)}
            invalid={!!errs.cover_letter}
            placeholder="Ceritakan pengalaman yang relevan dan kenapa Anda cocok untuk role ini."
          />
        </Field>

        {role.screening_question && (
          <Field label={`${role.screening_question} *`} error={errs.screening_answer}>
            <Textarea rows={3} maxLength={2000} value={answer} onChange={(e) => setAnswer(e.target.value)} invalid={!!errs.screening_answer} />
          </Field>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={busy} disabled={length < MIN || (!!role.screening_question && answer.trim() === '')}>
            Kirim lamaran
          </Button>
        </div>
      </form>
    </dialog>
  )
}
