# DevPilot

**An AI-powered code assistant that lets you chat with your GitHub repositories using RAG (Retrieval-Augmented Generation).**

DevPilot indexes your codebase and enables natural-language queries with citations pointing back to the exact files and line ranges in your repository.

---

## 🚀 Features

- **GitHub OAuth2 Authentication** — Secure login with your GitHub account
- **Repository Sync** — Browse and select from your GitHub repositories
- **Smart Code Indexing** — Automatic chunking, embedding, and vector storage using pgvector
- **RAG-Powered Chat** — Ask questions about your codebase with streaming responses
- **Citation Tracking** — Every answer cites the exact file paths and line ranges
- **Real-time Streaming** — Server-Sent Events (SSE) for instant AI responses

---

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Frontend  │────▶│   Backend   │────▶│  PostgreSQL │
│  (Next.js)  │     │ (Spring Boot)│    │  + pgvector │
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   GitHub    │
                    │    API      │
                    └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   OpenAI    │
                    │   (LLM)     │
                    └─────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Spring Boot 4.2.0, Java 21, Spring AI (OpenAI), Spring Security, Spring Data JPA, Flyway |
| **Frontend** | Next.js 16.4.6, React 19, TailwindCSS 4.3.3, Shadcn UI, TanStack Query |
| **Database** | PostgreSQL 16 + pgvector (for embeddings) |
| **Auth** | GitHub OAuth2 |
| **Container** | Docker Compose |

---

## 📋 Prerequisites

- **Java 21+**
- **Node.js 20+** (or Bun/pnpm/yarn)
- **Docker & Docker Compose** (for PostgreSQL)
- **GitHub OAuth App** (for authentication)
- **OpenAI API Key** (for LLM and embeddings)

---

## 🚀 Quick Start

### 1. Clone & Configure

```bash
git clone https://github.com/NBAkiranandan/devpilot
cd devpilot
```

### 2. Set Up Environment Variables

**Backend** (`backend/src/main/resources/application.yml` or environment variables):

```yaml
# GitHub OAuth
spring:
  security:
    oauth2:
      client:
        registration:
          github:
            client-id: ${GITHUB_CLIENT_ID}
            client-secret: ${GITHUB_CLIENT_SECRET}

# OpenAI
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
      embedding-model: text-embedding-3-small
      chat-model: gpt-4o-mini

# Database
spring:
  datasource:
    url: jdbc:postgresql://localhost:5433/devpilot
    username: postgres
    password: postgres

# Frontend URL (for OAuth redirects)
app:
  frontend-url: http://localhost:3000
```

