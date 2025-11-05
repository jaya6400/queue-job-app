# 🏗️ Architecture — Job Import System

---

## 📘 Overview

This system automates **job data ingestion** from multiple external XML feeds into MongoDB using a **queue-based background architecture** for scalability, reliability, and observability.

The design separates fetching, processing, and storing data into independent layers powered by **Redis**, **BullMQ**, and **Node.js/Express.js workers**.

<Image width="1536" height="1024" alt="diagram-queue-system" src="https://github.com/user-attachments/assets/65eec10a-06ae-4d42-b565-74389bb0ee3c" />

---

## 📂 Core Components

### 1️⃣ Cron + Job Service
- Runs automatically (hourly or per-minute for testing).
- Fetches XML feeds from multiple APIs (e.g. Jobicy, HigherEdJobs).
- Converts XML → JSON using `xml2js`.
- Normalizes job structure for consistent schema.
- Pushes data batches into the **Redis job queue**.

### 2️⃣ Redis Queue (BullMQ)
- Decouples **data fetching** from **database writes**.
- Stores queued job batches with retry & concurrency control.
- Enables scalable background processing via worker nodes.

### 3️⃣ Worker Process
- Listens to the Redis queue.
- Processes jobs concurrently (`concurrency: 3`).
- Performs MongoDB operations:
  - `insert` if new job.
  - `update` if existing job found by `job_id`.
- Tracks success/failure counts for each import run.

### 4️⃣ MongoDB
- Stores persistent data across two collections:
  - **`jobs`** — normalized job entries.
  - **`importlogs`** — logs of each import session.
- Example document:
  ```json
  {
    "fileName": "https://jobicy.com/?feed=job_feed",
    "totalFetched": 150,
    "totalImported": 148,
    "newJobs": 100,
    "updatedJobs": 48,
    "failedJobs": 2,
    "timestamp": "2025-11-05T12:00:00.000Z"
  }
5️⃣ Next.js Frontend
  - Admin interface to view Import History.

Displays columns:
  - File Name
  - Total
  - New
  - Updated
  - Failed
  - Timestamp

Fetches /api/import-logs from backend API.

⚙️ Data Flow:

🔁 End-to-End Flow:
- Cron Job triggers the importJobsFromFeed() function hourly.
- Job Service fetches XML feeds, parses and normalizes them.
- Parsed jobs are queued into Redis (BullMQ).
- Worker consumes the queue, imports jobs into MongoDB.
- Import logs are recorded for each batch.
- Next.js frontend fetches and displays import history.

🧮 Architecture Diagram

Figure: 
  - System data flow from external job feeds → cron job → Redis queue → worker → MongoDB → frontend.

🧠 Design Decisions:
- Scalability	Queue separates fetch and database write stages for independent scaling.
- Fault Tolerance	Failed jobs are retried automatically with BullMQ.
- Observability	Each import run logged in importlogs for monitoring and debugging.
- Extensibility	Easy to add new job APIs — just append feed URLs in jobService.ts.
- Performance	Uses concurrency in worker for parallel job imports.
- Maintainability	Clear module boundaries: cron, services, workers, routes.

🧩 Deployment Model: 🐳 Dockerized Setup

Each service runs in its own container:
  - client → Next.js frontend
  - server → Node.js backend + cron + workers
  - redis → Queue store
  - mongo → Database

Docker Compose handles service linking and environment networking.

🔐 Security & Environment
 - Sensitive URLs and credentials stored in .env files.
 - MongoDB and Redis use internal Docker network (not exposed to the public).
 - HTTPS APIs fetched securely using built-in Node TLS libraries.

🚀 Future Enhancements:

✅ Add authentication to the admin dashboard.

✅ Add pagination and filtering to import logs.

✅ Integrate email or Slack alerts for failed imports.

✅ Deploy using Render or Fly.io (supports free container hosting).

✅ Add testing pipeline using Jest or Vitest for backend.
