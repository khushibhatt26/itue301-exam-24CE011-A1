# SwiftParcel – Courier Booking & Tracking System

SwiftParcel is a full-stack courier booking and parcel tracking web application built with React (Vite), Express.js, and MongoDB (Mongoose). It supports customer registration/login with JWT authentication, parcel booking with live and server-side charge calculation, parcel listing with status filtering and cancellation, in-memory hub caching, and asynchronous event-driven notifications.

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM v6, Fetch API
- **Backend:** Node.js, Express.js, Mongoose, JSON Web Token (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB

---

## Frontend Installation and Run Instructions

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure `frontend/.env` is configured:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```

---

## Backend Installation and Run Instructions

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure `backend/.env` is configured (see Environment Variables section below).
4. Start the backend server:
   ```bash
   npm start
   ```
   *(or `node server.js`)*

---

## MongoDB Setup Steps

1. Start MongoDB locally (or use a MongoDB Atlas connection string):
   - macOS (Homebrew): `brew services start mongodb-community`
   - Linux: `sudo systemctl start mongod`
2. Set `MONGO_URI` in `backend/.env` (for example, `mongodb://127.0.0.1:27017/swiftparcel`).
3. Seed the database with at least 3 hubs (including one with `isOperational: false`) and a test agent account:
   ```bash
   cd backend
   npm run seed
   ```
   *(Alternatively, insert the 3 hub documents directly via MongoDB Compass.)*

---

## Environment Variables

Create `backend/.env` and `frontend/.env` based on the root `.env.example`:

- `backend/.env`:
  - `MONGO_URI` – MongoDB connection URI
  - `JWT_SECRET` – Secret key used to sign and verify JWT tokens
  - `PORT` – Port on which Express listens (default `5000`)
- `frontend/.env`:
  - `VITE_API_URL` – Base URL of the Express backend (e.g., `http://localhost:5000`)

Never commit real `.env` files containing credentials or secrets.

---

## Richardson Maturity Model Level

The SwiftParcel API reaches **Level 2** of the Richardson Maturity Model.
It exposes distinct resource-oriented URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing HATEOAS hypermedia links required for Level 3.

---

## Bundle-Size Comparison (Before vs. After Lazy Loading)

Measured using `npm run build` in `frontend/`:

| Build Configuration | Main JS Bundle | Gzipped Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before Lazy Loading (`AgentPanel` eagerly imported) | `174.93 kB` (`index-7IiM_Xqe.js`) | `56.41 kB` | None |
| After Lazy Loading (`React.lazy` + `Suspense`) | `175.82 kB` (`index-CnLCY7im.js`) | `56.89 kB` | `0.39 kB` (`AgentPanel-CTJuNA1k.js`, `0.28 kB` gzip) |

---

## Cache Timing Table (`GET /api/v1/hubs`)

Measure 3 cache MISS and 3 cache HIT response times in Postman and record the actual values below:

| Request # | Cache Status (`X-Cache`) | Response Time (ms) |
| --- | --- | --- |
| 1 | MISS | `__ ms` |
| 2 | MISS (after `PATCH /api/v1/hubs/:id`) | `__ ms` |
| 3 | MISS (after `PATCH /api/v1/hubs/:id`) | `__ ms` |
| 4 | HIT | `__ ms` |
| 5 | HIT | `__ ms` |
| 6 | HIT | `__ ms` |

- **Average MISS Time:** `__ ms`
- **Average HIT Time:** `__ ms`
- **Interpretation:** *(Add one sentence interpreting why HIT responses are faster than MISS responses once measured.)*

---

## Scaling Analysis

If the SwiftParcel backend runs as three instances behind a load balancer, each instance maintains its own isolated `node-cache` memory, causing inconsistent cache hits and stale data when one instance invalidates its local cache. Similarly, an in-process `EventEmitter` only dispatches events inside the single Node.js process that handled the request, so notifications are lost if that process restarts and cannot be shared across instances. To support horizontal scaling, `node-cache` should be replaced with a centralized distributed cache such as Redis, and `EventEmitter` should be replaced with a persistent message broker or job queue such as RabbitMQ, Apache Kafka, or BullMQ (Redis). Externalizing both cache state and background job state ensures each backend instance remains stateless, allowing the load balancer to route requests to any instance reliably.
