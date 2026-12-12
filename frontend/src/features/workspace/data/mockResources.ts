import type { NotebookResource } from '../types/workspace.types'

const DAY_MS = 86_400_000
const MB = 1024 * 1024

function ago(days: number): string {
  return new Date(Date.now() - days * DAY_MS).toISOString()
}

export const mockResources: NotebookResource[] = [
  {
    id: 'res-rag-architecture',
    title: 'RAG Architecture.pdf',
    type: 'PDF',
    size: 2.4 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(12),
    extractedText:
      'Retrieval-Augmented Generation (RAG) combines an information retrieval component with a generative language model. A typical pipeline ingests documents, splits them into chunks, embeds each chunk and stores the vectors in an index.\n\nAt query time the user question is embedded, the most similar chunks are retrieved, and they are inserted into the prompt as grounding context. The model is instructed to answer only from that context and to cite the chunks it used.\n\nProduction systems add query rewriting, hybrid retrieval, reranking and evaluation loops to keep answers faithful to the sources.',
  },
  {
    id: 'res-vector-notes',
    title: 'Vector Database Notes.pdf',
    type: 'PDF',
    size: 1.1 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(11),
    extractedText:
      'Vector databases store high-dimensional embeddings and answer nearest-neighbour queries. Approximate indexes such as HNSW and IVF trade a small amount of recall for large gains in latency.\n\nKey design choices include the distance metric (cosine, inner product, L2), index parameters (M, efConstruction, nlist) and whether vectors live in a dedicated engine or alongside relational data, as with pgvector.',
  },
  {
    id: 'res-llm-fundamentals',
    title: 'LLM Fundamentals.pdf',
    type: 'PDF',
    size: 3.2 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(10),
    extractedText:
      'Large language models are transformer networks trained to predict the next token over very large text corpora. After pre-training they are usually aligned with instruction tuning and preference optimisation.\n\nContext windows, sampling temperature and system prompts are the main levers developers control at inference time.',
  },
  {
    id: 'res-embedding-survey',
    title: 'Embedding Models Survey.pdf',
    type: 'PDF',
    size: 1.8 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(9),
    extractedText:
      'Text embedding models map passages to dense vectors so that semantically similar text lands close together. Modern models are trained contrastively on large pairs of related texts.\n\nWhen choosing a model, compare retrieval benchmarks, vector dimensionality, maximum input length and cost. Embeddings from different models are not interchangeable, so changing models means re-embedding the corpus.',
  },
  {
    id: 'res-pgvector-docs',
    title: 'pgvector Documentation',
    type: 'WEBSITE',
    sourceUrl: 'https://github.com/pgvector/pgvector',
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(8),
    extractedText:
      'pgvector is a PostgreSQL extension for vector similarity search. It adds a vector column type, exact and approximate nearest-neighbour search, and supports L2 distance, inner product and cosine distance.\n\nIndexes: HNSW gives better query performance and recall, IVFFlat builds faster and uses less memory. Create the index after loading the initial data.',
  },
  {
    id: 'res-transformer-explained',
    title: 'Transformer Architecture Explained.docx',
    type: 'DOCX',
    size: 0.9 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(7),
    extractedText:
      'The transformer replaces recurrence with self-attention: every token attends to every other token, weighted by learned relevance scores. Multi-head attention lets the model look at several relationships in parallel.\n\nPositional encodings give the model a sense of order, and stacked feed-forward layers with residual connections make the network deep and trainable.',
  },
  {
    id: 'res-chunking',
    title: 'Chunking Strategies.txt',
    type: 'TXT',
    size: 14 * 1024,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(6),
    extractedText:
      'Chunking splits documents into retrievable units. Fixed-size chunks with overlap are simple and predictable. Structure-aware chunking follows headings and paragraphs and usually yields more coherent passages.\n\nTypical starting points are 300 to 800 tokens with 10 to 20 percent overlap. Always evaluate retrieval quality on real questions before settling on a size.',
  },
  {
    id: 'res-attention-video',
    title: 'Attention Is All You Need — Walkthrough',
    type: 'YOUTUBE',
    sourceUrl: 'https://www.youtube.com/watch?v=kCc8FmEb1nY',
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(5),
    extractedText:
      '[00:00] Introduction to sequence modelling and why recurrence is slow.\n[04:12] Scaled dot-product attention, step by step.\n[11:40] Multi-head attention and why several heads help.\n[19:05] Putting the encoder and decoder together and training details.',
  },
  {
    id: 'res-retrieval-metrics',
    title: 'Retrieval Evaluation Metrics.csv',
    type: 'CSV',
    size: 38 * 1024,
    status: 'FAILED',
    isSelected: false,
    addedAt: ago(4),
    extractedText: 'metric,description\nrecall@k,Share of relevant chunks found in the top k\nmrr,Mean reciprocal rank of the first relevant chunk\nndcg,Rank-aware gain of the retrieved list',
  },
  {
    id: 'res-roadmap-notes',
    title: 'Meeting Notes — AI Roadmap',
    type: 'TEXT',
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(3),
    extractedText:
      'Priorities for next quarter: ship notebook-grounded chat with citations, add hybrid retrieval, and build an evaluation set of 100 real questions.\n\nOpen question: which embedding model gives the best recall at acceptable cost for our document mix?',
  },
  {
    id: 'res-prompt-guide',
    title: 'Prompt Engineering Guide.pdf',
    type: 'PDF',
    size: 2.0 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(3),
    extractedText:
      'Good prompts state the role, the task, the constraints and the output format. For grounded answers, instruct the model to use only the provided context and to say when the context is insufficient.\n\nFew-shot examples and explicit citation formats improve consistency.',
  },
  {
    id: 'res-hybrid-search',
    title: 'Hybrid Search Techniques.pdf',
    type: 'PDF',
    size: 1.5 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(2),
    extractedText:
      'Hybrid search combines lexical retrieval (BM25 or full-text search) with vector similarity. Lexical search is strong on exact terms and identifiers; vectors capture paraphrase and meaning.\n\nResults are merged with reciprocal rank fusion or a weighted score before an optional reranking step.',
  },
  {
    id: 'res-reranking',
    title: 'Reranking Models Comparison.docx',
    type: 'DOCX',
    size: 0.7 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(2),
    extractedText:
      'Cross-encoder rerankers score each query and passage pair jointly, which is more accurate than comparing independent embeddings but slower. A common pattern is to retrieve 50 candidates cheaply and rerank the top 10.',
  },
  {
    id: 'res-llm-eval',
    title: 'LLM Evaluation Cookbook',
    type: 'WEBSITE',
    sourceUrl: 'https://example.org/llm-evaluation-cookbook',
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(1),
    extractedText:
      'Evaluate RAG systems on retrieval quality and answer quality separately. Track faithfulness (is every claim supported by the context), answer relevance and citation accuracy on a fixed question set.',
  },
  {
    id: 'res-architecture-patterns',
    title: 'AI Architecture Patterns.pdf',
    type: 'PDF',
    size: 2.7 * MB,
    status: 'COMPLETED',
    isSelected: true,
    addedAt: ago(1),
    extractedText:
      'Common patterns for AI products include retrieval-augmented generation, tool-using agents, and multi-stage pipelines with guardrails. Keep model providers behind an interface so they can be swapped without touching business logic.',
  },
]
