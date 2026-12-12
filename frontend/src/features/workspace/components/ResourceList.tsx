import type { NotebookResource } from '../types/workspace.types'
import ResourceCard from './ResourceCard'
import styles from './ResourceList.module.css'

type ResourceListProps = {
  resources: NotebookResource[]
  onToggle: (resource: NotebookResource) => void
  onPreview: (resource: NotebookResource) => void
  onRename: (resource: NotebookResource) => void
  onRemove: (resource: NotebookResource) => void
}

export default function ResourceList({ resources, ...handlers }: ResourceListProps) {
  return (
    <ul className={styles.list} aria-label="Notebook sources">
      {resources.map((resource) => (
        <li key={resource.id}>
          <ResourceCard resource={resource} {...handlers} />
        </li>
      ))}
    </ul>
  )
}
