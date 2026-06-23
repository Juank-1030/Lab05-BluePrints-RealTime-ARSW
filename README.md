# Report — BluePrints in Real Time (Socket.IO + STOMP)

> **Author:** Juan Carlos Bohórquez

---

## Index

1. [Project Scaffolding](#1-project-scaffolding)
2. [Dependencies](#2-dependencies)
3. [Project Flow](#3-project-flow)
4. [Explanation of Each File](#4-explanation-of-each-file)
5. [How It Works](#5-how-it-works)
   - [RT Technologies: Socket.IO and STOMP](#real-time-technologies-socketio-and-stomp)
   - [Socket.IO Protocol](#event-protocol---socketio)
   - [STOMP Protocol](#frame-protocol---stomp)
   - [REST API (CRUD)](#rest-api-crud)
   - [Environment Variables](#environment-variables)
     - [How to Run](#how-to-run)
     - [How to Test — Test Cases](#how-to-test--test-cases)
  6. [Lab Objective](#6-lab-objective)
  7. [Guide Repos](#7-guide-repos)
  8. [Team Deliverables](#8-team-deliverables)
  9. [Suggested Rubric](#9-suggested-rubric)
  10. [Troubleshooting](#10-troubleshooting)
  11. [Security](#11-security-minimum)
  12. [License](#12-license)
  13. [Implementation Log](#13-implementation-log)
     - [Step 0: Creating the Own Backend and Report Document](#step-0-creating-the-own-backend-and-report-document)
     - [Step 1: Complete CRUD (REST)](#step-1-complete-crud-rest)
     - [Step 2: Real Time (RT) with Socket.IO](#step-2-real-time-rt-with-socketio)
     - [Step 3: UI — Canvas, Panel, Action Bar and Selector](#step-3-ui--canvas-author-panel-action-bar-and-technology-selector)
     - [Step 4: STOMP Support](#step-4-stomp-support)
     - [Step 5: Refactoring into Modules](#step-5-refactoring-into-flat-modules)
  14. [Evidence](#14-evidence)

---

## 1. Project Scaffolding

```
Lab05-BluePrints-RealTime-ARSW/
│
├── backend/                          # Modular backend: REST + Socket.IO + STOMP
│   ├── package.json                  # Node server dependencies
│   ├── store.js                      # In-memory persistence
│   ├── rest.js                       # 5 REST CRUD endpoints
│   ├── socketio.js                   # Socket.IO handlers (join-room, draw-event)
│   ├── stomp.js                      # STOMP handlers (CONNECT, SUBSCRIBE, SEND)
│   └── server.js                     # Entry point: wires REST (:3001) and STOMP (:3002)
│
├── examples/                         # 📌 Reference examples (not modified)
│   ├── socket.io/                    # Socket.IO example (Node.js)
│   │   ├── package.json
│   │   ├── server.js
│   │   ├── README.md
│   │   └── LICENSE
│   └── stomp/                        # STOMP example (Spring Boot)
│       ├── pom.xml
│       ├── README.md
│       └── src/main/java/com/eci/blueprints/rt/
│
├── src/                              # Frontend React + Vite
│   ├── core/blueprint.js             # Pure logic (helper functions)
│   ├── services/api.js               # REST client (listByAuthor, getBlueprint, etc.)
│   ├── hooks/useRealtime.js          # Unified Socket.IO / STOMP hook
│   ├── components/
│   │   ├── Canvas.jsx                # Interactive Canvas (onClick → point)
│   │   ├── BlueprintTable.jsx        # Blueprints table with point total
│   │   └── ActionBar.jsx             # Technology selector + inputs + CRUD buttons
│   ├── lib/
│   │   ├── socketIoClient.js         # Socket.IO client factory
│   │   └── stompClient.js            # STOMP client factory (@stomp/stompjs)
│   ├── App.jsx                       # Orchestrator (state, connection between components)
│   └── main.jsx                      # React entry point
│
├── .env.example                      # Environment variables template
├── index.html                        # Vite root HTML
├── vite.config.js                    # Vite configuration
├── package.json                      # Frontend dependencies
├── package-lock.json
├── .gitignore
├── LICENSE
├── README.md                         # Original lab README
└── Informe.md                        # 📄 This file
```

---

## 2. Dependencies

### Frontend (`package.json` root)

| Dependency | Version | Purpose | Link |
|---|---|---|---|
| `react` | ^18.3.1 | UI library | [npm](https://www.npmjs.com/package/react) |
| `react-dom` | ^18.3.1 | React DOM rendering | [npm](https://www.npmjs.com/package/react-dom) |
| `socket.io-client` | 4.8.1 | Socket.IO client for real-time | [npm](https://www.npmjs.com/package/socket.io-client) |
| **DevDeps** | | | |
| `vite` | ^5.4.2 | Bundler and dev server | [npm](https://www.npmjs.com/package/vite) |
| `@vitejs/plugin-react` | ^5.1.0 | React plugin for Vite | [npm](https://www.npmjs.com/package/@vitejs/plugin-react) |
| `eslint` + plugins | ^9.9.0 | Linter | [npm](https://www.npmjs.com/package/eslint) |
| `prettier` | ^3.3.3 | Formatter | [npm](https://www.npmjs.com/package/prettier) |

### Backend (`backend/package.json`)

| Dependency | Version | Purpose | Link |
|---|---|---|---|
| `express` | ^4.21.0 | HTTP framework (REST: GET/POST/PUT/DELETE) | [npm](https://www.npmjs.com/package/express) |
| `cors` | ^2.8.5 | CORS middleware | [npm](https://www.npmjs.com/package/cors) |
| `socket.io` | 4.8.1 | Socket.IO server for real-time | [npm](https://www.npmjs.com/package/socket.io) |

### Reference backend (`examples/socket.io/package.json`)

| Dependency | Version | Purpose | Link |
|---|---|---|---|
| `express` | ^4.19.2 | Same — HTTP server | [npm](https://www.npmjs.com/package/express) |
| `cors` | ^2.8.5 | Same — CORS | [npm](https://www.npmjs.com/package/cors) |
| `socket.io` | 4.8.1 | Same — Socket.IO server | [npm](https://www.npmjs.com/package/socket.io) |

> **Note:** `backend/` is a custom implementation that extends the `examples/socket.io/` example with in-memory persistence (`blueprints = {}`) to keep points between broadcasts.

---

## 3. Project Flow

```
        ┌─────────────────────────────────────────────────────────────┐
        │                      Frontend (React + Vite)               │
        │  ┌──────────┐   ┌──────────┐   ┌───────────────────────┐  │
        │  │ App.jsx  │──▶│ Canvas   │──▶│ drawAll(points)       │  │
        │  │          │   │ onClick  │   │ (draws on the canvas) │  │
        │  └────┬─────┘   └────┬─────┘   └───────────────────────┘  │
        │       │               │                                    │
        │       │  HTTP GET     │ socket.emit('draw-event')          │
        │       ▼               ▼                                    │
        │  ┌──────────┐   ┌──────────┐                               │
        │  │ fetch()  │   │ socket   │                               │
        │  │ initial  │   │ .emit()  │                               │
        │  │ state    │   │          │                               │
        │  └────┬─────┘   └────┬─────┘                               │
        └───────┼──────────────┼─────────────────────────────────────┘
                │              │
                ▼              ▼
        ┌─────────────────────────────────────────────────┐
        │              Modular Backend                    │
        │  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
        │  │ rest.js  │  │socketio. │  │   stomp.js   │  │
        │  │ (REST)   │  │ js (SIO) │  │   (STOMP)    │  │
        │  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
        │       │             │               │          │
        │       │       ┌─────┴─────┐         │          │
        │       │       │ store.js  │         │          │
        │       │       │ (in-memory│         │          │
        │       │       │  data)    │         │          │
        │       │       └───────────┘         │          │
        │       │                             │          │
        │  ┌────┴─────────────────────────────┴──────┐   │
        │  │           server.js (wiring)            │   │
        │  │  :3001 → rest + socketio                │   │
        │  │  :3002 → stomp                          │   │
        │  └─────────────────────────────────────────┘   │
        └─────────────────────────────────────────────────┘
                        │
                        │ broadcast 'blueprint-update'
                        ▼
        ┌─────────────────────────────────────┐
        │     Other clients in the same room  │
        │     (receive the point and redraw)  │
        └─────────────────────────────────────┘
```

### Step-by-step sequence — CRUD

1. **List loading**: On `App.jsx` mount or when `author` changes, it calls `GET /api/blueprints?author=...` and displays a table with the blueprints and the total point count (`reduce`).
2. **Blueprint selection**: When clicking a blueprint in the table, `GET /api/blueprints/:author/:name` is loaded and its points are drawn on the canvas.
3. **Create**: The user enters `author` and `name`, presses **Create** → `POST /api/blueprints` creates an empty blueprint and refreshes the list.
4. **Save**: Press **Save** → `PUT /api/blueprints/:author/:name` saves the current canvas points to the backend.
5. **Delete**: Press **Delete** → `DELETE /api/blueprints/:author/:name` deletes the blueprint and clears the canvas.

### Step-by-step sequence — Real time (Socket.IO)

1. **RT Connection**: When selecting **Socket.IO** in the selector, `useRealtime` creates a socket with `io(IO_BASE, { transports: ['websocket'] })` and emits `join-room` with the room `blueprints.{author}.{name}`.
2. **Local drawing**: The user clicks on the canvas → `onClick` calculates `{x, y}`, adds the point to local state and calls `sendPoint(point)`.
3. **Backend receives**: `socketio.js` saves the point in `store.js` and does `socket.to(room).emit('blueprint-update', ...)` to the others (excluding the sender).
4. **Broadcast**: The other clients receive `blueprint-update`, concatenate the points to the state and redraw.

### Step-by-step sequence — Real time (STOMP)

1. **RT Connection**: When selecting **STOMP**, `useRealtime` creates a STOMP client (`@stomp/stompjs`) pointing to `ws://localhost:3002/ws` and subscribes to `/topic/blueprints.{author}.{name}`.
2. **Local drawing**: The user clicks on the canvas → `onClick` calculates `{x, y}`, adds the point to local state and calls `sendPoint(point)` → publishes to `/app/draw`.
3. **Backend receives**: `stomp.js` receives the SEND frame, saves the point in `store.js` and sends a MESSAGE frame with the point to all subscribers of the topic except the sender.
4. **Broadcast**: The other clients receive the MESSAGE through their subscription, concatenate the points to the state and redraw.

---

## 4. Explanation of Each File

### `backend/store.js`
Shared in-memory storage between REST, Socket.IO and STOMP. Exports functions for:
- `save(author, name, points)` — saves/updates a blueprint.
- `findById(author, name)` — finds a blueprint by author+name.
- `listByAuthor(author)` — lists all blueprints of an author with point totals.
- `remove(author, name)` — deletes a blueprint.

### `backend/rest.js`
Exposes **6 REST endpoints** mounted in `server.js` under `/api/`:
- `GET /api/health` → server health check (uptime + status ok).
- `GET /api/blueprints?author=...` → lists author's blueprints.
- `GET /api/blueprints/:author/:name` → returns a blueprint's points.
- `POST /api/blueprints` → creates an empty blueprint.
- `PUT /api/blueprints/:author/:name` → updates a blueprint's points (validates point format).
- `DELETE /api/blueprints/:author/:name` → deletes a blueprint.

### `backend/socketio.js`
Handlers for Socket.IO on port 3001:
- `join-room`: joins the socket to a room `blueprints.{author}.{name}`.
- `draw-event`: saves the point in `store.js` and broadcasts `blueprint-update` to other room members (excludes sender). Validates that the payload contains `author`, `name`, `room` and a `point` with numeric `x` and `y`.

### `backend/stomp.js`
Handlers for STOMP WebSocket on port 3002:
- CONNECT: accepts the STOMP connection.
- SUBSCRIBE: registers the client on a topic `/topic/blueprints.{author}.{name}`.
- SEND `/app/draw`: extracts the point from the body, validates that `author`, `name` and `point{x,y}` are correct, saves in `store.js` and sends a MESSAGE frame to all subscribers of the topic except the sender.
- DISCONNECT: removes the client from all topics.

### `backend/server.js`
Entry point that:
- Creates the HTTP server with Express on port **3001** and mounts `rest.js` and `socketio.js` on it.
- Creates an independent WebSocket server on port **3002** with `ws` and mounts `stomp.js`.
- Both servers share the same `store.js` instance.

### `backend/package.json`
Defines the dependencies (`express`, `cors`, `socket.io`, `ws`) and start script (`node server.js`).

### `src/core/blueprint.js`
Pure helper functions for blueprint logic: `totalPoints(blueprint)` sums the points of a blueprint.

### `src/services/api.js`
REST client that wraps `fetch()` with methods:
- `api.listByAuthor(author)` → `GET /api/blueprints?author=...`
- `api.getBlueprint(author, name)` → `GET /api/blueprints/:author/:name`
- `api.createBlueprint(author, name)` → `POST /api/blueprints`
- `api.saveBlueprint(author, name, points)` → `PUT /api/blueprints/:author/:name`
- `api.deleteBlueprint(author, name)` → `DELETE /api/blueprints/:author/:name`

### `src/hooks/useRealtime.js`
Unified hook that manages the real-time connection:
- **Socket.IO**: creates socket, emits `join-room`, listens for `blueprint-update`, exposes `sendPoint(point)`.
- **STOMP**: creates STOMP client, subscribes to `/topic/blueprints.{author}.{name}`, publishes to `/app/draw`, exposes `sendPoint(point)`.
- **None**: does nothing. Exposes `status: 'disabled'`.

### `src/components/Canvas.jsx`
Interactive canvas: receives `points` and `onCanvasClick`, draws all points with `drawAll`, captures clicks and calculates relative coordinates.

### `src/components/BlueprintTable.jsx`
Table that displays an author's blueprints with their name and total point count (calculated with `totalPoints`). Clicking a row selects that blueprint.

### `src/components/ActionBar.jsx`
Top bar with:
- **Technology selector**: None / Socket.IO / STOMP.
- **Status indicator**: green circle (connected), red (disconnected), gray (disabled).
- **Inputs**: `author` and `name`.
- **Buttons**: Create, Save, Delete.

### `src/App.jsx`
Main orchestrator. Maintains global state (`tech`, `author`, `name`, `points`, `selectedBlueprint`). Connects components:
- Passes data and callbacks to `Canvas`, `BlueprintTable`, `ActionBar`.
- Uses `api.js` for CRUD operations and `useRealtime` for RT.
- Loads blueprint list on mount or when `author` changes.

### `src/main.jsx`
React entry point. Mounts `<App />` in the DOM.

### `src/lib/socketIoClient.js`
Exports `createSocket(baseUrl, onStatus)` that creates a Socket.IO socket forcing WebSocket, listens for connectivity and reports status via callback.

### `src/lib/stompClient.js`
Exports `createStompClient(baseUrl, onStatus)` that creates a `@stomp/stompjs` client, configures reconnection and reports status via callback.

### `examples/socket.io/server.js` (reference example)
Reference backend without persistence (fixed points in GET). Functionally equivalent to `backend/`.

### `examples/stomp/` (reference example)
STOMP backend in Spring Boot (Java). Shows the same functionality with a different approach. Not modified.

---

## 5. How It Works

### Real-time technologies: Socket.IO and STOMP

The lab offers **two technologies** selectable from the UI:

**Socket.IO** over WebSocket:
- **Rooms**: isolate communication per blueprint.
- **Events**: `join-room`, `draw-event`, `blueprint-update`.
- **Broadcast**: `socket.to(room).emit(...)` excludes the sender.

**STOMP** over WebSocket:
- **Topics**: `/topic/blueprints.{author}.{name}`.
- **Publication**: `/app/draw`.
- **Broadcast**: MESSAGE frame to topic subscribers (excludes the sender).

### Identifier convention

```
blueprints.{author}.{name}
```

Example: `blueprints.juan.plano-1` — for both Socket.IO rooms and STOMP topics.

### Event protocol — Socket.IO

| Event | Direction | Payload | Description |
|---|---|---|---|
| `join-room` | Client → Server | `room: string` | The client joins the blueprint's room |
| `draw-event` | Client → Server | `{ room, author, name, point: {x, y} }` | The client sends a new point |
| `blueprint-update` | Server → Clients | `{ author, name, points: [{x, y}] }` | The server relays the point to others |

### Frame protocol — STOMP

| Frame | Direction | Destination | Description |
|---|---|---|---|
| SUBSCRIBE | Client → Server | `/topic/blueprints.{author}.{name}` | Subscription to the blueprint's topic |
| SEND | Client → Server | `/app/draw` | Sending a new point (JSON body: `{ author, name, point }`) |
| MESSAGE | Server → Clients | `/topic/blueprints.{author}.{name}` | Relaying the point to subscribers |

### Live collaboration (both technologies)

1. **Tab A** clicks on the canvas.
2. `useRealtime.sendPoint(point)` sends the point (Socket.IO `draw-event` or STOMP `/app/draw`).
3. The backend saves the point in `store.js` and relays it to other clients in the same room/topic.
4. **Tab B** receives the event and executes `drawAll` with the new point.
5. Both tabs show the same stroke in real time.

### REST API (CRUD)

| Method | Route | Purpose | Codes |
|---|---|---|---|
| `GET` | `/api/health` | Server health check | 200 |
| `GET` | `/api/blueprints?author=:author` | List blueprints by author (includes `totalPoints`) | 200, 400 |
| `GET` | `/api/blueprints/:author/:name` | Get a blueprint's points | 200, 404 |
| `POST` | `/api/blueprints` | Create new blueprint (body: `{ author, name, points? }`) | 201, 400, 409 |
| `PUT` | `/api/blueprints/:author/:name` | Update a blueprint's points (body: `{ points }`) | 200, 400, 404 |
| `DELETE` | `/api/blueprints/:author/:name` | Delete a blueprint | 204, 404 |

### Environment Variables

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE` | `http://localhost:3001` | Base URL for REST CRUD |
| `VITE_IO_BASE` | `http://localhost:3001` | Node backend URL with REST + Socket.IO |
| `VITE_STOMP_BASE` | `http://localhost:3002` | STOMP WebSocket server URL |
| `VITE_STOMP_PATH` | `/ws` | STOMP WebSocket path |

> **Health check:** The backend exposes `GET /api/health` → `{ status: 'ok', uptime: ... }`

### How to Run

```bash
# ─────────────────────────────────────────────
# 1. Backend (REST + Socket.IO :3001 + STOMP :3002)
# ─────────────────────────────────────────────
cd backend
npm install
npm run dev
# → [Socket.IO] REST + Socket.IO at http://localhost:3001
# → [STOMP]     STOMP WebSocket at ws://localhost:3002/ws

# ─────────────────────────────────────────────
# 2. Frontend (another terminal, from the project root)
# ─────────────────────────────────────────────
# 2a. Make sure you are at the project root (where .env.example is)

# 2b. Copy the environment variables template (MANDATORY, otherwise the frontend appears blank)
copy .env.example .env

# 2c. Start the development server
npm install
npm run dev
# → http://localhost:5173

# ─────────────────────────────────────────────
# 3. Test in the browser
# ─────────────────────────────────────────────
# Open http://localhost:5173, select Socket.IO or STOMP from the selector,
# define author/blueprint and open 2 tabs to see live collaboration.

# ─────────────────────────────────────────────
# Health check (optional)
# ─────────────────────────────────────────────
curl http://localhost:3001/api/health
# → { "status": "ok", "uptime": 123.45 }
```

---

### How to Test — Test Cases

Below are the 4 minimum test cases from the README, step by step.

#### 1. Initial state — point loading

1. Open `http://localhost:5173`.
2. In the technology selector choose **Socket.IO** (or STOMP).
3. In the **Author** field type an existing author (e.g. `Juan`).
4. In the **Blueprint** field type an existing blueprint name (e.g. `Casa`).
5. Click **Load**.
6. **Expected:** The canvas draws the points stored on the server (`GET /api/blueprints/:author/:name` is called). If there are no points, the canvas appears blank.

#### 2. Local drawing

1. While on the loaded canvas, click anywhere on the canvas.
2. **Expected:** A blue point appears at the click position. Each additional click adds another point and the stroke is redrawn.

#### 3. Multi-tab real time

1. Open a **second tab** at `http://localhost:5173`.
2. Select the same technology (Socket.IO or STOMP), same **Author** and same **Blueprint** as in the first tab.
3. Click **Load** in both tabs.
4. **Tab A:** Click on the canvas to add a point.
5. **Expected:** The point appears in both tabs almost instantly (broadcast via Socket.IO `draw-event` or STOMP `/topic/draw`).

#### 4. CRUD — Create / Save / Delete

1. **Create:** In the Author field type `Test`, in Blueprint type `Prueba`, then click **Create**.
   - **Expected:** `POST /api/blueprints` → 201. The blueprint appears in the bottom table.
2. **Save (draw and save):** Click on the canvas to add points, then click **Save**.
   - **Expected:** `PUT /api/blueprints/:author/:name` → 200. The **Total** point count updates.
3. **Delete:** Select the `Test/Prueba` blueprint in the table and click **Delete**.
   - **Expected:** `DELETE /api/blueprints/:author/:name` → 204. The blueprint disappears from the table and the **Total** is recalculated.

> **Health check:** Optionally verify that the server responds with `curl http://localhost:3001/api/health` → `{ "status": "ok", "uptime": ... }`.

---

## 6. Lab Objective

Implement **real-time collaboration** for the BluePrints case. The Frontend consumes a REST CRUD API to manage blueprints (list, create, update, delete) and connects to a real-time backend using **Socket.IO** or **STOMP**, so that multiple clients can draw the same blueprint simultaneously.

Upon completion, the team must:
1. Integrate the Frontend with its **CRUD API** (list/create/update/delete blueprints, and total points per author).
2. Connect the Frontend to a **real-time** backend (Socket.IO or STOMP).
3. Demonstrate **live collaboration** (two tabs browsing the same blueprint).

---

## 7. Guide Repos

The following reference repositories served as a guide for the implementation:

- **Socket.IO (Node.js):** https://github.com/DECSIS-ECI/example-backend-socketio-node-/blob/main/README.md
  - Typical client usage: `io(VITE_IO_BASE, { transports: ['websocket'] })`, `join-room`, `draw-event`, `blueprint-update`.
- **STOMP (Spring Boot):** https://github.com/DECSIS-ECI/example-backend-stopm/tree/main
  - Typical client usage: `@stomp/stompjs` → `client.publish('/app/draw', body)`; subscription to `/topic/blueprints.{author}.{name}`.

The project includes local reference copies in `examples/socket.io/` and `examples/stomp/`.

---

## 8. Team Deliverables

1. **Frontend code** integrated with **CRUD** and **RT** (Socket.IO and STOMP).
2. **Short video** (≤ 90s) showing live collaboration and CRUD operations.
3. **Team README** (this file `Informe.md`): setup, used endpoints, decisions (rooms/topics), and Socket.IO vs STOMP comparison.

---

## 9. Suggested Rubric

| Criterion | Weight | Description |
|---|---|---|
| Functionality | 40% | Stable RT (join/broadcast), isolation per blueprint, operational CRUD |
| Technical quality | 30% | Clean structure, error handling, clear documentation |
| Observability/DX | 15% | Useful logs (connection, events), basic health checks |
| Analysis | 15% | Findings (latency/reconnection) and, if applicable, pros/cons Socket.IO vs STOMP |

---

## 10. Troubleshooting

| Problem | Solution |
|---|---|
| **Blank screen (Frontend)** | Check the browser console; confirm that `@vitejs/plugin-react` is installed and that `App.jsx` is in `src/`. Verify that the `.env` file exists (copy `.env.example` → `.env`). |
| **No broadcast** | Both tabs must be on the **same** blueprint (same `author` and `name`) — Socket.IO requires `join-room` to the same room; STOMP requires subscription to the same topic. |
| **CORS** | In development the backend allows `*`; in production **restrict origins** with `cors({ origin: 'https://yourdomain.com' })`. |
| **Socket.IO won't connect** | Force WebSocket transport with `{ transports: ['websocket'] }` in the client configuration. |
| **STOMP not receiving** | Verify that `brokerURL` points to `ws://localhost:3002/ws` and that the `/app` and `/topic` prefixes match the server's. |

---

## 11. Security (minimum)

- ✅ **Payload validation:** REST endpoints and RT events validate that points have numeric `x` and `y` before saving (`isValidPoint` function in `rest.js`, `socketio.js` and `stomp.js`).
- ❌ **Origin restriction in prod:** Pending — currently CORS is open (`*`) for development.
- ❌ **JWT + authorization:** Not implemented (optional per rubric).

---

## 12. License

MIT — see `LICENSE` file at the project root.

---

## 13. Implementation Log

> **Note on structure:** Steps 0-4 describe the implementation on a monolithic `backend/server.js`. In **Step 5** that file was refactored into separate modules: `store.js`, `rest.js`, `socketio.js`, `stomp.js` and a `server.js` reduced to just wiring. The functionality described in each step now lives in those files.

### Step 0: Creating the Own Backend and Report Document

**Purpose:** Implement the Socket.IO server outside the `examples/socket.io/` folder (which is only a reference example) and create the report document to record all progress.

**Files created (later refactored in Step 5):**

| File | Description | Current file |
|---|---|---|
| `backend/package.json` | Node server dependencies: `express`, `cors`, `socket.io` | `backend/package.json` |
| `backend/server.js` | Express + Socket.IO server with in-memory persistence | `store.js` + `rest.js` + `socketio.js` + `server.js` |
| `Informe.md` | Report document | `Informe.md` |

---

#### `backend/package.json` (created from scratch)

```json
{
  "name": "backend-blueprints-rt",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node server.js",
    "start": "node server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.21.0",
    "socket.io": "4.8.1"
  }
}
```

**Decisions made:**
- Used `"type": "module"` to be able to use `import` instead of `require`.
- Defined `"dev"` and `"start"` pointing to `server.js`.
- Used the same versions as the `examples/socket.io/` example but updating `express` from `^4.19.2` to `^4.21.0` (latest stable).

---

#### The original `backend/server.js` (created from scratch, refactored in Step 5)

**Initial version — original code before CRUD:**

```js
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const blueprints = {};

app.get('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  const key = `${author}.${name}`;
  res.json({
    author,
    name,
    points: blueprints[key] ?? [],
  });
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  socket.on('join-room', (room) => {
    socket.join(room);
  });

  socket.on('draw-event', ({ room, point, author, name }) => {
    const key = `${author}.${name}`;
    if (!blueprints[key]) blueprints[key] = [];
    blueprints[key].push(point);
    socket.to(room).emit('blueprint-update', { author, name, points: [point] });
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Socket.IO server at http://localhost:${PORT}`));
```

**Line-by-line explanation:**

| Lines | Code | Explanation |
|---|---|---|
| 1-4 | `import express...`, `import http...`, `import { Server }...`, `import cors...` | Imports the necessary dependencies: Express for HTTP, http to create the server, Server from socket.io for WS, cors to allow cross-origin requests |
| 6-8 | `app = express()`, `cors({origin:'*'})`, `express.json()` | Configures Express with open CORS (all origins) and JSON body parsing |
| 10 | `const blueprints = {}` | In-memory object to store blueprint points. Flat structure: `{ "author.name": [{x,y}, ...] }` |
| 12-20 | `GET /api/blueprints/:author/:name` | Endpoint that returns the blueprint with its points. Uses `blueprints[key] ?? []` to return empty array if it doesn't exist |
| 22-23 | `server = http.createServer(app)`, `io = new Server(server, ...)` | Creates the HTTP server and mounts Socket.IO on it with open CORS |
| 25-36 | `io.on('connection', ...)` | Socket.IO connection handler. Listens for `join-room` (joins room) and `draw-event` (saves point + broadcast to room excluding sender) |
| 38-39 | `PORT`, `server.listen(...)` | Starts the server on port 3001 (or the one defined in PORT environment variable) |

**Differences from the `examples/socket.io/server.js` example:**
- The example returns fixed points `[{x:10,y:10}, {x:40,y:50}]` on GET. Our version uses `blueprints[key] ?? []` to return real data stored in memory.
- The example does not persist points between broadcasts. Our version saves each point in `blueprints[key]` before emitting.
- Both versions use the same event protocol (`join-room`, `draw-event`, `blueprint-update`).

---

#### `Informe.md` (created from scratch)

It was created with 5 initial sections:
1. **Project Scaffolding** — directory tree
2. **Dependencies** — tables with Frontend and Backend
3. **Project Flow** — ASCII diagram and step-by-step sequence
4. **Explanation of Each File** — purpose of each project file
5. **How It Works** — rooms, event protocol, live collaboration, environment variables and execution

---

### Step 1: Complete CRUD (REST)

**Purpose:** Implement the 5 REST endpoints of the functional scope (list by author, get, create, update, delete) and the corresponding UI in the frontend (author panel with table, point total, and action buttons).

**Files modified (functionality later refactored in Step 5):**

| Current file | Previous file (Step 1) | Change |
|---|---|---|
| `store.js` + `rest.js` | `backend/server.js` | Added nested structure and 5 REST endpoints |
| `src/App.jsx` | `src/App.jsx` | Author panel, table, total with reduce, Create/Save/Delete, None selector |
| `Informe.md` | `Informe.md` | Updated sections and log |

---

#### Changes in the original `backend/server.js` (refactored in Step 5)

##### 1.1 Data structure change

**Before (Step 0):**
```js
const blueprints = {};
// Usage: blueprints["juan.plano-1"] = [{x:10, y:20}]
```

**After (Step 1):**
```js
const blueprints = {};
// Usage: blueprints["juan"]["plano-1"] = { points: [{x:10, y:20}] }
```

**Reason:** The flat structure with composite keys `"author.name"` did not allow easily listing all blueprints of an author. The new nested structure allows accessing `blueprints[author]` to get all their blueprints.

##### 1.2 New endpoint: `GET /api/blueprints?author=:author` (lines 12-19)

```js
app.get('/api/blueprints', (req, res) => {
  const { author } = req.query;
  if (!author) return res.status(400).json({ error: 'author query param required' });
  const authorBlueprints = blueprints[author];
  if (!authorBlueprints) return res.json([]);
  const list = Object.entries(authorBlueprints).map(([name, data]) => ({
    author, name, points: data.points, totalPoints: data.points.length,
  }));
  res.json(list);
});
```

**Explanation:**
- Takes `author` from the query string (`?author=juan`).
- Validates that `author` exists, otherwise → 400.
- If the author has no blueprints → empty array.
- Converts the internal object to an array using `Object.entries().map()`.
- Each item includes `totalPoints` calculated with `data.points.length` so the frontend can display the total without computing it.

**Location:** Added **before** the existing endpoint `GET /api/blueprints/:author/:name` to prevent Express from interpreting `?author=` as part of the parameterized route.

##### 1.3 Updated existing endpoint: `GET /api/blueprints/:author/:name` (lines 21-26)

**Before:**
```js
app.get('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  const key = `${author}.${name}`;
  res.json({ author, name, points: blueprints[key] ?? [] });
});
```

**After:**
```js
app.get('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  const bp = blueprints[author]?.[name];
  if (!bp) return res.status(404).json({ error: 'Blueprint not found' });
  res.json({ author, name, points: bp.points });
});
```

**Changes:**
- Changed access from `blueprints["author.name"]` to `blueprints[author]?.[name]`.
- Added `404` handling if the blueprint doesn't exist (previously always returned `[]`).
- Used `?.` (optional chaining) to avoid errors if `blueprints[author]` is `undefined`.

##### 1.4 New endpoint: `POST /api/blueprints` (lines 28-35)

```js
app.post('/api/blueprints', (req, res) => {
  const { author, name, points } = req.body;
  if (!author || !name) return res.status(400).json({ error: 'author and name required' });
  if (blueprints[author]?.[name]) return res.status(409).json({ error: 'Blueprint already exists' });
  if (!blueprints[author]) blueprints[author] = {};
  blueprints[author][name] = { points: points ?? [] };
  res.status(201).json({ author, name, points: blueprints[author][name].points });
});
```

**Explanation:**
- Takes `author`, `name` and optionally `points` from the body.
- Validates required fields → 400.
- Validates that a blueprint with the same author+name doesn't exist → 409 Conflict.
- If the author is new, creates their empty object.
- Assigns the blueprint with `points ?? []` (if no points were sent, starts empty).
- Returns 201 Created.

##### 1.5 New endpoint: `PUT /api/blueprints/:author/:name` (lines 37-42)

```js
app.put('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  const { points } = req.body;
  if (!blueprints[author]?.[name]) return res.status(404).json({ error: 'Blueprint not found' });
  if (points) blueprints[author][name].points = points;
  res.json({ author, name, points: blueprints[author][name].points });
});
```

**Explanation:**
- Looks for the blueprint by author+name → 404 if not found.
- If `points` is present in the body, replaces the points.
- Returns the updated state.

##### 1.6 New endpoint: `DELETE /api/blueprints/:author/:name` (lines 44-49)

```js
app.delete('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  if (!blueprints[author]?.[name]) return res.status(404).json({ error: 'Blueprint not found' });
  delete blueprints[author][name];
  if (Object.keys(blueprints[author]).length === 0) delete blueprints[author];
  res.status(204).send();
});
```

**Explanation:**
- Looks for the blueprint → 404 if not found.
- Deletes the blueprint with `delete`.
- If the author has no blueprints left, also deletes the author entry (cleanup).
- Returns 204 No Content (no body).

##### 1.7 Updated `draw-event` Socket.IO handler (lines 54-60)

**Before:**
```js
socket.on('draw-event', ({ room, point, author, name }) => {
  const key = `${author}.${name}`;
  if (!blueprints[key]) blueprints[key] = [];
  blueprints[key].push(point);
  socket.to(room).emit('blueprint-update', { author, name, points: [point] });
});
```

**After:**
```js
socket.on('draw-event', ({ room, point, author, name }) => {
  if (!blueprints[author]) blueprints[author] = {};
  if (!blueprints[author][name]) blueprints[author][name] = { points: [] };
  blueprints[author][name].points.push(point);
  socket.to(room).emit('blueprint-update', { author, name, points: [point] });
});
```

**Changes:**
- Adapted to the new nested structure `blueprints[author][name].points`.
- Uses nested initialization with `if` instead of `blueprints[key] ?? []`.

---

#### Changes in `src/App.jsx`

##### 2.1 New imports (line 1)

**Before:** `import { useEffect, useRef, useState } from 'react'`

**After:** `import { useEffect, useRef, useState, useCallback } from 'react'`

**Reason:** Added `useCallback` to memoize the `drawAll` function and prevent unnecessary renders.

##### 2.2 New states (lines 9-14)

**Before:**
```js
const [tech, setTech] = useState('stomp')
const [author, setAuthor] = useState('juan')
const [name, setName] = useState('plano-1')
```

**After:**
```js
const [tech, setTech] = useState('none')
const [author, setAuthor] = useState('juan')
const [name, setName] = useState('')
const [points, setPoints] = useState([])
const [blueprintsList, setBlueprintsList] = useState([])
```

**Changes:**
- `tech` now defaults to `'none'` so the user explicitly chooses the RT technology.
- `name` starts empty (previously had a fixed value).
- Added `points` to track canvas points as React state.
- Added `blueprintsList` to store the author's list of blueprints.

##### 2.3 Computed `baseUrl` (line 17)

```js
const baseUrl = tech === 'stomp' ? API_BASE : IO_BASE
```

**Reason:** Depending on the selected technology, REST calls should go to a different backend. For Socket.IO the backend is `VITE_IO_BASE` (port 3001), for STOMP it's `VITE_API_BASE` (port 8080).

##### 2.4 Memoized `drawAll` function (lines 19-28)

```js
const drawAll = useCallback((pts) => {
  const ctx = canvasRef.current?.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, 600, 400)
  if (!pts || pts.length === 0) return
  ctx.beginPath()
  pts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y)
  })
  ctx.stroke()
}, [])
```

**Change from Step 0:** Wrapped in `useCallback` and now receives `pts` as a parameter instead of taking `bp` (object with `points` property). If there are no points, clears the canvas and exits without drawing.

##### 2.5 `useEffect` for redrawing (lines 30-31)

```js
useEffect(() => { drawAll(points) }, [points, drawAll])
```

**New:** This effect runs every time `points` changes, whether from local clicks or incoming RT events. This way the canvas always reflects the current state.

##### 2.6 `fetchList` function (lines 33-39)

```js
const fetchList = useCallback(async () => {
  if (!author) return
  try {
    const res = await fetch(`${baseUrl}/api/blueprints?author=${author}`)
    if (res.ok) setBlueprintsList(await res.json())
  } catch (e) { console.error('Error fetching list', e) }
}, [author, baseUrl])

useEffect(() => { fetchList() }, [fetchList])
```

**New:** Fetches the author's blueprint list. Runs every time `author` or `baseUrl` changes. Uses `useCallback` to avoid recreating the function.

##### 2.7 `loadBlueprint` function (lines 41-46)

```js
function loadBlueprint(authorName, bpName) {
  setName(bpName)
  fetch(`${baseUrl}/api/blueprints/${authorName}/${bpName}`)
    .then(r => r.ok ? r.json() : null)
    .then(bp => { if (bp) setPoints(bp.points) })
    .catch(e => console.error('Error loading blueprint', e))
}
```

**New:** Loads a specific blueprint. Sets `name` and updates `points` with the backend data.

##### 2.8 Updated RT connection effect (lines 48-80)

**Before:**
```js
useEffect(() => {
    // ... cleanup ...
    if (tech === 'stomp') {
      // ... STOMP connection ...
    } else {
      // ... Socket.IO connection ...
    }
}, [tech, author, name])
```

**After:**
```js
useEffect(() => {
    // ... cleanup ...
    if (tech === 'none' || !name) return   // ← NEW: skip connection
    if (tech === 'stomp') {
      // ... (no changes) ...
    } else {
      // ... (no changes) ...
    }
}, [tech, author, name])
```

**Change:** Added the condition `if (tech === 'none' || !name) return` to skip the RT connection if the user selected "None" or if no blueprint is selected.

##### 2.9 Updated canvas click handler (lines 82-93)

**Before:**
```js
function onClick(e) {
  const rect = e.target.getBoundingClientRect()
  const point = { x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) }
  if (tech === 'stomp' && stompRef.current?.connected) {
    stompRef.current.publish({ destination: '/app/draw', body: JSON.stringify({ author, name, point }) })
  } else if (tech === 'socketio' && socketRef.current?.connected) {
    const room = `blueprints.${author}.${name}`
    socketRef.current.emit('draw-event', { room, author, name, point })
  }
}
```

**After:**
```js
function onClick(e) {
  const rect = e.target.getBoundingClientRect()
  const point = { x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) }
  setPoints(prev => [...prev, point])   // ← NEW: updates local state
  if (tech === 'stomp' && stompRef.current?.connected) {
    stompRef.current.publish({ destination: '/app/draw', body: JSON.stringify({ author, name, point }) })
  } else if (tech === 'socketio' && socketRef.current?.connected) {
    const room = `blueprints.${author}.${name}`
    socketRef.current.emit('draw-event', { room, author, name, point })
  }
}
```

**Change:** Added `setPoints(prev => [...prev, point])` so the point appears immediately on the local canvas without waiting for the server broadcast.

##### 2.10 New CRUD functions (lines 95-118)

- **`handleCreate()`**: Calls `POST /api/blueprints` with `{ author, name, points: [] }`. If ok, clears points and refreshes list.
- **`handleSave()`**: Calls `PUT /api/blueprints/:author/:name` with `{ points }`. Refreshes list.
- **`handleDelete()`**: Calls `DELETE /api/blueprints/:author/:name`. Clears canvas and name, refreshes list.

All with error handling: if the response is not ok, they show an alert with the backend error message.

##### 2.11 `totalPoints` with reduce (line 120)

```js
const totalPoints = blueprintsList.reduce((sum, bp) => sum + (bp.totalPoints ?? bp.points.length), 0)
```

**New:** Calculates the author's total points by summing `totalPoints` of each blueprint. Uses `reduce` with initial value 0.

##### 2.12 Updated JSX rendering

**Technology selector** — now includes `"none"` option:
```jsx
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO (Node)</option>
  <option value="stomp">STOMP (Spring)</option>
</select>
```

**Action bar** — new, with inputs and buttons:
```jsx
<label>Author:</label>
<input value={author} onChange={e => setAuthor(e.target.value)} placeholder="author" style={{ width: 100 }} />
<label>Blueprint:</label>
<input value={name} onChange={e => setName(e.target.value)} placeholder="blueprint-name" style={{ width: 120 }} />
<button onClick={handleCreate}>Create</button>
<button onClick={handleSave}>Save</button>
<button onClick={handleDelete}>Delete</button>
```

**Author panel** — new, with table and total:
```jsx
<div style={{ minWidth: 260 }}>
  <h4 style={{ margin: '0 0 4px 0' }}>{author}'s Blueprints</h4>
  {blueprintsList.length === 0 ? (
    <p style={{ opacity: 0.6, fontSize: 14 }}>No blueprints</p>
  ) : (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
      <thead>
        <tr style={{ textAlign: 'left', borderBottom: '1px solid #ccc' }}>
          <th style={{ padding: '4px 8px' }}>Name</th>
          <th style={{ padding: '4px 8px' }}>Points</th>
        </tr>
      </thead>
      <tbody>
        {blueprintsList.map(bp => (
          <tr
            key={bp.name}
            onClick={() => loadBlueprint(bp.author, bp.name)}
            style={{ cursor: 'pointer', background: bp.name === name ? '#e3f2fd' : 'transparent', borderBottom: '1px solid #eee' }}
          >
            <td style={{ padding: '4px 8px' }}>{bp.name}</td>
            <td style={{ padding: '4px 8px' }}>{bp.totalPoints ?? bp.points.length}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )}
  <p style={{ fontWeight: 'bold', fontSize: 14, marginTop: 8 }}>
    Total: {totalPoints} points
  </p>
</div>
```

**Canvas** — added `cursor: 'crosshair'` to indicate it is interactive.

#### Environment Variables

Defined according to the README and the own backend:
- `VITE_API_BASE` (default `http://localhost:3001`) — REST CRUD (Node.js backend on :3001)
- `VITE_IO_BASE` (default `http://localhost:3001`) — Socket.IO (Node.js backend on :3001)
- `VITE_STOMP_BASE` (default `http://localhost:3002`) — STOMP (Node.js backend on :3002)
- `VITE_STOMP_PATH` (default `/ws`) — STOMP WebSocket path

---

### Step 2: Real Time (RT) with Socket.IO

**Purpose:** Remove all STOMP logic from the project, leave Socket.IO as the only real-time technology, improve the RT connection with automatic reconnection and debug logs, and add a visual connection status indicator in the UI.

> **Note:** This step describes a temporary cleanup of STOMP (which was later restored in Step 4). The logging functionality now lives in `backend/socketio.js`.

**Files modified/deleted:**

| File (current path) | Change |
|---|---|
| `src/lib/stompClient.js` | **Deleted** — restored in Step 4 |
| `src/lib/socketIoClient.js` | **Rewritten** — status callback, reconnection, logs |
| `src/App.jsx` | **Rewritten** — removed `tech`, `stompRef`; added `connStatus` |
| `backend/package.json` | **No changes** |
| `package.json` (root) | **Modified** — temporarily removed `@stomp/stompjs` and `sockjs-client` |
| `backend/socketio.js` | **New (refactored)** — contains connection/disconnection logs |

---

#### 2.1 Removal of `src/lib/stompClient.js`

**File completely deleted.**

**Before** (`stompClient.js`):
```js
import { Client } from '@stomp/stompjs'

export function createStompClient(baseUrl) {
  const client = new Client({
    brokerURL: `${baseUrl.replace(/\/$/,'')}/ws-blueprints`,
    reconnectDelay: 1000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onStompError: (f) => console.error('STOMP error', f.headers['message']),
  })
  return client
}

export function subscribeBlueprint(client, author, name, onMsg) {
  return client.subscribe(`/topic/blueprints.${author}.${name}`, (m) => {
    onMsg(JSON.parse(m.body))
  })
}
```

**Reason:** The project now uses exclusively Socket.IO. STOMP was an alternative but added unnecessary complexity. The lab README allows choosing one technology; we opted for Socket.IO.

---

#### 2.2 Cleanup of `package.json` (root)

**Before:**
```json
"dependencies": {
  "@stomp/stompjs": "7.2.0",
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "socket.io-client": "4.8.1",
  "sockjs-client": "1.6.1"
}
```

**After:**
```json
"dependencies": {
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "socket.io-client": "4.8.1"
}
```

**Changes:**
- Removed `@stomp/stompjs` — no more STOMP client.
- Removed `sockjs-client` — it was the fallback for STOMP (SockJS), no longer needed.
- Ran `npm install` to update `package-lock.json`.

---

#### 2.3 Rewrite of `src/lib/socketIoClient.js`

**Before:**
```js
import { io } from 'socket.io-client'

export function createSocket(baseUrl) {
  const socket = io(baseUrl, { transports: ['websocket'] })
  return socket
}
```

**After:**
```js
import { io } from 'socket.io-client'

export function createSocket(baseUrl, onStatus) {
  const socket = io(baseUrl, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  })

  socket.on('connect', () => {
    console.log(`[Socket.IO] Connected to ${baseUrl}, id: ${socket.id}`)
    onStatus?.('connected', socket.id)
  })

  socket.on('disconnect', (reason) => {
    console.log(`[Socket.IO] Disconnected: ${reason}`)
    onStatus?.('disconnected', null)
  })

  socket.on('connect_error', (err) => {
    console.error(`[Socket.IO] Connection error: ${err.message}`)
    onStatus?.('error', null)
  })

  return socket
}
```

**Line-by-line changes:**

| Line | Change | Explanation |
|---|---|---|
| 4 | `onStatus` parameter | New callback to report status to the component (connected/disconnected/error) |
| 5-9 | `io()` options: `reconnection: true`, `reconnectionAttempts: 10`, `reconnectionDelay: 1000` | Added automatic reconnection configuration so the socket tries to reconnect up to 10 times with 1s wait |
| 11-13 | `socket.on('connect', ...)` | New: logs the socket id and calls `onStatus('connected', id)` so the UI shows the green indicator |
| 15-17 | `socket.on('disconnect', ...)` | New: logs the disconnection reason and calls `onStatus('disconnected', null)` for the red indicator |
| 19-22 | `socket.on('connect_error', ...)` | New: logs the error and calls `onStatus('error', null)` for the orange indicator |

---

#### 2.4 Rewrite of `src/App.jsx` — simplification to only Socket.IO

##### 2.4.1 Removal of STOMP imports and refs (lines 1-3, 16-18)

**Before:**
```js
import { useEffect, useRef, useState, useCallback } from 'react'
import { createStompClient, subscribeBlueprint } from './lib/stompClient.js'
import { createSocket } from './lib/socketIoClient.js'
```
```js
const stompRef = useRef(null)
const unsubRef = useRef(null)
const socketRef = useRef(null)
```

**After:**
```js
import { useEffect, useRef, useState, useCallback } from 'react'
import { createSocket } from './lib/socketIoClient.js'
```
```js
const socketRef = useRef(null)
```

**Changes:**
- Removed `import { createStompClient, subscribeBlueprint }`.
- Removed `stompRef` and `unsubRef` (they were for managing STOMP subscription).
- Only `socketRef` remains for Socket.IO.

##### 2.4.2 Removal of `tech` state and `baseUrl` (lines 9-14, previously line 20)

**Before:**
```js
const [tech, setTech] = useState('none')
const [author, setAuthor] = useState('juan')
const [name, setName] = useState('')
const [points, setPoints] = useState([])
const [blueprintsList, setBlueprintsList] = useState([])
const canvasRef = useRef(null)
// ...
const baseUrl = tech === 'stomp' ? API_BASE : IO_BASE
```

**After:**
```js
const [author, setAuthor] = useState('juan')
const [name, setName] = useState('')
const [points, setPoints] = useState([])
const [blueprintsList, setBlueprintsList] = useState([])
const [connStatus, setConnStatus] = useState('disconnected')
const [socketId, setSocketId] = useState(null)
const canvasRef = useRef(null)
const socketRef = useRef(null)
```

**Changes:**
- Removed `tech` — no more technology selector, only Socket.IO.
- Removed `baseUrl` — now all REST calls use `IO_BASE` directly.
- Added `connStatus` (connection status: 'connected', 'disconnected', 'error') and `socketId` (socket id) for the visual indicator.

##### 2.4.3 Removal of `const API_BASE` (lines 5-6)

**Before:**
```js
const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080'
const IO_BASE  = import.meta.env.VITE_IO_BASE  ?? 'http://localhost:3001'
```

**After:**
```js
const IO_BASE = import.meta.env.VITE_IO_BASE ?? 'http://localhost:3001'
```

**Reason:** We only need one backend (Socket.IO on port 3001) that handles both REST and WebSocket.

##### 2.4.4 Updated `fetchList` (lines 36-42)

**Before:** `fetch(`${baseUrl}/api/blueprints?author=${author}”)`

**After:** `fetch(`${IO_BASE}/api/blueprints?author=${author}”)`

**Reason:** `baseUrl` no longer exists, all calls now go directly to `IO_BASE`.

##### 2.4.5 Rewrite of RT connection effect (lines 54-91)

**Before:**
```js
useEffect(() => {
    unsubRef.current?.(); unsubRef.current = null
    stompRef.current?.deactivate?.(); stompRef.current = null
    socketRef.current?.disconnect?.(); socketRef.current = null

    if (tech === 'none' || !name) return

    if (tech === 'stomp') {
      const client = createStompClient(API_BASE)
      stompRef.current = client
      client.onConnect = () => {
        unsubRef.current = subscribeBlueprint(client, author, name, (upd) => {
          setPoints(prev => [...prev, ...upd.points])
        })
      }
      client.activate()
    } else {
      const s = createSocket(IO_BASE)
      socketRef.current = s
      const room = `blueprints.${author}.${name}`
      s.emit('join-room', room)
      s.on('blueprint-update', (upd) => {
        setPoints(prev => [...prev, ...upd.points])
      })
    }

    return () => {
      unsubRef.current?.(); unsubRef.current = null
      stompRef.current?.deactivate?.()
      socketRef.current?.disconnect?.()
    }
  }, [tech, author, name])
```

**After:**
```js
useEffect(() => {
    socketRef.current?.disconnect?.()
    socketRef.current = null

    if (!name) return

    const s = createSocket(IO_BASE, (status, id) => {
      setConnStatus(status)
      if (id) setSocketId(id)
    })
    socketRef.current = s
    const room = `blueprints.${author}.${name}`

    s.on('connect', () => {
      console.log(`[App] Joined room: ${room}`)
      s.emit('join-room', room)
    })

    s.on('blueprint-update', (upd) => {
      setPoints(prev => [...prev, ...upd.points])
    })

    s.on('disconnect', () => {
      setConnStatus('disconnected')
      setSocketId(null)
    })

    return () => {
      s.disconnect()
    }
  }, [author, name])
```

**Changes:**
- Removed all STOMP logic (`if (tech === 'stomp')` block).
- Removed the condition `if (tech === 'none' || !name)` → now only `if (!name)`.
- Removed `unsubRef` and `stompRef` from cleanup.
- Passes `onStatus` callback to `createSocket` to receive connection status.
- Moved `s.emit('join-room', room)` to the `connect` event to ensure it is emitted only after the connection is established.
- Added a listener for `disconnect` that updates `connStatus` and clears `socketId`.
- The effect dependency changed from `[tech, author, name]` to `[author, name]`.

##### 2.4.6 Simplification of `onClick` (lines 130-141)

**Before:**
```js
function onClick(e) {
  const rect = e.target.getBoundingClientRect()
  const point = { x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) }
  setPoints(prev => [...prev, point])

  if (tech === 'stomp' && stompRef.current?.connected) {
    stompRef.current.publish({ destination: '/app/draw', body: JSON.stringify({ author, name, point }) })
  } else if (tech === 'socketio' && socketRef.current?.connected) {
    const room = `blueprints.${author}.${name}`
    socketRef.current.emit('draw-event', { room, author, name, point })
  }
}
```

**After:**
```js
function onClick(e) {
  const rect = e.target.getBoundingClientRect()
  const point = { x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) }
  setPoints(prev => [...prev, point])

  if (socketRef.current?.connected) {
    const room = `blueprints.${author}.${name}`
    socketRef.current.emit('draw-event', { room, author, name, point })
  }
}
```

**Changes:**
- Removed the STOMP branch (`if (tech === 'stomp' && stompRef.current?.connected)`).
- Removed the `tech === 'socketio'` condition because now there is only Socket.IO.
- Simplified to a single `if (socketRef.current?.connected)`.

##### 2.4.7 New visual connection indicator (lines 168-178 of render)

**New code added:**
```jsx
<span
  style={{
    display: 'inline-block',
    width: 10, height: 10,
    borderRadius: '50%',
    backgroundColor: statusColor[connStatus] ?? '#999',
  }}
  title={`Socket.IO: ${connStatus}${socketId ? ` (${socketId})` : ''}`}
/>
<span style={{ fontSize: 12, opacity: 0.7 }}>{connStatus}</span>
```

**Explanation:**
- A 10px circle that changes color based on `connStatus`:
  - `connected` → green (`#4caf50`)
  - `disconnected` → red (`#f44336`)
  - `error` → orange (`#ff9800`)
- Next to it, the current status text.
- Tooltip with the socket id for debugging.

##### 2.4.8 Removal of the technology selector

**Before:**
```jsx
<label>Technology:</label>
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO (Node)</option>
  <option value="stomp">STOMP (Spring)</option>
</select>
```

**After:**
Replaced by the connection indicator (circle + text). No more selector because we only use Socket.IO.

##### 2.4.9 Updated user tip

**Before:** `Tip: open 2 tabs, select Socket.IO or STOMP and draw to see collaboration.`

**After:** `Tip: open 2 tabs on the same blueprint and draw to see live collaboration.`

---

#### 2.5 Log improvements in the original `backend/server.js` (refactored in Step 5)

**Before:**
```js
io.on('connection', (socket) => {
  socket.on('join-room', (room) => {
    socket.join(room);
  });

  socket.on('draw-event', ({ room, point, author, name }) => {
    if (!blueprints[author]) blueprints[author] = {};
    if (!blueprints[author][name]) blueprints[author][name] = { points: [] };
    blueprints[author][name].points.push(point);
    socket.to(room).emit('blueprint-update', { author, name, points: [point] });
  });
});
```

**After:**
```js
io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  socket.on('join-room', (room) => {
    socket.join(room);
    console.log(`[Socket.IO] ${socket.id} joined room: "${room}"`);
  });

  socket.on('draw-event', ({ room, point, author, name }) => {
    if (!blueprints[author]) blueprints[author] = {};
    if (!blueprints[author][name]) blueprints[author][name] = { points: [] };
    blueprints[author][name].points.push(point);
    socket.to(room).emit('blueprint-update', { author, name, points: [point] });
  });

  socket.on('disconnect', (reason) => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id} (${reason})`);
  });
});
```

**Changes:**
- Added `console.log` on `connection` to know which client connected.
- Added `console.log` on `join-room` to record which room was joined.
- Added `disconnect` listener to know when and why a client disconnects.
- These logs help debug connection and broadcast issues during development.

---

#### 2.6 Summary of RT protocol changes

**Before (Step 1) — hybrid Socket.IO + STOMP support:**

```
Frontend → Backend Socket.IO (port 3001) for RT
         → Backend STOMP (port 8080) for alternative RT
         → Technology selector in UI
         → Conditional logic in onClick and useEffect
```

**After (Step 2) — only Socket.IO:**

```
Frontend → Backend Socket.IO (port 3001) for everything (REST + RT)
         → No selector, automatic connection when selecting a blueprint
         → Visual status indicator (green/red/orange)
         → Automatic reconnection (10 attempts, 1s wait)
         → Detailed logs on server and client
```

**Final RT flow:**

```
1. Client connects socket to http://localhost:3001
2. Client emits 'join-room' with room = "blueprints.{author}.{name}"
3. Server joins socket to room and logs
4. Client clicks → adds local point + emits 'draw-event'
5. Server saves point in memory + broadcasts 'blueprint-update' to room
6. Other clients receive and concatenate points to canvas
```

---

### Step 3: UI — Canvas, Author Panel, Action Bar and Technology Selector

**Purpose:** Implement the UI components that were missing according to the README: add the technology selector (None / Socket.IO) in the action bar, and verify that the incremental canvas, the author panel with table and total points, and the Create/Save/Delete buttons work correctly.

**Status of each UI item before Step 3:**

| UI Item | Status before | Change |
|---|---|---|
| Canvas with click drawing (incremental) | ✅ Already implemented in Step 1 | No changes |
| Author panel: blueprint table and total points (reduce) | ✅ Already implemented in Step 1 | No changes |
| Action bar: Create / Save/Update / Delete | ✅ Already implemented in Step 1 | No changes |
| Technology selector (None / Socket.IO / STOMP) | ❌ Removed in Step 2 | Restored with None and Socket.IO options |

---

#### 3.1 Technology selector

**File modified:** `src/App.jsx`

**Context:** In Step 2 the selector was removed because it was decided to use only Socket.IO. However, the lab README specifies that the UI must include a technology selector. It is restored with the options **None** (no real-time) and **Socket.IO** (active real-time).

##### 3.1.1 `tech` state (line 9)

**Before (Step 2):**
```js
// tech did not exist
```

**After (Step 3):**
```js
const [tech, setTech] = useState('socketio')
```

**Explanation:** The `tech` state is restored to control whether the RT connection is active or not. Default is `'socketio'` (connected).

##### 3.1.2 Updated RT connection effect (lines 48-78)

**Before (Step 2):**
```js
useEffect(() => {
    socketRef.current?.disconnect?.()
    socketRef.current = null
    if (!name) return
    // ... create socket, connect, etc.
}, [author, name])
```

**After (Step 3):**
```js
useEffect(() => {
    socketRef.current?.disconnect?.()
    socketRef.current = null
    setConnStatus('disconnected')
    setSocketId(null)

    if (tech === 'none' || !name) return   // ← condition restored
    // ... create socket, connect, etc.
}, [tech, author, name])                    // ← tech dependency restored
```

**Changes:**
- Added `setConnStatus('disconnected')` and `setSocketId(null)` at the start to clean up visual state when changing technology.
- Restored the condition `if (tech === 'none' || !name) return` to skip the connection when RT is disabled.
- Restored `tech` as a dependency of the effect so it reconnects when changing from None to Socket.IO.

##### 3.1.3 Updated `onClick` (lines 123-132)

**Before (Step 2):**
```js
if (socketRef.current?.connected) {
```

**After (Step 3):**
```js
if (tech === 'socketio' && socketRef.current?.connected) {
```

**Change:** Added the `tech === 'socketio'` check to avoid emitting events when the technology is None.

##### 3.1.4 Selector rendering (lines 148-153)

**New code:**
```jsx
<label>Technology:</label>
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO</option>
</select>
```

**Explanation:** Simple selector with two options. When changed, React re-executes the connection effect which disconnects the previous socket and (if Socket.IO) creates a new one.

##### 3.1.5 Conditional status indicator (lines 155-165)

**Before (Step 2):**
```jsx
<span
  style={{
    backgroundColor: statusColor[connStatus] ?? '#999',
  }}
  title={`Socket.IO: ${connStatus}...`}
/>
<span style={{ fontSize: 12, opacity: 0.7 }}>{connStatus}</span>
```

**After (Step 3):**
```jsx
<span
  style={{
    backgroundColor: tech === 'none' ? '#999' : (statusColor[connStatus] ?? '#999'),
  }}
  title={tech === 'none' ? 'RT disabled' : `Socket.IO: ${connStatus}...`}
/>
<span style={{ fontSize: 12, opacity: 0.7 }}>
  {tech === 'none' ? 'disabled' : connStatus}
</span>
```

**Change:** When `tech === 'none'`, the circle is fixed gray and the text says "disabled", regardless of the actual socket state (which is intentionally disconnected).

---

#### 3.2 Status of UI items after Step 3

| UI Item | Status | Detail |
|---|---|---|
| Canvas with click drawing (incremental) | ✅ Complete | `onClick` calculates `{x,y}`, adds with `setPoints(prev => [...prev, point])`, redraws with `useEffect` |
| Author panel: blueprint table and total points | ✅ Complete | Table with `blueprintsList.map()`, selected row highlighted, total with `reduce` |
| Action bar: Create / Save/Update / Delete | ✅ Complete | Buttons that call `handleCreate`, `handleSave`, `handleDelete` with fetch to backend |
| Technology selector (None / Socket.IO / STOMP) | ✅ Complete (None / Socket.IO / STOMP) | Selector that controls RT connection; gray/disabled when None, green/red/orange based on status |

---

#### 3.3 Summary of file changes

| File | Change |
|---|---|
| `src/App.jsx` | Restored `tech`, the technology selector, the `tech === 'none'` condition in the connection effect and in `onClick`; adapted the status indicator |
| `Informe.md` | Added this Step 3 with detailed documentation |

---

### Step 4: STOMP Support

**Objective:** Add support for the STOMP protocol (Simple/Streaming Text Oriented Messaging Protocol) as an alternative to Socket.IO, allowing the user to select between both technologies in the selector.

---

#### 4.1 Added Dependencies

**Backend:**
- [`ws`](https://github.com/websockets/ws) (`^8.18.0`) — WebSocket implementation for Node.js, used as the base for the STOMP server.

**Frontend:**
- [`@stomp/stompjs`](https://stomp-js.github.io/) (`^7.0.0`) — STOMP client for JavaScript/TypeScript that works over WebSocket.

---

#### 4.2 Architecture

```
React (Vite)
  ├─ HTTP (REST CRUD) ──────────> http://localhost:3001 (Express)
  ├─ Socket.IO (RT) ────────────> http://localhost:3001 (Socket.IO)
  └─ STOMP (RT) ────────────────> ws://localhost:3002/ws (STOMP WebSocket)
```

The server now exposes **two ports**:
- **3001**: REST API + Socket.IO (existing, unchanged).
- **3002**: STOMP broker via WebSocket (new).

Both servers share the same in-memory storage (`blueprints`), so data drawn by Socket.IO is visible by STOMP clients and vice versa.

---

#### 4.3 Backend: STOMP WebSocket Server

**Original file:** `backend/server.js` (lines 100-175) — refactored to `backend/stomp.js` in Step 5

The STOMP server is implemented over `ws` (WebSocket) listening on port 3002, path `/ws`. It manually handles the STOMP protocol at the frame level:

**Helper functions:**

```javascript
function parseStompFrame(buffer) {
  // Parses a STOMP frame: COMMAND\nheaders\n\nbody\0
  const raw = buffer.toString();
  const nullIdx = raw.indexOf('\0');
  const data = nullIdx >= 0 ? raw.substring(0, nullIdx) : raw;
  const lines = data.split('\n');
  const command = lines[0].trim();
  // headers: key:value per line until empty line
  // body: rest after \n\n
  return { command, headers, body };
}

function createStompFrame(command, headers = {}, body = '') {
  let frame = command + '\n';
  for (const [k, v] of Object.entries(headers)) {
    frame += `${k}:${v}\n`;
  }
  frame += '\n' + body + '\0';
  return frame;
}
```

**STOMP frame handling:**

| Client Frame → | Server Response | Description |
|---|---|---|
| `CONNECT` | `CONNECTED` | Initial handshake. The server responds with version 1.1. |
| `SUBSCRIBE` | — | Registers the client's subscription to a topic (`/topic/blueprints.{author}.{name}`) in `ws.subscriptions[id]`. |
| `SEND` (`/app/draw`) | `MESSAGE` | Parses the body `{author, name, point}`, persists the point in the shared store and sends a `MESSAGE` to all subscribers of the topic (except the sender). |
| `DISCONNECT` | — | Closes the WebSocket connection. |

**Conditional broadcast:**
```javascript
wss.clients.forEach((client) => {
  if (client.readyState === 1 && client !== ws) {
    for (const [subId, sub] of Object.entries(client.subscriptions)) {
      if (sub.destination === topic) {
        client.send(createStompFrame('MESSAGE', { ... }, msgBody));
      }
    }
  }
});
```
Only clients subscribed to the specific topic receive the message, and the sender is excluded.

**References:**
- [STOMP Protocol 1.2 — Official specification](https://stomp.github.io/stomp-specification-1.2.html)
- [ws — Documentation](https://github.com/websockets/ws)
- [STOMP Spring Boot backend example (guide repository)](https://github.com/DECSIS-ECI/example-backend-stopm/tree/main)

---

#### 4.4 Frontend: STOMP Client

**New file:** `src/lib/stompClient.js`

```javascript
import { Client } from '@stomp/stompjs'

export function createStompClient(brokerURL, onStatus) {
  const client = new Client({
    brokerURL,
    reconnectDelay: 1000,
    onConnect: () => {
      console.log(`[STOMP] Connected to ${brokerURL}`)
      onStatus?.('connected')
    },
    onDisconnect: () => {
      console.log('[STOMP] Disconnected')
      onStatus?.('disconnected')
    },
    onStompError: (frame) => {
      console.error('[STOMP] Error:', frame.headers?.message)
      onStatus?.('error')
    },
  })
  return client  // activate() is called from App.jsx
}
```

**References:**
- [`@stomp/stompjs` on npm](https://www.npmjs.com/package/@stomp/stompjs)
- [@stomp/stompjs documentation](https://stomp-js.github.io/guide/stomp-js/index.html)

---

#### 4.5 Integration in App.jsx

**Technology selector — now with 3 options (line 177-181):**
```jsx
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO</option>
  <option value="stomp">STOMP</option>
</select>
```

**Unified connection effect (lines 52-101):**
- If `tech === 'socketio'`: creates Socket.IO socket, emits `join-room`, listens for `blueprint-update`.
- If `tech === 'stomp'`: creates `@stomp/stompjs` client with `brokerURL` pointing to `ws://localhost:3002/ws`, subscribes to `/topic/blueprints.{author}.{name}`.
- `tech === 'none'` or no name: connects nothing.
- **Cleanup:** On unmount or when `tech`/`author`/`name` changes, disconnects both (`disconnect()` for Socket.IO, `deactivate()` for STOMP).

**`onClick` — conditional sending (lines 157-165):**
```javascript
if (tech === 'socketio' && socketRef.current?.connected) {
  socketRef.current.emit('draw-event', { room, author, name, point })
} else if (tech === 'stomp' && stompRef.current?.connected) {
  stompRef.current.publish({
    destination: '/app/draw',
    body: JSON.stringify({ author, name, point }),
  })
}
```

**Status indicator:** Shows the connection status of the active technology:
- Connected: green circle.
- Disconnected: red circle.
- Error: orange circle.
- Disabled (None): gray circle.

**Environment variables:**
| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE` | `http://localhost:3001` | Base URL for REST CRUD |
| `VITE_IO_BASE` | `http://localhost:3001` | Base URL for REST + Socket.IO |
| `VITE_STOMP_BASE` | `http://localhost:3002` | Base URL for STOMP (converted to `ws://`) |
| `VITE_STOMP_PATH` | `/ws` | STOMP WebSocket path |

---

#### 4.6 STOMP Protocol vs Socket.IO — Comparison

| Aspect | Socket.IO | STOMP |
|---|---|---|
| **Transport** | WebSocket with HTTP long-polling fallback | Pure WebSocket |
| **Routing** | Rooms (`join-room`) | Topics (`/topic/...`) |
| **Message format** | Named events with JSON payload | Frames with command, headers and body |
| **JS Client** | `socket.io-client` | `@stomp/stompjs` |
| **Server** | `socket.io` (Node.js) | STOMP 1.x compatible broker |
| **Maturity** | Very mature, large community | Mature, enterprise standard (used with Spring) |
| **Ease of use** | Simple API, automatic reconnection | More verbose API, requires manual frame handling |
| **Use case** | Real-time web apps (collaboration, chat, notifs) | Enterprise systems, integration with queues (ActiveMQ, RabbitMQ) |

---

#### 4.7 Setup and Launch

**Backend:**
```bash
cd backend
npm install
npm run dev
# Socket.IO at http://localhost:3001
# STOMP at ws://localhost:3002/ws
```

**Frontend:**
```bash
npm install
npm run dev
# http://localhost:5173
```

**.env.local (optional):**
```env
VITE_IO_BASE=http://localhost:3001
VITE_STOMP_BASE=http://localhost:3002
```

---

#### 4.8 Summary of file changes

| File (current path) | Change in that step | Current file (Step 5 refactor) |
|---|---|---|
| `backend/server.js` | Added STOMP WebSocket server on port 3002 | `backend/stomp.js` |
| `backend/package.json` | Added `ws@^8.18.0` dependency | `backend/package.json` |
| `src/App.jsx` | Added STOMP client + 3-option selector | `src/hooks/useRealtime.js` |
| `src/lib/stompClient.js` | New STOMP helper | `src/lib/stompClient.js` |
| `package.json` (root) | Added `@stomp/stompjs@^7.0.0` | `package.json` |
| `Informe.md` | Added this Step 4 | `Informe.md` |

---

### Step 5: Refactoring into Flat Modules

**Objective:** Replace the monolithic `backend/server.js` with a modular structure where each responsibility is in its own file, maintaining the same functionality but with more readable and maintainable code.

---

#### 5.1 Why modular?

The previous architecture (monolithic `backend/server.js`) mixed in a single file:
- HTTP routes (Express)
- Socket.IO events
- STOMP frames
- In-memory storage
- Validations

This makes it difficult to:
- Add a new RT protocol (e.g. WebRTC, SSE)
- Change the persistence (memory → database)
- Test business logic without starting servers

**Hexagonal Architecture** (also called **Ports & Adapters**) solves this by separating:

```
┌──────────────┐     ┌─────────────────────────────────────┐     ┌──────────────┐
│  Adapter     │     │         CORE (inside)               │     │  Adapter     │
│  (REST)      │────▶│  ┌───────────────────────────────┐  │◀────│  (InMemory)  │
└──────────────┘     │  │     BlueprintService          │  │     └──────────────┘
                     │  │     (use cases)               │  │
┌──────────────┐     │  └───────────┬───────────────────┘  │     ┌──────────────┐
│  Adapter     │────▶│              │ uses                  │◀────│  Adapter     │
│  (Socket.IO) │     │  ┌───────────▼───────────────────┐  │     │  (STOMP)     │
└──────────────┘     │  │        PORTS (interfaces)      │  │     └──────────────┘
                     │  │  ┌────────────┐ ┌───────────┐ │  │
┌──────────────┐     │  │  │ Repository │ │ Notifier  │ │  │     ┌──────────────┐
│  Adapter     │────▶│  │  │ (port)     │ │ (port)    │ │  │◀────│  Adapter     │
│  (STOMP)     │     │  │  └────────────┘ └───────────┘ │  │     │  (MongoDB)   │
└──────────────┘     └─────────────────────────────────────┘     └──────────────┘
```

**Fundamental principle:** The Core (inside the hexagon) knows nothing about Express, Socket.IO, STOMP, WebSocket, or any database. It only knows **ports** (interfaces) that adapters implement.

---

#### 5.2 Project Scaffolding (simplified according to README)

```
Lab05-BluePrints-RealTime-ARSW/
│
├── examples/
│   ├── socket.io/                ← 📌 REFERENCE EXAMPLE Socket.IO (DO NOT MODIFY)
│   └── stomp/                    ← 📌 REFERENCE EXAMPLE STOMP Spring Boot (DO NOT MODIFY)
│
├── backend/                      ← SERVER: REST + Socket.IO + STOMP
│   ├── store.js                  ← In-memory storage (shared by all)
│   ├── rest.js                   ← REST routes (5 CRUD endpoints)
│   ├── socketio.js               ─ Socket.IO handlers (join-room, draw-event)
│   ├── stomp.js                  ─ STOMP handlers (CONNECT, SUBSCRIBE, SEND)
│   ├── server.js                 ← Entry point (only imports and starts)
│   └── package.json
│
├── src/                          ← FRONTEND React + Vite
│   ├── core/blueprint.js         ← Pure functions (calculateTotalPoints)
│   ├── services/api.js           ← REST client (fetch to backend)
│   ├── hooks/useRealtime.js      ← Unified Socket.IO + STOMP hook
│   ├── components/
│   │   ├── Canvas.jsx            ← Drawing canvas
│   │   ├── BlueprintTable.jsx    ← Blueprints table
│   │   └── ActionBar.jsx         ← Technology selector + inputs + CRUD buttons
│   ├── lib/
│   │   ├── socketIoClient.js     ← Socket.IO helper (configures socket)
│   │   └── stompClient.js        ← STOMP helper (configures @stomp/stompjs)
│   ├── App.jsx                   ← Orchestrator (state + mounts components)
│   └── main.jsx                  ← Entry point ReactDOM
│
├── .env.example                  ← Environment variables template
├── package.json                  ← Frontend dependencies
├── vite.config.js                ← Vite configuration
├── Informe.md                    ← Documentation
└── README.md                     ← Original lab statement
```

---

#### 5.3 Explanation of Each File

##### Backend

| File | Responsibility |
|---|---|
| `store.js` | Stores blueprints in `{}`. Functions: `save(author, name, points)`, `findById()`, `listByAuthor()`, `remove()`. Shared by REST, Socket.IO and STOMP. |
| `rest.js` | 5 Express endpoints: `GET ?author=`, `GET /:author/:name`, `POST`, `PUT`, `DELETE`. Validates inputs, calls `store`, responds JSON with appropriate HTTP codes. |
| `socketio.js` | Listens for `join-room` (joins room), `draw-event` (persists point + broadcast `blueprint-update` to room), `disconnect`. |
| `stomp.js` | Manually parses STOMP frames: `CONNECT` → responds `CONNECTED`, `SUBSCRIBE` → registers topic, `SEND /app/draw` → persists point + sends `MESSAGE` to topic subscribers. |
| `server.js` | Creates Express+Socket.IO servers (port 3001) and Express+WebSocket STOMP (port 3002). Imports and registers the above modules. ~25 lines of wiring. |

##### Frontend

| File | Responsibility |
|---|---|
| `core/blueprint.js` | Pure functions: `calculateTotalPoints(blueprints)` with `reduce`. |
| `services/api.js` | `fetch()` wrapper: `api.listByAuthor()`, `api.getBlueprint()`, `api.createBlueprint()`, `api.saveBlueprint()`, `api.deleteBlueprint()`. Handles errors. |
| `hooks/useRealtime.js` | Hook that receives `{tech, author, name, onPointsReceived}`. Connects Socket.IO or STOMP according to `tech`. Returns `{connStatus, sendPoint}`. Manages lifecycle (connect/disconnect/cleanup). |
| `components/Canvas.jsx` | Renders `<canvas>`, draws points with `drawAll()`, emits `onCanvasClick(point)` with relative coordinates. |
| `components/BlueprintTable.jsx` | Table with Name/Points columns. Clickable row, selected highlighted. |
| `components/ActionBar.jsx` | Technology selector (None/Socket.IO/STOMP), status indicator (colored circle), Author/Blueprint inputs, Create/Save/Delete buttons. |
| `App.jsx` | Global state (`tech`, `author`, `name`, `points`, `blueprintsList`). Uses `useRealtime`, `api`, `calculateTotalPoints`. Mounts the 3 components. |

---

#### 5.4 Data Flow (aligned with README)

**Architecture according to README:**
```
React (Vite)
 ├─ HTTP (REST CRUD) ───────────────> backend:3001 (Express)
 └─ Real Time (choose one):
     ├─ Socket.IO ──────────────────> backend:3001 (Socket.IO)
     └─ STOMP ──────────────────────> backend:3002 (WebSocket)
```

**Drawing flow (Socket.IO):**
```
Canvas click → App.jsx → useRealtime.sendPoint(point)
  → socket.emit('draw-event')
  → backend:3001 socketio.js receives
  → store.save(author, name, points)
  → socket.to(room).emit('blueprint-update')
  → other clients receive → setPoints → Canvas redraws
```

**Drawing flow (STOMP):**
```
Canvas click → App.jsx → useRealtime.sendPoint(point)
  → stompRef.publish('/app/draw', body)
  → backend:3002 stomp.js receives SEND frame
  → store.save(author, name, points)
  → MESSAGE frame to topic subscribers
  → other clients receive → setPoints → Canvas redraws
```

---

#### 5.5 Scaffolding Status

| Element | Status |
|---|---|
| `backend/store.js` | ✅ In-memory storage |
| `backend/rest.js` | ✅ 6 REST CRUD endpoints + health check + payload validation |
| `backend/socketio.js` | ✅ Socket.IO: join-room + draw-event + broadcast |
| `backend/stomp.js` | ✅ STOMP: CONNECT + SUBSCRIBE + SEND + MESSAGE |
| `backend/server.js` | ✅ Server wiring (3001 and 3002) |
| `src/components/Canvas.jsx` | ✅ Canvas with incremental click drawing |
| `src/components/BlueprintTable.jsx` | ✅ Blueprints table with point totals |
| `src/components/ActionBar.jsx` | ✅ Selector (None/Socket.IO/STOMP) + CRUD buttons |
| `src/hooks/useRealtime.js` | ✅ Unified Socket.IO + STOMP hook |
| `src/services/api.js` | ✅ REST client with error handling |
| `src/core/blueprint.js` | ✅ Pure functions (calculateTotalPoints) |
| `src/App.jsx` | ✅ Orchestrator |
| `.env.example` | ✅ Environment variables template |
| `examples/socket.io/` | ✅ Untouched — reference example |
| `examples/stomp/` | ✅ Untouched — reference example |

---

## 14. Evidence

![Evidence 1 — Real-time collaboration](images/Evidencia1.png)

![Evidence 2 — CRUD and canvas](images/Evidencia2.png)
