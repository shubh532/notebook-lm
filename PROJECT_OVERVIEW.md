# Notebook-LM — Complete Backend Project Overview

## 1. Project Overview

**Project Name:** Notebook-LM  
**Project Type:** AI-powered knowledge management and research assistant  
**Architecture:** Modular monolith, designed for future scalability  
**Backend:** Java 21 + Spring Boot 4.2.0  
**Frontend:** React + TypeScript + Vite + Material UI  
**Database:** PostgreSQL + pgvector  
**Database Migration:** Flyway  
**File Storage:** AWS S3  
**Authentication:** JWT-based cookie authentication  
**AI Architecture:** Provider-agnostic, pluggable AI integration

### Product Vision

Build an AI-powered research and knowledge assistant inspired by Google NotebookLM.

Users can create personal notebooks, upload documents, process their content, and interact with their sources through conversational AI.

The application should:
- Allow users to organize information into personal notebooks.
- Support document uploads and version management.
- Extract and process document content.
- Generate embeddings and index documents.
- Answer questions grounded in uploaded sources.
- Provide verifiable citations for AI-generated answers.
- Support advanced Retrieval-Augmented Generation (RAG).
- Generate summaries, study guides, FAQs, and other useful artifacts.

The core product principle is **source-grounded AI**: answers should be based on the user's uploaded information rather than unsupported model knowledge.

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Programming Language | Java 21 |
| Backend Framework | Spring Boot 4.2.0 |
| Security | Spring Security 7 |
| API | REST APIs |
| Authentication | JWT + Refresh Tokens |
| ORM | Spring Data JPA / Hibernate |
| Database | PostgreSQL |
| Vector Database | PostgreSQL + pgvector |
| Database Migration | Flyway |
| File Storage | AWS S3 |
| AI Integration | Provider-agnostic architecture |
| Initial AI Provider | Google Gemini |
| Future AI Providers | OpenAI, Anthropic Claude, and others |
| Embedding Integration | Provider-independent abstraction |
| Validation | Jakarta Bean Validation |
| Build Tool | Maven |
| Testing | JUnit 5, Spring Boot Test |
| Frontend | React + TypeScript + Vite |
| UI Library | Material UI |
| HTTP Client | Axios |
| Monitoring | Spring Boot Actuator |

Use dependency versions managed by the Spring Boot parent wherever possible. Verify compatibility with Spring Boot 4.2.0 before adding libraries.

---

## 3. Core Business Requirements

### 3.1 User Management
- User registration and login.
- User logout.
- Access-token refresh.
- Profile management.
- Each user can access only their own notebooks.
- Secure password storage.

### 3.2 Notebook Management
- Create, update, delete, and list notebooks.
- Every notebook belongs to one user.
- A notebook can contain multiple sources.
- Users can start conversations within a notebook.
- Conversations must use only the sources belonging to that notebook.

### 3.3 Source Management
- Upload documents into notebooks.
- Store original files in AWS S3.
- Store document metadata in PostgreSQL.
- Maintain source versions.
- Track processing status.
- Process documents asynchronously.
- Extract and normalize text.
- Split content into chunks.
- Generate embeddings.
- Store chunks and embeddings for retrieval.

### 3.4 AI Conversations
- Create notebook-specific conversations.
- Ask questions about uploaded documents.
- Retrieve relevant source content before generating answers.
- Generate answers using a configurable AI provider.
- Return citations associated with the generated answer.
- Persist conversation history.
- Support cases where the uploaded documents do not contain a relevant answer.

### 3.5 Advanced RAG
Implement an advanced RAG pipeline with:

1. Query preprocessing.
2. Query embedding generation.
3. Vector similarity retrieval.
4. Full-text retrieval.
5. Hybrid retrieval.
6. Candidate fusion.
7. Reranking.
8. Context construction.
9. AI response generation.
10. Citation mapping and persistence.

### 3.6 Generated Artifacts

Support generation of:
- Document summaries.
- Study guides.
- FAQs.
- Structured notes.
- Question sets.
- Learning materials.
- Other notebook-specific artifacts.