**Frontend** (`.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:8081
```

### 3. Start PostgreSQL with pgvector

```bash
docker compose up -d
```

This starts PostgreSQL on port **5433** with pgvector, hstore, and uuid-ossp extensions.

### 4. Run Backend

```bash
cd backend
./mvnw spring-boot:run
```

Backend runs on **http://localhost:8081**

### 5. Run Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on **http://localhost:3000**

---

## 🔐 GitHub OAuth Setup

1. Go to **GitHub Settings → Developer settings → OAuth Apps → New OAuth App**
2. Configure:
   - **Application name**: DevPilot (or your choice)
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:8081/login/oauth2/code/github`
3. Copy **Client ID** and **Client Secret** to your backend environment

---

## 💬 Usage

1. **Login** — Click "Login with GitHub" on the frontend
2. **Select Repository** — Choose a repository from your GitHub account
3. **Index Repository** — Click "Index" to start the async indexing process
4. **Chat** — Once indexed (status: READY), open a chat session and ask questions:
   - *"How does authentication work in this codebase?"*
   - *"Where is the rate limiting logic?"*
   - *"Explain the indexing pipeline"*
   - *"Find all files using WebSocket"*

---

## 📁 Project Structure

```
devpilot/
├── backend/                    # Spring Boot application
│   ├── src/main/java/devPilot/backend/
│   │   ├── config/            # Security, CORS, Crypto config
│   │   ├── controllers/       # REST endpoints (Auth, Repo, Chat)
│   │   ├── dto/               # Request/Response DTOs
│   │   ├── entity/            # JPA entities (User, Repository, ChatSession, ChatMessage)
│   │   ├── exceptions/        # Custom exceptions & global handler
│   │   ├── repository/        # Spring Data JPA repositories
│   │   ├── security/          # OAuth2 user service, current user extraction
│   │   ├── services/          # Business logic
│   │   │   ├── ai/            # RAG pipeline (prompt builder, retriever, stream handler)
│   │   │   ├── github/        # GitHub API client, rate limiter
│   │   │   └── indexing/      # Code chunking, filtering, indexing service
│   │   └── BackendApplication.java
│   ├── src/main/resources/
│   │   ├── db/migration/      # Flyway migrations
│   │   └── application.yml    # Configuration
│   └── pom.xml
│
├── client/                     # Next.js application
│   ├── app/                   # App Router pages
│   ├── components/
│   │   ├── providers/         # Theme, Query providers
│   │   └── ui/                # Shadcn UI components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utilities
│   └── package.json
│
├── docker/
│   └── postgres/
│       └── init-extensions.sql
│
├── docker-compose.yml
└── README.md
```

---

## 🔄 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/login-url` | Get GitHub OAuth URL |
| GET | `/api/auth/me` | Get current user info |
| GET | `/oauth2/authorization/github` | Initiate GitHub OAuth |

### Repositories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/repos` | List user's repositories |
| GET | `/api/repos/{id}` | Get repository details |
| POST | `/api/repos/{id}/index` | Start indexing (async) |
| GET | `/api/repos/{id}/status` | Get indexing status |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/sessions` | Create chat session |
| GET | `/api/chat/sessions` | List sessions for a repo |
| GET | `/api/chat/sessions/{id}` | Get messages in session |
| POST | `/api/chat/sessions/{id}/messages` | Send message (SSE stream) |

---

## 🗄️ Database Schema

Key tables:
- **users** — GitHub user info + encrypted access tokens
- **repositories** — Repo metadata + indexing status
- **chat_sessions** — Chat sessions per repo
- **chat_messages** — Messages with role, content, citations (JSON)

Flyway migrations handle schema evolution.

---

## 🧠 How RAG Works

1. **Indexing**:
   - Fetch repo tree via GitHub API
   - Filter eligible code files (size, extension)
   - Chunk code into semantic pieces
   - Generate embeddings via OpenAI `text-embedding-3-small`
   - Store in pgvector with metadata (repo_id, file_path, line_range)

2. **Query**:
   - User asks question
   - Embed question → similarity search in pgvector (top-K)
   - Retrieve matching chunks + build citations
   - Construct system + user prompts with context
   - Stream OpenAI response via SSE

---

## 🛡️ Security

- **Session-based auth** with HttpOnly cookies
- **CSRF disabled** for stateless API (OAuth2 handles auth)
- **Token encryption** — GitHub access tokens encrypted at rest
- **Repository ownership** — Users only access their own repos
- **CORS** configured for frontend origin

---

## 🧪 Development

### Backend Tests
```bash
cd backend
./mvnw test
```

### Frontend Lint/Build
```bash
cd client
npm run lint
npm run build
```

### Database Migrations
Flyway runs automatically on startup. Migrations in `backend/src/main/resources/db/migration/`.

---

## 🐳 Docker Production Build

```bash
# Build backend image
cd backend
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=devpilot/backend

# Build frontend image
cd client
docker build -t devpilot/client .

# Run with docker-compose (add production compose file)
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

---

## 📝 Environment Variables Reference

### Backend
| Variable | Description | Default |
|----------|-------------|---------|
| `GITHUB_CLIENT_ID` | GitHub OAuth Client ID | Required |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth Client Secret | Required |
| `OPENAI_API_KEY` | OpenAI API Key | Required |
| `SPRING_DATASOURCE_URL` | PostgreSQL JDBC URL | `jdbc:postgresql://localhost:5433/devpilot` |
| `SPRING_DATASOURCE_USERNAME` | DB username | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | DB password | `postgres` |
| `APP_FRONTEND_URL` | Frontend origin for OAuth redirect | `http://localhost:3000` |
| `APP_INDEXING_MAX_FILE_BYTES` | Max file size to index | `102400` (100KB) |

### Frontend
| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Spring AI](https://docs.spring.io/spring-ai/reference/) for the AI abstraction
- [pgvector](https://github.com/pgvector/pgvector) for vector similarity search
- [Shadcn UI](https://ui.shadcn.com/) for beautiful components
- [Next.js](https://nextjs.org/) for the React framework