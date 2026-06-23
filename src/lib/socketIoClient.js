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
