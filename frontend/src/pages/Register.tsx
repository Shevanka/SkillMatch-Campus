import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Alert, Button, Card, Field, Input } from '../components/ui'
import { errorMessage, fieldErrors } from '../lib/errors'
import { usePageTitle } from '../lib/usePageTitle'

export default function Register() {
  usePageTitle('Daftar')
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', password: '', password_confirmation: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<unknown>(null)

  // Hanya untuk pengguna yang sudah login sebelum membuka halaman ini. Selama submit berjalan,
  // tujuan setelah login/register (mis. onboarding profil) ditentukan oleh submit().
  if (user && !submitting) return <Navigate to="/campaigns" replace />

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await register(form)
      navigate('/profile/edit', { replace: true, state: { welcome: true } })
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
        <h1 className="text-heading-md font-bold text-ink">Daftar</h1>
        <p className="mt-1 text-body-sm text-ink-muted">Khusus mahasiswa dengan email kampus (berakhiran .ac.id).</p>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {error != null && Object.keys(errs).length === 0 && <Alert tone="error">{errorMessage(error)}</Alert>}
          <Field label="Nama lengkap" error={errs.full_name}>
            <Input autoComplete="name" value={form.full_name} onChange={set('full_name')} invalid={!!errs.full_name} required />
          </Field>
          <Field label="Email kampus" error={errs.email} hint="Contoh: nama@student.pens.ac.id">
            <Input type="email" autoComplete="email" value={form.email} onChange={set('email')} invalid={!!errs.email} required />
          </Field>
          <Field label="Kata sandi" error={errs.password} hint="Minimal 8 karakter">
            <Input type="password" autoComplete="new-password" value={form.password} onChange={set('password')} invalid={!!errs.password} required />
          </Field>
          <Field label="Ulangi kata sandi">
            <Input type="password" autoComplete="new-password" value={form.password_confirmation} onChange={set('password_confirmation')} required />
          </Field>
          <Button type="submit" loading={submitting} className="w-full">
            Buat akun
          </Button>
        </form>

        <p className="mt-4 text-center text-body-sm text-ink-muted">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-primary underline-offset-2 hover:underline pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center">
            Masuk
          </Link>
        </p>
      </Card>
    </div>
  )
}
