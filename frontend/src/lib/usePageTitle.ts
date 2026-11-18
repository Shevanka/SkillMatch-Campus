import { useEffect } from 'react'

const APP = 'SkillMatch Campus'

/** Judul tab unik per halaman (R-39). */
export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP}` : APP
  }, [title])
}
