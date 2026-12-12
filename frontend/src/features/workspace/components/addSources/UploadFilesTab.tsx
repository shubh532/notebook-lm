import { useRef, useState } from 'react'
import type { DragEvent, KeyboardEvent } from 'react'
import { Upload, X } from 'lucide-react'
import IconButton from '../../../../components/common/IconButton'
import { Alert, Button } from '../../../../components/ui'
import { cx } from '../../../../components/ui/cx'
import { formatFileSize } from '../../../../utils/format'
import {
  ACCEPT_ATTRIBUTE,
  ACCEPTED_EXTENSIONS,
  MAX_FILE_SIZE,
  extensionOf,
  resourceTypeFromFile,
} from '../../utils/files'
import { RESOURCE_TYPE_LABELS } from '../../utils/resourceMeta'
import ResourceIcon from '../ResourceIcon'
import styles from './AddSources.module.css'

type UploadFilesTabProps = {
  onAddFiles: (files: File[]) => Promise<void>
}

function fileKey(file: File): string {
  return `${file.name}:${file.size}`
}

export default function UploadFilesTab({ onAddFiles }: UploadFilesTabProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)

  function acceptFiles(incoming: File[]) {
    const problems: string[] = []
    const accepted: File[] = []

    for (const file of incoming) {
      if (!ACCEPTED_EXTENSIONS.includes(extensionOf(file.name))) {
        problems.push(`${file.name}: unsupported file type`)
      } else if (file.size > MAX_FILE_SIZE) {
        problems.push(`${file.name}: larger than ${formatFileSize(MAX_FILE_SIZE)}`)
      } else if (file.size === 0) {
        problems.push(`${file.name}: the file is empty`)
      } else {
        accepted.push(file)
      }
    }

    setFiles((current) => {
      const known = new Set(current.map(fileKey))
      return [...current, ...accepted.filter((file) => !known.has(fileKey(file)))]
    })
    setError(problems.length > 0 ? problems.join('. ') : null)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    acceptFiles(Array.from(event.dataTransfer.files))
  }

  function handleZoneKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      inputRef.current?.click()
    }
  }

  async function handleUpload() {
    setBusy(true)
    setError(null)
    try {
      await onAddFiles(files)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not add the files. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={styles.tab}>
      <div
        className={cx(styles.dropzone, dragging && styles.dragging)}
        role="button"
        tabIndex={0}
        aria-label="Choose files to upload"
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleZoneKeyDown}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <Upload size={28} className={styles.dropIcon} aria-hidden="true" />
        <span className={styles.dropTitle}>Drag and drop files here, or click to browse</span>
        <span className={styles.hint}>PDF, DOCX, TXT, Markdown or CSV · up to {formatFileSize(MAX_FILE_SIZE)} each</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTRIBUTE}
          className={styles.srOnly}
          tabIndex={-1}
          onChange={(event) => {
            acceptFiles(Array.from(event.target.files ?? []))
            event.target.value = ''
          }}
        />
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {files.length > 0 && (
        <ul className={styles.fileList} aria-label="Selected files">
          {files.map((file) => {
            const type = resourceTypeFromFile(file.name)
            return (
              <li key={fileKey(file)} className={styles.file}>
                {type && <ResourceIcon type={type} />}
                <div className={styles.fileText}>
                  <span className={styles.fileName}>{file.name}</span>
                  <span className={styles.fileMeta}>
                    {type ? RESOURCE_TYPE_LABELS[type] : 'File'} · {formatFileSize(file.size)}
                  </span>
                </div>
                <IconButton
                  label={`Remove ${file.name}`}
                  onClick={() => setFiles((current) => current.filter((item) => item !== file))}
                >
                  <X size={16} aria-hidden="true" />
                </IconButton>
              </li>
            )
          })}
        </ul>
      )}

      <div className={styles.actions}>
        <Button onClick={handleUpload} loading={busy} disabled={files.length === 0}>
          {files.length > 1 ? `Upload ${files.length} files` : 'Upload file'}
        </Button>
      </div>
    </div>
  )
}
