import { useState } from 'react'
import { EllipsisVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import ConfirmDialog from '../../../components/common/ConfirmDialog'
import IconButton from '../../../components/common/IconButton'
import Menu from '../../../components/common/Menu'
import type { MenuItem } from '../../../components/common/Menu'
import { useToast } from '../../../components/common/useToast'
import { Button } from '../../../components/ui'
import { cx } from '../../../components/ui/cx'
import type { ConversationDto } from '../../../api/chat'
import RenameConversationDialog from './RenameConversationDialog'
import styles from './ConversationsPanel.module.css'

type ConversationsPanelProps = {
  conversations: ConversationDto[]
  activeId: string | null
  busy: boolean
  onSelect: (id: string) => void
  onNew: () => void
  onRename: (id: string, title: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export default function ConversationsPanel({
  conversations,
  activeId,
  busy,
  onSelect,
  onNew,
  onRename,
  onDelete,
}: ConversationsPanelProps) {
  const toast = useToast()
  const [renameTarget, setRenameTarget] = useState<ConversationDto | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ConversationDto | null>(null)

  async function handleDelete() {
    if (!deleteTarget) return
    await onDelete(deleteTarget.id)
    toast.success('Conversation deleted')
    setDeleteTarget(null)
  }

  function menuItems(conversation: ConversationDto): MenuItem[] {
    return [
      {
        label: 'Rename',
        icon: <Pencil size={16} aria-hidden="true" />,
        onSelect: () => setRenameTarget(conversation),
      },
      {
        label: 'Delete',
        icon: <Trash2 size={16} aria-hidden="true" />,
        onSelect: () => setDeleteTarget(conversation),
        danger: true,
      },
    ]
  }

  return (
    <div className={styles.panel}>
      <div className={styles.add}>
        <Button variant="ghost" fullWidth onClick={onNew} disabled={busy}>
          <Plus size={16} aria-hidden="true" />
          New chat
        </Button>
      </div>

      <div className={styles.scroll}>
        <ul className={styles.list}>
          {activeId === null && (
            <li>
              <div className={cx(styles.item, styles.active)} aria-current="true">
                <span className={styles.body}>
                  <span className={cx(styles.name, styles.draft)}>New chat</span>
                </span>
              </div>
            </li>
          )}
          {conversations.map((conversation) => {
            const isActive = conversation.id === activeId
            return (
              <li key={conversation.id}>
                <div className={cx(styles.item, isActive && styles.active)}>
                  <button
                    type="button"
                    className={styles.body}
                    onClick={() => onSelect(conversation.id)}
                    disabled={busy && !isActive}
                    aria-current={isActive || undefined}
                    title={conversation.title}
                  >
                    <span className={styles.name}>{conversation.title}</span>
                  </button>
                  <Menu
                    label={`Options for ${conversation.title}`}
                    items={menuItems(conversation)}
                    renderTrigger={(triggerProps) => (
                      <IconButton label="Conversation options" className={styles.more} {...triggerProps}>
                        <EllipsisVertical size={16} aria-hidden="true" />
                      </IconButton>
                    )}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <RenameConversationDialog
        conversation={renameTarget}
        onRename={onRename}
        onClose={() => setRenameTarget(null)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete conversation?"
        message={
          deleteTarget
            ? `“${deleteTarget.title}” and all of its messages will be permanently deleted.`
            : ''
        }
        confirmLabel="Delete conversation"
        danger
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