---

## 4. System Architecture

Use a **modular monolith** initially.

Do not introduce microservices without a concrete operational or scaling requirement.

The backend should have clear module boundaries and use dependency inversion for external integrations.

### High-Level Architecture

```text
                   React Frontend
                         |
                         v
                  REST API Layer
                         |
                         v
                 Spring Security
                         |
                         v
                 Application Layer
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
       Auth           Notebook       Conversation
          |              |              |
          v              v              v
       User          Source Mgmt      RAG Pipeline
                         |              |
                         v              v
                  Document Processing  AI Abstraction
                         |              |
                         v              v
                    Embeddings      AI Provider Adapter
                         |              |
                         v              v
                    PostgreSQL       Gemini initially
                    + pgvector       Other providers later

                         |
             +-----------+-----------+
             |                       |
             v                       v
          AWS S3                External Services
```

### Suggested Package Structure

Use `com.backend.notebook` as the expected root package.

```text
com.backend.notebook
│
├── NotebookApplication.java
│
├── config/
│   ├── SecurityConfig.java
│   ├── JwtConfig.java
│   ├── CorsConfig.java
│   └── ...
│
├── common/
│   ├── exception/
│   ├── response/
│   ├── validation/
│   └── util/
│
├── auth/
│   ├── controller/
│   ├── service/
│   ├── dto/
│   ├── security/
│   └── entity/
│
├── user/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   ├── dto/
│   └── entity/
│
├── notebook/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   ├── dto/
│   └── entity/
│
├── source/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   ├── storage/
│   ├── processing/
│   └── entity/
│
├── document/
│   ├── extraction/
│   ├── normalization/
│   ├── chunking/
│   └── processing/
│
├── embedding/
│   ├── service/
│   ├── model/
│   └── repository/
│
├── ai/
│   ├── api/
│   ├── provider/
│   │   ├── gemini/
│   │   ├── openai/
│   │   └── anthropic/
│   ├── orchestration/
│   ├── prompt/
│   └── config/
│
├── rag/
│   ├── retrieval/
│   ├── fusion/
│   ├── reranking/
│   ├── context/
│   └── citation/
│
├── conversation/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   └── entity/
│
└── artifact/
    ├── controller/
    ├── service/
    ├── repository/
    └── entity/
```

Keep controllers thin. Put business logic in application services, database operations in repositories, and external integrations behind interfaces and adapters.

---

## 5. Provider-Agnostic AI Architecture

### 5.1 Core Requirement

The AI provider may change in the future.

Google Gemini is the initial provider, not a permanent architectural dependency.

The backend must support replacing Gemini with OpenAI, Anthropic Claude, or another provider without rewriting business logic.

Avoid directly using Gemini SDK classes inside:
- Notebook services.
- Conversation services.
- RAG services.
- Document-processing services.
- Artifact-generation services.

These modules must depend on provider-independent interfaces.

### 5.2 Separate AI Capabilities

Design separate abstractions for:

**Chat generation**
- Text generation.
- System and user messages.
- Context-aware responses.
- Model configuration.
- Generation parameters.

**Embedding generation**
- Text embeddings.
- Batch embedding generation.
- Model metadata.
- Vector dimension validation.

**Optional future capabilities**
- Reranking.
- Image understanding.
- Audio processing.
- Structured output generation.

Do not force all capabilities into one oversized interface.

### 5.3 Suggested AI Package Structure

```text
ai/
│
├── api/
│   ├── ChatModel.java
│   ├── EmbeddingModel.java
│   ├── ChatRequest.java
│   ├── ChatResponse.java
│   ├── EmbeddingRequest.java
│   └── EmbeddingResponse.java
│
├── provider/
│   ├── gemini/
│   │   ├── GeminiChatAdapter.java
│   │   ├── GeminiEmbeddingAdapter.java
│   │   └── GeminiConfiguration.java
│   │
│   ├── openai/
│   │   └── Future implementation
│   │
│   └── anthropic/
│       └── Future implementation
│
├── orchestration/
│   └── AiOrchestrationService.java
│
├── prompt/
│   ├── PromptTemplate.java
│   └── PromptBuilder.java
│
└── config/
    └── AiProviderProperties.java
```

