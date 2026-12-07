import { cx } from '../ui/cx'
import styles from './Avatar.module.css'

type AvatarProps = {
  name: string
  size?: 'sm' | 'md'
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters = parts.slice(0, 2).map((part) => part[0])
  return letters.join('').toUpperCase() || '?'
}

export default function Avatar({ name, size = 'md' }: AvatarProps) {
  return (
    <span className={cx(styles.avatar, styles[size])} aria-hidden="true">
      {initialsOf(name)}
    </span>
  )
}
