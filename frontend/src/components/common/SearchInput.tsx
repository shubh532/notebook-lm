import { Search, X } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { cx } from '../ui/cx'
import styles from './SearchInput.module.css'

type SearchInputProps = {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  variant?: 'compact' | 'hero'
  className?: string
}

export default function SearchInput({
  value,
  onChange,
  placeholder,
  label,
  variant = 'compact',
  className,
}: SearchInputProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && value) {
      event.preventDefault()
      onChange('')
    }
  }

  return (
    <div className={cx(styles.wrapper, styles[variant], className)}>
      <Search className={styles.icon} size={variant === 'hero' ? 20 : 18} aria-hidden="true" />
      <input
        type="text"
        className={styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
      />
      {value && (
        <button type="button" className={styles.clear} onClick={() => onChange('')} aria-label="Clear search">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
