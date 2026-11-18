import { ArrowUpRight } from 'lucide-react'

/**
 * Tautan eksternal dengan peringatan (PRD 16: URL validation dan warning external link).
 * Panah ↗ sengaja dipakai hanya di sini: menandai bahwa tautan keluar dari SkillMatch dan terbuka di tab baru (R-08).
 */
export default function ExternalLink({ href, label }: { href: string; label?: string }) {
  let host = href
  try {
    host = new URL(href).hostname
  } catch {
    return null
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-flex min-h-8 items-center gap-1 rounded-control font-semibold text-primary underline-offset-2 hover:underline pointer-coarse:min-h-11"
      onClick={(e) => {
        if (!window.confirm(`Anda akan membuka tautan eksternal:\n${href}\n\nLanjutkan?`)) e.preventDefault()
      }}
    >
      {label ?? host}
      <ArrowUpRight size={14} aria-hidden="true" />
      <span className="sr-only">(tautan eksternal, terbuka di tab baru)</span>
    </a>
  )
}
