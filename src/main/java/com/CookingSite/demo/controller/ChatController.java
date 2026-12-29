package com.CookingSite.demo.controller;

import com.CookingSite.demo.dto.ChatRequest;
import com.CookingSite.demo.dto.ChatResponse;
import com.CookingSite.demo.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller exposing the AI chat endpoint.
 *
 * <pre>
 * POST /chat
 * Request:  { "text": "What is the capital of France?" }
 * Response: { "reply": "The capital of France is Paris." }
 * </pre>
 *
 * Input validation is handled declaratively via {@code @Valid}.
 * Error responses are centralised in {@link com.CookingSite.demo.exception.GlobalExceptionHandler}.
 */
@RestController
@RequestMapping("/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }


    /**
     * Accepts a user message, sends it to Gemini, and returns the AI reply.
     *
     * @param request validated request body containing the user's message
     * @return 200 OK with the Gemini-generated reply
     */
    @PostMapping
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        String reply = chatService.chat(request.text());
        return ResponseEntity.ok(new ChatResponse(reply));
    }
}
