package com.CookingSite.demo.service;

import com.CookingSite.demo.exception.OpenAiException;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;

/**
 * Sends chat prompts to the configured AI model via Spring AI's {@link ChatClient}.
 *
 * <p>Configuration (application.properties):
 * <pre>
 *   spring.ai.openai.base-url=https://generativelanguage.googleapis.com/v1beta/openai/
 *   spring.ai.openai.api-key=your-api-key
 *   spring.ai.openai.chat.model=gemini-helium
 * </pre>
 */
@Service
public class ChatService {

    private final ChatClient chatClient;

    /**
     * Production constructor — Spring AI auto-configures {@link ChatClient.Builder}.
     */
    @Autowired
    public ChatService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    /**
     * Test constructor — injects a pre-built mock {@link ChatClient}.
     * Package-private so only tests in the same package can use it.
     */
    ChatService(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    /**
     * Sends {@code userText} to the AI model and returns the generated reply.
     *
     * @param userText the validated, non-blank user message
     * @return the reply text from the model
     * @throws OpenAiException if the API call fails or returns an empty response
     */
    public String chat(String userText) {
        try {
            String reply = chatClient.prompt()
                    .user(userText)
                    .call()
                    .content();

            if (reply == null) {
                throw new OpenAiException("OpenAI returned an empty or unexpected response", null);
            }

            return reply;

        } catch (OpenAiException ex) {
            throw ex;
        } catch (ResourceAccessException ex) {
            throw new OpenAiException("Cannot connect to OpenAI: " + ex.getMessage(), ex);
        } catch (Exception ex) {
            throw new OpenAiException(ex.getMessage(), ex);
        }
    }
}
