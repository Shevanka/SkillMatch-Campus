import { createContext, useContext } from 'react'

export interface ConfirmOptions {
  title: string
  body?: string
  /** Label tombol yang menyebut tindakannya, mis. "Tolak Nadia". */
  action: string
  danger?: boolean
}

export const ConfirmContext = createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null)

/** Pengganti window.confirm: `if (!(await confirm({...}))) return`. */
export function useConfirm() {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm must be used within ConfirmProvider')
  return confirm
}
