package com.CookingSite.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request body for POST /chat.
 * <p>
 * {@code text} carries the user's message to be sent to Gemini.
 * Both {@code @NotBlank} and {@code @Size} are enforced by Spring's
 * {@code @Valid} binding before the controller method is called.
 */
public record ChatRequest(

        @NotBlank(message = "text must not be blank")
        @Size(max = 2000, message = "text must not exceed 2000 characters")
        String text

) {}
