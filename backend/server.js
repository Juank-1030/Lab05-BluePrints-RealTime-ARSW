import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { WebSocketServer } from 'ws';
import cors from 'cors';

import { registerRoutes } from './rest.js';
import { registerSocketIo } from './socketio.js';
import { registerStomp } from './stomp.js';

/* ───── Servidor REST + Socket.IO (puerto 3001) ───── */

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

registerSocketIo(io);

/* ───── Servidor STOMP WebSocket (puerto 3002) ───── */

const stompApp = express();
stompApp.use(cors({ origin: '*' }));
const stompServer = http.createServer(stompApp);
const wss = new WebSocketServer({ server: stompServer, path: '/ws' });

registerStomp(wss);

/* ───── Rutas REST (recibe io y wss para broadcasts en DELETE) ───── */

registerRoutes(app, { io, wss });

/* ───── Iniciar servidores ───── */

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`[Socket.IO] REST + Socket.IO en http://localhost:${PORT}`));

const STOMP_PORT = process.env.STOMP_PORT || 3002;
stompServer.listen(STOMP_PORT, () => console.log(`[STOMP] WebSocket STOMP en ws://localhost:${STOMP_PORT}/ws`));
