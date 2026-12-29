package com.CookingSite.demo.exception;

/**
 * Thrown by {@link com.CookingSite.demo.service.ChatService} when the
 * OpenAI API call fails (network error, invalid key, rate limit, etc.).
 * Mapped to HTTP 502 by {@link GlobalExceptionHandler}.
 */
public class OpenAiException extends RuntimeException {

    public OpenAiException(String message, Throwable cause) {
        super(message, cause);
    }
}
