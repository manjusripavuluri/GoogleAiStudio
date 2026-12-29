# Tasks

Each task is self-contained and builds directly on the previous one.
Complete them in order; the app should compile after every task.

---

## Task 1 — Update build.gradle

**What:** Replace the placeholder Spring AI core dependency with the correct BOM + Gemini
starter, add the validation starter, and pin Java toolchain to 17.

**Files changed:** `build.gradle`

**Acceptance:** `./gradlew dependencies` resolves without errors.

---

## Task 2 — Add application.properties entries

**What:** Configure the Gemini API key (read from env) and the model name.

**Files changed:** `src/main/resources/application.properties`

**Acceptance:** Properties are present; no key is hard-coded.

---

## Task 3 — Create the DTOs

**What:** Add `ChatRequest` (with `@NotBlank` and `@Size`) and `ChatResponse` as Java
records in the `dto` package.

**Files changed:**
- `src/main/java/com/CookingSite/demo/dto/ChatRequest.java`
- `src/main/java/com/CookingSite/demo/dto/ChatResponse.java`

**Acceptance:** `./gradlew compileJava` succeeds.

---

## Task 4 — Create the custom exception

**What:** Add `GeminiException` (extends `RuntimeException`) in the `exception` package.
Used by the service to signal upstream AI failures.

**Files changed:**
- `src/main/java/com/CookingSite/demo/exception/GeminiException.java`

**Acceptance:** `./gradlew compileJava` succeeds.

---

## Task 5 — Create the GlobalExceptionHandler

**What:** Add `@RestControllerAdvice` class with handlers for:
- `MethodArgumentNotValidException` → 400
- `GeminiException` → 502
- `Exception` → 500

**Files changed:**
- `src/main/java/com/CookingSite/demo/exception/GlobalExceptionHandler.java`

**Acceptance:** `./gradlew compileJava` succeeds.

---

## Task 6 — Create the ChatService

**What:** Add `ChatService` in the `service` package. Inject `ChatClient.Builder`, build
the client, and call Gemini. Wrap upstream exceptions in `GeminiException`.

**Files changed:**
- `src/main/java/com/CookingSite/demo/service/ChatService.java`

**Acceptance:** `./gradlew compileJava` succeeds.

---

## Task 7 — Create the ChatController

**What:** Add `ChatController` in the `controller` package. Annotate with
`@RestController @RequestMapping("/chat")`. Expose `POST /chat` with `@Valid`.

**Files changed:**
- `src/main/java/com/CookingSite/demo/controller/ChatController.java`

**Acceptance:** `./gradlew compileJava` succeeds.

---

## Task 8 — Write unit tests

**What:** Add tests for `ChatService` (mocked `ChatClient`) and for `ChatController` via
`MockMvc` (mocked `ChatService`). Cover: happy path, blank input, and AI error.

**Files changed:**
- `src/test/java/com/CookingSite/demo/service/ChatServiceTest.java`
- `src/test/java/com/CookingSite/demo/controller/ChatControllerTest.java`

**Acceptance:** `./gradlew test` passes.

---

## Task 9 — Smoke test the running app

**What:** Start the app with `GEMINI_API_KEY` set and send a real request with `curl`.

**Command:**
```powershell
$env:GEMINI_API_KEY="<your-key>"
.\gradlew.bat bootRun
# In another terminal:
curl -X POST http://localhost:8080/chat `
     -H "Content-Type: application/json" `
     -d '{"text":"What is the capital of France?"}'
```

**Acceptance:** Response contains `{ "reply": "..." }` with a Gemini-generated answer.
