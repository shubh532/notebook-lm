import type { ComponentProps } from 'react'
import { cx } from '../ui/cx'
import styles from './IconButton.module.css'

type IconButtonProps = ComponentProps<'button'> & {
  label: string
}

export default function IconButton({ label, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cx(styles.button, className)}
      aria-label={label}
      title={label}
      {...rest}
    />
  )
}
