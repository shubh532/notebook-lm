import { Check, ExternalLink, Eye, Plus } from 'lucide-react'
import { Button } from '../../../components/ui'
import { cx } from '../../../components/ui/cx'
import { formatDate } from '../../../utils/format'
import type { WebSearchResult } from '../types/workspace.types'
import { isSafeHttpUrl } from '../utils/url'
import styles from './WebResultCard.module.css'

type WebResultCardProps = {
  result: WebSearchResult
  added: boolean
  onAdd: (result: WebSearchResult) => void
  onPreview: (result: WebSearchResult) => void
}

const TONES = ['toneBlue', 'toneTeal', 'toneViolet', 'toneSlate'] as const

function toneFor(domain: string): (typeof TONES)[number] {
  let hash = 0
  for (const char of domain) hash = (hash + char.charCodeAt(0)) % TONES.length
  return TONES[hash]
}

export default function WebResultCard({ result, added, onAdd, onPreview }: WebResultCardProps) {
  const safe = isSafeHttpUrl(result.url)

  return (
    <article className={styles.card}>
      <span className={cx(styles.favicon, styles[toneFor(result.domain)])} aria-hidden="true">
        {result.domain.charAt(0).toUpperCase()}
      </span>

      <div className={styles.body}>
        <h3 className={styles.title}>
          {safe ? (
            <a href={result.url} target="_blank" rel="noopener noreferrer">
              {result.title}
            </a>
          ) : (
            result.title
          )}
        </h3>
        <p className={styles.domain}>
          {result.domain}
          {result.publishedAt ? ` · ${formatDate(result.publishedAt)}` : ''}
        </p>
        <p className={styles.description}>{result.description}</p>
        <p className={styles.url}>{result.url}</p>

        <div className={styles.actions}>
          <Button
            variant={added ? 'ghost' : 'primary'}
            onClick={() => onAdd(result)}
            disabled={added}
            aria-label={added ? `${result.title} is already in this notebook` : `Add ${result.title} to notebook`}
          >
            {added ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
            {added ? 'Added' : 'Add to notebook'}
          </Button>
          <Button variant="ghost" onClick={() => onPreview(result)}>
            <Eye size={15} aria-hidden="true" />
            Preview
          </Button>
          {safe && (
            <a
              className={styles.open}
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${result.title} in a new tab`}
            >
              <ExternalLink size={15} aria-hidden="true" />
              Open
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
