# Informe — BluePrints en Tiempo Real (Socket.IO + STOMP)

> **Autor:** Juan Carlos Bohórquez

---

## Índice

1. [Scaffolding del proyecto](#1-scaffolding-del-proyecto)
2. [Dependencias](#2-dependencias)
3. [Flujo del proyecto](#3-flujo-del-proyecto)
4. [Explicación de cada archivo](#4-explicación-de-cada-archivo)
5. [Cómo funciona](#5-cómo-funciona)
   - [Tecnologías RT: Socket.IO y STOMP](#tecnologías-de-tiempo-real-socketio-y-stomp)
   - [Protocolo Socket.IO](#protocolo-de-eventos---socketio)
   - [Protocolo STOMP](#protocolo-de-frames---stomp)
   - [API REST (CRUD)](#api-rest-crud)
   - [Variables de entorno](#variables-de-entorno)
     - [Puesta en marcha](#cómo-ejecutar)
     - [Cómo probar — casos de prueba](#cómo-probar--casos-de-prueba)
 6. [Objetivo del laboratorio](#6-objetivo-del-laboratorio)
 7. [Repos guía](#7-repos-guía)
 8. [Entregables del equipo](#8-entregables-del-equipo)
 9. [Rúbrica sugerida](#9-rúbrica-sugerida)
10. [Troubleshooting](#10-troubleshooting)
11. [Seguridad](#11-seguridad-mínimos)
12. [Licencia](#12-licencia)
13. [Bitácora de implementación](#13-bitácora-de-implementación)
    - [Paso 0: Creación del backend propio](#paso-0-creación-del-backend-propio-y-documento-de-informe)
    - [Paso 1: CRUD (REST) completo](#paso-1-crud-rest-completo)
    - [Paso 2: RT con Socket.IO](#paso-2-tiempo-real-rt-con-socketio)
    - [Paso 3: UI — Canvas, panel, barra y selector](#paso-3-ui--canvas-panel-de-autor-barra-de-acciones-y-selector-de-tecnología)
    - [Paso 4: Soporte STOMP](#paso-4-soporte-stomp)
    - [Paso 5: Refactorización a módulos](#paso-5-refactorización-a-módulos-planos)
14. [Evidencias](#14-evidencias)

---

## 1. Scaffolding del proyecto

```
Lab05-BluePrints-RealTime-ARSW/
│
├── backend/                          # Backend modular: REST + Socket.IO + STOMP
│   ├── package.json                  # Dependencias del servidor Node
│   ├── store.js                      # Persistencia en memoria
│   ├── rest.js                       # 5 endpoints REST CRUD
│   ├── socketio.js                   # Handlers Socket.IO (join-room, draw-event)
│   ├── stomp.js                      # Handlers STOMP (CONNECT, SUBSCRIBE, SEND)
│   └── server.js                     # Entry point: wirea REST (:3001) y STOMP (:3002)
│
├── examples/                         # 📌 Ejemplos de referencia (no modificados)
│   ├── socket.io/                    # Ejemplo Socket.IO (Node.js)
│   │   ├── package.json
│   │   ├── server.js
│   │   ├── README.md
│   │   └── LICENSE
│   └── stomp/                        # Ejemplo STOMP (Spring Boot)
│       ├── pom.xml
│       ├── README.md
│       └── src/main/java/com/eci/blueprints/rt/
│
├── src/                              # Frontend React + Vite
│   ├── core/blueprint.js             # Lógica pura (funciones helper)
│   ├── services/api.js               # Cliente REST (listByAuthor, getBlueprint, etc.)
│   ├── hooks/useRealtime.js          # Hook unificado Socket.IO / STOMP
│   ├── components/
│   │   ├── Canvas.jsx                # Canvas interactivo (onClick → punto)
│   │   ├── BlueprintTable.jsx        # Tabla de planos con total de puntos
│   │   └── ActionBar.jsx             # Selector de tecnología + inputs + botones CRUD
│   ├── lib/
│   │   ├── socketIoClient.js         # Factory de Socket.IO client
│   │   └── stompClient.js            # Factory de STOMP client (@stomp/stompjs)
│   ├── App.jsx                       # Orquestador (estado, conexión entre componentes)
│   └── main.jsx                      # Punto de entrada de React
│
├── .env.example                      # Plantilla de variables de entorno
├── index.html                        # HTML raíz de Vite
├── vite.config.js                    # Configuración de Vite
├── package.json                      # Dependencias del Frontend
├── package-lock.json
├── .gitignore
├── LICENSE
├── README.md                         # README original del laboratorio
└── Informe.md                        # 📄 Este archivo
```

---

## 2. Dependencias

### Frontend (`package.json` raíz)

| Dependencia | Versión | Propósito | Enlace |
|---|---|---|---|
| `react` | ^18.3.1 | Librería de UI | [npm](https://www.npmjs.com/package/react) |
| `react-dom` | ^18.3.1 | Renderizado DOM de React | [npm](https://www.npmjs.com/package/react-dom) |
| `socket.io-client` | 4.8.1 | Cliente Socket.IO para tiempo real | [npm](https://www.npmjs.com/package/socket.io-client) |
| **DevDeps** | | | |
| `vite` | ^5.4.2 | Bundler y dev server | [npm](https://www.npmjs.com/package/vite) |
| `@vitejs/plugin-react` | ^5.1.0 | Plugin React para Vite | [npm](https://www.npmjs.com/package/@vitejs/plugin-react) |
| `eslint` + plugins | ^9.9.0 | Linter | [npm](https://www.npmjs.com/package/eslint) |
| `prettier` | ^3.3.3 | Formateador | [npm](https://www.npmjs.com/package/prettier) |

### Backend (`backend/package.json`)

| Dependencia | Versión | Propósito | Enlace |
|---|---|---|---|
| `express` | ^4.21.0 | Framework HTTP (REST: GET/POST/PUT/DELETE) | [npm](https://www.npmjs.com/package/express) |
| `cors` | ^2.8.5 | Middleware CORS | [npm](https://www.npmjs.com/package/cors) |
| `socket.io` | 4.8.1 | Servidor Socket.IO para tiempo real | [npm](https://www.npmjs.com/package/socket.io) |

### Backend de referencia (`examples/socket.io/package.json`)

| Dependencia | Versión | Propósito | Enlace |
|---|---|---|---|
| `express` | ^4.19.2 | Ídem — servidor HTTP | [npm](https://www.npmjs.com/package/express) |
| `cors` | ^2.8.5 | Ídem — CORS | [npm](https://www.npmjs.com/package/cors) |
| `socket.io` | 4.8.1 | Ídem — Socket.IO server | [npm](https://www.npmjs.com/package/socket.io) |

> **Nota:** `backend/` es una implementación propia que extiende el ejemplo de `examples/socket.io/` con persistencia en memoria (`blueprints = {}`) para mantener los puntos entre broadcasts.

---

## 3. Flujo del proyecto

```
        ┌─────────────────────────────────────────────────────────────┐
        │                      Frontend (React + Vite)               │
        │  ┌──────────┐   ┌──────────┐   ┌───────────────────────┐  │
        │  │ App.jsx  │──▶│ Canvas   │──▶│ drawAll(points)       │  │
        │  │          │   │ onClick  │   │ (dibuja en el canvas) │  │
        │  └────┬─────┘   └────┬─────┘   └───────────────────────┘  │
        │       │               │                                    │
        │       │  HTTP GET     │ socket.emit('draw-event')          │
        │       ▼               ▼                                    │
        │  ┌──────────┐   ┌──────────┐                               │
        │  │ fetch()  │   │ socket   │                               │
        │  │ estado   │   │ .emit()  │                               │
        │  │ inicial  │   │          │                               │
        │  └────┬─────┘   └────┬─────┘                               │
        └───────┼──────────────┼─────────────────────────────────────┘
                │              │
                ▼              ▼
        ┌─────────────────────────────────────────────────┐
        │              Backend modular                    │
        │  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
        │  │ rest.js  │  │socketio. │  │   stomp.js   │  │
        │  │ (REST)   │  │ js (SIO) │  │   (STOMP)    │  │
        │  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
        │       │             │               │          │
        │       │       ┌─────┴─────┐         │          │
        │       │       │ store.js  │         │          │
        │       │       │ (datos en │         │          │
        │       │       │  memoria) │         │          │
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
        │     Otros clientes en la misma sala  │
        │     (reciben el punto y repintan)    │
        └─────────────────────────────────────┘
```

### Secuencia paso a paso — CRUD

1. **Carga de lista**: Al montar `App.jsx` o cambiar el `author`, se llama `GET /api/blueprints?author=...` y se muestra una tabla con los planos y el total de puntos (`reduce`).
2. **Selección de plano**: Al hacer clic en un plano de la tabla, se carga `GET /api/blueprints/:author/:name` y se dibujan sus puntos en el canvas.
3. **Create**: El usuario ingresa `author` y `name`, presiona **Create** → `POST /api/blueprints` crea un plano vacío y refresca la lista.
4. **Save**: Presiona **Save** → `PUT /api/blueprints/:author/:name` guarda los puntos actuales del canvas en el backend.
5. **Delete**: Presiona **Delete** → `DELETE /api/blueprints/:author/:name` elimina el plano y limpia el canvas.

### Secuencia paso a paso — Tiempo real (Socket.IO)

1. **Conexión RT**: Al seleccionar **Socket.IO** en el selector, `useRealtime` crea un socket con `io(IO_BASE, { transports: ['websocket'] })` y emite `join-room` con el room `blueprints.{author}.{name}`.
2. **Dibujo local**: El usuario hace clic en el canvas → `onClick` calcula `{x, y}`, agrega el punto al estado local y llama a `sendPoint(point)`.
3. **Backend recibe**: `socketio.js` guarda el punto en `store.js` y hace `socket.to(room).emit('blueprint-update', ...)` a los demás (excluyendo al emisor).
4. **Broadcast**: Los otros clientes reciben `blueprint-update`, concatenan los puntos al estado y repintan.

### Secuencia paso a paso — Tiempo real (STOMP)

1. **Conexión RT**: Al seleccionar **STOMP**, `useRealtime` crea un cliente STOMP (`@stomp/stompjs`) apuntando a `ws://localhost:3002/ws` y se suscribe a `/topic/blueprints.{author}.{name}`.
2. **Dibujo local**: El usuario hace clic en el canvas → `onClick` calcula `{x, y}`, agrega el punto al estado local y llama a `sendPoint(point)` → publica en `/app/draw`.
3. **Backend recibe**: `stomp.js` recibe el frame SEND, guarda el punto en `store.js` y envía un frame MESSAGE con el punto a todos los suscriptores del tópico excepto al emisor.
4. **Broadcast**: Los otros clientes reciben el MESSAGE por su suscripción, concatenan los puntos al estado y repintan.

---

## 4. Explicación de cada archivo

### `backend/store.js`
Almacenamiento en memoria compartido entre REST, Socket.IO y STOMP. Exporta funciones para:
- `save(author, name, points)` — guarda/actualiza un plano.
- `findById(author, name)` — busca un plano por autor+nombre.
- `listByAuthor(author)` — lista todos los planos de un autor con total de puntos.
- `remove(author, name)` — elimina un plano.

### `backend/rest.js`
Expone **6 endpoints REST** montados en `server.js` bajo `/api/`:
- `GET /api/health` → health check del servidor (uptime + status ok).
- `GET /api/blueprints?author=...` → lista planos del autor.
- `GET /api/blueprints/:author/:name` → devuelve puntos de un plano.
- `POST /api/blueprints` → crea un plano vacío.
- `PUT /api/blueprints/:author/:name` → actualiza puntos de un plano (valida formato de puntos).
- `DELETE /api/blueprints/:author/:name` → elimina un plano.

### `backend/socketio.js`
Handlers para Socket.IO en puerto 3001:
- `join-room`: une al socket a una sala `blueprints.{author}.{name}`.
- `draw-event`: guarda el punto en `store.js` y hace broadcast `blueprint-update` a los demás miembros de la sala (excluye al emisor). Valida que el payload contenga `author`, `name`, `room` y un `point` con `x` e `y` numéricos.

### `backend/stomp.js`
Handlers para STOMP WebSocket en puerto 3002:
- CONNECT: acepta la conexión STOMP.
- SUBSCRIBE: registra al cliente en un tópico `/topic/blueprints.{author}.{name}`.
- SEND `/app/draw`: extrae el punto del body, valida que `author`, `name` y `point{x,y}` sean correctos, guarda en `store.js` y envía un frame MESSAGE a todos los suscriptores del tópico excepto al emisor.
- DISCONNECT: elimina al cliente de todos los tópicos.

### `backend/server.js`
Entry point que:
- Crea el servidor HTTP con Express en puerto **3001** y monta `rest.js` y `socketio.js` sobre él.
- Crea un servidor WebSocket independiente en puerto **3002** con `ws` y monta `stomp.js`.
- Ambos servidores comparten la misma instancia de `store.js`.

### `backend/package.json`
Define las dependencias (`express`, `cors`, `socket.io`, `ws`) y script de inicio (`node server.js`).

### `src/core/blueprint.js`
Funciones puras helper para lógica de planos: `totalPoints(blueprint)` suma los puntos de un plano.

### `src/services/api.js`
Cliente REST que envuelve `fetch()` con métodos:
- `api.listByAuthor(author)` → `GET /api/blueprints?author=...`
- `api.getBlueprint(author, name)` → `GET /api/blueprints/:author/:name`
- `api.createBlueprint(author, name)` → `POST /api/blueprints`
- `api.saveBlueprint(author, name, points)` → `PUT /api/blueprints/:author/:name`
- `api.deleteBlueprint(author, name)` → `DELETE /api/blueprints/:author/:name`

### `src/hooks/useRealtime.js`
Hook unificado que maneja la conexión en tiempo real:
- **Socket.IO**: crea socket, emite `join-room`, escucha `blueprint-update`, expone `sendPoint(point)`.
- **STOMP**: crea cliente STOMP, se suscribe a `/topic/blueprints.{author}.{name}`, publica en `/app/draw`, expone `sendPoint(point)`.
- **None**: no hace nada. Expone `status: 'disabled'`.

### `src/components/Canvas.jsx`
Canvas interactivo: recibe `points` y `onCanvasClick`, dibuja todos los puntos con `drawAll`, captura clics y calcula coordenadas relativas.

### `src/components/BlueprintTable.jsx`
Tabla que muestra los planos de un autor con su nombre y total de puntos (calculado con `totalPoints`). Al hacer clic en una fila, selecciona ese plano.

### `src/components/ActionBar.jsx`
Barra superior con:
- **Selector de tecnología**: None / Socket.IO / STOMP.
- **Indicador de estado**: círculo verde (conectado), rojo (desconectado), gris (desactivado).
- **Inputs**: `author` y `name`.
- **Botones**: Create, Save, Delete.

### `src/App.jsx`
Orquestador principal. Mantiene estado global (`tech`, `author`, `name`, `points`, `selectedBlueprint`). Conecta los componentes:
- Pasa datos y callbacks a `Canvas`, `BlueprintTable`, `ActionBar`.
- Usa `api.js` para operaciones CRUD y `useRealtime` para RT.
- Carga lista de planos al montar o cambiar `author`.

### `src/main.jsx`
Punto de entrada de React. Monta `<App />` en el DOM.

### `src/lib/socketIoClient.js`
Exporta `createSocket(baseUrl, onStatus)` que crea un socket Socket.IO forzando WebSocket, escucha conectividad y reporta estado vía callback.

### `src/lib/stompClient.js`
Exporta `createStompClient(baseUrl, onStatus)` que crea un cliente `@stomp/stompjs`, configura reconexión y reporta estado vía callback.

### `examples/socket.io/server.js` (ejemplo de referencia)
Backend de referencia sin persistencia (puntos fijos en GET). Equivalente funcional a `backend/`.

### `examples/stomp/` (ejemplo de referencia)
Backend STOMP en Spring Boot (Java). Muestra la misma funcionalidad con un enfoque diferente. No se modifica.

---

## 5. Cómo funciona

### Tecnologías de tiempo real: Socket.IO y STOMP

El laboratorio ofrece **dos tecnologías** seleccionables desde la UI:

**Socket.IO** sobre WebSocket:
- **Salas (rooms)**: aíslan comunicación por plano.
- **Eventos**: `join-room`, `draw-event`, `blueprint-update`.
- **Broadcast**: `socket.to(room).emit(...)` excluye al emisor.

**STOMP** sobre WebSocket:
- **Tópicos**: `/topic/blueprints.{author}.{name}`.
- **Publicación**: `/app/draw`.
- **Broadcast**: frame MESSAGE a suscriptores del tópico (excluye al emisor).

### Convención de identificadores

```
blueprints.{author}.{name}
```

Ejemplo: `blueprints.juan.plano-1` — tanto para salas Socket.IO como para tópicos STOMP.

### Protocolo de eventos — Socket.IO

| Evento | Dirección | Payload | Descripción |
|---|---|---|---|
| `join-room` | Cliente → Servidor | `room: string` | El cliente se une a la sala del plano |
| `draw-event` | Cliente → Servidor | `{ room, author, name, point: {x, y} }` | El cliente envía un nuevo punto |
| `blueprint-update` | Servidor → Clientes | `{ author, name, points: [{x, y}] }` | El servidor retransmite el punto a los demás |

### Protocolo de frames — STOMP

| Frame | Dirección | Destino | Descripción |
|---|---|---|---|
| SUBSCRIBE | Cliente → Servidor | `/topic/blueprints.{author}.{name}` | Suscripción al tópico del plano |
| SEND | Cliente → Servidor | `/app/draw` | Envío de un nuevo punto (body JSON: `{ author, name, point }`) |
| MESSAGE | Servidor → Clientes | `/topic/blueprints.{author}.{name}` | Retransmisión del punto a los suscriptores |

### Colaboración en vivo (ambas tecnologías)

1. **Pestaña A** hace clic en el canvas.
2. `useRealtime.sendPoint(point)` envía el punto (Socket.IO `draw-event` o STOMP `/app/draw`).
3. El backend guarda el punto en `store.js` y retransmite a los demás clientes en la misma sala/tópico.
4. **Pestaña B** recibe el evento y ejecuta `drawAll` con el punto nuevo.
5. Ambas pestañas muestran el mismo trazo en tiempo real.

### API REST (CRUD)

| Método | Ruta | Propósito | Códigos |
|---|---|---|---|
| `GET` | `/api/health` | Health check del servidor | 200 |
| `GET` | `/api/blueprints?author=:author` | Listar planos por autor (incluye `totalPoints`) | 200, 400 |
| `GET` | `/api/blueprints/:author/:name` | Obtener puntos de un plano | 200, 404 |
| `POST` | `/api/blueprints` | Crear nuevo plano (body: `{ author, name, points? }`) | 201, 400, 409 |
| `PUT` | `/api/blueprints/:author/:name` | Actualizar puntos de un plano (body: `{ points }`) | 200, 400, 404 |
| `DELETE` | `/api/blueprints/:author/:name` | Eliminar un plano | 204, 404 |

### Variables de entorno

| Variable | Default | Propósito |
|---|---|---|
| `VITE_API_BASE` | `http://localhost:3001` | URL base para REST CRUD |
| `VITE_IO_BASE` | `http://localhost:3001` | URL del backend Node con REST + Socket.IO |
| `VITE_STOMP_BASE` | `http://localhost:3002` | URL del servidor STOMP WebSocket |
| `VITE_STOMP_PATH` | `/ws` | Path del WebSocket STOMP |

> **Health check:** El backend expone `GET /api/health` → `{ status: 'ok', uptime: ... }`

### Cómo ejecutar

```bash
# ─────────────────────────────────────────────
# 1. Backend (REST + Socket.IO :3001 + STOMP :3002)
# ─────────────────────────────────────────────
cd backend
npm install
npm run dev
# → [Socket.IO] REST + Socket.IO en http://localhost:3001
# → [STOMP]     WebSocket STOMP en ws://localhost:3002/ws

# ─────────────────────────────────────────────
# 2. Frontend (otra terminal, desde la raíz del proyecto)
# ─────────────────────────────────────────────
# 2a. Asegurarse de estar en la raíz del proyecto (donde está .env.example)

# 2b. Copiar plantilla de variables de entorno (OBLIGATORIO, sino el frontend se ve en blanco)
copy .env.example .env

# 2c. Iniciar el servidor de desarrollo
npm install
npm run dev
# → http://localhost:5173

# ─────────────────────────────────────────────
# 3. Probar en el navegador
# ─────────────────────────────────────────────
# Abrir http://localhost:5173, seleccionar Socket.IO o STOMP en el selector,
# definir autor/plano y abrir 2 pestañas para ver la colaboración en vivo.

# ─────────────────────────────────────────────
# Health check (opcional)
# ─────────────────────────────────────────────
curl http://localhost:3001/api/health
# → { "status": "ok", "uptime": 123.45 }
```

---

### Cómo probar — casos de prueba

A continuación se describen los 4 casos de prueba mínimos del README, paso a paso.

#### 1. Estado inicial — carga de puntos

1. Abrir `http://localhost:5173`.
2. En el selector de tecnología elegir **Socket.IO** (o STOMP).
3. En el campo **Author** escribir un autor existente (ej. `Juan`).
4. En el campo **Blueprint** escribir un nombre de plano existente (ej. `Casa`).
5. Hacer clic en **Load**.
6. **Esperado:** El canvas dibuja los puntos almacenados en el servidor (se hace `GET /api/blueprints/:author/:name`). Si no hay puntos, el canvas aparece en blanco.

#### 2. Dibujo local

1. Estando en el canvas cargado, hacer clic en cualquier lugar del canvas.
2. **Esperado:** Aparece un punto azul en la posición del clic. Cada clic adicional agrega otro punto y se redibuja el trazo.

#### 3. Tiempo real multi-pestaña

1. Abrir una **segunda pestaña** en `http://localhost:5173`.
2. Seleccionar la misma tecnología (Socket.IO o STOMP), mismo **Author** y mismo **Blueprint** que en la primera pestaña.
3. Hacer clic en **Load** en ambas pestañas.
4. **Pestaña A:** Hacer clic en el canvas para agregar un punto.
5. **Esperado:** El punto aparece en ambas pestañas casi instantáneamente (broadcast vía Socket.IO `draw-event` o STOMP `/topic/draw`).

#### 4. CRUD — Create / Save / Delete

1. **Create:** En el campo de Author escribir `Test`, en Blueprint escribir `Prueba`, luego hacer clic **Create**.
   - **Esperado:** `POST /api/blueprints` → 201. El plano aparece en la tabla inferior.
2. **Save (dibujar y guardar):** Hacer clic en el canvas para agregar puntos, luego hacer clic **Save**.
   - **Esperado:** `PUT /api/blueprints/:author/:name` → 200. El **Total** de puntos se actualiza.
3. **Delete:** Seleccionar el plano `Test/Prueba` en la tabla y hacer clic **Delete**.
   - **Esperado:** `DELETE /api/blueprints/:author/:name` → 204. El plano desaparece de la tabla y el **Total** se recalcula.

> **Health check:** Opcionalmente verificar que el servidor responde con `curl http://localhost:3001/api/health` → `{ "status": "ok", "uptime": ... }`.

---

## 6. Objetivo del laboratorio

Implementar **colaboración en tiempo real** para el caso de BluePrints. El Front consume una API REST CRUD para gestionar planos (listar, crear, actualizar, eliminar) y se conecta a un backend en tiempo real usando **Socket.IO** o **STOMP**, para que múltiples clientes dibujen el mismo plano de forma simultánea.

Al finalizar, el equipo debe:
1. Integrar el Front con su **API CRUD** (listar/crear/actualizar/eliminar planos, y total de puntos por autor).
2. Conectar el Front a un backend de **tiempo real** (Socket.IO o STOMP).
3. Demostrar **colaboración en vivo** (dos pestañas navegando el mismo plano).

---

## 7. Repos guía

Los siguientes repositorios de referencia sirvieron como guía para la implementación:

- **Socket.IO (Node.js):** https://github.com/DECSIS-ECI/example-backend-socketio-node-/blob/main/README.md
  - Uso típico en el cliente: `io(VITE_IO_BASE, { transports: ['websocket'] })`, `join-room`, `draw-event`, `blueprint-update`.
- **STOMP (Spring Boot):** https://github.com/DECSIS-ECI/example-backend-stopm/tree/main
  - Uso típico en el cliente: `@stomp/stompjs` → `client.publish('/app/draw', body)`; suscripción a `/topic/blueprints.{author}.{name}`.

El proyecto incluye copias locales de referencia en `examples/socket.io/` y `examples/stomp/`.

---

## 8. Entregables del equipo

1. **Código del Front** integrado con **CRUD** y **RT** (Socket.IO y STOMP).
2. **Video corto** (≤ 90s) mostrando colaboración en vivo y operaciones CRUD.
3. **README del equipo** (este archivo `Informe.md`): setup, endpoints usados, decisiones (rooms/tópicos), y comparativa Socket.IO vs STOMP.

---

## 9. Rúbrica sugerida

| Criterio | Peso | Descripción |
|---|---|---|
| Funcionalidad | 40% | RT estable (join/broadcast), aislamiento por plano, CRUD operativo |
| Calidad técnica | 30% | Estructura limpia, manejo de errores, documentación clara |
| Observabilidad/DX | 15% | Logs útiles (conexión, eventos), health checks básicos |
| Análisis | 15% | Hallazgos (latencia/reconexión) y, si aplica, pros/cons Socket.IO vs STOMP |

---

## 10. Troubleshooting

| Problema | Solución |
|---|---|
| **Pantalla en blanco (Front)** | Revisar la consola del navegador; confirmar que `@vitejs/plugin-react` está instalado y que `App.jsx` está en `src/`. Verificar que el archivo `.env` existe (copiar `.env.example` → `.env`). |
| **No hay broadcast** | Ambas pestañas deben estar en el **mismo** plano (mismo `author` y `name`) — Socket.IO requiere `join-room` al mismo room; STOMP requiere suscripción al mismo tópico. |
| **CORS** | En desarrollo el backend permite `*`; en producción **restringir orígenes** en `cors({ origin: 'https://tudominio.com' })`. |
| **Socket.IO no conecta** | Forzar transporte WebSocket con `{ transports: ['websocket'] }` en la configuración del cliente. |
| **STOMP no recibe** | Verificar que `brokerURL` apunte a `ws://localhost:3002/ws` y que los prefijos `/app` y `/topic` coincidan con los del servidor. |

---

## 11. Seguridad (mínimos)

- ✅ **Validación de payloads:** Los endpoints REST y los eventos RT validan que los puntos tengan `x` e `y` numéricos antes de guardarlos (función `isValidPoint` en `rest.js`, `socketio.js` y `stomp.js`).
- ❌ **Restricción de orígenes en prod:** Pendiente — actualmente CORS está abierto (`*`) para desarrollo.
- ❌ **JWT + autorización:** No implementado (opcional según la rúbrica).

---

## 12. Licencia

MIT — ver archivo `LICENSE` en la raíz del proyecto.

---

## 13. Bitácora de implementación

> **Nota sobre la estructura:** Los Pasos 0-4 describen la implementación sobre un `backend/server.js` monolítico. En el **Paso 5** ese archivo se refactorizó en módulos separados: `store.js`, `rest.js`, `socketio.js`, `stomp.js` y un `server.js` reducido a solo wiring. La funcionalidad descrita en cada paso ahora vive en esos archivos.

### Paso 0: Creación del backend propio y documento de informe

**Propósito:** Implementar el servidor Socket.IO fuera de la carpeta `examples/socket.io/` (que es solo un ejemplo de referencia) y crear el documento de informe para registrar todo el avance.

**Archivos creados (luego refactorizados en Paso 5):**

| Archivo | Descripción | Archivo actual |
|---|---|---|
| `backend/package.json` | Dependencias del servidor Node: `express`, `cors`, `socket.io` | `backend/package.json` |
| `backend/server.js` | Servidor Express + Socket.IO con persistencia en memoria | `store.js` + `rest.js` + `socketio.js` + `server.js` |
| `Informe.md` | Documento de informe | `Informe.md` |

---

#### `backend/package.json` (creado desde cero)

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

**Decisiones tomadas:**
- Se usó `"type": "module"` para poder usar `import` en lugar de `require`.
- Se definió `"dev"` y `"start"` apuntando a `server.js`.
- Se tomaron las mismas versiones que el ejemplo de `examples/socket.io/` pero actualizando `express` de `^4.19.2` a `^4.21.0` (última estable).

---

#### El `backend/server.js` original (creado desde cero, refactorizado en Paso 5)

**Versión inicial — código original antes del CRUD:**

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
server.listen(PORT, () => console.log(`Servidor Socket.IO en http://localhost:${PORT}`));
```

**Explicación línea por línea:**

| Líneas | Código | Explicación |
|---|---|---|
| 1-4 | `import express...`, `import http...`, `import { Server }...`, `import cors...` | Importa las dependencias necesarias: Express para HTTP, http para crear el servidor, Server de socket.io para WS, cors para permitir peticiones cross-origin |
| 6-8 | `app = express()`, `cors({origin:'*'})`, `express.json()` | Configura Express con CORS abierto (todo origen) y parseo de JSON en body |
| 10 | `const blueprints = {}` | Objeto en memoria para almacenar puntos de los planos. Estructura plana: `{ "author.name": [{x,y}, ...] }` |
| 12-20 | `GET /api/blueprints/:author/:name` | Endpoint que devuelve el plano con sus puntos. Usa `blueprints[key] ?? []` para devolver array vacío si no existe |
| 22-23 | `server = http.createServer(app)`, `io = new Server(server, ...)` | Crea el servidor HTTP y monta Socket.IO sobre él con CORS abierto |
| 25-36 | `io.on('connection', ...)` | Manejador de conexión Socket.IO. Escucha `join-room` (une a sala) y `draw-event` (guarda punto + broadcast a sala excluyendo al emisor) |
| 38-39 | `PORT`, `server.listen(...)` | Inicia el servidor en puerto 3001 (o el definido en variable de entorno PORT) |

**Diferencias con el ejemplo de `examples/socket.io/server.js`:**
- El ejemplo devuelve puntos fijos `[{x:10,y:10}, {x:40,y:50}]` en el GET. Nuestra versión usa `blueprints[key] ?? []` para devolver datos reales almacenados en memoria.
- El ejemplo no persiste puntos entre broadcasts. Nuestra versión guarda cada punto en `blueprints[key]` antes de emitir.
- Ambas versiones usan el mismo protocolo de eventos (`join-room`, `draw-event`, `blueprint-update`).

---

#### `Informe.md` (creado desde cero)

Se creó con 5 secciones iniciales:
1. **Scaffolding del proyecto** — árbol de directorios
2. **Dependencias** — tablas con Frontend y Backend
3. **Flujo del proyecto** — diagrama ASCII y secuencia paso a paso
4. **Explicación de cada archivo** — propósito de cada archivo del proyecto
5. **Cómo funciona** — salas, protocolo de eventos, colaboración en vivo, variables de entorno y ejecución

---

### Paso 1: CRUD (REST) completo

**Propósito:** Implementar los 5 endpoints REST del alcance funcional (listar por autor, obtener, crear, actualizar, eliminar) y la UI correspondiente en el frontend (panel de autor con tabla, total de puntos, y botones de acción).

**Archivos modificados (funcionalidad luego refactorizada en Paso 5):**

| Archivo actual | Archivo anterior (Paso 1) | Cambio |
|---|---|---|
| `store.js` + `rest.js` | `backend/server.js` | Se agregó estructura anidada y 5 endpoints REST |
| `src/App.jsx` | `src/App.jsx` | Panel de autor, tabla, total con reduce, Create/Save/Delete, selector None |
| `Informe.md` | `Informe.md` | Se actualizaron secciones y bitácora |

---

#### Cambios en el `backend/server.js` original (refactorizado en Paso 5)

##### 1.1 Cambio de estructura de datos

**Antes (Paso 0):**
```js
const blueprints = {};
// Uso: blueprints["juan.plano-1"] = [{x:10, y:20}]
```

**Después (Paso 1):**
```js
const blueprints = {};
// Uso: blueprints["juan"]["plano-1"] = { points: [{x:10, y:20}] }
```

**Motivo:** La estructura plana con keys compuestas `"author.name"` no permitía listar fácilmente todos los planos de un autor. La nueva estructura anidada permite acceder a `blueprints[author]` para obtener todos sus planos.

##### 1.2 Nuevo endpoint: `GET /api/blueprints?author=:author` (líneas 12-19)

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

**Explicación:**
- Toma `author` del query string (`?author=juan`).
- Valida que `author` exista, si no → 400.
- Si el autor no tiene planos → array vacío.
- Convierte el objeto interno a un array usando `Object.entries().map()`.
- Cada item incluye `totalPoints` calculado con `data.points.length` para que el frontend pueda mostrar el total sin calcularlo.

**Ubicación:** Se agregó **antes** del endpoint existente `GET /api/blueprints/:author/:name` para evitar que Express interprete `?author=` como parte de la ruta con parámetros.

##### 1.3 Endpoint existente actualizado: `GET /api/blueprints/:author/:name` (líneas 21-26)

**Antes:**
```js
app.get('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  const key = `${author}.${name}`;
  res.json({ author, name, points: blueprints[key] ?? [] });
});
```

**Después:**
```js
app.get('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  const bp = blueprints[author]?.[name];
  if (!bp) return res.status(404).json({ error: 'Blueprint not found' });
  res.json({ author, name, points: bp.points });
});
```

**Cambios:**
- Se cambió el acceso de `blueprints["author.name"]` a `blueprints[author]?.[name]`.
- Se agregó manejo de `404` si el plano no existe (antes devolvía `[]` siempre).
- Uso de `?.` (optional chaining) para evitar errores si `blueprints[author]` es `undefined`.

##### 1.4 Nuevo endpoint: `POST /api/blueprints` (líneas 28-35)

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

**Explicación:**
- Toma `author`, `name` y opcionalmente `points` del body.
- Valida campos requeridos → 400.
- Valida que no exista un plano con el mismo author+name → 409 Conflict.
- Si el autor es nuevo, crea su objeto vacío.
- Asigna el plano con `points ?? []` (si no se enviaron puntos, inicia vacío).
- Retorna 201 Created.

##### 1.5 Nuevo endpoint: `PUT /api/blueprints/:author/:name` (líneas 37-42)

```js
app.put('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  const { points } = req.body;
  if (!blueprints[author]?.[name]) return res.status(404).json({ error: 'Blueprint not found' });
  if (points) blueprints[author][name].points = points;
  res.json({ author, name, points: blueprints[author][name].points });
});
```

**Explicación:**
- Busca el plano por author+name → 404 si no existe.
- Si `points` está presente en el body, reemplaza los puntos.
- Retorna el estado actualizado.

##### 1.6 Nuevo endpoint: `DELETE /api/blueprints/:author/:name` (líneas 44-49)

```js
app.delete('/api/blueprints/:author/:name', (req, res) => {
  const { author, name } = req.params;
  if (!blueprints[author]?.[name]) return res.status(404).json({ error: 'Blueprint not found' });
  delete blueprints[author][name];
  if (Object.keys(blueprints[author]).length === 0) delete blueprints[author];
  res.status(204).send();
});
```

**Explicación:**
- Busca el plano → 404 si no existe.
- Elimina el plano con `delete`.
- Si el autor se queda sin planos, elimina también la entrada del autor (limpieza).
- Retorna 204 No Content (sin body).

##### 1.7 Actualización del manejador `draw-event` Socket.IO (líneas 54-60)

**Antes:**
```js
socket.on('draw-event', ({ room, point, author, name }) => {
  const key = `${author}.${name}`;
  if (!blueprints[key]) blueprints[key] = [];
  blueprints[key].push(point);
  socket.to(room).emit('blueprint-update', { author, name, points: [point] });
});
```

**Después:**
```js
socket.on('draw-event', ({ room, point, author, name }) => {
  if (!blueprints[author]) blueprints[author] = {};
  if (!blueprints[author][name]) blueprints[author][name] = { points: [] };
  blueprints[author][name].points.push(point);
  socket.to(room).emit('blueprint-update', { author, name, points: [point] });
});
```

**Cambios:**
- Se adaptó a la nueva estructura anidada `blueprints[author][name].points`.
- Se usa inicialización anidada con `if` en lugar de `blueprints[key] ?? [].

---

#### Cambios en `src/App.jsx`

##### 2.1 Nuevos imports (línea 1)

**Antes:** `import { useEffect, useRef, useState } from 'react'`

**Después:** `import { useEffect, useRef, useState, useCallback } from 'react'`

**Motivo:** Se agregó `useCallback` para memoizar la función `drawAll` y evitar renders innecesarios.

##### 2.2 Nuevos estados (líneas 9-14)

**Antes:**
```js
const [tech, setTech] = useState('stomp')
const [author, setAuthor] = useState('juan')
const [name, setName] = useState('plano-1')
```

**Después:**
```js
const [tech, setTech] = useState('none')
const [author, setAuthor] = useState('juan')
const [name, setName] = useState('')
const [points, setPoints] = useState([])
const [blueprintsList, setBlueprintsList] = useState([])
```

**Cambios:**
- `tech` ahora por defecto es `'none'` para que el usuario elija explícitamente la tecnología RT.
- `name` inicia vacío (antes tenía un valor fijo).
- Se agregó `points` para trackear los puntos del canvas como estado React.
- Se agregó `blueprintsList` para almacenar la lista de planos del autor.

##### 2.3 `baseUrl` computada (línea 17)

```js
const baseUrl = tech === 'stomp' ? API_BASE : IO_BASE
```

**Motivo:** Dependiendo de la tecnología seleccionada, las llamadas REST deben ir a un backend u otro. Para Socket.IO el backend es `VITE_IO_BASE` (puerto 3001), para STOMP es `VITE_API_BASE` (puerto 8080).

##### 2.4 Función `drawAll` memoizada (líneas 19-28)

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

**Cambio respecto al Paso 0:** Se envolvió en `useCallback` y ahora recibe `pts` como parámetro en lugar de tomar `bp` (objeto con propiedad `points`). Si no hay puntos, limpia el canvas y sale sin dibujar.

##### 2.5 `useEffect` para redibujar (líneas 30-31)

```js
useEffect(() => { drawAll(points) }, [points, drawAll])
```

**Nuevo:** Este efecto se ejecuta cada vez que cambia `points`, ya sea por clics locales o por eventos RT entrantes. Así el canvas siempre refleja el estado actual.

##### 2.6 Función `fetchList` (líneas 33-39)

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

**Nuevo:** Obtiene la lista de planos del autor. Se ejecuta cada vez que cambia `author` o `baseUrl`. Usa `useCallback` para evitar recrear la función.

##### 2.7 Función `loadBlueprint` (líneas 41-46)

```js
function loadBlueprint(authorName, bpName) {
  setName(bpName)
  fetch(`${baseUrl}/api/blueprints/${authorName}/${bpName}`)
    .then(r => r.ok ? r.json() : null)
    .then(bp => { if (bp) setPoints(bp.points) })
    .catch(e => console.error('Error loading blueprint', e))
}
```

**Nuevo:** Carga un plano específico. Establece `name` y actualiza `points` con los datos del backend.

##### 2.8 Efecto de conexión RT actualizado (líneas 48-80)

**Antes:**
```js
useEffect(() => {
    // ... cleanup ...
    if (tech === 'stomp') {
      // ... conexión STOMP ...
    } else {
      // ... conexión Socket.IO ...
    }
}, [tech, author, name])
```

**Después:**
```js
useEffect(() => {
    // ... cleanup ...
    if (tech === 'none' || !name) return   // ← NUEVO: salta la conexión
    if (tech === 'stomp') {
      // ... (sin cambios) ...
    } else {
      // ... (sin cambios) ...
    }
}, [tech, author, name])
```

**Cambio:** Se agregó la condición `if (tech === 'none' || !name) return` para saltar la conexión RT si el usuario seleccionó "None" o si no hay un plano seleccionado.

##### 2.9 Manejador de clic en canvas actualizado (líneas 82-93)

**Antes:**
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

**Después:**
```js
function onClick(e) {
  const rect = e.target.getBoundingClientRect()
  const point = { x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) }
  setPoints(prev => [...prev, point])   // ← NUEVO: actualiza estado local
  if (tech === 'stomp' && stompRef.current?.connected) {
    stompRef.current.publish({ destination: '/app/draw', body: JSON.stringify({ author, name, point }) })
  } else if (tech === 'socketio' && socketRef.current?.connected) {
    const room = `blueprints.${author}.${name}`
    socketRef.current.emit('draw-event', { room, author, name, point })
  }
}
```

**Cambio:** Se agregó `setPoints(prev => [...prev, point])` para que el punto aparezca inmediatamente en el canvas local sin esperar al broadcast del servidor.

##### 2.10 Nuevas funciones CRUD (líneas 95-118)

- **`handleCreate()`**: Llama `POST /api/blueprints` con `{ author, name, points: [] }`. Si ok, limpia points y refresca lista.
- **`handleSave()`**: Llama `PUT /api/blueprints/:author/:name` con `{ points }`. Refresca lista.
- **`handleDelete()`**: Llama `DELETE /api/blueprints/:author/:name`. Limpia canvas y nombre, refresca lista.

Todas con manejo de errores: si la respuesta no es ok, muestran alerta con el mensaje de error del backend.

##### 2.11 `totalPoints` con reduce (línea 120)

```js
const totalPoints = blueprintsList.reduce((sum, bp) => sum + (bp.totalPoints ?? bp.points.length), 0)
```

**Nuevo:** Calcula el total de puntos del autor sumando `totalPoints` de cada plano. Usa `reduce` con valor inicial 0.

##### 2.12 Renderizado JSX actualizado

**Selector de tecnología** — ahora incluye opción `"none"`:
```jsx
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO (Node)</option>
  <option value="stomp">STOMP (Spring)</option>
</select>
```

**Barra de acciones** — nueva, con inputs y botones:
```jsx
<label>Autor:</label>
<input value={author} onChange={e => setAuthor(e.target.value)} placeholder="autor" style={{ width: 100 }} />
<label>Plano:</label>
<input value={name} onChange={e => setName(e.target.value)} placeholder="nombre-plano" style={{ width: 120 }} />
<button onClick={handleCreate}>Create</button>
<button onClick={handleSave}>Save</button>
<button onClick={handleDelete}>Delete</button>
```

**Panel de autor** — nuevo, con tabla y total:
```jsx
<div style={{ minWidth: 260 }}>
  <h4 style={{ margin: '0 0 4px 0' }}>Planos de {author}</h4>
  {blueprintsList.length === 0 ? (
    <p style={{ opacity: 0.6, fontSize: 14 }}>Sin planos</p>
  ) : (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
      <thead>
        <tr style={{ textAlign: 'left', borderBottom: '1px solid #ccc' }}>
          <th style={{ padding: '4px 8px' }}>Nombre</th>
          <th style={{ padding: '4px 8px' }}>Puntos</th>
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
    Total: {totalPoints} puntos
  </p>
</div>
```

**Canvas** — se agregó `cursor: 'crosshair'` para indicar que es interactivo.

#### Variables de entorno

Se definieron acorde al README y al backend propio:
- `VITE_API_BASE` (default `http://localhost:3001`) — REST CRUD (backend Node.js en :3001)
- `VITE_IO_BASE` (default `http://localhost:3001`) — Socket.IO (backend Node.js en :3001)
- `VITE_STOMP_BASE` (default `http://localhost:3002`) — STOMP (backend Node.js en :3002)
- `VITE_STOMP_PATH` (default `/ws`) — Path del WebSocket STOMP

---

### Paso 2: Tiempo real (RT) con Socket.IO

**Propósito:** Limpiar toda la lógica de STOMP del proyecto, dejar Socket.IO como única tecnología de tiempo real, mejorar la conexión RT con reconexión automática y logs de depuración, y agregar un indicador visual del estado de conexión en la UI.

> **Nota:** Este paso describe una limpieza temporal de STOMP (que luego se restauró en Paso 4). La funcionalidad de logs vive ahora en `backend/socketio.js`.

**Archivos modificados/eliminados:**

| Archivo (ruta actual) | Cambio |
|---|---|
| `src/lib/stompClient.js` | **Eliminado** — se restauró en Paso 4 |
| `src/lib/socketIoClient.js` | **Reescrito** — callback de estado, reconexión, logs |
| `src/App.jsx` | **Reescrito** — se eliminó `tech`, `stompRef`; se agregó `connStatus` |
| `backend/package.json` | **Sin cambios** |
| `package.json` (raíz) | **Modificado** — se eliminaron temporalmente `@stomp/stompjs` y `sockjs-client` |
| `backend/socketio.js` | **Nuevo (refactor)** — contiene los logs de conexión/desconexión |

---

#### 2.1 Eliminación de `src/lib/stompClient.js`

**Archivo eliminado completamente.**

**Antes** (`stompClient.js`):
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

**Motivo:** El proyecto ahora usa exclusivamente Socket.IO. STOMP estaba como alternativa pero añadía complejidad innecesaria. El README del laboratorio permite elegir una tecnología; optamos por Socket.IO.

---

#### 2.2 Limpieza de `package.json` (raíz)

**Antes:**
```json
"dependencies": {
  "@stomp/stompjs": "7.2.0",
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "socket.io-client": "4.8.1",
  "sockjs-client": "1.6.1"
}
```

**Después:**
```json
"dependencies": {
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "socket.io-client": "4.8.1"
}
```

**Cambios:**
- Se eliminó `@stomp/stompjs` — ya no hay cliente STOMP.
- Se eliminó `sockjs-client` — era el fallback para STOMP (SockJS), ya no necesario.
- Se ejecutó `npm install` para actualizar `package-lock.json`.

---

#### 2.3 Reescritura de `src/lib/socketIoClient.js`

**Antes:**
```js
import { io } from 'socket.io-client'

export function createSocket(baseUrl) {
  const socket = io(baseUrl, { transports: ['websocket'] })
  return socket
}
```

**Después:**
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
    console.log(`[Socket.IO] Conectado a ${baseUrl}, id: ${socket.id}`)
    onStatus?.('connected', socket.id)
  })

  socket.on('disconnect', (reason) => {
    console.log(`[Socket.IO] Desconectado: ${reason}`)
    onStatus?.('disconnected', null)
  })

  socket.on('connect_error', (err) => {
    console.error(`[Socket.IO] Error de conexión: ${err.message}`)
    onStatus?.('error', null)
  })

  return socket
}
```

**Cambios línea por línea:**

| Línea | Cambio | Explicación |
|---|---|---|
| 4 | Parámetro `onStatus` | Nuevo callback para reportar estado al componente (connected/disconnected/error) |
| 5-9 | Opciones de `io()`: `reconnection: true`, `reconnectionAttempts: 10`, `reconnectionDelay: 1000` | Se agregó configuración de reconexión automática para que el socket intente reconectarse hasta 10 veces con 1s de espera |
| 11-13 | `socket.on('connect', ...)` | Nuevo: hace log del id del socket y llama a `onStatus('connected', id)` para que la UI muestre el indicador verde |
| 15-17 | `socket.on('disconnect', ...)` | Nuevo: hace log de la razón de desconexión y llama a `onStatus('disconnected', null)` para el indicador rojo |
| 19-22 | `socket.on('connect_error', ...)` | Nuevo: hace log del error y llama a `onStatus('error', null)` para el indicador naranja |

---

#### 2.4 Reescritura de `src/App.jsx` — simplificación a solo Socket.IO

##### 2.4.1 Eliminación de imports y refs STOMP (líneas 1-3, 16-18)

**Antes:**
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

**Después:**
```js
import { useEffect, useRef, useState, useCallback } from 'react'
import { createSocket } from './lib/socketIoClient.js'
```
```js
const socketRef = useRef(null)
```

**Cambios:**
- Se eliminó `import { createStompClient, subscribeBlueprint }`.
- Se eliminaron `stompRef` y `unsubRef` (eran para manejar la suscripción STOMP).
- Solo queda `socketRef` para Socket.IO.

##### 2.4.2 Eliminación del estado `tech` y `baseUrl` (líneas 9-14, antes línea 20)

**Antes:**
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

**Después:**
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

**Cambios:**
- Se eliminó `tech` — ya no hay selector de tecnología, solo Socket.IO.
- Se eliminó `baseUrl` — ahora todas las llamadas REST usan directamente `IO_BASE`.
- Se agregaron `connStatus` (estado de conexión: 'connected', 'disconnected', 'error') y `socketId` (id del socket) para el indicador visual.

##### 2.4.3 Eliminación de `const API_BASE` (líneas 5-6)

**Antes:**
```js
const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080'
const IO_BASE  = import.meta.env.VITE_IO_BASE  ?? 'http://localhost:3001'
```

**Después:**
```js
const IO_BASE = import.meta.env.VITE_IO_BASE ?? 'http://localhost:3001'
```

**Motivo:** Solo necesitamos un backend (Socket.IO en puerto 3001) que maneja tanto REST como WebSocket.

##### 2.4.4 Actualización de `fetchList` (líneas 36-42)

**Antes:** `fetch(`${baseUrl}/api/blueprints?author=${author}”)`

**Después:** `fetch(`${IO_BASE}/api/blueprints?author=${author}”)`

**Motivo:** `baseUrl` ya no existe, ahora todas las llamadas van directamente a `IO_BASE`.

##### 2.4.5 Reescritura del efecto de conexión RT (líneas 54-91)

**Antes:**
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

**Después:**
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
      console.log(`[App] Unido a sala: ${room}`)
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

**Cambios:**
- Se eliminó toda la lógica STOMP (bloque `if (tech === 'stomp')`).
- Se eliminó la condición `if (tech === 'none' || !name)` → ahora solo `if (!name)`.
- Se eliminó `unsubRef` y `stompRef` del cleanup.
- Se pasa `onStatus` callback a `createSocket` para recibir estado de conexión.
- Se movió `s.emit('join-room', room)` al evento `connect` para asegurar que se emite solo después de que la conexión esté establecida.
- Se agregó un listener para `disconnect` que actualiza `connStatus` y limpia `socketId`.
- La dependencia del efecto cambió de `[tech, author, name]` a `[author, name]`.

##### 2.4.6 Simplificación de `onClick` (líneas 130-141)

**Antes:**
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

**Después:**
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

**Cambios:**
- Se eliminó la rama STOMP (`if (tech === 'stomp' && stompRef.current?.connected)`).
- Se eliminó la condición `tech === 'socketio'` porque ahora solo hay Socket.IO.
- Se simplificó a un solo `if (socketRef.current?.connected)`.

##### 2.4.7 Nuevo indicador visual de conexión (líneas 168-178 del render)

**Nuevo código agregado:**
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

**Explicación:**
- Un círculo de 10px que cambia de color según `connStatus`:
  - `connected` → verde (`#4caf50`)
  - `disconnected` → rojo (`#f44336`)
  - `error` → naranja (`#ff9800`)
- Al lado, el texto del estado actual.
- Tooltip con el id del socket para depuración.

##### 2.4.8 Eliminación del selector de tecnología

**Antes:**
```jsx
<label>Tecnología:</label>
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO (Node)</option>
  <option value="stomp">STOMP (Spring)</option>
</select>
```

**Después:**
Reemplazado por el indicador de conexión (círculo + texto). Ya no hay selector porque solo usamos Socket.IO.

##### 2.4.9 Actualización del tip al usuario

**Antes:** `Tip: abre 2 pestañas, selecciona Socket.IO o STOMP y dibuja para ver la colaboración.`

**Después:** `Tip: abre 2 pestañas en el mismo plano y dibuja para ver la colaboración en vivo.`

---

#### 2.5 Mejora de logs en el `backend/server.js` original (refactorizado en Paso 5)

**Antes:**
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

**Después:**
```js
io.on('connection', (socket) => {
  console.log(`[Socket.IO] Cliente conectado: ${socket.id}`);

  socket.on('join-room', (room) => {
    socket.join(room);
    console.log(`[Socket.IO] ${socket.id} unido a sala: "${room}"`);
  });

  socket.on('draw-event', ({ room, point, author, name }) => {
    if (!blueprints[author]) blueprints[author] = {};
    if (!blueprints[author][name]) blueprints[author][name] = { points: [] };
    blueprints[author][name].points.push(point);
    socket.to(room).emit('blueprint-update', { author, name, points: [point] });
  });

  socket.on('disconnect', (reason) => {
    console.log(`[Socket.IO] Cliente desconectado: ${socket.id} (${reason})`);
  });
});
```

**Cambios:**
- Se agregó `console.log` en `connection` para saber qué cliente se conectó.
- Se agregó `console.log` en `join-room` para registrar qué sala se unió.
- Se agregó listener `disconnect` para saber cuándo y por qué se desconecta un cliente.
- Estos logs ayudan a depurar problemas de conexión y broadcast durante el desarrollo.

---

#### 2.6 Resumen de cambios en el protocolo RT

**Antes (Paso 1) — soporte híbrido Socket.IO + STOMP:**

```
Frontend → Backend Socket.IO (puerto 3001) para RT
         → Backend STOMP (puerto 8080) para RT alternativo
         → Selector de tecnología en UI
         → Lógica condicional en onClick y useEffect
```

**Después (Paso 2) — solo Socket.IO:**

```
Frontend → Backend Socket.IO (puerto 3001) para todo (REST + RT)
         → Sin selector, conexión automática al seleccionar plano
         → Indicador visual de estado (verde/rojo/naranja)
         → Reconexión automática (10 intentos, 1s de espera)
         → Logs detallados en servidor y cliente
```

**Flujo RT final:**

```
1. Cliente conecta socket a http://localhost:3001
2. Cliente emite 'join-room' con room = "blueprints.{author}.{name}"
3. Servidor une al socket a la sala y hace log
4. Cliente hace clic → agrega punto local + emite 'draw-event'
5. Servidor guarda punto en memoria + broadcast 'blueprint-update' a sala
6. Otros clientes reciben y concatenan puntos al canvas
```

---

### Paso 3: UI — Canvas, panel de autor, barra de acciones y selector de tecnología

**Propósito:** Implementar los componentes de UI que faltaban según el README: agregar el selector de tecnología (None / Socket.IO) en la barra de acciones, y verificar que el canvas incremental, el panel de autor con tabla y total de puntos, y los botones Create/Save/Delete funcionen correctamente.

**Estado de cada item de UI antes del Paso 3:**

| Item UI | Estado antes | Cambio |
|---|---|---|
| Canvas con dibujo por clic (incremental) | ✅ Ya implementado en Paso 1 | Sin cambios |
| Panel del autor: tabla de planos y total de puntos (reduce) | ✅ Ya implementado en Paso 1 | Sin cambios |
| Barra de acciones: Create / Save/Update / Delete | ✅ Ya implementado en Paso 1 | Sin cambios |
| Selector de tecnología (None / Socket.IO / STOMP) | ❌ Eliminado en Paso 2 | Se restauró con opciones None y Socket.IO |

---

#### 3.1 Selector de tecnología

**Archivo modificado:** `src/App.jsx`

**Contexto:** En el Paso 2 se eliminó el selector porque se decidió usar solo Socket.IO. Sin embargo, el README del laboratorio especifica que la UI debe incluir un selector de tecnología. Se restaura con las opciones **None** (sin tiempo real) y **Socket.IO** (tiempo real activo).

##### 3.1.1 Estado `tech` (línea 9)

**Antes (Paso 2):**
```js
// No existía tech
```

**Después (Paso 3):**
```js
const [tech, setTech] = useState('socketio')
```

**Explicación:** Se restaura el estado `tech` para controlar si la conexión RT está activa o no. Por defecto `'socketio'` (conectado).

##### 3.1.2 Efecto de conexión RT actualizado (líneas 48-78)

**Antes (Paso 2):**
```js
useEffect(() => {
    socketRef.current?.disconnect?.()
    socketRef.current = null
    if (!name) return
    // ... crear socket, conectar, etc.
}, [author, name])
```

**Después (Paso 3):**
```js
useEffect(() => {
    socketRef.current?.disconnect?.()
    socketRef.current = null
    setConnStatus('disconnected')
    setSocketId(null)

    if (tech === 'none' || !name) return   // ← condición restaurada
    // ... crear socket, conectar, etc.
}, [tech, author, name])                    // ← dependencia tech restaurada
```

**Cambios:**
- Se agregó `setConnStatus('disconnected')` y `setSocketId(null)` al inicio para limpiar el estado visual al cambiar de tecnología.
- Se restauró la condición `if (tech === 'none' || !name) return` para saltar la conexión cuando RT está desactivado.
- Se restauró `tech` como dependencia del efecto para que se reconecte al cambiar de None a Socket.IO.

##### 3.1.3 `onClick` actualizado (líneas 123-132)

**Antes (Paso 2):**
```js
if (socketRef.current?.connected) {
```

**Después (Paso 3):**
```js
if (tech === 'socketio' && socketRef.current?.connected) {
```

**Cambio:** Se agregó la verificación `tech === 'socketio'` para evitar emitir eventos cuando la tecnología es None.

##### 3.1.4 Renderizado del selector (líneas 148-153)

**Nuevo código:**
```jsx
<label>Tecnología:</label>
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO</option>
</select>
```

**Explicación:** Selector simple con dos opciones. Al cambiar, React re-ejecuta el efecto de conexión que desconecta el socket anterior y (si es Socket.IO) crea uno nuevo.

##### 3.1.5 Indicador de estado condicional (líneas 155-165)

**Antes (Paso 2):**
```jsx
<span
  style={{
    backgroundColor: statusColor[connStatus] ?? '#999',
  }}
  title={`Socket.IO: ${connStatus}...`}
/>
<span style={{ fontSize: 12, opacity: 0.7 }}>{connStatus}</span>
```

**Después (Paso 3):**
```jsx
<span
  style={{
    backgroundColor: tech === 'none' ? '#999' : (statusColor[connStatus] ?? '#999'),
  }}
  title={tech === 'none' ? 'RT desactivado' : `Socket.IO: ${connStatus}...`}
/>
<span style={{ fontSize: 12, opacity: 0.7 }}>
  {tech === 'none' ? 'desactivado' : connStatus}
</span>
```

**Cambio:** Cuando `tech === 'none'`, el círculo se muestra gris fijo y el texto dice "desactivado", independientemente del estado real del socket (que está desconectado intencionalmente).

---

#### 3.2 Estado de los items de UI después del Paso 3

| Item UI | Estado | Detalle |
|---|---|---|
| Canvas con dibujo por clic (incremental) | ✅ Completo | `onClick` calcula `{x,y}`, agrega con `setPoints(prev => [...prev, point])`, redibuja con `useEffect` |
| Panel del autor: tabla de planos y total de puntos | ✅ Completo | Tabla con `blueprintsList.map()`, fila seleccionada resaltada, total con `reduce` |
| Barra de acciones: Create / Save/Update / Delete | ✅ Completo | Botones que llaman a `handleCreate`, `handleSave`, `handleDelete` con fetch al backend |
| Selector de tecnología (None / Socket.IO / STOMP) | ✅ Completo (None / Socket.IO / STOMP) | Selector que controla conexión RT; gris/desactivado cuando None, verde/rojo/naranja según estado |

---

#### 3.3 Resumen de cambios en archivos

| Archivo | Cambio |
|---|---|
| `src/App.jsx` | Se restauró `tech`, el selector de tecnología, la condición `tech === 'none'` en el efecto de conexión y en `onClick`; se adaptó el indicador de estado |
| `Informe.md` | Se agregó este Paso 3 con documentación detallada |

---

### Paso 4: Soporte STOMP

**Objetivo:** Añadir soporte para el protocolo STOMP (Simple/Streaming Text Oriented Messaging Protocol) como alternativa a Socket.IO, permitiendo al usuario seleccionar entre ambas tecnologías en el selector.

---

#### 4.1 Dependencias añadidas

**Backend:**
- [`ws`](https://github.com/websockets/ws) (`^8.18.0`) — Implementación WebSocket para Node.js, usada como base para el servidor STOMP.

**Frontend:**
- [`@stomp/stompjs`](https://stomp-js.github.io/) (`^7.0.0`) — Cliente STOMP para JavaScript/TypeScript que funciona sobre WebSocket.

---

#### 4.2 Arquitectura

```
React (Vite)
  ├─ HTTP (REST CRUD) ──────────> http://localhost:3001 (Express)
  ├─ Socket.IO (RT) ────────────> http://localhost:3001 (Socket.IO)
  └─ STOMP (RT) ────────────────> ws://localhost:3002/ws (STOMP WebSocket)
```

El servidor ahora expone **dos puertos**:
- **3001**: REST API + Socket.IO (existente, sin cambios).
- **3002**: STOMP broker vía WebSocket (nuevo).

Ambos servidores comparten el mismo almacenamiento en memoria (`blueprints`), por lo que los datos dibujados por Socket.IO son visibles por clientes STOMP y viceversa.

---

#### 4.3 Backend: Servidor STOMP WebSocket

**Archivo original:** `backend/server.js` (líneas 100-175) — refactorizado a `backend/stomp.js` en Paso 5

El servidor STOMP se implementa sobre `ws` (WebSocket) escuchando en el puerto 3002, ruta `/ws`. Maneja manualmente el protocolo STOMP a nivel de frames:

**Funciones auxiliares:**

```javascript
function parseStompFrame(buffer) {
  // Parsea un frame STOMP: COMMAND\nheaders\n\nbody\0
  const raw = buffer.toString();
  const nullIdx = raw.indexOf('\0');
  const data = nullIdx >= 0 ? raw.substring(0, nullIdx) : raw;
  const lines = data.split('\n');
  const command = lines[0].trim();
  // headers: key:value por línea hasta línea vacía
  // body: resto después de \n\n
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

**Manejo de frames STOMP:**

| Frame Cliente → | Respuesta Servidor | Descripción |
|---|---|---|
| `CONNECT` | `CONNECTED` | Handshake inicial. El servidor responde con versión 1.1. |
| `SUBSCRIBE` | — | Registra la suscripción del cliente a un tópico (`/topic/blueprints.{author}.{name}`) en `ws.subscriptions[id]`. |
| `SEND` (`/app/draw`) | `MESSAGE` | Parsea el body `{author, name, point}`, persiste el punto en el almacén compartido y envía un `MESSAGE` a todos los suscriptores del tópico (excepto el remitente). |
| `DISCONNECT` | — | Cierra la conexión WebSocket. |

**Broadcast condicional:**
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
Solo los clientes suscritos al tópico específico reciben el mensaje, y el remitente es excluido.

**Referencias:**
- [Protocolo STOMP 1.2 — Especificación oficial](https://stomp.github.io/stomp-specification-1.2.html)
- [ws — Documentación](https://github.com/websockets/ws)
- [Ejemplo backend STOMP Spring Boot (repositorio guía)](https://github.com/DECSIS-ECI/example-backend-stopm/tree/main)

---

#### 4.4 Frontend: Cliente STOMP

**Archivo nuevo:** `src/lib/stompClient.js`

```javascript
import { Client } from '@stomp/stompjs'

export function createStompClient(brokerURL, onStatus) {
  const client = new Client({
    brokerURL,
    reconnectDelay: 1000,
    onConnect: () => {
      console.log(`[STOMP] Conectado a ${brokerURL}`)
      onStatus?.('connected')
    },
    onDisconnect: () => {
      console.log('[STOMP] Desconectado')
      onStatus?.('disconnected')
    },
    onStompError: (frame) => {
      console.error('[STOMP] Error:', frame.headers?.message)
      onStatus?.('error')
    },
  })
  return client  // activate() se llama desde App.jsx
}
```

**Referencias:**
- [`@stomp/stompjs` en npm](https://www.npmjs.com/package/@stomp/stompjs)
- [Documentación de @stomp/stompjs](https://stomp-js.github.io/guide/stomp-js/index.html)

---

#### 4.5 Integración en App.jsx

**Selector de tecnología — ahora con 3 opciones (línea 177-181):**
```jsx
<select value={tech} onChange={e => setTech(e.target.value)}>
  <option value="none">None</option>
  <option value="socketio">Socket.IO</option>
  <option value="stomp">STOMP</option>
</select>
```

**Efecto de conexión unificado (líneas 52-101):**
- Si `tech === 'socketio'`: crea socket Socket.IO, emite `join-room`, escucha `blueprint-update`.
- Si `tech === 'stomp'`: crea cliente `@stomp/stompjs` con `brokerURL` apuntando a `ws://localhost:3002/ws`, se suscribe a `/topic/blueprints.{author}.{name}`.
- `tech === 'none'` o sin nombre: no conecta nada.
- **Cleanup:** Al desmontar o cambiar `tech`/`author`/`name`, desconecta ambos (`disconnect()` para Socket.IO, `deactivate()` para STOMP).

**`onClick` — envío condicional (líneas 157-165):**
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

**Indicador de estado:** Muestra el estado de conexión de la tecnología activa:
- Conectado: círculo verde.
- Desconectado: círculo rojo.
- Error: círculo naranja.
- Desactivado (None): círculo gris.

**Variables de entorno:**
| Variable | Default | Propósito |
|---|---|---|
| `VITE_API_BASE` | `http://localhost:3001` | URL base para REST CRUD |
| `VITE_IO_BASE` | `http://localhost:3001` | URL base para REST + Socket.IO |
| `VITE_STOMP_BASE` | `http://localhost:3002` | URL base para STOMP (se convierte a `ws://`) |
| `VITE_STOMP_PATH` | `/ws` | Path del WebSocket STOMP |

---

#### 4.6 Protocolo STOMP vs Socket.IO — Comparativa

| Aspecto | Socket.IO | STOMP |
|---|---|---|
| **Transporte** | WebSocket con fallback HTTP long-polling | WebSocket puro |
| **Enrutamiento** | Rooms (`join-room`) | Tópicos (`/topic/...`) |
| **Formato mensajes** | Eventos nombrados con payload JSON | Frames con comando, headers y body |
| **Cliente JS** | `socket.io-client` | `@stomp/stompjs` |
| **Servidor** | `socket.io` (Node.js) | Broker compatible con STOMP 1.x |
| **Madurez** | Muy maduro, comunidad grande | Maduro, estándar empresarial (usado con Spring) |
| **Facilidad** | API simple, reconexión automática | API más verbosa, requiere manejo manual de frames |
| **Caso de uso** | Aplicaciones web en tiempo real (colaboración, chat, notifs) | Sistemas empresariales, integración con colas (ActiveMQ, RabbitMQ) |

---

#### 4.7 Configuración y puesta en marcha

**Backend:**
```bash
cd backend
npm install
npm run dev
# Socket.IO en http://localhost:3001
# STOMP en ws://localhost:3002/ws
```

**Frontend:**
```bash
npm install
npm run dev
# http://localhost:5173
```

**.env.local (opcional):**
```env
VITE_IO_BASE=http://localhost:3001
VITE_STOMP_BASE=http://localhost:3002
```

---

#### 4.8 Resumen de cambios en archivos

| Archivo (ruta actual) | Cambio en ese paso | Archivo actual (refactor Paso 5) |
|---|---|---|
| `backend/server.js` | Se añadió servidor STOMP WebSocket en puerto 3002 | `backend/stomp.js` |
| `backend/package.json` | Se añadió dependencia `ws@^8.18.0` | `backend/package.json` |
| `src/App.jsx` | Se añadió STOMP client + selector 3 opciones | `src/hooks/useRealtime.js` |
| `src/lib/stompClient.js` | Nuevo helper STOMP | `src/lib/stompClient.js` |
| `package.json` (raíz) | Se añadió `@stomp/stompjs@^7.0.0` | `package.json` |
| `Informe.md` | Se agregó este Paso 4 | `Informe.md` |

---

### Paso 5: Refactorización a módulos planos

**Objetivo:** Reemplazar el `backend/server.js` monolítico por una estructura modular donde cada responsabilidad esté en su propio archivo, manteniendo la misma funcionalidad pero con código más legible y mantenible.

---

#### 5.1 ¿Por qué modular?

La arquitectura anterior (`backend/server.js` monolítico) mezclaba en un solo archivo:
- Rutas HTTP (Express)
- Eventos Socket.IO
- Frames STOMP
- Almacenamiento en memoria
- Validaciones

Esto dificulta:
- Agregar un nuevo protocolo RT (ej. WebRTC, SSE)
- Cambiar la persistencia (memoria → base de datos)
- Testear la lógica de negocio sin levantar servidores

La **Arquitectura Hexagonal** (también llamada **Ports & Adapters**) resuelve esto separando:

```
┌──────────────┐     ┌─────────────────────────────────────┐     ┌──────────────┐
│  Adapter     │     │         CORE (inside)               │     │  Adapter     │
│  (REST)      │────▶│  ┌───────────────────────────────┐  │◀────│  (InMemory)  │
└──────────────┘     │  │     BlueprintService          │  │     └──────────────┘
                     │  │     (casos de uso)            │  │
┌──────────────┐     │  └───────────┬───────────────────┘  │     ┌──────────────┐
│  Adapter     │────▶│              │ usa                   │◀────│  Adapter     │
│  (Socket.IO) │     │  ┌───────────▼───────────────────┐  │     │  (STOMP)     │
└──────────────┘     │  │        PORTS (interfaces)      │  │     └──────────────┘
                     │  │  ┌────────────┐ ┌───────────┐ │  │
┌──────────────┐     │  │  │ Repository │ │ Notifier  │ │  │     ┌──────────────┐
│  Adapter     │────▶│  │  │ (puerto)   │ │ (puerto)  │ │  │◀────│  Adapter     │
│  (STOMP)     │     │  │  └────────────┘ └───────────┘ │  │     │  (MongoDB)   │
└──────────────┘     └─────────────────────────────────────┘     └──────────────┘
```

**Principio fundamental:** El Core (dentro del hexágono) no sabe nada sobre Express, Socket.IO, STOMP, WebSocket, ni ninguna base de datos. Solo conoce **puertos** (interfaces) que los adapters implementan.

---

#### 5.2 Scaffolding del proyecto (simplificado según README)

```
Lab05-BluePrints-RealTime-ARSW/
│
├── examples/
│   ├── socket.io/                ← 📌 EJEMPLO REFERENCIA Socket.IO (NO MODIFICAR)
│   └── stomp/                    ← 📌 EJEMPLO REFERENCIA STOMP Spring Boot (NO MODIFICAR)
│
├── backend/                      ← SERVIDOR: REST + Socket.IO + STOMP
│   ├── store.js                  ← Almacenamiento en memoria (compartido por todos)
│   ├── rest.js                   ← Rutas REST (5 endpoints CRUD)
│   ├── socketio.js               ─ Handlers Socket.IO (join-room, draw-event)
│   ├── stomp.js                  ─ Handlers STOMP (CONNECT, SUBSCRIBE, SEND)
│   ├── server.js                 ← Entry point (solo importa y arranca)
│   └── package.json
│
├── src/                          ← FRONTEND React + Vite
│   ├── core/blueprint.js         ← Funciones puras (calculateTotalPoints)
│   ├── services/api.js           ← Cliente REST (fetch hacia backend)
│   ├── hooks/useRealtime.js      ← Hook unificado Socket.IO + STOMP
│   ├── components/
│   │   ├── Canvas.jsx            ← Lienzo de dibujo
│   │   ├── BlueprintTable.jsx    ← Tabla de planos
│   │   └── ActionBar.jsx         ← Selector tecnología + inputs + botones CRUD
│   ├── lib/
│   │   ├── socketIoClient.js     ← Helper Socket.IO (configura socket)
│   │   └── stompClient.js        ← Helper STOMP (configura @stomp/stompjs)
│   ├── App.jsx                   ← Orquestador (estado + monta componentes)
│   └── main.jsx                  ← Entry point ReactDOM
│
├── .env.example                  ← Plantilla de variables de entorno
├── package.json                  ← Dependencias frontend
├── vite.config.js                ← Configuración Vite
├── Informe.md                    ← Documentación
└── README.md                     ← Enunciado original del laboratorio
```

---

#### 5.3 Explicación de cada archivo

##### Backend

| Archivo | Responsabilidad |
|---|---|
| `store.js` | Almacena blueprints en `{}`. Funciones: `save(author, name, points)`, `findById()`, `listByAuthor()`, `remove()`. Compartido por REST, Socket.IO y STOMP. |
| `rest.js` | 5 endpoints Express: `GET ?author=`, `GET /:author/:name`, `POST`, `PUT`, `DELETE`. Validan inputs, llaman a `store`, responden JSON con códigos HTTP adecuados. |
| `socketio.js` | Escucha `join-room` (une a sala), `draw-event` (persiste punto + broadcast `blueprint-update` a sala), `disconnect`. |
| `stomp.js` | Parsea frames STOMP manualmente: `CONNECT` → responde `CONNECTED`, `SUBSCRIBE` → registra tópico, `SEND /app/draw` → persiste punto + envía `MESSAGE` a suscriptores del tópico. |
| `server.js` | Crea servidores Express+Socket.IO (puerto 3001) y Express+WebSocket STOMP (puerto 3002). Importa y registra los módulos anteriores. ~25 líneas de wiring. |

##### Frontend

| Archivo | Responsabilidad |
|---|---|
| `core/blueprint.js` | Funciones puras: `calculateTotalPoints(blueprints)` con `reduce`. |
| `services/api.js` | Wrapper de `fetch()`: `api.listByAuthor()`, `api.getBlueprint()`, `api.createBlueprint()`, `api.saveBlueprint()`, `api.deleteBlueprint()`. Maneja errores. |
| `hooks/useRealtime.js` | Hook que recibe `{tech, author, name, onPointsReceived}`. Conecta Socket.IO o STOMP según `tech`. Retorna `{connStatus, sendPoint}`. Maneja ciclo de vida (connect/disconnect/cleanup). |
| `components/Canvas.jsx` | Renderiza `<canvas>`, dibuja puntos con `drawAll()`, emite `onCanvasClick(point)` con coordenadas relativas. |
| `components/BlueprintTable.jsx` | Tabla con columnas Nombre/Puntos. Fila clickeable, seleccionada resaltada. |
| `components/ActionBar.jsx` | Selector tecnología (None/Socket.IO/STOMP), indicador de estado (círculo color), inputs Autor/Plano, botones Create/Save/Delete. |
| `App.jsx` | Estado global (`tech`, `author`, `name`, `points`, `blueprintsList`). Usa `useRealtime`, `api`, `calculateTotalPoints`. Monta los 3 componentes. |

---

#### 5.4 Flujo de datos (alineado con README)

**Arquitectura según README:**
```
React (Vite)
 ├─ HTTP (REST CRUD) ───────────────> backend:3001 (Express)
 └─ Tiempo Real (elige uno):
     ├─ Socket.IO ──────────────────> backend:3001 (Socket.IO)
     └─ STOMP ──────────────────────> backend:3002 (WebSocket)
```

**Flujo dibujo (Socket.IO):**
```
Canvas click → App.jsx → useRealtime.sendPoint(point)
  → socket.emit('draw-event')
  → backend:3001 socketio.js recibe
  → store.save(author, name, points)
  → socket.to(room).emit('blueprint-update')
  → otros clientes reciben → setPoints → Canvas redibuja
```

**Flujo dibujo (STOMP):**
```
Canvas click → App.jsx → useRealtime.sendPoint(point)
  → stompRef.publish('/app/draw', body)
  → backend:3002 stomp.js recibe SEND frame
  → store.save(author, name, points)
  → MESSAGE frame a suscriptores del tópico
  → otros clientes reciben → setPoints → Canvas redibuja
```

---

#### 5.5 Estado del scaffolding

| Elemento | Estado |
|---|---|
| `backend/store.js` | ✅ Almacenamiento en memoria |
| `backend/rest.js` | ✅ 6 endpoints REST CRUD + health check + validación payloads |
| `backend/socketio.js` | ✅ Socket.IO: join-room + draw-event + broadcast |
| `backend/stomp.js` | ✅ STOMP: CONNECT + SUBSCRIBE + SEND + MESSAGE |
| `backend/server.js` | ✅ Wiring de servidores (3001 y 3002) |
| `src/components/Canvas.jsx` | ✅ Canvas con dibujo por clic incremental |
| `src/components/BlueprintTable.jsx` | ✅ Tabla de planos con total de puntos |
| `src/components/ActionBar.jsx` | ✅ Selector (None/Socket.IO/STOMP) + botones CRUD |
| `src/hooks/useRealtime.js` | ✅ Hook unificado Socket.IO + STOMP |
| `src/services/api.js` | ✅ Cliente REST con manejo de errores |
| `src/core/blueprint.js` | ✅ Funciones puras (calculateTotalPoints) |
| `src/App.jsx` | ✅ Orquestador |
| `.env.example` | ✅ Plantilla de variables de entorno |
| `examples/socket.io/` | ✅ Intocable — ejemplo referencia |
| `examples/stomp/` | ✅ Intocable — ejemplo referencia |

---

## 14. Evidencias

![Evidencia 1 — Colaboración en tiempo real](images/Evidencia1.png)

![Evidencia 2 — CRUD y canvas](images/Evidencia2.png)
