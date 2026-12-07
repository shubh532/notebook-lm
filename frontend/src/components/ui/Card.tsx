import type { HTMLAttributes } from 'react'
import { cx } from './cx'
import styles from './Card.module.css'

export default function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx(styles.card, className)} {...rest} />
}
