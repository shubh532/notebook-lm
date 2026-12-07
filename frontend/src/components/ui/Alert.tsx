import type { ReactNode } from 'react'
import { cx } from './cx'
import styles from './Alert.module.css'

type AlertProps = {
  variant?: 'error' | 'success' | 'info'
  children: ReactNode
  className?: string
}

export default function Alert({ variant = 'info', children, className }: AlertProps) {
  return (
    <div
      className={cx(styles.alert, styles[variant], className)}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  )
}
