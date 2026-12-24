import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ConfirmContext, type ConfirmOptions } from '../lib/confirm'
import { Button } from './ui'

/** Dialog konfirmasi tunggal untuk seluruh aplikasi. Escape sama dengan Batal. */
export default function ConfirmProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [request, setRequest] = useState<{ options: ConfirmOptions; resolve: (ok: boolean) => void } | null>(null)

  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => setRequest({ options, resolve })), [])

  useEffect(() => {
    if (request && ref.current && !ref.current.open) ref.current.showModal()
  }, [request])

  // close() memicu onClose dan mengembalikan fokus ke tombol asal. Resolve kedua diabaikan oleh Promise.
  const accept = () => {
    request?.resolve(true)
    ref.current?.close()
  }
  const closed = () => {
    request?.resolve(false)
    setRequest(null)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <dialog
          ref={ref}
          onClose={closed}
          aria-labelledby="confirm-title"
          aria-describedby={request.options.body ? 'confirm-body' : undefined}
          className="m-auto w-[min(480px,calc(100vw-2rem))] rounded-card border border-line bg-surface p-0 text-ink backdrop:bg-ink/40"
        >
          <div className="flex flex-col gap-6 p-6">
            <div className="flex flex-col gap-2">
              <h2 id="confirm-title" className="text-heading-md font-bold">
                {request.options.title}
              </h2>
              {request.options.body && (
                <p id="confirm-body" className="break-words text-body">
                  {request.options.body}
                </p>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => ref.current?.close()}>
                Batal
              </Button>
              <Button variant={request.options.danger ? 'danger' : 'primary'} onClick={accept}>
                <span className="truncate">{request.options.action}</span>
              </Button>
            </div>
          </div>
        </dialog>
      )}
    </ConfirmContext.Provider>
  )
}
