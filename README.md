# 🎵 SoundWave — Full-Stack Music Streaming Platform

> A production-grade Spotify-like music streaming application built with **Angular 18**, **Spring Boot 3**, **MySQL 8**, and **Docker**, following enterprise software development lifecycle best practices.

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-6DB33F?logo=springboot)](https://spring.io/projects/spring-boot)
[![Angular](https://img.shields.io/badge/Angular-18-DD0031?logo=angular)](https://angular.io)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql)](https://www.mysql.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://www.docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Quick Start (Docker)](#quick-start-docker)
  - [Local Development](#local-development)
- [Observability](#observability)
- [Testing](#testing)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

SoundWave is a **fully-featured music streaming platform** that replicates the core experience of Spotify. Users can browse artists, albums, and songs; create playlists; search the catalog; and stream audio directly in the browser through a rich, modern UI.

The system is designed with **production readiness** in mind:

- Structured JSON logging with correlation IDs
- Prometheus metrics exposed for scraping
- Grafana dashboards for visualization
- Swagger/OpenAPI documentation for all APIs
- Spring Boot Actuator health checks
- JWT-secured REST APIs
- Comprehensive unit and integration tests (JUnit 5 + Angular Jasmine/Karma)
- Fully containerized with Docker Compose

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          USER BROWSER                           │
│                  Angular 18 SPA (Port 4200)                     │
│       Home │ Search │ Library │ Player │ Artist │ Playlist      │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTPS / REST + JWT
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                  SPRING BOOT BACKEND (Port 8080)                │
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │   Auth   │ │  Songs   │ │ Playlists│ │  Search/Artists  │  │
│  │ Controller│ │Controller│ │Controller│ │    Controllers   │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────────┬─────────┘  │
│       │            │            │                 │            │
│  ┌────▼────────────▼────────────▼─────────────────▼─────────┐  │
│  │                    Service Layer                          │  │
│  │  AuthSvc │ SongSvc │ PlaylistSvc │ ArtistSvc │ UserSvc   │  │
│  └────────────────────────┬──────────────────────────────────┘  │
│                           │                                     │
│  ┌────────────────────────▼──────────────────────────────────┐  │
│  │              Spring Data JPA Repositories                  │  │
│  └────────────────────────┬──────────────────────────────────┘  │
│                           │                                     │
│  ┌────────────┐  ┌────────▼───────┐  ┌────────────────────┐   │
│  │ Prometheus │  │   MySQL 8.0    │  │  Audio File Volume  │   │
│  │  /actuator │  │  (Port 3306)   │  │   (Docker mount)   │   │
│  └─────┬──────┘  └────────────────┘  └────────────────────┘   │
└────────┼────────────────────────────────────────────────────────┘
         │
┌────────▼───────────┐   ┌─────────────────────────┐
│  Prometheus (9090) │──▶│   Grafana (Port 3000)   │
└────────────────────┘   └─────────────────────────┘
```

---

## Technology Stack

### Backend

| Technology            | Version  | Purpose                         |
| --------------------- | -------- | ------------------------------- |
| Java                  | 21 (LTS) | Core language                   |
| Spring Boot           | 3.2.x    | Application framework           |
| Spring Security       | 6.x      | Authentication & authorization  |
| Spring Data JPA       | 3.x      | ORM and repository layer        |
| Hibernate             | 6.x      | JPA implementation              |
| MySQL Connector/J     | 8.0      | Database driver                 |
| JJWT (jsonwebtoken)   | 0.12.x   | JWT token library               |
| Springdoc OpenAPI     | 2.x      | Swagger/OpenAPI 3 documentation |
| Spring Actuator       | 3.x      | Health checks & management      |
| Micrometer            | 1.12.x   | Metrics instrumentation         |
| Micrometer Prometheus | 1.12.x   | Prometheus metrics export       |
| Lombok                | 1.18.x   | Boilerplate reduction           |
| MapStruct             | 1.5.x    | DTO mapping                     |
| Logback               | 1.4.x    | Structured JSON logging         |
| JUnit 5               | 5.10.x   | Unit testing                    |
| Mockito               | 5.x      | Mocking framework               |
| H2 Database           | 2.x      | In-Memory DB for tests          |

### Frontend

| Technology         | Version | Purpose              |
| ------------------ | ------- | -------------------- |
| Angular            | 18.x    | UI framework         |
| TypeScript         | 5.x     | Type-safe JavaScript |
| RxJS               | 7.x     | Reactive programming |
| Angular Router     | 18.x    | Client-side routing  |
| Angular HttpClient | 18.x    | HTTP communication   |
| Jasmine            | 5.x     | Test framework       |
| Karma              | 6.x     | Test runner          |

### Infrastructure

| Technology     | Purpose                            |
| -------------- | ---------------------------------- |
| Docker         | Containerization                   |
| Docker Compose | Multi-container orchestration      |
| Nginx          | Frontend web server + API proxy    |
| Prometheus     | Metrics collection                 |
| Grafana        | Metrics visualization & dashboards |
| Maven          | Backend build tool                 |
| npm            | Frontend package manager           |

---

## Features

### 🎧 Core Music Features

- **Stream Music** — Byte-range HTTP streaming with seek support
- **Browse Catalog** — Artists, albums, songs with cover art
- **Search** — Full-text search with debouncing
- **Playlists** — Create, edit, delete playlists; add/remove/reorder songs
- **Liked Songs** — Personal liked songs library
- **Play History** — Recently played tracks
- **Artist Pages** — Bio, discography, top tracks
- **Album Pages** — Track listing, release info

### 👤 User Features

- **Authentication** — JWT-based login/register
- **User Profiles** — Avatar, display name management
- **Follow Artists** — Follow/unfollow artists
- **Role System** — USER and ADMIN roles

### 🔧 Admin Features

- Upload new songs with metadata
- Manage artists and albums
- View platform statistics

### 📊 Observability

- **Structured JSON Logs** — With correlation IDs (traceId, userId)
- **Swagger UI** — Interactive API documentation at `/swagger-ui.html`
- **Health Checks** — `/actuator/health` with component-level detail
- **Metrics** — Prometheus metrics at `/actuator/prometheus`
- **Custom Metrics** — Songs streamed, users registered, searches made
- **Grafana Dashboards** — Pre-configured JVM + application dashboards

---

## Project Structure

```
soundwave/
│
├── backend/                                    # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/soundwave/
│   │   │   │   ├── SoundWaveApplication.java   # Entry point
│   │   │   │   ├── config/
│   │   │   │   │   ├── OpenApiConfig.java       # Swagger/OpenAPI config
│   │   │   │   │   ├── SecurityConfig.java      # Spring Security setup
│   │   │   │   │   └── MetricsConfig.java       # Custom Micrometer metrics
│   │   │   │   ├── controller/
│   │   │   │   │   ├── AuthController.java
│   │   │   │   │   ├── SongController.java
│   │   │   │   │   ├── AlbumController.java
│   │   │   │   │   ├── ArtistController.java
│   │   │   │   │   ├── PlaylistController.java
│   │   │   │   │   ├── UserController.java
│   │   │   │   │   └── SearchController.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── request/               # Request DTOs
│   │   │   │   │   └── response/              # Response DTOs
│   │   │   │   ├── entity/
│   │   │   │   │   ├── User.java
│   │   │   │   │   ├── Artist.java
│   │   │   │   │   ├── Album.java
│   │   │   │   │   ├── Song.java
│   │   │   │   │   ├── Playlist.java
│   │   │   │   │   ├── PlaylistSong.java
│   │   │   │   │   ├── LikedSong.java
│   │   │   │   │   └── PlayHistory.java
│   │   │   │   ├── exception/
│   │   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   │   ├── ResourceNotFoundException.java
│   │   │   │   │   ├── DuplicateEmailException.java
│   │   │   │   │   └── UnauthorizedException.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── UserRepository.java
│   │   │   │   │   ├── SongRepository.java
│   │   │   │   │   ├── AlbumRepository.java
│   │   │   │   │   ├── ArtistRepository.java
│   │   │   │   │   ├── PlaylistRepository.java
│   │   │   │   │   └── PlayHistoryRepository.java
│   │   │   │   ├── security/
│   │   │   │   │   ├── JwtTokenProvider.java
│   │   │   │   │   ├── JwtAuthenticationFilter.java
│   │   │   │   │   └── CustomUserDetailsService.java
│   │   │   │   └── service/
│   │   │   │       ├── AuthService.java
│   │   │   │       ├── SongService.java
│   │   │   │       ├── AlbumService.java
│   │   │   │       ├── ArtistService.java
│   │   │   │       ├── PlaylistService.java
│   │   │   │       ├── UserService.java
│   │   │   │       └── SearchService.java
│   │   │   └── resources/
│   │   │       ├── application.yml             # Main config
│   │   │       ├── application-test.yml        # Test config (H2)
│   │   │       ├── logback-spring.xml          # JSON logging
│   │   │       └── db/migration/              # Flyway SQL migrations
│   │   │           ├── V1__create_schema.sql
│   │   │           └── V2__seed_data.sql
│   │   └── test/
│   │       └── java/com/soundwave/
│   │           ├── service/                   # Unit tests
│   │           ├── controller/                # MockMvc tests
│   │           └── repository/               # DataJPA tests
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/                                  # Angular 18 application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── guards/auth.guard.ts
│   │   │   │   ├── interceptors/jwt.interceptor.ts
│   │   │   │   ├── models/                   # TypeScript interfaces
│   │   │   │   └── services/
│   │   │   │       ├── auth.service.ts
│   │   │   │       ├── player.service.ts
│   │   │   │       ├── song.service.ts
│   │   │   │       ├── playlist.service.ts
│   │   │   │       └── search.service.ts
│   │   │   ├── features/
│   │   │   │   ├── auth/                     # Login, Register
│   │   │   │   ├── home/
│   │   │   │   ├── search/
│   │   │   │   ├── library/
│   │   │   │   ├── playlist/
│   │   │   │   ├── album/
│   │   │   │   └── artist/
│   │   │   ├── shared/
│   │   │   │   ├── components/               # Reusable components
│   │   │   │   └── pipes/
│   │   │   ├── app.component.ts
│   │   │   ├── app.component.html
│   │   │   ├── app.component.scss
│   │   │   └── app.routes.ts
│   │   ├── assets/
│   │   ├── environments/
│   │   │   ├── environment.ts
│   │   │   └── environment.prod.ts
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.scss                       # Global design system
│   ├── nginx.conf
│   ├── Dockerfile
│   ├── angular.json
│   ├── tsconfig.json
│   └── package.json
│
├── docker-compose.yml                         # Full stack orchestration
├── prometheus.yml                             # Prometheus scrape config
├── .gitignore
└── README.md
```

---

## Database Schema

```sql
-- Users table
CREATE TABLE users (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  email        VARCHAR(255) NOT NULL UNIQUE,
  username     VARCHAR(100) NOT NULL,
  password     VARCHAR(255) NOT NULL,
  role         ENUM('USER','ADMIN') DEFAULT 'USER',
  avatar_url   VARCHAR(500),
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Artists table
CREATE TABLE artists (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  bio        TEXT,
  image_url  VARCHAR(500),
  verified   BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Albums table
CREATE TABLE albums (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  artist_id    BIGINT NOT NULL REFERENCES artists(id),
  cover_url    VARCHAR(500),
  release_date DATE,
  album_type   ENUM('ALBUM','EP','SINGLE') DEFAULT 'ALBUM',
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Songs table
CREATE TABLE songs (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  title          VARCHAR(255) NOT NULL,
  artist_id      BIGINT NOT NULL REFERENCES artists(id),
  album_id       BIGINT REFERENCES albums(id),
  duration_secs  INT NOT NULL DEFAULT 0,
  file_path      VARCHAR(500),
  cover_url      VARCHAR(500),
  genre          VARCHAR(100),
  play_count     BIGINT DEFAULT 0,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Playlists table
CREATE TABLE playlists (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  cover_url   VARCHAR(500),
  owner_id    BIGINT NOT NULL REFERENCES users(id),
  is_public   BOOLEAN DEFAULT TRUE,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Playlist songs junction table
CREATE TABLE playlist_songs (
  playlist_id BIGINT NOT NULL REFERENCES playlists(id),
  song_id     BIGINT NOT NULL REFERENCES songs(id),
  position    INT NOT NULL DEFAULT 0,
  added_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (playlist_id, song_id)
);

-- Liked songs table
CREATE TABLE liked_songs (
  user_id  BIGINT NOT NULL REFERENCES users(id),
  song_id  BIGINT NOT NULL REFERENCES songs(id),
  liked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, song_id)
);

-- Play history table
CREATE TABLE play_history (
  id        BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id   BIGINT NOT NULL REFERENCES users(id),
  song_id   BIGINT NOT NULL REFERENCES songs(id),
  played_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Artist follows table
CREATE TABLE follows (
  follower_id  BIGINT NOT NULL REFERENCES users(id),
  artist_id    BIGINT NOT NULL REFERENCES artists(id),
  followed_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (follower_id, artist_id)
);
```

---

## API Reference

Full interactive API docs are available at `http://localhost:8080/swagger-ui.html` after starting the backend.

### Authentication Endpoints

| Method | Endpoint             | Description       | Auth Required |
| ------ | -------------------- | ----------------- | ------------- |
| POST   | `/api/auth/register` | Register new user | No            |
| POST   | `/api/auth/login`    | Login and get JWT | No            |

### Song Endpoints

| Method | Endpoint                 | Description               | Auth Required |
| ------ | ------------------------ | ------------------------- | ------------- |
| GET    | `/api/songs`             | Get all songs (paginated) | No            |
| GET    | `/api/songs/{id}`        | Get song details          | No            |
| GET    | `/api/songs/{id}/stream` | Stream audio (byte-range) | Yes           |
| POST   | `/api/songs`             | Upload new song           | ADMIN         |
| PUT    | `/api/songs/{id}`        | Update song               | ADMIN         |
| DELETE | `/api/songs/{id}`        | Delete song               | ADMIN         |
| GET    | `/api/songs/top`         | Top played songs          | No            |

### Artist Endpoints

| Method | Endpoint                   | Description                 | Auth Required |
| ------ | -------------------------- | --------------------------- | ------------- |
| GET    | `/api/artists`             | List all artists            | No            |
| GET    | `/api/artists/{id}`        | Artist detail + discography | No            |
| POST   | `/api/artists/{id}/follow` | Follow an artist            | Yes           |
| DELETE | `/api/artists/{id}/follow` | Unfollow an artist          | Yes           |

### Album Endpoints

| Method | Endpoint                   | Description           | Auth Required |
| ------ | -------------------------- | --------------------- | ------------- |
| GET    | `/api/albums/{id}`         | Album detail + tracks | No            |
| GET    | `/api/artists/{id}/albums` | Albums by artist      | No            |

### Playlist Endpoints

| Method | Endpoint                             | Description             | Auth Required |
| ------ | ------------------------------------ | ----------------------- | ------------- |
| GET    | `/api/playlists`                     | User's playlists        | Yes           |
| POST   | `/api/playlists`                     | Create playlist         | Yes           |
| GET    | `/api/playlists/{id}`                | Playlist detail + songs | Yes           |
| PUT    | `/api/playlists/{id}`                | Update playlist         | Yes           |
| DELETE | `/api/playlists/{id}`                | Delete playlist         | Yes           |
| POST   | `/api/playlists/{id}/songs`          | Add song to playlist    | Yes           |
| DELETE | `/api/playlists/{id}/songs/{songId}` | Remove song             | Yes           |

### User Endpoints

| Method | Endpoint                             | Description              | Auth Required |
| ------ | ------------------------------------ | ------------------------ | ------------- |
| GET    | `/api/users/me`                      | Get current user profile | Yes           |
| PUT    | `/api/users/me`                      | Update profile           | Yes           |
| GET    | `/api/users/me/liked-songs`          | Get liked songs          | Yes           |
| POST   | `/api/users/me/liked-songs/{songId}` | Like a song              | Yes           |
| DELETE | `/api/users/me/liked-songs/{songId}` | Unlike a song            | Yes           |
| GET    | `/api/users/me/history`              | Play history             | Yes           |

### Search Endpoint

| Method | Endpoint                | Description                   | Auth Required |
| ------ | ----------------------- | ----------------------------- | ------------- |
| GET    | `/api/search?q={query}` | Search songs, artists, albums | No            |

---

## Getting Started

### Prerequisites

| Tool           | Version | Install                                                      |
| -------------- | ------- | ------------------------------------------------------------ |
| Docker Desktop | 4.x+    | [docker.com](https://www.docker.com/products/docker-desktop) |
| Docker Compose | 2.x+    | Included with Docker Desktop                                 |
| Java JDK       | 21      | Optional (for local dev)                                     |
| Node.js        | 20.x    | Optional (for local dev)                                     |
| Maven          | 3.9.x   | Optional (for local dev)                                     |

### Quick Start (Docker) 🐳

```bash
# 1. Clone the repository
git clone https://github.com/your-org/soundwave.git
cd soundwave

# 2. Start all services with Docker Compose
docker-compose up --build -d

# 3. Wait ~60 seconds for services to initialize, then visit:
#    Frontend:  http://localhost:4200
#    Swagger:   http://localhost:8080/swagger-ui.html
#    Health:    http://localhost:8080/actuator/health
#    Prometheus:http://localhost:9090
#    Grafana:   http://localhost:3000 (admin / admin)
```

### Local Development

#### Backend

```bash
cd backend

# Run with Maven (requires MySQL running locally or via Docker)
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

# Or just run tests
./mvnw test

# Build JAR
./mvnw clean package -DskipTests
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies /api to localhost:8080)
npm start

# Run tests
npm test

# Build for production
npm run build
```

---

## Observability

### Structured Logging

All backend logs are emitted in JSON format (via Logback) with contextual fields:

```json
{
  "timestamp": "2024-01-15T10:30:00.123Z",
  "level": "INFO",
  "logger": "com.soundwave.service.SongService",
  "message": "Song streamed successfully",
  "traceId": "abc-123-def-456",
  "userId": "42",
  "songId": "15",
  "duration": "3m 45s"
}
```

### Health Check

```bash
curl http://localhost:8080/actuator/health
```

```json
{
  "status": "UP",
  "components": {
    "db": {
      "status": "UP",
      "details": { "database": "MySQL", "validationQuery": "isValid()" }
    },
    "diskSpace": { "status": "UP" },
    "ping": { "status": "UP" }
  }
}
```

### Prometheus Metrics

Available at `http://localhost:8080/actuator/prometheus`

Custom application metrics:

- `soundwave_songs_streamed_total` — Total songs streamed
- `soundwave_users_registered_total` — Total user registrations
- `soundwave_search_queries_total` — Total search queries executed
- `soundwave_active_streams_gauge` — Currently active audio streams
- Standard JVM, HTTP, database metrics via Micrometer

### Grafana

Access at `http://localhost:3000` (admin/admin). Pre-configured dashboards:

- **JVM Dashboard** — Heap, GC, threads
- **Spring Boot Dashboard** — HTTP request rates, error rates, latency
- **SoundWave App Dashboard** — Custom business metrics

---

## Testing

### Backend Tests

```bash
cd backend
mvn test -Dspring.profiles.active=test

# Generate HTML report
mvn surefire-report:report
# → target/site/surefire-report.html
```

Test coverage:

- **Unit Tests** — Service layer with Mockito (AuthService, SongService, PlaylistService, UserService)
- **Integration Tests** — Controller layer with MockMvc + Spring Security
- **Repository Tests** — Spring Data JPA with H2 in-memory database

### Frontend Tests

```bash
cd frontend
npm test -- --watch=false --browsers=ChromeHeadless

# Generate coverage report
npm test -- --watch=false --code-coverage --browsers=ChromeHeadless
# → coverage/soundwave-frontend/index.html
```

Test coverage:

- `AuthService` — login, register, token handling, logout
- `PlayerService` — play, pause, next/previous, queue management
- `LoginComponent` — form validation, submit, error handling
- `SearchComponent` — debounce behavior, result rendering

---

## Security

| Feature          | Implementation                                   |
| ---------------- | ------------------------------------------------ |
| Authentication   | JWT Bearer tokens (HS512 algorithm, 24h expiry)  |
| Password Storage | BCrypt hashing (strength 12)                     |
| Authorization    | Role-based (`USER`, `ADMIN`) via Spring Security |
| CORS             | Configured for Angular dev server origin         |
| SQL Injection    | Prevented by JPA parameterized queries           |
| XSS              | Angular built-in DOM sanitization                |
| Token Refresh    | Stateless JWT (re-login after expiry)            |

Default demo credentials (seeded by V2 migration):

- **Admin:** `admin@soundwave.com` / `Admin@123`
- **User:** `user@soundwave.com` / `User@123`

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Run tests to ensure nothing is broken: `mvn test && npm test`
4. Commit your changes: `git commit -m 'feat: add your feature'`
5. Push and create a Pull Request

### Commit Convention (Conventional Commits)

```
feat: new feature
fix: bug fix
docs: documentation only
test: adding tests
refactor: code refactoring without feature changes
chore: build or config changes
```

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<p align="center">Built with ❤️ by the SoundWave Team | © 2024 SoundWave</p>
