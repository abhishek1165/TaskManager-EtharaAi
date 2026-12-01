  # TaskFlow — Interview Preparation Guide

> A structured interview cheat-sheet for explaining the **TaskFlow (Team Task Manager)** MERN project clearly, confidently, and with strong technical depth.

---

## 1. "Tell Me About This Project" (Ready-to-Speak Answers)

### 30-Second Elevator Pitch (HR / Opening Round)
> "I built **TaskFlow**, a full-stack collaborative project and task management platform using the **MERN stack** (MongoDB, Express, React 18, and Node.js). It lets teams organize projects, manage tasks through a drag-and-drop **Kanban board**, collaborate via comments and automated notifications, and track productivity through an **analytics dashboard**. On the engineering side, I focused on production practices like JWT authentication, role-based access control (RBAC), optimistic UI updates, MongoDB aggregation pipelines, and cloud deployment on Railway."

### 2-Minute Technical Walkthrough (Technical Round)
> "**TaskFlow** is a full-stack team task management application built with **React 18 + Vite + Redux Toolkit** on the frontend and **Node.js + Express + MongoDB Atlas** on the backend.
>
> **Core functionality:**
> - **Authentication & RBAC:** Users register and log in using JWTs with `bcryptjs` password hashing (12 salt rounds). The system enforces two roles—`admin` and `member`—across both backend middleware and frontend routing. Admins manage teams, projects, and task creation/deletion, while members view their assigned work, update task statuses, and collaborate through comments.
> - **Kanban & Task Lifecycle:** Built an interactive 4-column Kanban board (`todo`, `in-progress`, `review`, `completed`) using `@hello-pangea/dnd` alongside a list view, search, and filters. Moving a card triggers an **optimistic Redux update** for instant feedback while persisting the change to MongoDB in the background, automatically recording `completedAt` timestamps and triggering notifications.
> - **Analytics & Notifications:** The dashboard aggregates task distribution, priority breakdown, overdue tasks, and recent activity using MongoDB aggregation pipelines and renders them with `recharts`. Automated notifications alert users on task assignments, status changes, project membership updates, and comments—and use a **90-day MongoDB TTL index** to clean up stale records automatically.
> - **Production Hardening:** Added `helmet`, `compression`, tiered `express-rate-limit` rules, `express-validator`, centralized `ApiError`/`ApiResponse` wrappers, Cloudinary avatar uploads via `multer`, and route-level code-splitting in Vite."

---

## 2. Architecture & Tech Stack Snapshot

| Layer | Technologies Used | Purpose in TaskFlow |
|---|---|---|
| **Frontend UI** | React 18, Tailwind CSS, Radix UI (`shadcn/ui` style), Lucide React | Responsive UI with dark/light CSS variable theming |
| **State & Routing** | Redux Toolkit (5 slices), React Router v6 (`React.lazy` + `Suspense`) | Global auth, projects, tasks, notifications, UI/toast state |
| **Forms & Charts** | React Hook Form, Zod, Recharts, `@hello-pangea/dnd` | Schema-validated forms, analytics charts, Kanban drag-and-drop |
| **HTTP Client** | Axios (`client/src/services/api.js`) | Request interceptor attaches JWT; response interceptor handles `401` logout |
| **Backend API** | Node.js, Express, `express-async-errors`, `express-validator` | Modular REST API across 6 route groups with clean async error handling |
| **Database** | MongoDB Atlas, Mongoose ODM | 4 schemas (`User`, `Project`, `Task`, `Notification`) + indexes + aggregations |
| **Security & Uploads** | JWT, `bcryptjs`, `helmet`, `express-rate-limit`, Multer + Cloudinary | Auth, RBAC, security headers, brute-force protection, 250×250 avatar resizing |
| **Build & Deploy** | Vite (manual chunk splitting), Railway (`railway.json`) | Separate client/server Railway services with health checks |

---

## 3. High-Probability Interview Questions & Strong Answers

### Q1. How did you design the MongoDB schemas and handle relationships?
**What to highlight:**
- The app uses **4 Mongoose models** in `server/models/`: `User`, `Project`, `Task`, and `Notification`.
- **Referencing vs. Embedding (Hybrid Design):**
  - I used **ObjectId references** (`ref`) between `Project`, `Task`, `User`, and `Notification` because tasks and users are queried independently across the Dashboard, Kanban board, and Team views.
  - I **embedded** `commentSchema` directly inside `Task.comments` because comments belong strictly to a single task and are always viewed together on the Task Detail page, avoiding extra joins/queries.
