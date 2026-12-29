# Stage 1: Build the executable Spring Boot fat JAR (includes static HTML/CSS/JS UI)
FROM eclipse-temurin:22-jdk AS build

WORKDIR /app

# Copy Gradle wrapper and build metadata first to cache dependencies
COPY gradlew gradlew.bat settings.gradle build.gradle ./
COPY gradle ./gradle

RUN sed -i 's/\r$//' gradlew && chmod +x gradlew \
    && ./gradlew dependencies --no-daemon || true

# Copy application source (Java backend + src/main/resources/static UI)
COPY src ./src

# Build the bootable JAR (skip tests during image build; run tests in CI/locally)
RUN ./gradlew bootJar --no-daemon -x test \
    && cp "$(ls build/libs/*.jar | grep -v -- '-plain\.jar$' | head -n 1)" /app/app.jar

# Stage 2: Minimal runtime image
FROM eclipse-temurin:22-jre AS runtime

WORKDIR /app

# Run as a non-root user for security
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser

COPY --from=build --chown=appuser:appgroup /app/app.jar /app/app.jar

USER appuser

# Cloud Run injects PORT (default 8080)
EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
