import type { ReactNode } from 'react'
import { cx } from '../ui/cx'
import styles from './IllustratedIcon.module.css'

type IllustratedIconProps = {
  children: ReactNode
  size?: 'default' | 'small'
}

export default function IllustratedIcon({ children, size = 'default' }: IllustratedIconProps) {
  return (
    <span className={cx(styles.art, size === 'small' && styles.small)} aria-hidden="true">
      {children}
    </span>
  )
}
