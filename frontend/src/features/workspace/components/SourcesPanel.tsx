import { useState } from 'react'
import { FolderOpen, PanelLeftClose, Plus, X } from 'lucide-react'
import ConfirmDialog from '../../../components/common/ConfirmDialog'
import EmptyState from '../../../components/common/EmptyState'
import IconButton from '../../../components/common/IconButton'
import { useToast } from '../../../components/common/useToast'
import { Button } from '../../../components/ui'
import type { NotebookResource } from '../types/workspace.types'
import RenameResourceDialog from './RenameResourceDialog'
import ResourceList from './ResourceList'
import styles from './SourcesPanel.module.css'

type SourcesPanelProps = {
  resources: NotebookResource[]
  selectedCount: number
  onToggle: (resource: NotebookResource) => void
  onSetAllSelected: (selected: boolean) => void
  onPreview: (resource: NotebookResource) => void
  onRename: (id: string, title: string) => void
  onRemove: (id: string) => void
  onAddSources: () => void
  onCollapse: () => void
  onClose: () => void
}

export default function SourcesPanel({
  resources,
  selectedCount,
  onToggle,
  onSetAllSelected,
  onPreview,
  onRename,
  onRemove,
  onAddSources,
  onCollapse,
  onClose,
}: SourcesPanelProps) {
  const toast = useToast()
  const [renameTarget, setRenameTarget] = useState<NotebookResource | null>(null)
  const [removeTarget, setRemoveTarget] = useState<NotebookResource | null>(null)

  const readyCount = resources.filter((resource) => resource.status === 'COMPLETED').length

  async function handleRemove() {
    if (!removeTarget) return
    onRemove(removeTarget.id)
    toast.success(`“${removeTarget.title}” removed from this notebook`)
    setRemoveTarget(null)
  }

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <h2 className={styles.title}>
          Sources <span className={styles.count}>({resources.length})</span>
        </h2>
        <IconButton label="Collapse sources panel" className={styles.collapse} onClick={onCollapse}>
          <PanelLeftClose size={18} aria-hidden="true" />
        </IconButton>
        <IconButton label="Close sources" className={styles.close} onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </IconButton>
      </header>

      <div className={styles.add}>
        <Button variant="ghost" fullWidth onClick={onAddSources}>
          <Plus size={16} aria-hidden="true" />
          Add sources
        </Button>
      </div>

      {resources.length > 0 && (
        <div className={styles.selection}>
          <span className={styles.selectedCount} aria-live="polite">
            {selectedCount} of {resources.length} selected
          </span>
          <div className={styles.selectionActions}>
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => onSetAllSelected(true)}
              disabled={readyCount === 0 || selectedCount === readyCount}
            >
              Select all
            </button>
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => onSetAllSelected(false)}
              disabled={selectedCount === 0}
            >
              Deselect all
            </button>
          </div>
        </div>
      )}

      <div className={styles.scroll}>
        {resources.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={22} />}
            title="No sources yet"
            description="Add documents, websites or text for the AI to work with."
            action={
              <Button onClick={onAddSources}>
                <Plus size={16} aria-hidden="true" />
                Add sources
              </Button>
            }
          />
        ) : (
          <ResourceList
            resources={resources}
            onToggle={onToggle}
            onPreview={onPreview}
            onRename={setRenameTarget}
            onRemove={setRemoveTarget}
          />
        )}
      </div>

      <RenameResourceDialog resource={renameTarget} onRename={onRename} onClose={() => setRenameTarget(null)} />

      <ConfirmDialog
        open={removeTarget !== null}
        title="Remove source?"
        message={
          removeTarget
            ? `“${removeTarget.title}” will no longer be used as context in this notebook.`
            : ''
        }
        confirmLabel="Remove source"
        danger
        onConfirm={handleRemove}
        onClose={() => setRemoveTarget(null)}
      />
    </div>
  )
}
