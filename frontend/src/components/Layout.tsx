import { useEffect, useRef, useState } from 'react'
import {
  Compass,
  GitMerge,
  Inbox,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sun,
  UserPlus,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../lib/theme'
import { buttonClass, cx, initials } from '../lib/style'
import NotificationBell from './NotificationBell'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const MEMBER_NAV: NavItem[] = [
  { to: '/campaigns', label: 'Jelajahi campaign', icon: Compass, end: true },
  { to: '/me/campaigns', label: 'Campaign saya', icon: LayoutDashboard },
  { to: '/me/applications', label: 'Lamaran saya', icon: Inbox },
  { to: '/profile/edit', label: 'Profil & skill', icon: UserRound },
]

const GUEST_NAV: NavItem[] = [
  { to: '/campaigns', label: 'Jelajahi campaign', icon: Compass, end: true },
  { to: '/login', label: 'Masuk', icon: LogIn },
  { to: '/register', label: 'Daftar', icon: UserPlus },
]

const navClass = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex min-h-10 items-center gap-2.5 rounded-control px-2.5 text-body font-medium transition-colors pointer-coarse:min-h-11',
    isActive
      ? 'bg-primary-soft font-semibold text-primary'
      : 'text-ink-muted hover:bg-muted hover:text-ink'
  )

function Brand() {
  return (
    <Link to="/" className="flex min-h-11 items-center gap-2.5 rounded-control">
      <span
        className="grid size-[34px] place-items-center rounded-[10px] bg-primary text-on-primary"
        aria-hidden="true"
      >
        <GitMerge size={19} strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-tight">
        <strong className="text-heading-sm font-bold tracking-[-0.01em] text-ink">
          SkillMatch
        </strong>
        <span className="text-caption text-ink-muted">Campus</span>
      </span>
    </Link>
  )
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  return (
    <nav aria-label="Navigasi utama" className="grid gap-1">
      {(user ? MEMBER_NAV : GUEST_NAV).map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={navClass} onClick={onNavigate}>
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function AccountBox({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null

  async function handleLogout() {
    onNavigate?.()
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex flex-col gap-1 border-t border-line pt-4">
      <Link
        to={`/users/${user.user_id}`}
        onClick={onNavigate}
        className="flex min-w-0 items-center gap-3 rounded-control p-1.5 hover:bg-muted"
      >
        {/* Aksen: penanda "ini Anda". */}
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-pill bg-accent-soft text-body font-bold text-accent-ink"
        >
          {initials(user.full_name)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-label font-semibold text-ink">{user.full_name}</span>
          <span className="truncate text-caption text-ink-muted">
            {[user.study_program, user.cohort_year].filter(Boolean).join(' · ') ||
              'Lihat profil publik'}
          </span>
        </span>
      </Link>
      <button type="button" onClick={handleLogout} className={navClass({ isActive: false })}>
        <LogOut size={18} aria-hidden="true" />
        Keluar
      </button>
    </div>
  )
}

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Pakai tema terang' : 'Pakai tema gelap'}
      title={dark ? 'Tema terang' : 'Tema gelap'}
      className="grid size-10 place-items-center rounded-control border border-line text-ink-muted transition-colors hover:bg-muted hover:text-ink active:translate-y-px pointer-coarse:size-11"
    >
      {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  )
}

export default function Layout() {
  const { user } = useAuth()
  const location = useLocation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const openMenu = () => {
    dialogRef.current?.showModal()
    setMenuOpen(true)
  }
  const closeMenu = () => {
    dialogRef.current?.close()
    setMenuOpen(false)
  }

  // Tutup drawer bila route berubah (mis. tombol back).
  useEffect(() => {
    if (dialogRef.current?.open) dialogRef.current.close()
  }, [location.pathname])

  return (
    <div className="grid min-h-screen lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside
        className="sticky top-0 hidden h-screen flex-col gap-6 border-r border-line bg-surface px-4 py-6 lg:flex"
        aria-label="Navigasi aplikasi"
      >
        <Brand />
        <NavList />
        <div className="mt-auto">
          <AccountBox />
        </div>
      </aside>

      <dialog
        ref={dialogRef}
        aria-label="Navigasi aplikasi"
        onClose={() => setMenuOpen(false)}
        className="m-0 h-dvh max-h-dvh w-[min(300px,88vw)] max-w-full border-0 border-r border-line bg-surface p-0 text-ink backdrop:bg-ink/40"
      >
        <div className="flex h-full flex-col gap-6 p-5">
          <div className="flex items-center justify-between">
            <Brand />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Tutup menu"
              className="grid size-11 place-items-center rounded-control border border-line text-ink hover:bg-muted active:translate-y-px"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <NavList onNavigate={closeMenu} />
          <div className="mt-auto">
            <AccountBox onNavigate={closeMenu} />
          </div>
        </div>
      </dialog>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 border-b border-line bg-surface">
          <div className="mx-auto flex min-h-16 max-w-[1180px] items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={openMenu}
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
              aria-label="Buka menu navigasi"
              className="grid size-11 place-items-center rounded-control border border-line text-ink hover:bg-muted active:translate-y-px lg:hidden"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <div className="lg:hidden">
              <Brand />
            </div>
            <div className="ml-auto flex items-center gap-2">
              {user && <NotificationBell />}
              <ThemeToggle />
              {user && (
                // Di bawah 640px tombol ini disembunyikan; aksi yang sama ada di halaman Campaign saya.
                <div className="hidden sm:block">
                  <Link
                    to="/campaigns/new"
                    className={buttonClass('secondary', 'sm', 'whitespace-nowrap')}
                  >
                    <Plus size={16} aria-hidden="true" />
                    Buat campaign
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-12 pt-7 sm:px-6">
          <Outlet />
        </main>

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2 px-4 py-5 text-caption text-ink-muted sm:px-6">
            <span>SkillMatch Campus: cari anggota tim lintas program studi.</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
