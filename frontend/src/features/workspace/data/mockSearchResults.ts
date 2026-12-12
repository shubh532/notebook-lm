import type { WebSearchResult } from '../types/workspace.types'

export const mockSearchResults: WebSearchResult[] = [
  {
    id: 'web-rag-overview',
    title: 'Retrieval-Augmented Generation — Technical Overview',
    domain: 'ai-engineering.example.org',
    url: 'https://ai-engineering.example.org/rag-technical-overview',
    description:
      'A practical walkthrough of RAG: ingestion, retrieval, prompt construction and how to measure answer faithfulness.',
    publishedAt: '2026-03-12',
    content:
      'Retrieval-Augmented Generation grounds a language model in external knowledge. This overview explains ingestion pipelines, retrieval strategies, prompt construction and evaluation of faithfulness and answer relevance.',
  },
  {
    id: 'web-vector-databases',
    title: 'Understanding Vector Databases',
    domain: 'vectors.example.com',
    url: 'https://vectors.example.com/understanding-vector-databases',
    description:
      'How vector databases index embeddings, what approximate nearest-neighbour search trades off, and when to use one.',
    publishedAt: '2026-02-03',
    content:
      'Vector databases store embeddings and support similarity search. This article compares HNSW and IVF indexes, discusses recall versus latency, and covers filtering and hybrid queries.',
  },
  {
    id: 'web-advanced-rag',
    title: 'Advanced RAG Techniques',
    domain: 'llm-patterns.example.dev',
    url: 'https://llm-patterns.example.dev/advanced-rag-techniques',
    description:
      'Query rewriting, hybrid retrieval, reranking and context compression for higher quality grounded answers.',
    publishedAt: '2026-04-21',
    content:
      'Beyond naive RAG: rewrite queries, combine lexical and vector retrieval, rerank candidates with a cross-encoder, and compress context to fit the window while keeping the evidence.',
  },
  {
    id: 'web-embedding-semantic-search',
    title: 'Embedding Models and Semantic Search',
    domain: 'ml-notes.example.net',
    url: 'https://ml-notes.example.net/embedding-models-semantic-search',
    description:
      'Choosing an embedding model: benchmarks, dimensionality, multilingual support and re-embedding costs.',
    publishedAt: '2025-12-09',
    content:
      'Semantic search depends on embedding quality. Compare benchmark scores with results on your own data, and plan for re-embedding when you change models.',
  },
  {
    id: 'web-chunking-guide',
    title: 'A Practical Guide to Chunking Documents for LLMs',
    domain: 'ai-engineering.example.org',
    url: 'https://ai-engineering.example.org/chunking-documents-guide',
    description:
      'Fixed, recursive and structure-aware chunking compared, with guidance on size and overlap.',
    publishedAt: '2026-01-18',
    content:
      'Chunking quality sets a ceiling on retrieval quality. This guide compares fixed-size, recursive and structure-aware splitters and shows how to tune size and overlap against a question set.',
  },
  {
    id: 'web-hybrid-search',
    title: 'Hybrid Search: Combining BM25 and Vector Retrieval',
    domain: 'search-systems.example.io',
    url: 'https://search-systems.example.io/hybrid-search-bm25-vectors',
    description:
      'Why lexical and semantic retrieval complement each other and how reciprocal rank fusion merges them.',
    publishedAt: '2026-05-02',
    content:
      'Hybrid search merges BM25 and vector results. Reciprocal rank fusion is a robust default, and a cross-encoder reranker can polish the final ordering.',
  },
  {
    id: 'web-llm-evaluation',
    title: 'Evaluating LLM Applications in Production',
    domain: 'llm-patterns.example.dev',
    url: 'https://llm-patterns.example.dev/evaluating-llm-applications',
    description:
      'Offline question sets, faithfulness checks and monitoring for grounded assistants.',
    publishedAt: '2026-03-30',
    content:
      'Build a fixed evaluation set, track faithfulness and citation accuracy, and monitor drift in production traffic so regressions are caught early.',
  },
  {
    id: 'web-transformers-intro',
    title: 'The Transformer Architecture for Practitioners',
    domain: 'ml-notes.example.net',
    url: 'https://ml-notes.example.net/transformer-architecture-practitioners',
    description:
      'Self-attention, positional encodings and scaling behaviour explained without the heavy maths.',
    publishedAt: '2025-11-14',
    content:
      'Transformers use self-attention to relate every token to every other token. This primer covers the building blocks and what they imply for context length and cost.',
  },
]
