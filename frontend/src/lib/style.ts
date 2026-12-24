export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
export type ButtonSize = 'md' | 'sm'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border border-control bg-surface text-ink hover:border-ink-muted hover:bg-muted',
  danger: 'bg-danger text-on-primary hover:opacity-90',
  ghost: 'text-ink hover:bg-muted',
}

const sizes: Record<ButtonSize, string> = {
  // 44px: target sentuh minimum (R-03).
  md: 'min-h-11 px-4 text-body',
  // Untuk aksi baris di desktop; tetap 44px pada perangkat sentuh.
  sm: 'min-h-9 px-3 text-body-sm pointer-coarse:min-h-11',
}

/** Kelas tombol, dipakai oleh <Button> dan juga <Link> yang tampil sebagai tombol. */
export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string) =>
  cx(
    'inline-flex max-w-full select-none items-center justify-center gap-2 whitespace-nowrap rounded-control font-semibold transition-colors',
    'active:translate-y-px disabled:translate-y-0 disabled:opacity-50',
    variants[variant],
    sizes[size],
    extra,
  )

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}
