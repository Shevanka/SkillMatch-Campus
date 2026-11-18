import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'
import { buttonClass } from '../lib/style'

export default function NotFound() {
  usePageTitle('Halaman tidak ditemukan')
  return (
    <div className="mx-auto max-w-lg py-16">
      <h1 className="text-heading-lg font-bold text-ink">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-ink-muted">Alamat ini tidak ada atau sudah dipindahkan.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/campaigns" className={buttonClass('primary')}>
          Cari campaign
        </Link>
        <Link to="/" className={buttonClass('ghost')}>
          Ke beranda
        </Link>
      </div>
    </div>
  )
}
