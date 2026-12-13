import { Menu as MenuIcon, NotebookText } from 'lucide-react'
import IconButton from '../common/IconButton'
import styles from './MobileBar.module.css'

type MobileBarProps = {
  onOpenNavigation: () => void
}

export default function MobileBar({ onOpenNavigation }: MobileBarProps) {
  return (
    <div className={styles.bar}>
      <IconButton label="Open menu" onClick={onOpenNavigation}>
        <MenuIcon size={20} aria-hidden="true" />
      </IconButton>
      <span className={styles.brand}>
        <NotebookText size={18} aria-hidden="true" />
        Notebook-LM
      </span>
    </div>
  )
}
