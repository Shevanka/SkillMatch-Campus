import { useState } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'skillmatch_theme'

const current = (): Theme => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')

/** Tema dipasang lebih dulu oleh skrip di index.html; hook ini hanya membaca dan mengganti. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(current)

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Penyimpanan diblokir: tema tetap berlaku sampai halaman dimuat ulang.
    }
    setTheme(next)
  }

  return { theme, toggle }
}
