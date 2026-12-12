import { EllipsisVertical, Eye, Pencil, Trash2 } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import Menu from '../../../components/common/Menu'
import type { MenuItem } from '../../../components/common/Menu'
import { cx } from '../../../components/ui/cx'
import { formatFileSize } from '../../../utils/format'
import type { NotebookResource } from '../types/workspace.types'
import { RESOURCE_STATUS_LABELS, RESOURCE_TYPE_LABELS } from '../utils/resourceMeta'
import ResourceIcon from './ResourceIcon'
import styles from './ResourceCard.module.css'

type ResourceCardProps = {
  resource: NotebookResource
  onToggle: (resource: NotebookResource) => void
  onPreview: (resource: NotebookResource) => void
  onRename: (resource: NotebookResource) => void
  onRemove: (resource: NotebookResource) => void
}

export default function ResourceCard({ resource, onToggle, onPreview, onRename, onRemove }: ResourceCardProps) {
  const ready = resource.status === 'COMPLETED'
  const active = resource.isSelected && ready

  const items: MenuItem[] = [
    { label: 'Preview', icon: <Eye size={16} aria-hidden="true" />, onSelect: () => onPreview(resource) },
    { label: 'Rename', icon: <Pencil size={16} aria-hidden="true" />, onSelect: () => onRename(resource) },
    { label: 'Remove', icon: <Trash2 size={16} aria-hidden="true" />, onSelect: () => onRemove(resource), danger: true },
  ]

  return (
    <div className={cx(styles.card, active && styles.active)}>
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={active}
        disabled={!ready}
        onChange={() => onToggle(resource)}
        aria-label={`Use ${resource.title} as AI context`}
        title={ready ? 'Use as AI context' : 'Available once processing is complete'}
      />

      <ResourceIcon type={resource.type} />

      <button type="button" className={styles.body} onClick={() => onPreview(resource)}>
        <span className={styles.title}>{resource.title}</span>
        <span className={styles.meta}>
          {RESOURCE_TYPE_LABELS[resource.type]}
          {resource.size ? ` · ${formatFileSize(resource.size)}` : ''}
          <span className={cx(styles.status, styles[resource.status.toLowerCase()])}>
            {resource.status === 'PROCESSING' && <span className={styles.spinner} aria-hidden="true" />}
            {RESOURCE_STATUS_LABELS[resource.status]}
          </span>
        </span>
      </button>

      <Menu
        label={`Options for ${resource.title}`}
        items={items}
        renderTrigger={(triggerProps) => (
          <IconButton label="More options" className={styles.more} {...triggerProps}>
            <EllipsisVertical size={16} aria-hidden="true" />
          </IconButton>
        )}
      />
    </div>
  )
}
