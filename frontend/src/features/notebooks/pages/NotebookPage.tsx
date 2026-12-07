import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileText, NotebookText } from 'lucide-react'
import EmptyState from '../../../components/common/EmptyState'
import { formatRelativeTime } from '../../../utils/time'
import { useNotebooks } from '../useNotebooks'
import styles from './NotebookPage.module.css'

export default function NotebookPage() {
  const { notebookId } = useParams()
  const { notebooks, status } = useNotebooks()
  const notebook = notebooks.find((item) => item.id === notebookId)

  if (status === 'loading') return <p className={styles.muted}>Loading notebook…</p>

  if (!notebook) {
    return (
      <EmptyState
        icon={<NotebookText size={26} />}
        title="Notebook not found"
        description="It may have been deleted or the link is incorrect."
        action={<Link to="/notebooks">Back to My Notebooks</Link>}
      />
    )
  }

  return (
    <div className={styles.page}>
      <Link to="/notebooks" className={styles.back}>
        <ArrowLeft size={16} aria-hidden="true" />
        My Notebooks
      </Link>

      <header>
        <h1 className={styles.title}>{notebook.title}</h1>
        <p className={styles.description}>{notebook.description || 'No description'}</p>
        <p className={styles.meta}>
          <FileText size={14} aria-hidden="true" />
          {notebook.sourceCount} sources · Updated {formatRelativeTime(notebook.updatedAt)}
        </p>
      </header>

      <EmptyState
        icon={<NotebookText size={26} />}
        title="Notebook workspace coming soon"
        description="Sources, chat and generated study material will live here."
      />
    </div>
  )
}
