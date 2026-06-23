import * as store from './store.js'

function isValidPoint(p) {
  return p && typeof p.x === 'number' && typeof p.y === 'number'
}

export function registerSocketIo(io) {
  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Cliente conectado: ${socket.id}`)

    socket.on('join-room', (room) => {
      socket.join(room)
      console.log(`[Socket.IO] ${socket.id} unido a sala: "${room}"`)
    })

    socket.on('draw-event', ({ room, point, author, name }) => {
      if (!author || !name || !room || !isValidPoint(point)) {
        console.error(`[Socket.IO] draw-event inválido de ${socket.id}`)
        return
      }
      let pts = store.findById(author, name)
      if (!pts) {
        store.save(author, name, [])
        pts = []
      }
      pts.push(point)
      store.save(author, name, pts)
      socket.to(room).emit('blueprint-update', { author, name, points: [point] })
    })

    socket.on('disconnect', (reason) => {
      console.log(`[Socket.IO] Cliente desconectado: ${socket.id} (${reason})`)
    })
  })
}
