import { useEffect, useId, useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { X } from 'lucide-react'
import { cx } from '../ui/cx'
import IconButton from './IconButton'
import styles from './Dialog.module.css'

type DialogProps = {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  size?: 'md' | 'lg'
  variant?: 'modal' | 'drawer'
}

export default function Dialog({
  open,
  title,
  description,
  onClose,
  children,
  size = 'md',
  variant = 'modal',
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const element = ref.current
    if (!element) return

    if (open && !element.open) {
      try {
        element.showModal()
        element.querySelector<HTMLElement>('[data-autofocus]')?.focus()
      } catch {
        onClose()
      }
    } else if (!open && element.open) {
      element.close()
    }
  }, [open, onClose])

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === ref.current) onClose()
  }

  return (
    <dialog
      ref={ref}
      className={cx(styles.dialog, size === 'lg' && styles.lg, variant === 'drawer' && styles.drawer)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      {open && (
        <div className={styles.panel}>
          <header className={styles.header}>
            <div>
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className={styles.description}>
                  {description}
                </p>
              )}
            </div>
            <IconButton label="Close dialog" onClick={onClose}>
              <X size={18} aria-hidden="true" />
            </IconButton>
          </header>
          {children}
        </div>
      )}
    </dialog>
  )
}
