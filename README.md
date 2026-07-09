# ForgeLang // Backend & Systems Learning Platform

ForgeLang is a project-based, interactive learning platform designed specifically for backend and systems languages: **Python, Go, Rust, C++, and Shell/Bash**. 

Learners work through structured compiler courses, write real system codes in-browser, execute them against hidden test suites under strict sandboxing, sync progress as commits on GitHub, and browse versioned documentation reference libraries.

---

## 1. Systems Architecture Overview

Below is the high-level architecture diagram detailing how the web client, the orchestrating API gateway, the persistent storage layers, and the isolated container sandbox runner interoperate:

```
[ Web Browser Client (Next.js/React) ]
                 │
                 │ HTTP (JSON API)
                 ▼
[ ForgeLang API Gateway (Go / Echo) ] ◄───[ Redis Cache & Job Queue ]
      │                  │                            ▲
      │ PostgreSQL       │ gRPC                       │ Async Status
      ▼                  ▼                            │
 [ Database ]     [ Sandbox Execution Service ] ──────┘
                      │
                      ├─► [ Python Container (Ephemeral Sandbox) ]
                      ├─► [ Go Compiler Container (Isolated) ]
                      ├─► [ Rust Compiler Container (Network Capped) ]
                      ├─► [ C++ GCC Container (Resource Capped) ]
                      └─► [ Bash Shell Container (Pure POSIX) ]
```

### Request Flow for Code Execution:
1. The learner clicks **"Run Test Suite"** on their browser.
2. The React client transmits `{ language, code, testSuite }` to the API gateway.
3. The API gateway rate-limits the user via Redis and publishes an execution task onto the **Redis Job Queue**.
4. An active, horizontal-scaled **Execution Worker** dequeues the job.
5. The worker writes the user's code to an ephemeral volume and spawns a secure, network-isolated container running the targeted language interpreter or compiler (C++/Rust).
6. The container executes assertions, captures stdout/stderr, terminates upon timeout (e.g., 2000ms limit), and writes output logs.
7. The worker pushes results back via WebSocket/SSE, and the frontend renders results in real-time.

---

## 2. Recommended Tech Stack & Justification

### Frontend: Next.js (React) + TypeScript + Tailwind CSS
* **Justification:** Next.js provides excellent Server-Side Rendering (SSR) for SEO-optimized course syllabus pages and docs, while keeping the interactive lesson compiler fully dynamic. Tailwind CSS provides high-performance, responsive styles.

### Backend API: Go (Echo / Chi)
* **Justification:** Go is incredibly concurrent, making it perfect for orchestrating compile-heavy execution queues. It has low memory footprint, fits the platform's systems identity, and maps cleanly to high-throughput container daemon integrations.

### Database: PostgreSQL + Redis
* **Justification:** PostgreSQL manages structured, relational schemas (users, lesson completions, progress badges) with strong integrity constraints. Redis acts as a high-speed rate-limiter, session manager, and job queue broker.

### Execution Sandbox: Ephemeral Docker Workers + gVisor
* **Justification:** Hands-rolling isolation on raw Linux is extremely risky due to kernel breakout vectors (such as `sys_chroot` escapes). Running user-submitted codes inside Docker containers with a hardened kernel sandbox layer like **gVisor (runsc)** or **Firecracker MicroVMs** limits resource usage (CPU, RAM, max file writes), caps processing time to 2 seconds, and strictly disables outbound network access.

---

## 3. Monorepo Folder Structure

```
/forgelang-monorepo
├── /frontend               # Next.js SPA/SSR application
│   ├── /src/components     # Lesson editors, feeds, radar panels
│   └── /src/data           # Curriculum syllabus & documentation
├── /backend                # Go API gateway & database migrations
├── /execution-service      # Containerized runtime executor & sandbox
│   ├── /runners            # Dockerfiles for Py, Go, Rust, C++, Bash
│   └── worker.go           # Redis queue dequeue & orchestration worker
├── /docs                   # Project systems documentation and MDX
├── docker-compose.yml      # Multi-container orchestrator for local development
└── README.md               # Setup and development guidelines
```

---

## 4. Database Schema (PostgreSQL Relational Entities)

Below is the database relationship model mapping relational progress:

```sql
-- Core users database
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Linked OAuth connections
CREATE TABLE github_links (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    github_username VARCHAR(100) NOT NULL,
    oauth_token VARCHAR(255) NOT NULL,
    repo_name VARCHAR(150) NOT NULL DEFAULT 'forgelang-journey',
    linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id)
);

-- Syllabus hierarchy
CREATE TABLE courses (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    language VARCHAR(30) NOT NULL,
    difficulty VARCHAR(30) NOT NULL
);

CREATE TABLE lessons (
    id VARCHAR(50) PRIMARY KEY,
    course_id VARCHAR(50) REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    file_name VARCHAR(50) NOT NULL,
    starter_code TEXT NOT NULL,
    test_cases JSONB NOT NULL
);

-- User progress and completed records
CREATE TABLE progress (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    lesson_id VARCHAR(50) REFERENCES lessons(id) ON DELETE CASCADE,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    xp_earned INTEGER DEFAULT 100,
    PRIMARY KEY (user_id, lesson_id)
);
```

---

## 5. Third Party API Configurations & Secrets (TODOs)

### GitHub OAuth Sync
* To enable real GitHub progress syncing (writing exercise completions as commits to the user's personal repo):
  1. Register a **GitHub OAuth Application** under developer settings.
  2. Set Redirect URI to `${APP_URL}/api/auth/github/callback`.
  3. Enable `repos` write scopes.
  4. Ensure users explicitly approve consent, and provide a **"Revoke Access"** button in their settings.

### daily.dev Integration
* To load live backend-relevant feeds, you must obtain a **daily.dev Plus** subscription and generate a personal token:
  1. Set the token server-side as `DAILY_DEV_TOKEN` inside your `.env`.
  2. Keep the token hidden. All requests are proxied via `/api/news` and cached aggressively for **15 minutes** to prevent rate-limiting blocks.

---

## 6. Local Quickstart Installation

1. Clone this monorepo.
2. Configure `.env` using `.env.example`:
   ```bash
   GEMINI_API_KEY="your_api_key"
   DAILY_DEV_TOKEN="your_daily_dev_token"
   GITHUB_TOKEN="optional_github_search_token"
   ```
3. Run the complete cluster locally using docker compose:
   ```bash
   docker compose up --build
   ```
4. Open `http://localhost:3000` to start shipping compiled systems codes!
