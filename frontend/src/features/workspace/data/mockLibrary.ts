import type { LibraryResource } from '../types/workspace.types'

const DAY_MS = 86_400_000
const MB = 1024 * 1024

function ago(days: number): string {
  return new Date(Date.now() - days * DAY_MS).toISOString()
}

export const mockLibrary: LibraryResource[] = [
  {
    id: 'lib-ai-strategy',
    title: 'Quarterly AI Strategy.pdf',
    type: 'PDF',
    size: 1.3 * MB,
    addedAt: ago(30),
    extractedText:
      'The strategy focuses on three bets: grounded assistants for internal knowledge, automated document workflows, and an evaluation platform shared across teams.',
  },
  {
    id: 'lib-neural-primer',
    title: 'Neural Networks Primer.pdf',
    type: 'PDF',
    size: 2.2 * MB,
    addedAt: ago(45),
    extractedText:
      'A neural network is a stack of layers that transform inputs through learned weights and non-linear activations. Training adjusts the weights by gradient descent on a loss function.',
  },
  {
    id: 'lib-data-eng',
    title: 'Data Engineering Handbook.docx',
    type: 'DOCX',
    size: 1.0 * MB,
    addedAt: ago(60),
    extractedText:
      'Reliable pipelines are idempotent, observable and tested. Prefer incremental processing, explicit schemas and clear ownership of every dataset.',
  },
  {
    id: 'lib-knowledge-graphs',
    title: 'Knowledge Graphs Overview',
    type: 'WEBSITE',
    sourceUrl: 'https://example.org/knowledge-graphs-overview',
    addedAt: ago(20),
    extractedText:
      'Knowledge graphs represent entities and relationships as nodes and edges, enabling structured queries and multi-hop reasoning that complement vector search.',
  },
  {
    id: 'lib-finetune-vs-rag',
    title: 'Fine-tuning vs RAG.txt',
    type: 'TXT',
    size: 9 * 1024,
    addedAt: ago(15),
    extractedText:
      'Use RAG when knowledge changes often or needs citations. Use fine-tuning to change style, format or domain behaviour. Many systems combine both.',
  },
  {
    id: 'lib-serving-benchmarks',
    title: 'Model Serving Benchmarks.csv',
    type: 'CSV',
    size: 52 * 1024,
    addedAt: ago(8),
    extractedText:
      'model,p50_ms,p95_ms,tokens_per_s\nsmall,120,260,95\nmedium,240,520,60\nlarge,610,1300,28',
  },
]