### 5.4 Dependency Inversion

The application layer should depend on interfaces.

For example:

```java
public interface ChatModel {
    ChatResponse generate(ChatRequest request);
}
```

The initial provider implements this interface:

```java
@Component
public class GeminiChatAdapter implements ChatModel {

    @Override
    public ChatResponse generate(ChatRequest request) {
        // Gemini-specific implementation
    }
}
```

The conversation service depends on `ChatModel`, not `GeminiChatAdapter`.

When another provider is introduced, implement the same interface and configure the desired provider.

Use an appropriate selection mechanism when multiple providers are enabled. Avoid relying on ambiguous Spring bean injection.

### 5.5 Provider Configuration

Example:

```yaml
app:
  ai:
    chat:
      provider: ${AI_CHAT_PROVIDER:gemini}
      model: ${AI_CHAT_MODEL}
    embedding:
      provider: ${AI_EMBEDDING_PROVIDER:gemini}
      model: ${AI_EMBEDDING_MODEL}
```

Credentials:

```yaml
app:
  ai:
    providers:
      gemini:
        api-key: ${GEMINI_API_KEY:}
      openai:
        api-key: ${OPENAI_API_KEY:}
      anthropic:
        api-key: ${ANTHROPIC_API_KEY:}
```

Never commit actual credentials.

Chat and embedding providers must be independently configurable. For example, the application may use Gemini for chat and another provider for embeddings.

### 5.6 Model and Provider Metadata

Track:
- Provider name.
- Model identifier.
- Model version where available.
- Embedding dimension.
- Embedding configuration/version.
- Generation parameters where relevant.

Use metadata to make debugging, evaluation, and provider migrations easier.

### 5.7 Embedding Migration Warning

Changing chat providers is usually simpler than changing embedding providers.

Embeddings generated by different models are not necessarily compatible, even when their vector dimensions match.

When changing embedding models:
- Do not mix incompatible vector spaces.
- Track the embedding model and version.
- Plan to re-embed existing document chunks.
- Validate dimensions.
- Support a versioned migration strategy.
- Consider separate vector storage/indexes during migration.

**Design principle:** Provider changes should require adapter implementation and configuration changes, not rewrites of the business layer.

---

## 6. Database Design

Use UUID primary keys and Flyway-managed migrations.

### Main Tables

| Table | Responsibility |
|---|---|
| users | User accounts |
| refresh_token_sessions | Hashed refresh tokens, expiry, rotation, revocation |
| notebooks | Personal notebooks |
| sources | Uploaded source metadata |
| source_versions | Document version history |
| processing_jobs | Asynchronous processing status |
| source_chunks | Extracted document chunks |
| chunk_embeddings | Vector embeddings |
| conversations | Notebook conversations |
| messages | User and AI messages |
| retrieval_runs | Retrieval execution metadata |
| retrieval_candidates | Retrieved chunks and ranking information |
| message_citations | Citations associated with AI messages |
| generated_artifacts | Generated notebook artifacts |
| artifact_items | Items inside generated artifacts |

### Relationships

- One user has many notebooks.
- One notebook has many sources.
- One source has many versions.
- One source version has multiple processing jobs and chunks.
- One chunk can have an embedding.
- One notebook has many conversations.
- One conversation has many messages.
- One AI message can have multiple citations.
- One retrieval run has multiple retrieval candidates.
- One notebook can have multiple generated artifacts.

There is no notebook-membership table because the initial product supports personal notebooks only, not collaboration.

### Database Engineering Rules

- UUID primary keys.
- Foreign-key constraints.
- Unique constraints.
- Appropriate indexes.
- Database-level integrity constraints.
- Transactional operations.
- JSONB only when flexible structured data is justified.
- pgvector for embedding storage and similarity search.
- Consistent embedding dimensions within each vector index.
- Flyway for every schema change.
- No automatic production schema generation through Hibernate.

---

## 7. Authentication and Security

