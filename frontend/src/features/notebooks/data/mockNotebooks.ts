import type { Notebook } from '../types'

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

function ago(ms: number): string {
  return new Date(Date.now() - ms).toISOString()
}

export const mockNotebooks: Notebook[] = [
  {
    id: 'nb-ai-engineering',
    title: 'AI Engineering Research',
    description: 'Researching RAG, LLMs, embeddings, vector databases, and AI architecture.',
    sourceCount: 8,
    updatedAt: ago(35 * 60_000),
    createdAt: ago(14 * DAY_MS),
    isStarred: true,
  },
  {
    id: 'nb-system-design',
    title: 'System Design Preparation',
    description:
      'Architecture concepts, scalability, distributed systems, and interview preparation.',
    sourceCount: 12,
    updatedAt: ago(2 * HOUR_MS),
    createdAt: ago(40 * DAY_MS),
    isStarred: true,
  },
  {
    id: 'nb-ai-research',
    title: 'Artificial Intelligence Research',
    description: 'RAG, LLMs, embeddings, vector databases, and AI engineering.',
    sourceCount: 8,
    updatedAt: ago(DAY_MS + 3 * HOUR_MS),
    createdAt: ago(32 * DAY_MS),
    isStarred: true,
  },
  {
    id: 'nb-spring-boot',
    title: 'Spring Boot Documentation',
    description: 'Spring Security, microservices, JPA, and backend architecture.',
    sourceCount: 15,
    updatedAt: ago(2 * DAY_MS + 5 * HOUR_MS),
    createdAt: ago(60 * DAY_MS),
    isStarred: false,
  },
  {
    id: 'nb-dbms',
    title: 'Database Management Systems',
    description: 'SQL, indexing, transactions, normalization, and query optimization.',
    sourceCount: 6,
    updatedAt: ago(4 * DAY_MS + 2 * HOUR_MS),
    createdAt: ago(75 * DAY_MS),
    isStarred: false,
  },
  {
    id: 'nb-frontend',
    title: 'Frontend Engineering',
    description: 'React, TypeScript, performance optimization, and frontend architecture.',
    sourceCount: 9,
    updatedAt: ago(7 * DAY_MS + HOUR_MS),
    createdAt: ago(90 * DAY_MS),
    isStarred: false,
  },
  {
    id: 'nb-ai-product',
    title: 'AI Product Research',
    description: 'Research, product ideas, technical documentation, and business analysis.',
    sourceCount: 4,
    updatedAt: ago(7 * DAY_MS + 6 * HOUR_MS),
    createdAt: ago(21 * DAY_MS),
    isStarred: false,
  },
]
