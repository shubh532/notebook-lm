package com.backend.notebook.chat;

import com.backend.notebook.ai.dto.AIMessage;
import com.backend.notebook.ai.dto.AIRequest;
import com.backend.notebook.ai.dto.AIRole;
import com.backend.notebook.chat.entity.Message;
import com.backend.notebook.chat.entity.MessageRole;
import com.backend.notebook.chat.service.ConversationContextBuilder;
import com.backend.notebook.chat.service.TokenEstimator;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ConversationContextBuilderTest {

    private final Instant t0 = Instant.parse("2026-01-01T00:00:00Z");

    private ConversationContextBuilder builder(int maxContext) {
        return new ConversationContextBuilder(TestFixtures.properties(20, 20, 1500, maxContext), new TokenEstimator());
    }

    @Test
    void ordersMessagesKeepsRolesAndPutsCurrentLast() {
        List<Message> recent = List.of(
                TestFixtures.message(MessageRole.USER, "first question", t0),
                TestFixtures.message(MessageRole.ASSISTANT, "first answer", t0.plusSeconds(1)));

        AIRequest request = builder(12000).build(null, recent, "second question");

        assertThat(request.messages()).containsExactly(
                new AIMessage(AIRole.USER, "first question"),
                new AIMessage(AIRole.MODEL, "first answer"),
                new AIMessage(AIRole.USER, "second question"));
    }

    @Test
    void currentMessageAppearsExactlyOnce() {
        List<Message> recent = List.of(TestFixtures.message(MessageRole.USER, "earlier", t0));

        AIRequest request = builder(12000).build(null, recent, "now");

        assertThat(request.messages().stream().filter(m -> m.text().equals("now"))).hasSize(1);
    }

    @Test
    void summaryGoesIntoSystemInstruction() {
        AIRequest request = builder(12000).build("User prefers metric units.", List.of(), "hi");

        assertThat(request.systemInstruction())
                .contains("Notebook-LM")
                .contains("User prefers metric units.");
        assertThat(request.messages()).hasSize(1);
    }

    @Test
    void blankSummaryLeavesSystemInstructionClean() {
        AIRequest request = builder(12000).build("  ", List.of(), "hi");

        assertThat(request.systemInstruction()).doesNotContain("Summary of the earlier");
    }

    @Test
    void systemRoleMessagesAreExcluded() {
        List<Message> recent = List.of(
                TestFixtures.message(MessageRole.SYSTEM, "internal note", t0),
                TestFixtures.message(MessageRole.USER, "hello", t0.plusSeconds(1)));

        AIRequest request = builder(12000).build(null, recent, "next");

        assertThat(request.messages()).extracting(AIMessage::text).containsExactly("hello", "next");
    }

    @Test
    void tokenBudgetDropsOldestMessagesFirst() {
        String big = "x".repeat(4000);
        List<Message> recent = List.of(
                TestFixtures.message(MessageRole.USER, big + "-oldest", t0),
                TestFixtures.message(MessageRole.ASSISTANT, big + "-middle", t0.plusSeconds(1)),
                TestFixtures.message(MessageRole.USER, "short-newest", t0.plusSeconds(2)));

        AIRequest request = builder(2300).build(null, recent, "now");

        assertThat(request.messages()).extracting(AIMessage::text)
                .doesNotContain(big + "-oldest")
                .contains("short-newest", "now");
    }

    @Test
    void historyNeverStartsWithModelTurn() {
        List<Message> recent = List.of(
                TestFixtures.message(MessageRole.ASSISTANT, "orphan answer", t0),
                TestFixtures.message(MessageRole.USER, "question", t0.plusSeconds(1)));

        AIRequest request = builder(12000).build(null, recent, "now");

        assertThat(request.messages().get(0).role()).isEqualTo(AIRole.USER);
    }

    @Test
    void systemInstructionAsksForMermaidDiagrams() {
        AIRequest request = builder(12000).build(null, List.of(), "hi");

        assertThat(request.systemInstruction()).contains("mermaid").contains("Markdown");
    }
}