- **Schema Hooks & Virtuals:**
  - `User` uses a `pre('save')` hook to hash passwords with `bcrypt.genSalt(12)` only when `isModified('password')`, sets `select: false` on `password`, and strips `password` and `__v` in `toJSON`.
  - `Task` uses a `pre('save')` hook to automatically populate `completedAt` when `status` changes to `'completed'` (and resets it to `null` if moved back), plus an `isOverdue` virtual property.
  - `Notification` has a `pre('save')` hook to stamp `readAt` and a **TTL index** (`{ createdAt: 1 }, { expireAfterSeconds: 7776000 }`) so notifications older than 90 days auto-expire from MongoDB.
- **Indexing:** Added targeted indexes on `Task` (`project`, `assignedTo`, `status`, `dueDate`, `priority`), `Project` (`createdBy`, `members.user`, `status`), and a compound index `{ recipient: 1, isRead: 1 }` on `Notification`.

---

### Q2. How do Authentication and Role-Based Access Control (RBAC) work?
**What to highlight:**
- **Password & Token Security:** Registration validates strong password rules (8+ chars, uppercase, number, special character) via `express-validator` and hashes with `bcryptjs` (12 salt rounds). Login issues a signed JWT containing `{ id, role }`.
- **Fresh User Check on Every Request:** In `server/middleware/auth.middleware.js`, `verifyToken` decodes the Bearer token and re-queries `User.findById(decoded.id).select('-password')`. That ensures deactivated (`isActive: false`) or deleted users are blocked immediately instead of trusting stale JWT claims until expiry.
- **Layered RBAC (`server/middleware/role.middleware.js`):**
  - Route-level middleware (`requireAdmin`, `requireRole`, `requireOwnerOrAdmin`) restricts sensitive endpoints—for example, only admins can create/delete projects, manage project members, create/delete tasks, or change user roles (with guards preventing self-demotion or self-deactivation).
  - Controller-level scoping: Endpoints like `getProjects`, `getTasks`, and `dashboardController` endpoints inspect `req.user.role`. Admins get workspace-wide visibility, while members are scoped to their joined projects or assigned tasks.
  - Comment deletion checks `comment.author === req.user._id || req.user.role === 'admin'`.
- **Frontend Interceptors (`client/src/services/api.js`):** An Axios request interceptor injects the Redux `auth.token` into `Authorization`, and the response interceptor catches `401` responses to dispatch `logout()` and redirect to `/login`.

---

### Q3. How did you build the Kanban drag-and-drop board, and how do you keep the UI responsive?
**What to highlight:**
- Implemented in `client/src/pages/TasksPage.jsx` using `@hello-pangea/dnd` across 4 status columns: `todo`, `in-progress`, `review`, and `completed`.
- **Optimistic UI Updates:** Waiting for an HTTP `PUT` request before moving a card makes drag-and-drop feel laggy. In `handleDragEnd`, I immediately dispatch `updateTaskStatusOptimistic({ taskId, status })` (defined in `client/src/redux/slices/taskSlice.js`) so the Redux store moves the card instantaneously, and then dispatch the `updateTask` async thunk to persist the change to the backend.
- **Backend Sync:** Updating `status` on the server triggers the Mongoose `pre('save')` hook for `completedAt` and dispatches a `task_updated` notification to the assignee when someone else changes the status.
- **Follow-up Trade-off (Good to Mention!):** Right now, if the `updateTask` API call fails after an optimistic move, the state doesn't automatically roll back to the previous column. In the next iteration, I'd store `previousStatus` in the optimistic action or handle `updateTask.rejected` to revert the card and surface an error toast, and add a numeric `position` field for persistent intra-column ordering.

---

### Q4. How did you avoid performance bottlenecks on the backend and frontend?
**What to highlight:**
- **Eliminating N+1 Queries with Aggregation (`server/controllers/projectController.js`):** When listing projects in `getProjects`, instead of querying tasks separately per project, I collect the paginated `projectIds` and run a single `Task.aggregate()` pipeline (`$match` + `$group` with conditional `$sum`) to compute `total`, `completed`, `inProgress`, and `todo` counts in one DB round-trip, then map them back to each project to calculate `progress`.
- **Parallel Execution (`Promise.all`):**
  - `dashboardController.getStats` executes 8 independent `countDocuments` queries concurrently with `Promise.all`.
  - Paginated endpoints (`getTasks`, `getProjects`, `getNotifications`, `getAllUsers`) run the document query and `countDocuments` in parallel.
  - `DashboardPage.jsx` loads stats, activity, overdue tasks, and priority breakdown concurrently via `Promise.all`.
- **Frontend Bundle Optimization:**
  - `client/src/routes/AppRouter.jsx` uses `React.lazy()` and `Suspense` across all 12 pages so users don't download admin or chart code on the login/landing pages.
  - `client/vite.config.js` configures Rollup `manualChunks` (`vendor`, `redux`, `charts`, `dnd`) so heavy libraries like `recharts` and `@hello-pangea/dnd` are cached separately from app code.
