# Design

## 1. Package layout

```
com.CookingSite.demo
├── DemoApplication.java              (existing — unchanged)
│
├── controller
│   └── ChatController.java           (REST layer)
│
├── service
│   └── ChatService.java              (business logic + AI call)
│
├── dto
│   ├── ChatRequest.java              (request record with validation)
│   └── ChatResponse.java             (response record)
│
└── exception
    └── GlobalExceptionHandler.java   (centralised error responses)
```

---

## 2. Data flow

```
Client
  │
  │  POST /chat  { "text": "..." }
  ▼
ChatController
  │  validates ChatRequest (@Valid)
  │  calls ChatService.chat(text)
  ▼
ChatService
  │  builds a prompt
  │  calls ChatClient → Gemini API
  │  extracts reply text
  ▼
ChatController
  │  returns ChatResponse { reply }
  ▼
Client  200 OK  { "reply": "..." }
```

Error paths:
- `@Valid` fails → `MethodArgumentNotValidException` → `GlobalExceptionHandler` → 400
- Blank text (custom check) → `IllegalArgumentException` → 400
- Gemini call throws → `GeminiException` (runtime) → `GlobalExceptionHandler` → 502
- Anything else → 500

---

## 3. DTOs

```java
// ChatRequest.java
public record ChatRequest(
    @NotBlank(message = "text must not be blank")
    @Size(max = 2000, message = "text must not exceed 2000 characters")
    String text
) {}

// ChatResponse.java
public record ChatResponse(String reply) {}
```

---

## 4. Controller

```java
@RestController
@RequestMapping("/chat")
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        String reply = chatService.chat(request.text());
        return ResponseEntity.ok(new ChatResponse(reply));
    }
}
```

---

## 5. Service

```java
@Service
public class ChatService {

    private final ChatClient chatClient;

    public ChatService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public String chat(String userText) {
        return chatClient.prompt()
                .user(userText)
                .call()
                .content();
    }
}
```

`ChatClient.Builder` is auto-configured by the `spring-ai-starter-model-google-genai`
starter and injected by Spring Boot.

---

## 6. Exception handler

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleValidation(MethodArgumentNotValidException ex) { ... }

    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public Map<String, String> handleGeneral(Exception ex) { ... }
}
```

A wrapper exception `GeminiException` (extends `RuntimeException`) carries the upstream
message and maps to 502 via its own `@ExceptionHandler` entry.

---

## 7. Build configuration

### build.gradle changes
1. Remove `implementation("org.springframework.ai:spring-ai:1.0.0-M6")` (snapshot core jar).
2. Add Spring AI BOM via `dependencyManagement`.
3. Add `implementation 'org.springframework.ai:spring-ai-starter-model-google-genai'`.
4. Add `implementation 'org.springframework.boot:spring-boot-starter-validation'`.
5. Revert `languageVersion` back to **17** (the BOM and starter baseline; Java 22 can compile
   Java 17 source, so the existing JDK 22 install continues to work).

### application.properties additions
```properties
spring.ai.google.genai.api-key=${GEMINI_API_KEY}
spring.ai.google.genai.chat.model=gemini-2.0-flash
```

---

## 8. Environment variable

| Variable        | Purpose                     | Where to set              |
|-----------------|-----------------------------|---------------------------|
| `GEMINI_API_KEY` | Google AI Studio API key   | OS env, IDE run config, or `.env` file (not committed) |

Obtain a free key at https://aistudio.google.com/app/apikey.
