import type { ResourceType } from '../types/workspace.types'

export const ACCEPTED_EXTENSIONS = ['pdf', 'docx', 'txt', 'md', 'csv']
export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(',')
export const MAX_FILE_SIZE = 20 * 1024 * 1024

const PREVIEW_LIMIT = 4000

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase()
}

export function resourceTypeFromFile(name: string): ResourceType | null {
  switch (extensionOf(name)) {
    case 'pdf':
      return 'PDF'
    case 'docx':
      return 'DOCX'
    case 'txt':
    case 'md':
      return 'TXT'
    case 'csv':
      return 'CSV'
    default:
      return null
  }
}

export async function readPreviewText(file: File, type: ResourceType): Promise<string> {
  if (type === 'TXT' || type === 'CSV') {
    try {
      const text = await file.text()
      return text.slice(0, PREVIEW_LIMIT)
    } catch {
      return `Could not read a preview of ${file.name}.`
    }
  }
  return `Text extraction for ${file.name} will run once the document is processed on the server. This is a simulated preview.`
}
