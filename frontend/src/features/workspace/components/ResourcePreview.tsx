import Dialog from '../../../components/common/Dialog'
import { formatDate, formatFileSize } from '../../../utils/format'
import { cx } from '../../../components/ui/cx'
import type { NotebookResource } from '../types/workspace.types'
import { RESOURCE_STATUS_LABELS, RESOURCE_TYPE_LABELS } from '../utils/resourceMeta'
import { isSafeHttpUrl } from '../utils/url'
import ResourceIcon from './ResourceIcon'
import styles from './ResourcePreview.module.css'

type ResourcePreviewProps = {
  resource: NotebookResource | null
  citedPage?: number
  onToggleContext: (resource: NotebookResource) => void
  onClose: () => void
}

function PreviewBody({
  resource,
  citedPage,
  onToggleContext,
}: {
  resource: NotebookResource
  citedPage?: number
  onToggleContext: (resource: NotebookResource) => void
}) {
  const ready = resource.status === 'COMPLETED'

  return (
    <div className={styles.body}>
      <div className={styles.heading}>
        <ResourceIcon type={resource.type} size={22} />
        <span className={cx(styles.status, styles[resource.status.toLowerCase()])}>
          {RESOURCE_STATUS_LABELS[resource.status]}
        </span>
      </div>

      {citedPage && (
        <p className={styles.cited}>Opened from a citation · referenced around page {citedPage}</p>
      )}

      <dl className={styles.meta}>
        <div>
          <dt>Type</dt>
          <dd>{RESOURCE_TYPE_LABELS[resource.type]}</dd>
        </div>
        <div>
          <dt>Added</dt>
          <dd>{formatDate(resource.addedAt)}</dd>
        </div>
        {resource.size ? (
          <div>
            <dt>Size</dt>
            <dd>{formatFileSize(resource.size)}</dd>
          </div>
        ) : null}
        {resource.sourceUrl ? (
          <div className={styles.wide}>
            <dt>Source</dt>
            <dd>
              {isSafeHttpUrl(resource.sourceUrl) ? (
                <a href={resource.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {resource.sourceUrl}
                </a>
              ) : (
                resource.sourceUrl
              )}
            </dd>
          </div>
        ) : null}
      </dl>

      <label className={styles.context}>
        <input
          type="checkbox"
          checked={resource.isSelected && ready}
          disabled={!ready}
          onChange={() => onToggleContext(resource)}
        />
        Use as AI context
      </label>

      <section aria-label="Extracted text">
        <h3 className={styles.sectionTitle}>Extracted text</h3>
        {ready && resource.extractedText ? (
          <pre className={styles.text}>{resource.extractedText}</pre>
        ) : (
          <p className={styles.muted}>
            {resource.status === 'PROCESSING'
              ? 'Text is still being extracted. Check back in a moment.'
              : 'Processing failed for this source. Remove it and add it again.'}
          </p>
        )}
      </section>
    </div>
  )
}

export default function ResourcePreview({ resource, citedPage, onToggleContext, onClose }: ResourcePreviewProps) {
  return (
    <Dialog open={resource !== null} title={resource?.title ?? ''} variant="drawer" onClose={onClose}>
      {resource && <PreviewBody resource={resource} citedPage={citedPage} onToggleContext={onToggleContext} />}
    </Dialog>
  )
}