- **HTTP Compression:** Enabled `compression()` middleware on Express responses.

---

### Q5. What real-world bugs or deployment challenges did you run into and solve?
*(Interviewers love concrete debugging stories from actual code!)*

1. **CORS Preflight Failures During Cold Starts / Rate Limiting (`server/index.js`):**
   - *Problem:* Browsers send an `OPTIONS` preflight before cross-origin `POST`/`PUT`/`DELETE` requests. If rate limiters or database connection blocks delay/intercept `OPTIONS`, the browser blocks the API call with a CORS error.
   - *Solution:* Mounted `cors(corsOptions)` and `app.options('*', cors(corsOptions))` as the very first middleware, configured `express-rate-limit` with `skip: (req) => req.method === 'OPTIONS'` so preflights never exhaust the quota (200 req/15m on `/api`, 20 req/15m on `/api/auth`), and started `app.listen(PORT)` *before* `connectDB()` (which includes 5 retries with a 5-second backoff) so preflights and health checks still respond cleanly while MongoDB initializes.
2. **Isolating Non-Critical Notification Failures (`server/utils/sendNotification.js`):**
   - *Problem:* Creating a task or posting a comment shouldn't fail with a 500 error just because a notification write failed.
   - *Solution:* Wrapped `Notification.create` inside a `try/catch` in `sendNotification()` that logs errors and returns `null` without throwing, and explicitly skips notifying users about their own actions (`senderId === recipientId`).
3. **Stateless Avatar Storage on Railway (`server/middleware/upload.middleware.js`):**
   - *Problem:* Cloud PaaS containers like Railway have ephemeral local filesystems—locally saved uploads vanish on redeploy.
   - *Solution:* Integrated `multer-storage-cloudinary` to stream validated images (JPEG/PNG/GIF/WebP, max 5MB) directly to Cloudinary with automatic `250x250` crop transformations, while keeping `getAvatarUrl()` backwards-compatible with older local paths and falling back to UI Avatars when `avatar` is `null`.
4. **Centralized Error Normalization (`server/middleware/error.middleware.js`):**
   - Combined `express-async-errors` with a custom `ApiError` class and global `errorMiddleware` that converts Mongoose `ValidationError` (400), duplicate key `11000` (409), invalid ObjectId `CastError` (400), and JWT errors (401) into one consistent JSON error structure.

---

### Q6. How would you scale or improve this project next?
*(Shows senior engineering awareness of gaps and trade-offs)*
- **Real-Time Collaboration:** Replace fetch-on-navigation with **Socket.io** events so Kanban card moves, comments, and the navbar notification badge update live across connected teammates.
- **Auth Token Hardening:** Move JWTs from `localStorage` into `httpOnly; Secure; SameSite` cookies with short-lived access tokens + refresh token rotation to mitigate XSS risk.
- **Tighter Route & Task Permissions:** Apply `AdminRoute` (already implemented in `AppRouter.jsx`) cleanly to admin-only screens, add project-membership validation on `PUT /api/tasks/:id` and `GET /api/tasks/:id`, and add `updateTask.rejected` rollback for optimistic Kanban drags.
- **Compound Indexes & Testing:** Add compound MongoDB indexes like `{ project: 1, status: 1 }` and `{ assignedTo: 1, status: 1 }`, plus automated integration tests (`Jest` + `Supertest`) and frontend component tests (`Vitest` + `React Testing Library`).

---

## 4. Quick Numbers & Facts Cheat-Sheet

- **Pages:** 12 lazy-loaded pages (`Landing`, `Login`, `Signup`, `Dashboard`, `Projects`, `ProjectDetail`, `Tasks`, `TaskDetail`, `Team`, `Notifications`, `Profile`, `404`)
- **Redux Slices:** 5 (`auth`, `projects`, `tasks`, `notifications`, `ui`)
- **Mongoose Models:** 4 (`User`, `Project`, `Task` with embedded comments, `Notification`)
- **Backend Route Modules:** 6 (`auth`, `users`, `projects`, `tasks`, `notifications`, `dashboard`)
- **Kanban Columns:** 4 (`todo`, `in-progress`, `review`, `completed`)
- **Security Config:** 12 bcrypt salt rounds, `helmet` headers, `200 req / 15 min` global API rate limit, `20 req / 15 min` auth rate limit
- **Media & Cleanup:** 5MB max avatar upload (`250x250` Cloudinary crop), 90-day auto-expiry TTL index on notifications
- **DB Resilience:** Up to 5 MongoDB connection retries with 5-second intervals

