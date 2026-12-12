import type { NotebookNote } from '../types/workspace.types'

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

function ago(ms: number): string {
  return new Date(Date.now() - ms).toISOString()
}

export const mockNotes: NotebookNote[] = [
  {
    id: 'note-rag-overview',
    title: 'RAG Architecture Overview',
    content:
      'Pipeline: ingest, chunk, embed, index, retrieve, rerank, generate, cite.\n\nKey risks: poor chunking, stale indexes, and answers that drift from the retrieved context.',
    createdAt: ago(6 * DAY_MS),
    updatedAt: ago(3 * HOUR_MS),
  },
  {
    id: 'note-vector-comparison',
    title: 'Vector Database Comparison',
    content:
      'pgvector: keeps vectors next to relational data, simple operations.\nDedicated engines: better scale-out and filtering features, extra infrastructure.\n\nDecision: start with pgvector, revisit past a few million chunks.',
    createdAt: ago(5 * DAY_MS),
    updatedAt: ago(DAY_MS),
  },
  {
    id: 'note-interview-questions',
    title: 'Important Interview Questions',
    content:
      '1. How do you choose a chunk size?\n2. What is the difference between bi-encoders and cross-encoders?\n3. How do you evaluate a RAG pipeline end to end?\n4. When would you prefer fine-tuning over retrieval?',
    createdAt: ago(4 * DAY_MS),
    updatedAt: ago(2 * DAY_MS),
  },
  {
    id: 'note-embedding-research',
    title: 'Embedding Models Research',
    content:
      'Compare recall@10 on our own documents, not only public benchmarks. Check max input length and dimensionality, since both affect storage and cost.',
    createdAt: ago(3 * DAY_MS),
    updatedAt: ago(4 * DAY_MS),
  },
]
