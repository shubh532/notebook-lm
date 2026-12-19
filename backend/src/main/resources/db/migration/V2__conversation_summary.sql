ALTER TABLE conversations
    ADD COLUMN summary               TEXT,
    ADD COLUMN summary_updated_at    TIMESTAMPTZ,
    ADD COLUMN summarized_message_id UUID,
    ADD COLUMN summary_version       INTEGER NOT NULL DEFAULT 0;

ALTER TABLE conversations
    ADD CONSTRAINT fk_conversations_summarized_message
        FOREIGN KEY (summarized_message_id) REFERENCES messages (id) ON DELETE SET NULL;