Use cookie-based JWT authentication.

### Access Token

- Signed JWT.
- HS256 initially.
- 15-minute expiration.
- HttpOnly cookie named `access_token`.
- Subject contains user UUID.
- Claims include issuer, issued-at, expiry, `jti`, and email.
- JWT is signed, not encrypted.

### Refresh Token

- Cryptographically secure opaque random token.
- 7-day expiration.
- HttpOnly cookie named `refresh_token`.
- Store only SHA-256 hash in PostgreSQL.
- Implement token rotation.
- Detect reuse of previously rotated tokens.
- Support revocation and logout.

Do not issue refresh cookies until refresh-token persistence and rotation are implemented.

### Cookie Settings

Development:
- `Secure=false` for local HTTP.
- `SameSite=Lax`.

Production:
- `Secure=true`.
- HttpOnly authentication cookies.
- HTTPS required.
- Appropriate SameSite configuration.

### Spring Security

- Stateless access-token authentication.
- Spring Security Resource Server JWT support.
- Custom BearerTokenResolver reads JWT from the access-token cookie.
- Standard JWT validation and authentication pipeline.
- BCrypt password hashing.
- CSRF protection enabled.
- Explicit CORS origins.
- Credentialed requests configured correctly.
- Notebook ownership authorization enforced separately.

### CSRF

- Use `CookieCsrfTokenRepository`.
- CSRF cookie: `XSRF-TOKEN`.
- CSRF header: `X-XSRF-TOKEN`.
- Support SPA CSRF handling.
- Initialize CSRF before login and registration.
- Refresh the CSRF token after authentication transitions where required.

### Frontend Axios

```typescript
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    "Content-Type": "application/json"
  }
});
```

Never store access or refresh tokens in localStorage or sessionStorage.

### JWT Secret

- Load from environment variables.
- Use at least 256 bits of cryptographically random key material.
- Never commit secrets.
- Make issuer and token TTL configurable.

---

## 8. Document Processing Pipeline

Document processing must be asynchronous.

### Processing Workflow

```text
Document Upload
      |
      v
Validate File
      |
      v
Verify Notebook Ownership
      |
      v
Upload Original File to S3
      |
      v
Create Source Metadata
      |
      v
Create Processing Job
      |
      v
Extract Text
      |
      v
Normalize Content
      |
      v
Split into Chunks
      |
      v
Generate Embeddings
      |
      v
Store Chunks and Embeddings
      |
      v
Mark Processing Completed
      |
      v
Source Becomes Searchable
```

### Requirements

- File-size limits.
- MIME type validation.
- Extension validation.
- Malicious file protection.
- Duplicate upload handling.
- Idempotent processing.
- Retry mechanisms.
- Processing failure tracking.
- Version management.
- S3 cleanup on deletion.
- Avoid lengthy processing in HTTP upload requests.

The document-processing layer should depend on the `EmbeddingModel` abstraction, not directly on Gemini.

---

## 9. Advanced RAG Architecture

The RAG system is a core product capability.

### Retrieval Workflow

```text
User Question
      |
      v
Query Preprocessing
      |
      v
Query Embedding
      |
      v
+-------------------------+
| Hybrid Retrieval        |
|                         |
| Vector Similarity       |
| Full-text Search        |
+-------------------------+
      |
      v
Candidate Fusion
      |
      v
Reranking
      |
      v
Top Relevant Chunks
      |
      v
Context Construction
      |
      v
Provider-independent Chat Interface
      |
      v
Configured AI Provider
      |
      v
Generated Answer
      |
      v
Citation Mapping
      |
      v
Persist Message and Citations
      |
      v
Return Response
```

### Requirements

- Retrieval scoped to the selected notebook.
- Strong user-level data isolation.
- Metadata filtering.
- Configurable top-K.
- Configurable similarity thresholds.
- Hybrid retrieval.
- Candidate fusion.
- Reranking abstraction.
- Context-window management.
- Prompt construction independent of provider SDKs.
- Citation mapping to actual source chunks.
- No fabricated citations.
- Handling for insufficient source context.
- Retrieval metadata for debugging and evaluation.

