CREATE TABLE users (
    id            UUID         NOT NULL PRIMARY KEY,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    status        VARCHAR(20)  NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL,
    updated_at    TIMESTAMPTZ  NOT NULL
);

CREATE TABLE refresh_tokens (
    id         UUID        NOT NULL PRIMARY KEY,
    user_id    UUID        NOT NULL,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    family_id  UUID        NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_refresh_tokens_family ON refresh_tokens (family_id);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id);

CREATE TABLE notebooks (
    id          UUID         NOT NULL PRIMARY KEY,
    user_id     UUID         NOT NULL REFERENCES users (id),
    title       VARCHAR(255) NOT NULL,
    description VARCHAR(500),
    created_at  TIMESTAMPTZ  NOT NULL,
    updated_at  TIMESTAMPTZ  NOT NULL,
    deleted_at  TIMESTAMPTZ
);
CREATE INDEX idx_notebooks_user_id ON notebooks (user_id);
CREATE INDEX idx_notebooks_deleted_at ON notebooks (deleted_at);

CREATE TABLE conversations (
    id          UUID         NOT NULL PRIMARY KEY,
    notebook_id UUID         NOT NULL REFERENCES notebooks (id),
    title       VARCHAR(255) NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL,
    updated_at  TIMESTAMPTZ  NOT NULL
);
CREATE INDEX idx_conversations_notebook_id ON conversations (notebook_id);

CREATE TABLE messages (
    id                UUID         NOT NULL PRIMARY KEY,
    conversation_id   UUID         NOT NULL REFERENCES conversations (id),
    role              VARCHAR(255) NOT NULL,
    content           TEXT         NOT NULL,
    model_provider    VARCHAR(50),
    model_name        VARCHAR(150),
    prompt_tokens     INTEGER,
    completion_tokens INTEGER,
    total_tokens      INTEGER,
    latency_ms        BIGINT,
    metadata          JSONB,
    created_at        TIMESTAMPTZ  NOT NULL
);
CREATE INDEX idx_messages_conversation_created ON messages (conversation_id, created_at);
