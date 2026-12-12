export type ResourceType = 'PDF' | 'DOCX' | 'TXT' | 'CSV' | 'WEBSITE' | 'YOUTUBE' | 'TEXT'

export type ResourceStatus = 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface NotebookResource {
  id: string
  title: string
  type: ResourceType
  sourceUrl?: string
  size?: number
  status: ResourceStatus
  isSelected: boolean
  addedAt: string
  extractedText?: string
}

export interface LibraryResource {
  id: string
  title: string
  type: ResourceType
  addedAt: string
  sourceUrl?: string
  size?: number
  extractedText?: string
}

export interface NotebookNote {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface NoteDraft {
  id?: string
  title: string
  content: string
}

export type ChatRole = 'user' | 'assistant'

export type ChatFeedback = 'like' | 'dislike'

export interface ChatCitation {
  id: string
  resourceId: string
  title: string
  page?: number
}

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  createdAt: string
  citations: ChatCitation[]
  feedback: ChatFeedback | null
}

export interface WebSearchResult {
  id: string
  title: string
  domain: string
  url: string
  description: string
  publishedAt?: string
  content: string
}

export type WorkspaceSession = {
  resources: NotebookResource[]
  notes: NotebookNote[]
  messages: ChatMessage[]
}
