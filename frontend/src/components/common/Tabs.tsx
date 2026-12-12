import type { ReactNode } from 'react'
import { cx } from '../ui/cx'
import styles from './Tabs.module.css'

type TabItem<T extends string> = {
  value: T
  label: string
  icon?: ReactNode
}

type TabsProps<T extends string> = {
  items: Array<TabItem<T>>
  value: T
  onChange: (value: T) => void
  label: string
  fullWidth?: boolean
}

export default function Tabs<T extends string>({ items, value, onChange, label, fullWidth }: TabsProps<T>) {
  return (
    <div className={cx(styles.tabs, fullWidth && styles.full)} role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          className={cx(styles.tab, value === item.value && styles.active)}
          onClick={() => onChange(item.value)}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  )
}
