import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  Compass,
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
import { useUnreadCount } from '../lib/useUnreadCount'
import { buttonClass, cx, initials } from '../lib/style'
import LogoMark from './LogoMark'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const MEMBER_NAV: NavItem[] = [
  { to: '/campaigns', label: 'Jelajahi', icon: Compass, end: true },
  { to: '/me/campaigns', label: 'Campaign saya', icon: LayoutDashboard },
  { to: '/me/applications', label: 'Lamaran saya', icon: Inbox },
  { to: '/notifications', label: 'Notifikasi', icon: Bell },
  { to: '/profile/edit', label: 'Profil dan skill', icon: UserRound },
]

const GUEST_NAV: NavItem[] = [
  { to: '/campaigns', label: 'Jelajahi', icon: Compass, end: true },
  { to: '/login', label: 'Masuk', icon: LogIn },
  { to: '/register', label: 'Daftar', icon: UserPlus },
]

const navClass = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex min-h-11 items-center gap-3 rounded-control px-3 text-body transition-colors',
    isActive ? 'bg-primary-soft font-semibold text-primary' : 'text-ink hover:bg-muted'
  )

function Brand({ compact }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex min-h-11 items-center gap-3 rounded-control">
      <LogoMark className={cx('w-auto shrink-0', compact ? 'h-[22px]' : 'h-[26px]')} />
      <span className="flex flex-col leading-tight">
        <strong className="text-heading-sm font-semibold text-ink">SkillMatch</strong>
        <span className={compact ? 'sr-only' : 'text-caption text-ink-muted'}>Campus</span>
      </span>
    </Link>
  )
}

function UnreadBadge({ count, className }: { count: number; className?: string }) {
  if (count === 0) return null
  return (
    <span className={cx('grid min-w-5 place-items-center rounded-pill bg-accent px-1.5 text-caption font-semibold leading-5 text-on-primary', className)}>
      <span aria-hidden="true">{count > 9 ? '9+' : count}</span>
      <span className="sr-only">, {count} belum dibaca</span>
    </span>
  )
}

/** Isi navigasi yang sama untuk sidebar desktop dan drawer mobile. */
function NavContent({ unread, onNavigate }: { unread: number; onNavigate?: () => void }) {
  const { user } = useAuth()
  return (
    <>
      {user && (
        <Link to="/campaigns/new" onClick={onNavigate} className={buttonClass('secondary')}>
          <Plus size={16} aria-hidden="true" />
          Buat campaign
        </Link>
      )}
      <nav aria-label="Navigasi utama" className="grid gap-1">
        {(user ? MEMBER_NAV : GUEST_NAV).map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={navClass} onClick={onNavigate}>
            <Icon size={18} className="shrink-0" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            {to === '/notifications' && <UnreadBadge count={unread} />}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-1 border-t border-line pt-4">
        <AccountLink onNavigate={onNavigate} />
        <ThemeToggle />
        <LogoutButton onNavigate={onNavigate} />
      </div>
    </>
  )
}

function AccountLink({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth()
  if (!user) return null
  return (
    <Link to={`/users/${user.user_id}`} onClick={onNavigate} className="flex min-w-0 items-center gap-2.5 rounded-control px-3 py-2 hover:bg-muted">
      {/* Aksen: penanda "ini Anda". */}
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-pill bg-accent-soft text-label font-semibold text-accent-ink">
        {initials(user.full_name)}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-label font-semibold text-ink">{user.full_name}</span>
        <span className="truncate text-caption text-ink-muted">
          {[user.study_program, user.cohort_year].filter(Boolean).join(', ') || 'Lihat profil publik'}
        </span>
      </span>
    </Link>
  )
}

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button type="button" onClick={toggle} className={navClass({ isActive: false })}>
      {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      {dark ? 'Tema terang' : 'Tema gelap'}
    </button>
  )
}

function LogoutButton({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null

  async function handleLogout() {
    onNavigate?.()
    await logout()
    navigate('/login')
  }

  return (
    <button type="button" onClick={handleLogout} className={navClass({ isActive: false })}>
      <LogOut size={18} aria-hidden="true" />
      Keluar
    </button>
  )
}

const iconButton = 'relative grid size-11 shrink-0 place-items-center rounded-control text-ink hover:bg-muted active:translate-y-px'

export default function Layout() {
  const { user } = useAuth()
  const unread = useUnreadCount(user !== null)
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
    <div className="grid min-h-svh lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-svh flex-col gap-6 overflow-y-auto border-r border-line bg-surface px-4 py-6 lg:flex" aria-label="Navigasi aplikasi">
        <div className="px-3">
          <Brand />
        </div>
        <NavContent unread={unread} />
      </aside>

      <dialog
        ref={dialogRef}
        aria-label="Navigasi aplikasi"
        onClose={() => setMenuOpen(false)}
        className="m-0 h-svh max-h-svh w-[min(300px,88vw)] max-w-full border-0 border-r border-line bg-surface p-0 text-ink backdrop:bg-ink/40"
      >
        <div className="flex min-h-full flex-col gap-6 px-4 py-5">
          <div className="flex items-center justify-between pl-3">
            <Brand />
            <button type="button" onClick={closeMenu} aria-label="Tutup menu" className={iconButton}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <NavContent unread={unread} onNavigate={closeMenu} />
        </div>
      </dialog>

      <div className="flex min-w-0 flex-col">
        {/* Desktop tidak punya bilah atas: semua isinya ada di sidebar. */}
        <header className="sticky top-0 z-10 flex h-[60px] items-center border-b border-line bg-surface px-2 lg:hidden">
          <button type="button" onClick={openMenu} aria-expanded={menuOpen} aria-haspopup="dialog" aria-label="Buka menu navigasi" className={iconButton}>
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <Brand compact />
          </div>
          {user && (
            <>
              <Link to="/campaigns/new" aria-label="Buat campaign" className={iconButton}>
                <Plus size={20} aria-hidden="true" />
              </Link>
              <Link to="/notifications" aria-label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'} className={iconButton}>
                <Bell size={20} aria-hidden="true" />
                <UnreadBadge count={unread} className="absolute right-0 top-0" />
              </Link>
            </>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1192px] flex-1 px-4 pb-12 pt-5 sm:px-6 lg:px-10 lg:pt-8">
          <Outlet />
        </main>

        <footer className="border-t border-line">
          <p className="mx-auto max-w-[1192px] px-4 py-5 text-caption text-ink-muted sm:px-6 lg:px-10">SkillMatch Campus: cari anggota tim lintas program studi.</p>
        </footer>
      </div>
    </div>
  )
}
