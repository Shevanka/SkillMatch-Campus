import { Plus, X } from 'lucide-react'
import { DAYS } from '../lib/constants'
import { cx } from '../lib/style'

export interface TimeSlot {
  day_of_week: number
  start_time: string
  end_time: string
}

interface Props {
  value: TimeSlot[]
  onChange: (slots: TimeSlot[]) => void
  /** Error per field dari API, kunci seperti "slots.0.end_time". */
  errors?: Record<string, string>
  /** Prefix kunci error, default "slots". */
  errorPrefix?: string
  defaultRange?: [string, string]
}

const timeClass =
  'block w-full min-w-0 min-h-11 rounded-control border border-control bg-surface px-2.5 text-body tabular-nums text-ink aria-[invalid=true]:border-danger'

const iconButton = 'grid size-11 shrink-0 place-items-center rounded-control transition-colors active:translate-y-px'

/**
 * Pilih hari lewat checkbox, lalu isi jam mulai dan jam selesai yang sejajar.
 * Satu hari dapat memiliki lebih dari satu rentang (tombol +).
 * Urutan `value` selalu dijaga berdasarkan hari agar indeks error API tetap cocok.
 */
export default function AvailabilityEditor({ value, onChange, errors = {}, errorPrefix = 'slots', defaultRange = ['09:00', '12:00'] }: Props) {
  const emit = (slots: TimeSlot[]) => onChange([...slots].sort((a, b) => a.day_of_week - b.day_of_week))

  const toggleDay = (day: number, checked: boolean) => {
    if (checked) {
      const last = value[value.length - 1]
      const [start, end] = last ? [last.start_time, last.end_time] : defaultRange
      emit([...value, { day_of_week: day, start_time: start, end_time: end }])
    } else {
      emit(value.filter((s) => s.day_of_week !== day))
    }
  }

  const update = (index: number, patch: Partial<TimeSlot>) => emit(value.map((s, i) => (i === index ? { ...s, ...patch } : s)))
  const remove = (index: number) => emit(value.filter((_, i) => i !== index))
  const addRange = (day: number) => {
    const ranges = value.filter((s) => s.day_of_week === day)
    const prevEnd = ranges[ranges.length - 1]?.end_time ?? defaultRange[1]
    const [h, m] = prevEnd.split(':').map(Number)
    const next = (hh: number) => `${String(Math.min(hh, 23)).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    emit([...value, { day_of_week: day, start_time: next(h + 1), end_time: next(h + 3) }])
  }

  const errorFor = (i: number) =>
    errors[`${errorPrefix}.${i}.end_time`] ?? errors[`${errorPrefix}.${i}.start_time`] ?? errors[`${errorPrefix}.${i}.day_of_week`]

  return (
    <div className="divide-y divide-line overflow-hidden rounded-control border border-line">
      {Object.entries(DAYS).map(([dayKey, dayName]) => {
        const day = Number(dayKey)
        const ranges = value.map((s, index) => ({ ...s, index })).filter((s) => s.day_of_week === day)
        const active = ranges.length > 0

        return (
          <div key={day} className={cx('grid gap-x-3 px-3 py-1.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]', active ? 'bg-surface' : 'bg-canvas')}>
            <label className="flex min-h-11 items-center gap-2.5 text-body font-semibold text-ink">
              <input type="checkbox" className="size-[18px]" checked={active} onChange={(e) => toggleDay(day, e.target.checked)} />
              {dayName}
            </label>

            {!active ? (
              <span className="hidden items-center text-body-sm text-ink-muted sm:flex">Tidak tersedia</span>
            ) : (
              <div className="space-y-2 pb-2 sm:py-1.5">
                {ranges.map((r, n) => {
                  const err = errorFor(r.index)
                  return (
                    <div key={r.index}>
                      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.75rem] items-end gap-2">
                        <label className="block min-w-0">
                          <span className="mb-1 block text-caption font-medium text-ink-muted">Mulai</span>
                          <input
                            type="time"
                            className={timeClass}
                            value={r.start_time}
                            aria-invalid={!!err || undefined}
                            onChange={(e) => update(r.index, { start_time: e.target.value })}
                          />
                        </label>
                        <label className="block min-w-0">
                          <span className="mb-1 block text-caption font-medium text-ink-muted">Selesai</span>
                          <input
                            type="time"
                            className={timeClass}
                            value={r.end_time}
                            aria-invalid={!!err || undefined}
                            onChange={(e) => update(r.index, { end_time: e.target.value })}
                          />
                        </label>
                        {n === 0 ? (
                          <button
                            type="button"
                            title="Tambah rentang waktu di hari ini"
                            aria-label={`Tambah rentang waktu ${dayName}`}
                            className={cx(iconButton, 'border border-line text-primary hover:bg-primary-soft')}
                            onClick={() => addRange(day)}
                          >
                            <Plus size={18} aria-hidden="true" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            title="Hapus rentang ini"
                            aria-label={`Hapus rentang ${dayName} ${r.start_time} sampai ${r.end_time}`}
                            className={cx(iconButton, 'border border-line text-ink-muted hover:bg-danger-soft hover:text-danger')}
                            onClick={() => remove(r.index)}
                          >
                            <X size={18} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      {err && <p className="mt-1 text-caption font-medium text-danger">{err}</p>}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
