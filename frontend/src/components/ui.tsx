import { cloneElement, isValidElement, useId } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'

import { buttonClass, cx, type ButtonSize, type ButtonVariant } from '../lib/style'

type Variant = ButtonVariant
type Size = ButtonSize

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <Spinner small />}
      {children}
    </button>
  )
}

export function Spinner({ small }: { small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx('inline-block shrink-0 animate-spin rounded-pill border-2 border-current border-t-transparent', small ? 'size-4' : 'size-5')}
    />
  )
}

export function Loading({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-ink-muted">
      <Spinner /> {label}
    </div>
  )
}

const inputClass =
  'block w-full min-h-11 rounded-control border border-control bg-surface px-3 py-2 text-body text-ink disabled:bg-muted disabled:text-ink-muted aria-[invalid=true]:border-danger'

interface FieldProps {
  label: string
  error?: string
  hint?: string
  children: ReactNode
  className?: string
}

/**
 * Label terlihat yang membungkus kontrolnya (R-39). Hint dan error berada di luar label
 * agar tidak ikut menjadi nama field, lalu dihubungkan lewat aria-describedby.
 */
export function Field({ label, error, hint, children, className }: FieldProps) {
  const id = useId()
  const note = error ?? hint
  const control = note && isValidElement<{ 'aria-describedby'?: string }>(children) ? cloneElement(children, { 'aria-describedby': `${id}-note` }) : children

  return (
    <div className={cx('block', className)}>
      <label className="block">
        <span className="mb-1.5 block text-label font-semibold text-ink">{label}</span>
        {control}
      </label>
      {note && (
        <span id={`${id}-note`} className={cx('mt-1 block text-caption', error ? 'font-medium text-danger' : 'text-ink-muted')}>
          {note}
        </span>
      )}
    </div>
  )
}

export function Input({ invalid, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input aria-invalid={invalid || undefined} className={cx(inputClass, className)} {...props} />
}

export function Textarea({ invalid, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea aria-invalid={invalid || undefined} className={cx(inputClass, className)} {...props} />
}

export function Select({ invalid, className, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return <select aria-invalid={invalid || undefined} className={cx(inputClass, 'pr-8', className)} {...props} />
}

/** Checkbox dengan label; seluruh baris menjadi target sentuh 44px. */
export function Checkbox({
  label,
  description,
  checked,
  onChange,
  disabled,
  className,
}: {
  label: ReactNode
  description?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}) {
  return (
    <label className={cx('flex min-h-11 items-start gap-2.5 py-2.5 text-body text-ink', className)}>
      <input type="checkbox" className="mt-0.5 size-[18px] shrink-0" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="font-medium">{label}</span>
        {description && <span className="block text-caption text-ink-muted">{description}</span>}
      </span>
    </label>
  )
}

type Tone = 'error' | 'success' | 'info' | 'warning'
const tones: Record<Tone, string> = {
  error: 'bg-danger-soft text-danger',
  success: 'bg-success-soft text-success',
  info: 'bg-muted text-ink',
  warning: 'bg-warning-soft text-warning',
}

export function Alert({ tone = 'info', children, action }: { tone?: Tone; children: ReactNode; action?: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex flex-wrap items-center gap-x-3 gap-y-2 rounded-control px-4 py-3 text-body-sm font-medium', tones[tone])}>
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  )
}

/**
 * Card tanpa bayangan: hierarki datang dari permukaan, bukan elevasi (R-12).
 * - plain: konten utama halaman (surface + garis).
 * - quiet: info pendukung (permukaan muted tanpa garis).
 */
export function Card({ className, children, tone = 'plain', as: Tag = 'div' }: { className?: string; children: ReactNode; tone?: 'plain' | 'quiet'; as?: 'div' | 'section' | 'article' | 'aside' }) {
  return (
    <Tag className={cx('rounded-card p-5', tone === 'plain' ? 'border border-line bg-surface' : 'bg-muted', className)}>
      {children}
    </Tag>
  )
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-pill px-2 py-0.5 text-caption font-semibold', className ?? 'bg-muted text-ink-muted')}>
      {children}
    </span>
  )
}

/**
 * Motif identitas: satu titik per slot role. Garis = masih kosong, penuh = sudah ada anggota diterima.
 */
export function SlotDots({ filled, total, className }: { filled: number; total: number; className?: string }) {
  const shown = Math.min(total, 12)
  return (
    <span className={cx('inline-flex items-center gap-1', className)} aria-hidden="true">
      {Array.from({ length: shown }).map((_, i) => (
        <span key={i} className={cx('size-2 rounded-pill', i < filled ? 'bg-primary' : 'border-[1.5px] border-control')} />
      ))}
      {total > shown && <span className="ml-0.5 text-caption text-ink-muted">+{total - shown}</span>}
    </span>
  )
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-card border border-dashed border-line-strong bg-surface px-5 py-8">
      <p className="text-heading-sm font-semibold text-ink">{title}</p>
      {description && <p className="max-w-prose text-body-sm text-ink-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

/** Tampilan error halaman: network, 401, 403, 404, dan lainnya. */
export function PageError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const status = error instanceof ApiError ? error.status : -1
  const message = error instanceof Error ? error.message : 'Terjadi kesalahan.'
  const title =
    status === 0 ? 'Koneksi bermasalah' : status === 403 ? 'Akses ditolak' : status === 404 ? 'Tidak ditemukan' : status === 401 ? 'Perlu masuk' : 'Terjadi kesalahan'

  return (
    <div className="mx-auto max-w-lg py-12">
      <h2 className="text-heading-md font-bold text-ink">{title}</h2>
      <p className="mt-2 text-ink-muted">{message}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {status === 401 && (
          <Link to="/login" className={buttonClass('primary')}>
            Masuk
          </Link>
        )}
        {onRetry && status !== 403 && status !== 404 && (
          <Button variant="secondary" onClick={onRetry}>
            Coba lagi
          </Button>
        )}
        <Link to="/" className={buttonClass('ghost')}>
          Ke beranda
        </Link>
      </div>
    </div>
  )
}
