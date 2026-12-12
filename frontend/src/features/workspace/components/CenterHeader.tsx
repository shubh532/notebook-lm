import { FolderOpen, Globe, MessageSquare, MessageSquareX, NotebookPen } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import Tabs from '../../../components/common/Tabs'
import styles from './CenterHeader.module.css'

export type CenterTab = 'chat' | 'web'

type CenterHeaderProps = {
  tab: CenterTab
  onTabChange: (tab: CenterTab) => void
  hasMessages: boolean
  onClear: () => void
  onOpenSources: () => void
  onOpenStudio: () => void
}

const TABS = [
  { value: 'chat' as const, label: 'Chat', icon: <MessageSquare size={15} aria-hidden="true" /> },
  { value: 'web' as const, label: 'Web search', icon: <Globe size={15} aria-hidden="true" /> },
]

export default function CenterHeader({
  tab,
  onTabChange,
  hasMessages,
  onClear,
  onOpenSources,
  onOpenStudio,
}: CenterHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.drawerButtons}>
        <IconButton label="Open sources" onClick={onOpenSources}>
          <FolderOpen size={18} aria-hidden="true" />
        </IconButton>
      </div>

      <Tabs items={TABS} value={tab} onChange={onTabChange} label="Workspace view" />

      <div className={styles.actions}>
        {tab === 'chat' && hasMessages && (
          <IconButton label="Clear conversation" onClick={onClear}>
            <MessageSquareX size={18} aria-hidden="true" />
          </IconButton>
        )}
        <div className={styles.drawerButtons}>
          <IconButton label="Open studio" onClick={onOpenStudio}>
            <NotebookPen size={18} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </div>
  )
}