RAG orchestration must not be coupled to a particular AI vendor.

---

## 10. API Design

Use REST APIs under `/api/v1`.

### Authentication

```http
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
GET    /api/v1/auth/csrf
GET    /api/v1/auth/me
```

### Notebooks

```http
POST   /api/v1/notebooks
GET    /api/v1/notebooks
GET    /api/v1/notebooks/{notebookId}
PATCH  /api/v1/notebooks/{notebookId}
DELETE /api/v1/notebooks/{notebookId}
```

### Sources

```http
POST   /api/v1/notebooks/{notebookId}/sources
GET    /api/v1/notebooks/{notebookId}/sources
GET    /api/v1/sources/{sourceId}
DELETE /api/v1/sources/{sourceId}
GET    /api/v1/sources/{sourceId}/status
```

### Conversations

```http
POST   /api/v1/notebooks/{notebookId}/conversations
GET    /api/v1/notebooks/{notebookId}/conversations
GET    /api/v1/conversations/{conversationId}
DELETE /api/v1/conversations/{conversationId}
```

### Messages

```http
POST   /api/v1/conversations/{conversationId}/messages
GET    /api/v1/conversations/{conversationId}/messages
```

### Artifacts

```http
POST   /api/v1/notebooks/{notebookId}/artifacts
GET    /api/v1/notebooks/{notebookId}/artifacts
GET    /api/v1/artifacts/{artifactId}
DELETE /api/v1/artifacts/{artifactId}
```

These are proposed API contracts. Define DTOs, pagination, response formats, error handling, and authorization rules before implementing each endpoint.

---

## 11. Non-Functional Requirements

### Security
- Secure authentication and authorization.
- Strong password hashing.
- CSRF protection.
- CORS restrictions.
- Input validation.
- Secure file upload handling.
- Notebook-level data isolation.
- No secrets in source control.
- No sensitive information in logs.

### Performance
- Asynchronous document processing.
- Indexed PostgreSQL queries.
- Efficient vector search.
- Pagination.
- Configurable chunk size and overlap.
- Avoid unnecessary database calls.
- Avoid loading complete documents into application memory.

### Reliability
- Transaction boundaries.
- Idempotent background jobs.
- Retry and failure handling.
- Refresh-token rotation and reuse detection.
- Consistent processing states.
- Graceful handling of AI provider and S3 failures.
- Timeouts and appropriate retry policies for external services.

### Maintainability
- Modular package structure.
- Constructor-based dependency injection.
- Interface-driven external integrations.
- DTOs for API boundaries.
- Centralized exception handling.
- Structured logging.
- Environment-based configuration.
- Automated tests.
- Provider-independent AI orchestration.

### Observability
- Spring Boot Actuator.
- Health checks.
- Application metrics.
- Request correlation IDs.
- Structured logs.
- Processing-job metrics.
- AI provider latency.
- Token usage and cost tracking where available.
- Retrieval quality and latency measurements.

---

## 12. Testing Strategy

### Unit Tests
- Authentication services.
- JWT generation and validation.
- Refresh-token rotation.
- Notebook ownership authorization.
- Chunking logic.
- Embedding adapters.
- Retrieval and ranking.
- Prompt construction.
- Provider selection and error handling.

### Integration Tests
- Repository queries.
- Database constraints.
- Flyway migrations.
- Spring Security filters.
- Cookie-based authentication.
- CSRF validation.
- API authorization.
- S3 integration.
- pgvector retrieval.
- AI adapter integration using mocks or controlled test environments.

### End-to-End Tests

1. Register and log in.
2. Create a notebook.
3. Upload a document.
4. Verify processing status.
5. Wait for processing completion.
6. Ask a question.
7. Verify the generated answer.
8. Verify citations.
9. Refresh authentication.
10. Log out.
11. Verify access is revoked.

Use Testcontainers where appropriate.

---

## 13. Implementation Roadmap

Build incrementally. Each phase must compile, be testable, and have a clean Git commit.

