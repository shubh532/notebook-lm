import type { ChatCitation, NotebookResource } from '../types/workspace.types'

export type AiAnswer = {
  content: string
  citations: ChatCitation[]
}

type Variant = (sources: NotebookResource[]) => string

type Template = {
  keywords: string[]
  sourceHints: string[]
  variants: Variant[]
}

const MAX_CITATIONS = 2

function bulletList(sources: NotebookResource[], limit = 5): string {
  return sources
    .slice(0, limit)
    .map((source) => `- ${source.title}`)
    .join('\n')
}

const TEMPLATES: Template[] = [
  {
    keywords: ['rag', 'retrieval-augmented', 'retrieval augmented'],
    sourceHints: ['rag', 'retrieval', 'hybrid'],
    variants: [
      () =>
        'Retrieval-Augmented Generation (RAG) is an architecture that combines information retrieval with language model generation.\n\nInstead of relying entirely on the model\'s internal knowledge, the system retrieves relevant information from external sources and uses it as context to generate an answer.',
      () =>
        'RAG grounds a language model in your own documents. A question is embedded, the most similar chunks are retrieved, and they are placed in the prompt so the model answers from evidence it can cite.\n\nThe main benefits are fresher knowledge, fewer unsupported claims and answers that can be traced back to a source.',
    ],
  },
  {
    keywords: ['vector', 'index', 'pgvector'],
    sourceHints: ['vector', 'pgvector', 'embedding'],
    variants: [
      () =>
        'Vector databases store embeddings and answer nearest-neighbour queries efficiently.\n\n- Approximate indexes such as HNSW and IVF trade a little recall for much lower latency.\n- The distance metric (cosine, inner product or L2) should match how the embedding model was trained.\n- pgvector keeps vectors next to relational data, which simplifies operations.',
      () =>
        'Your sources describe vector search as the retrieval backbone of the pipeline. Embeddings are indexed once, then queried by similarity.\n\nThe practical decision is whether to use a dedicated engine or an extension like pgvector, which depends on scale and filtering needs.',
    ],
  },
  {
    keywords: ['embedding', 'embed'],
    sourceHints: ['embedding', 'vector', 'semantic'],
    variants: [
      () =>
        'Embedding models map text to dense vectors so that semantically similar passages end up close together.\n\nWhen comparing models, look at retrieval benchmarks, dimensionality, maximum input length and cost. Embeddings from different models are not interchangeable, so switching models means re-embedding the whole corpus.',
      () =>
        'The sources recommend evaluating embedding models on your own documents rather than relying only on public leaderboards.\n\n- Measure recall@k on real questions.\n- Check input length limits.\n- Plan for the cost of re-embedding when you change models.',
    ],
  },
  {
    keywords: ['summar', 'overview', 'tl;dr', 'tldr'],
    sourceHints: [],
    variants: [
      (sources) =>
        `Here is a summary across your ${sources.length} selected ${sources.length === 1 ? 'source' : 'sources'}.\n\nThe material centres on building grounded AI systems: retrieving relevant content, generating answers from it and evaluating quality.\n\n${bulletList(sources)}`,
      (sources) =>
        `In short, your selected sources cover how retrieval, embeddings and language models fit together.\n\nSources considered:\n${bulletList(sources)}\n\nAsk about a specific topic and I will point to the most relevant passages.`,
    ],
  },
  {
    keywords: ['key concept', 'concepts', 'main idea', 'important'],
    sourceHints: ['rag', 'llm', 'embedding'],
    variants: [
      () =>
        'The key concepts in these documents are:\n\n- Retrieval: finding the passages most relevant to a question.\n- Embeddings: vector representations that capture meaning.\n- Chunking: splitting documents into retrievable units.\n- Grounding: constraining answers to retrieved evidence.\n- Evaluation: measuring retrieval and answer quality separately.',
      () =>
        'Four ideas recur across your sources: how documents are split and embedded, how they are retrieved, how the model is instructed to use them, and how the result is evaluated.',
    ],
  },
  {
    keywords: ['compare', 'difference', 'versus', ' vs '],
    sourceHints: ['hybrid', 'rerank', 'vector'],
    variants: [
      () =>
        'The sources contrast a few approaches:\n\n- Lexical search is strong on exact terms and identifiers.\n- Vector search captures paraphrase and meaning.\n- Hybrid search merges both, and a cross-encoder reranker polishes the final order.\n\nHybrid retrieval with reranking is the most robust, at the cost of extra latency.',
      () =>
        'Comparing the approaches discussed: dense retrieval is flexible but can miss exact keywords, lexical retrieval is precise but literal, and fusing the two usually gives the best recall.',
    ],
  },
  {
    keywords: ['question', 'research', 'further', 'next step'],
    sourceHints: ['evaluation', 'roadmap', 'rag'],
    variants: [
      () =>
        'Questions worth exploring next:\n\n- Which chunk size and overlap give the best recall on our documents?\n- Does reranking improve answer quality enough to justify the latency?\n- How should citation accuracy be measured and monitored?\n- When is fine-tuning preferable to retrieval?',
      () =>
        'Based on the gaps in your sources, consider researching evaluation methodology, embedding model selection for your document mix, and how to handle questions the sources cannot answer.',
    ],
  },
]

const FALLBACK: Template = {
  keywords: [],
  sourceHints: [],
  variants: [
    (sources) =>
      `Based on your selected sources, the most relevant material is:\n\n${bulletList(sources, 3)}\n\nThese documents discuss the building blocks of retrieval-grounded AI. Try asking about RAG, embeddings, vector databases or evaluation for a more specific answer.`,
    () =>
      'I found related material in your selected sources, but nothing that answers this directly. Try rephrasing, or add a source that covers the topic.',
  ],
}

const NO_SOURCES_MESSAGE =
  'No sources are selected. Select at least one processed source in the Sources panel and I will answer using only those.'

function hash(value: string): number {
  let result = 0
  for (const char of value) result = (result * 31 + char.charCodeAt(0)) % 9973
  return result
}

function pageFor(resource: NotebookResource, key: string): number | undefined {
  if (resource.type !== 'PDF' && resource.type !== 'DOCX') return undefined
  return (hash(`${resource.id}:${key}`) % 14) + 2
}

function pickSources(template: Template, sources: NotebookResource[]): NotebookResource[] {
  const hinted = sources.filter((source) =>
    template.sourceHints.some((hint) => source.title.toLowerCase().includes(hint)),
  )
  const rest = sources.filter((source) => !hinted.includes(source))
  return [...hinted, ...rest].slice(0, MAX_CITATIONS)
}

export function buildAiAnswer(question: string, sources: NotebookResource[], variant = 0): AiAnswer {
  if (sources.length === 0) return { content: NO_SOURCES_MESSAGE, citations: [] }

  const lowered = ` ${question.toLowerCase()} `
  const template =
    TEMPLATES.find((candidate) => candidate.keywords.some((keyword) => lowered.includes(keyword))) ??
    FALLBACK

  const render = template.variants[variant % template.variants.length]
  const key = `${template.keywords[0] ?? 'general'}:${variant}`

  return {
    content: render(sources),
    citations: pickSources(template, sources).map((source, index) => ({
      id: `${source.id}-${index}-${variant}`,
      resourceId: source.id,
      title: source.title,
      page: pageFor(source, key),
    })),
  }
}

export const SUGGESTED_PROMPTS = [
  'Summarize all my sources.',
  'What are the key concepts in these documents?',
  'Compare the approaches discussed in my sources.',
  'Identify important questions for further research.',
]
