import { ArrowLeft, FolderOpen, MessageSquareX, NotebookPen } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import { cx } from '../../../components/ui/cx'
import styles from './CenterHeader.module.css'

export type CenterTab = 'chat' | 'web'

type CenterHeaderProps = {
  tab: CenterTab
  onBack: () => void
  hasMessages: boolean
  onClear: () => void
  onOpenSources: () => void
  onOpenStudio: () => void
}

export default function CenterHeader({
  tab,
  onBack,
  hasMessages,
  onClear,
  onOpenSources,
  onOpenStudio,
}: CenterHeaderProps) {
  return (
    <div className={cx(styles.header, tab === 'chat' && styles.chat, tab === 'chat' && !hasMessages && styles.idle)}>
      <div className={styles.lead}>
        <div className={styles.drawerButtons}>
          <IconButton label="Open sources" onClick={onOpenSources}>
            <FolderOpen size={18} aria-hidden="true" />
          </IconButton>
        </div>

        {tab === 'web' && (
          <IconButton label="Back to chat" onClick={onBack}>
            <ArrowLeft size={18} aria-hidden="true" />
          </IconButton>
        )}
        {tab === 'web' && <h1 className={styles.title}>Web search</h1>}
      </div>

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
