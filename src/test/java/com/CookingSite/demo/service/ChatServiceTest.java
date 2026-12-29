package com.CookingSite.demo.service;

import com.CookingSite.demo.exception.OpenAiException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.client.ResourceAccessException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ChatServiceTest {

    private ChatClient chatClient;
    private ChatClient.ChatClientRequestSpec requestSpec;
    private ChatClient.CallResponseSpec callResponseSpec;

    private ChatService chatService;

    @BeforeEach
    void setUp() {
        chatClient       = mock(ChatClient.class);
        requestSpec      = mock(ChatClient.ChatClientRequestSpec.class);
        callResponseSpec = mock(ChatClient.CallResponseSpec.class);

        when(chatClient.prompt()).thenReturn(requestSpec);
        when(requestSpec.user(anyString())).thenReturn(requestSpec);
        when(requestSpec.call()).thenReturn(callResponseSpec);

        chatService = new ChatService(chatClient);
    }

    @Test
    void chat_returnsReply_whenOpenAiResponds() {
        when(callResponseSpec.content()).thenReturn("Paris is the capital of France.");

        String result = chatService.chat("What is the capital of France?");

        assertThat(result).isEqualTo("Paris is the capital of France.");
    }

    @Test
    void chat_throwsOpenAiException_whenConnectionFails() {
        when(chatClient.prompt()).thenThrow(new ResourceAccessException("Connection refused"));

        assertThatThrownBy(() -> chatService.chat("hello"))
                .isInstanceOf(OpenAiException.class)
                .hasMessageContaining("Cannot connect to OpenAI");
    }

    @Test
    void chat_throwsOpenAiException_whenResponseIsNull() {
        when(callResponseSpec.content()).thenReturn(null);

        assertThatThrownBy(() -> chatService.chat("hello"))
                .isInstanceOf(OpenAiException.class)
                .hasMessageContaining("empty or unexpected");
    }
}
