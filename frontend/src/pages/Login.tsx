import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Alert, Button, Card, Field, Input } from '../components/ui'
import { usePageTitle } from '../lib/usePageTitle'
import { errorMessage, fieldErrors } from '../lib/errors'

const DEMO_ACCOUNTS = [
  { label: 'Applicant (Nadia, UI/UX)', email: 'nadia@student.pens.ac.id' },
  { label: 'Creator (Raka, Backend)', email: 'raka@student.pens.ac.id' },
]

export default function Login() {
  usePageTitle('Masuk')
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<unknown>(null)

  // Hanya untuk pengguna yang sudah login sebelum membuka halaman ini. Selama submit berjalan,
  // tujuan setelah login/register (mis. onboarding profil) ditentukan oleh submit().
  if (user && !submitting) return <Navigate to={from ?? '/campaigns'} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const me = await login(email, password)
      navigate(me.completeness.is_minimum_complete ? (from ?? '/campaigns') : '/profile/edit', { replace: true })
    } catch (err) {
      setError(err)
      // Hanya direset saat gagal: saat berhasil, reset akan merender ulang halaman ini sebelum
      // navigasi (transition) selesai dan memicu redirect ke /campaigns.
      setSubmitting(false)
    }
  }

  const errs = fieldErrors(error)

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <h1 className="text-heading-md font-bold text-ink">Masuk</h1>
        <p className="mt-1 text-body-sm text-ink-muted">Gunakan email kampus Anda.</p>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {error != null && !errs.email && !errs.password && <Alert tone="error">{errorMessage(error)}</Alert>}
          <Field label="Email kampus" error={errs.email}>
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!errs.email} required />
          </Field>
          <Field label="Kata sandi" error={errs.password}>
            <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!errs.password} required />
          </Field>
          <Button type="submit" loading={submitting} className="w-full">
            Masuk
          </Button>
        </form>

        <p className="mt-4 text-center text-body-sm text-ink-muted">
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-primary underline-offset-2 hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
            Daftar
          </Link>
        </p>
      </Card>

      <Card tone="quiet" className="mt-4">
        <p className="text-label font-semibold text-ink">Akun demo (kata sandi: password)</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          {DEMO_ACCOUNTS.map((a) => (
            <Button
              key={a.email}
              variant="secondary"
              className="flex-1"
              type="button"
              onClick={() => {
                setEmail(a.email)
                setPassword('password')
              }}
            >
              {a.label}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  )
}
