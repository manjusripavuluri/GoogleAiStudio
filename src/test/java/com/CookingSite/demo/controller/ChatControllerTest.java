package com.CookingSite.demo.controller;

import com.CookingSite.demo.exception.OpenAiException;
import com.CookingSite.demo.service.ChatService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Slice test for {@link ChatController}.
 * <p>
 * {@code @WebMvcTest} loads only the web layer (controller + exception handlers).
 * {@link ChatService} is replaced by a Mockito mock so no Ollama
 * infrastructure is needed.
 */
@WebMvcTest(ChatController.class)
class ChatControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ChatService chatService;

    // -----------------------------------------------------------------------
    // Happy path
    // -----------------------------------------------------------------------

    @Test
    void post_chat_returns200_withReply() throws Exception {
        when(chatService.chat(anyString())).thenReturn("Paris is the capital of France.");

        mockMvc.perform(post("/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"text": "What is the capital of France?"}
                                """))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.reply").value("Paris is the capital of France."));
    }

    // -----------------------------------------------------------------------
    // Validation failure
    // -----------------------------------------------------------------------

    @Test
    void post_chat_returns400_whenTextIsBlank() throws Exception {
        mockMvc.perform(post("/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"text": ""}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void post_chat_returns400_whenTextIsMissing() throws Exception {
        mockMvc.perform(post("/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    // -----------------------------------------------------------------------
    // AI error propagation
    // -----------------------------------------------------------------------

    @Test
    void post_chat_returns502_whenGeminiFails() throws Exception {
        when(chatService.chat(anyString()))
                .thenThrow(new OpenAiException("network timeout", new RuntimeException()));

        mockMvc.perform(post("/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"text": "Hello"}
                                """))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.error").value("AI service unavailable: network timeout"));
    }
}
