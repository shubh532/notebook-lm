import { PanelLeftClose, X } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import Tabs from '../../../components/common/Tabs'
import type { ConversationDto } from '../../../api/chat'
import type { NotebookResource } from '../types/workspace.types'
import ConversationsPanel from './ConversationsPanel'
import SourcesPanel from './SourcesPanel'
import styles from './LeftPanel.module.css'

export type LeftTab = 'conversations' | 'sources'

type LeftPanelProps = {
  tab: LeftTab
  onTabChange: (tab: LeftTab) => void
  conversations: ConversationDto[]
  activeConversationId: string | null
  conversationsBusy: boolean
  onSelectConversation: (id: string) => void
  onNewConversation: () => void
  onRenameConversation: (id: string, title: string) => Promise<void>
  onDeleteConversation: (id: string) => Promise<void>
  resources: NotebookResource[]
  selectedCount: number
  onToggleResource: (resource: NotebookResource) => void
  onSetAllSelected: (selected: boolean) => void
  onPreviewResource: (resource: NotebookResource) => void
  onRenameResource: (id: string, title: string) => void
  onRemoveResource: (id: string) => void
  onAddSources: () => void
  onCollapse: () => void
  onClose: () => void
}

const TABS = [
  { value: 'conversations' as const, label: 'Conversations' },
  { value: 'sources' as const, label: 'Sources' },
]

export default function LeftPanel({
  tab,
  onTabChange,
  conversations,
  activeConversationId,
  conversationsBusy,
  onSelectConversation,
  onNewConversation,
  onRenameConversation,
  onDeleteConversation,
  resources,
  selectedCount,
  onToggleResource,
  onSetAllSelected,
  onPreviewResource,
  onRenameResource,
  onRemoveResource,
  onAddSources,
  onCollapse,
  onClose,
}: LeftPanelProps) {
  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <h2 className={styles.title}>Library</h2>
        <IconButton label="Collapse left panel" className={styles.collapse} onClick={onCollapse}>
          <PanelLeftClose size={18} aria-hidden="true" />
        </IconButton>
        <IconButton label="Close panel" className={styles.close} onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </IconButton>
      </header>

      <div className={styles.tabs}>
        <Tabs items={TABS} value={tab} onChange={onTabChange} label="Library sections" fullWidth />
      </div>

      <div className={styles.body}>
        {tab === 'conversations' ? (
          <ConversationsPanel
            conversations={conversations}
            activeId={activeConversationId}
            busy={conversationsBusy}
            onSelect={onSelectConversation}
            onNew={onNewConversation}
            onRename={onRenameConversation}
            onDelete={onDeleteConversation}
          />
        ) : (
          <SourcesPanel
            resources={resources}
            selectedCount={selectedCount}
            onToggle={onToggleResource}
            onSetAllSelected={onSetAllSelected}
            onPreview={onPreviewResource}
            onRename={onRenameResource}
            onRemove={onRemoveResource}
            onAddSources={onAddSources}
          />
        )}
      </div>
    </div>
  )
}
