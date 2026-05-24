# ==================== Stage 1: Build ====================
FROM maven:3.9-eclipse-temurin-17-alpine AS builder
WORKDIR /app

# Cache dependencies first
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Build application
COPY src ./src
RUN mvn clean package -DskipTests -B

# ==================== Stage 2: Runtime ====================
FROM eclipse-temurin:17-jre-alpine AS runtime
WORKDIR /app

# Security: non-root user
RUN addgroup -S soundwave && adduser -S soundwave -G soundwave

# Create directories
RUN mkdir -p /data/audio && chown -R soundwave:soundwave /data/audio
RUN mkdir -p /app/logs && chown -R soundwave:soundwave /app/logs

# Copy JAR from builder
COPY --from=builder /app/target/soundwave-backend-*.jar /app/soundwave-backend.jar

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

USER soundwave

EXPOSE 8080

ENTRYPOINT ["java", \
    "-XX:+UseContainerSupport", \
    "-XX:MaxRAMPercentage=75.0", \
    "-Djava.security.egd=file:/dev/./urandom", \
    "-Dspring.profiles.active=prod", \
    "-jar", "/app/soundwave-backend.jar"]
