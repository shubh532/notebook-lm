import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode, Ref } from 'react'
import { cx } from '../ui/cx'
import styles from './Menu.module.css'

export type MenuItem = {
  label: string
  icon?: ReactNode
  onSelect: () => void
  danger?: boolean
}

type TriggerProps = {
  ref: Ref<HTMLButtonElement>
  onClick: () => void
  'aria-haspopup': 'menu'
  'aria-expanded': boolean
}

type MenuProps = {
  label: string
  items: MenuItem[]
  renderTrigger: (props: TriggerProps) => ReactNode
  align?: 'start' | 'end'
  header?: ReactNode
  emptyText?: string
}

export default function Menu({
  label,
  items,
  renderTrigger,
  align = 'end',
  header,
  emptyText,
}: MenuProps) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false)
    }

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    )
    if (entries.length === 0) return
    const index = entries.indexOf(document.activeElement as HTMLElement)

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      entries[(index + 1) % entries.length].focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      entries[(index - 1 + entries.length) % entries.length].focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      entries[0].focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      entries[entries.length - 1].focus()
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  function handleSelect(item: MenuItem) {
    setOpen(false)
    item.onSelect()
  }

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      {renderTrigger({
        ref: triggerRef,
        onClick: () => setOpen((current) => !current),
        'aria-haspopup': 'menu',
        'aria-expanded': open,
      })}
      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={label}
          className={cx(styles.menu, styles[align])}
          onKeyDown={handleMenuKeyDown}
        >
          {header && <div className={styles.header}>{header}</div>}
          {items.length === 0 && emptyText && <p className={styles.empty}>{emptyText}</p>}
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={cx(styles.item, item.danger && styles.danger)}
              onClick={() => handleSelect(item)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