### Phase 1 — Backend Foundation
- Spring Boot project setup.
- Dependency verification.
- PostgreSQL configuration.
- Flyway setup.
- Application profiles.
- Global exception handling.
- API response conventions.

### Phase 2 — Authentication
- User entity and repository.
- UserDetails implementation.
- Registration.
- Login.
- JWT generation and validation.
- HttpOnly access-token cookie.
- CSRF configuration.
- Refresh-token persistence and rotation.
- Logout and revocation.
- Authentication tests.

### Phase 3 — Notebook Management
- Notebook entity.
- Repository and service.
- CRUD APIs.
- Pagination.
- Ownership authorization.
- Integration tests.

### Phase 4 — Source Management
- Source metadata.
- AWS S3 integration.
- Upload API.
- File validation.
- Source versioning.
- Processing-job persistence.

### Phase 5 — Document Processing
- Text extraction.
- Content normalization.
- Chunking.
- Asynchronous execution.
- Processing status.
- Retry and failure handling.

### Phase 6 — AI and Embedding Infrastructure
- Provider-independent AI interfaces.
- AI provider configuration.
- Initial Gemini chat adapter.
- Initial Gemini embedding adapter.
- Embedding abstraction.
- pgvector integration.
- Vector persistence.
- Similarity search.
- Provider adapter tests.

### Phase 7 — Advanced RAG
- Hybrid retrieval.
- Candidate fusion.
- Reranking.
- Context construction.
- AI generation.
- Citation mapping.
- Retrieval evaluation.

### Phase 8 — Conversations
- Conversation management.
- Message persistence.
- Chat API.
- Conversation history.
- Citation responses.

### Phase 9 — Generated Artifacts
- Summary generation.
- Study guide generation.
- FAQ generation.
- Artifact persistence.

### Phase 10 — Production Readiness
- Security audit.
- Performance testing.
- Observability.
- Docker.
- CI/CD.
- AWS deployment.
- Backup and recovery.

---

## 14. Current Implementation Status

The backend is in **Phase 2 (Authentication)**. The core auth flow is implemented and compiles; it has not yet been run end to end or covered by automated tests.

### Implemented

- Spring Boot 4.2.0 with Java 21, PostgreSQL and Spring Data JPA.
- Spring Security 7 with a stateless, cookie-based JWT resource-server setup.
- JWT configuration properties, encoder and decoder (HS256, issuer validation).
- `JwtService` access-token generation.
- `CookieBearerTokenResolver` (reads `access_token`, rejects duplicate cookies).
- `CookieService` for access and refresh cookies.
- CSRF with `CookieCsrfTokenRepository` (SPA mode) and `GET /api/v1/auth/csrf`.
- Explicit CORS configuration (`http://localhost:5173`).
- `User` entity, `UserRepository`, `CustomUserDetails`, `CustomUserDetailsService`.
- Auth endpoints: `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me`, `GET /csrf` under `/api/v1/auth`.
- Refresh tokens: opaque random value, stored as a SHA-256 hash, rotated on every refresh, family revocation on reuse, row locking against concurrent refreshes.
- `GlobalExceptionHandler` returning RFC 7807 problem responses (400, 401, 409).
- BCrypt (cost 12) password hashing.

### Not Yet Done

- **Flyway** is not set up. The schema is currently generated by Hibernate (`ddl-auto: update`), which must be replaced before production. Table is currently named `refresh_tokens` (the plan in section 6 says `refresh_token_sessions`; decide which name to keep when writing the migration).
- Application profiles (dev / prod); `cookie.secure` is currently `false` in the base config.
- Cleanup of expired and revoked refresh-token rows.
- Login rate limiting.
- Authentication tests (service, security-filter, CSRF and refresh-reuse tests).
- Profile management endpoints.
- Everything from Phase 3 onward (notebooks, sources, processing, AI, RAG, conversations, artifacts).

### Authentication Decisions

