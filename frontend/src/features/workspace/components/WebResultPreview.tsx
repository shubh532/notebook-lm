import { Check, ExternalLink, Plus } from 'lucide-react'
import Dialog from '../../../components/common/Dialog'
import { Button } from '../../../components/ui'
import { formatDate } from '../../../utils/format'
import type { WebSearchResult } from '../types/workspace.types'
import { isSafeHttpUrl } from '../utils/url'
import styles from './WebResultPreview.module.css'

type WebResultPreviewProps = {
  result: WebSearchResult | null
  added: boolean
  onAdd: (result: WebSearchResult) => void
  onClose: () => void
}

export default function WebResultPreview({ result, added, onAdd, onClose }: WebResultPreviewProps) {
  return (
    <Dialog open={result !== null} title={result?.title ?? ''} variant="drawer" onClose={onClose}>
      {result && (
        <div className={styles.body}>
          <p className={styles.meta}>
            {result.domain}
            {result.publishedAt ? ` · ${formatDate(result.publishedAt)}` : ''}
          </p>
          {isSafeHttpUrl(result.url) ? (
            <a className={styles.url} href={result.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} aria-hidden="true" />
              {result.url}
            </a>
          ) : (
            <p className={styles.url}>{result.url}</p>
          )}
          <p className={styles.description}>{result.description}</p>
          <h3 className={styles.heading}>Page excerpt</h3>
          <p className={styles.excerpt}>{result.content}</p>

          <Button onClick={() => onAdd(result)} disabled={added}>
            {added ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            {added ? 'Already in this notebook' : 'Add to notebook'}
          </Button>
        </div>
      )}
    </Dialog>
  )
}
