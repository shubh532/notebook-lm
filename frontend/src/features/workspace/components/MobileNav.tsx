import { FolderOpen, MessageSquare, NotebookPen } from 'lucide-react'
import { cx } from '../../../components/ui/cx'
import styles from './MobileNav.module.css'

export type MobileSection = 'sources' | 'chat' | 'studio'

type MobileNavProps = {
  active: MobileSection
  onChange: (section: MobileSection) => void
}

const ITEMS = [
  { value: 'sources' as const, label: 'Sources', icon: FolderOpen },
  { value: 'chat' as const, label: 'Chat', icon: MessageSquare },
  { value: 'studio' as const, label: 'Studio', icon: NotebookPen },
]

export default function MobileNav({ active, onChange }: MobileNavProps) {
  return (
    <nav className={styles.nav} aria-label="Workspace sections">
      {ITEMS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          className={cx(styles.item, active === value && styles.active)}
          aria-current={active === value ? 'page' : undefined}
          onClick={() => onChange(value)}
        >
          <Icon size={20} aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  )
}