| Setting | Value |
|---|---|
| Access token expiry | 15 minutes |
| Refresh token expiry | 7 days |
| Access cookie | `access_token` |
| Refresh cookie | `refresh_token` (path `/api/v1/auth`) |
| CSRF cookie | `XSRF-TOKEN` |
| CSRF header | `X-XSRF-TOKEN` |
| Password hashing | BCrypt |
| JWT algorithm | HS256 initially |
| Refresh token storage | SHA-256 hash |
| CSRF | Kept enabled (decision: do not rely on SameSite alone) |
| `/logout` | Public (works with an expired access token); CSRF still applies |

### Important Implementation Warning

Do not assume that every previously discussed component has been compiled, tested, or completed.

Inspect the actual repository before modifying code.

The actual Maven project uses:

```text
groupId: com.backend
artifactId: notebook
Java: 21
Expected package root: com.backend.notebook
```

Inspect existing entities and repositories before writing dependent services.

---

## 15. Engineering Rules for Claude

Act as a senior backend engineer and technical mentor.

### Repository Handling
1. Inspect the existing repository before making changes.
2. Understand the existing package structure and dependencies.
3. Never rewrite working code unnecessarily.
4. Do not create duplicate entities, services, configurations, or repositories.
5. Do not assume classes or fields exist.
6. Preserve established architectural decisions unless a clear technical reason justifies changing them.

### Code Quality
7. Use Java 21 and Spring Boot 4.2.0-compatible APIs.
8. Use constructor-based dependency injection.
9. Follow SOLID principles where useful.
10. Use DTOs at API boundaries.
11. Keep controllers thin.
12. Apply transactions intentionally.
13. Handle concurrency and failure scenarios.
14. Avoid unnecessary dependencies and overengineering.
15. Keep AI provider integrations behind interfaces.
16. Keep business logic independent of vendor-specific SDKs.
17. Never hardcode credentials or secrets.

### Teaching Requirements

For every implementation step, explain:
- What are we building?
- Why is it needed?
- How does it work?
- What alternatives exist?
- What are the trade-offs?
- How does it fit into the overall architecture?

Explain important Spring concepts, dependency injection, constructor injection, transactions, security filters, persistence, and design patterns as they arise.

### Implementation Requirements

For each task, follow this response format:

1. **Objective** — What we are building.
2. **Concept** — What it is and why it is needed.
3. **Architecture** — How it fits into the backend.
4. **Implementation** — Complete code with file paths and imports.
5. **Code walkthrough** — Explain important lines and design choices.
6. **Execution** — Commands and steps to run.
7. **Verification** — Tests and edge cases.
8. **Common errors** — Likely problems and solutions.
9. **Git commit** — Suggested commit message.
10. **Next step** — One logical next task.

### Development Workflow

- Work incrementally.
- Implement one logical feature at a time.
- Ensure the project compiles after each milestone.
- Run relevant tests before moving forward.
- Do not skip verification.
- Clearly identify assumptions.
- Explain unresolved architectural decisions.
- Do not advance to the next phase until the current phase is verified.

---

## 16. Final Architectural Principles

The following decisions should guide the entire project:

1. **Modular monolith first:** Avoid premature microservices.
2. **Provider-agnostic AI:** Gemini is the initial provider, not a permanent dependency.
3. **Independent chat and embedding providers:** These can be configured separately.
4. **Advanced RAG:** Hybrid retrieval and reranking are core capabilities.
5. **Source-grounded answers:** Citations must refer to actual retrieved content.
6. **Personal notebooks:** No collaboration or notebook-membership model in the initial scope.
7. **Secure authentication:** HttpOnly cookies, JWT access tokens, refresh-token rotation, and CSRF protection.
8. **Asynchronous processing:** Document extraction and embedding must not block upload requests.
9. **Database integrity:** PostgreSQL and Flyway manage persistent data and schema evolution.
10. **Cloud storage:** Original uploaded documents reside in AWS S3.
11. **Production-grade engineering:** Security, observability, reliability, and testability are first-class requirements.
12. **Incremental learning:** Every implementation step should also build understanding of the underlying engineering concepts.

**Overall goal:** Build a production-oriented, extensible AI research assistant backend using Java and Spring Boot, with advanced RAG capabilities and an architecture that allows future AI provider changes without rewriting the application.
