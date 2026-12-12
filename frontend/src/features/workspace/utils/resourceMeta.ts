import type { ResourceStatus, ResourceType } from '../types/workspace.types'

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  PDF: 'PDF',
  DOCX: 'DOCX',
  TXT: 'Text file',
  CSV: 'CSV',
  WEBSITE: 'Website',
  YOUTUBE: 'YouTube',
  TEXT: 'Pasted text',
}

export const RESOURCE_STATUS_LABELS: Record<ResourceStatus, string> = {
  PROCESSING: 'Processing',
  COMPLETED: 'Ready',
  FAILED: 'Failed',
}
