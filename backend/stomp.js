import * as store from './store.js'

function isValidPoint(p) {
  return p && typeof p.x === 'number' && typeof p.y === 'number'
}

function parseFrame(buffer) {
  const raw = buffer.toString()
  const nullIdx = raw.indexOf('\0')
  const data = nullIdx >= 0 ? raw.substring(0, nullIdx) : raw
  const lines = data.split('\n')
  const command = lines[0].trim()
  const headers = {}
  let i = 1
  while (i < lines.length && lines[i].trim() !== '') {
    const idx = lines[i].indexOf(':')
    if (idx > 0) headers[lines[i].substring(0, idx).trim()] = lines[i].substring(idx + 1).trim()
    i++
  }
  const bodyStart = data.indexOf('\n\n')
  const body = bodyStart >= 0 ? data.substring(bodyStart + 2) : ''
  return { command, headers, body }
}

export function createFrame(command, headers = {}, body = '') {
  let frame = command + '\n'
  for (const [k, v] of Object.entries(headers)) frame += `${k}:${v}\n`
  frame += '\n' + body + '\0'
  return frame
}

export function broadcastToTopic(wss, topic, body, skipWs = null) {
  const msgBody = typeof body === 'string' ? body : JSON.stringify(body)
  wss.clients.forEach((client) => {
    if (client.readyState === 1 && client !== skipWs) {
      for (const [subId, sub] of Object.entries(client.subscriptions || {})) {
        if (sub.destination === topic) {
          client.send(createFrame('MESSAGE', {
            destination: topic,
            'message-id': `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            subscription: subId,
            'content-type': 'application/json',
          }, msgBody))
        }
      }
    }
  })
}

export function registerStomp(wss) {
  wss.on('connection', (ws) => {
    ws.subscriptions = {}

    ws.on('message', (data) => {
      const { command, headers, body } = parseFrame(data)

      if (command === 'CONNECT') {
        ws.send(createFrame('CONNECTED', { version: '1.1' }))
        console.log('[STOMP] Cliente conectado')
      } else if (command === 'SUBSCRIBE') {
        const dest = headers.destination
        const drawMatch = dest?.match(/\/topic\/blueprints\.(.+)\.(.+)/)
        const deleteMatch = dest?.match(/\/topic\/blueprint-deleted\.(.+)\.(.+)/)
        if (drawMatch || deleteMatch) {
          ws.subscriptions[headers.id] = { destination: dest }
          console.log(`[STOMP] Suscrito a ${dest}`)
        }
      } else if (command === 'SEND' && headers.destination === '/app/draw') {
        try {
          const { author, name, point } = JSON.parse(body)
          if (!author || !name || !isValidPoint(point)) {
            console.error('[STOMP] SEND inválido')
            ws.send(createFrame('ERROR', {}, 'Invalid payload'))
            return
          }
          let pts = store.findById(author, name)
          if (!pts) { store.save(author, name, []); pts = [] }
          pts.push(point)
          store.save(author, name, pts)

          const topic = `/topic/blueprints.${author}.${name}`
          broadcastToTopic(wss, topic, { author, name, points: [point] }, ws)
        } catch (e) { console.error('[STOMP] Error:', e.message) }
      } else if (command === 'DISCONNECT') {
        ws.close()
      }
    })

    ws.on('close', () => console.log('[STOMP] Cliente desconectado'))
    ws.on('error', (err) => console.error('[STOMP] Error de conexión:', err.message))
  })
}
