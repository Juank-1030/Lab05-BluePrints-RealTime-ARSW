import { useEffect, useRef, useState } from 'react'
import { createSocket } from '../lib/socketIoClient.js'
import { createStompClient } from '../lib/stompClient.js'

const IO_BASE = import.meta.env.VITE_IO_BASE ?? 'http://localhost:3001'
const STOMP_BASE = import.meta.env.VITE_STOMP_BASE ?? 'http://localhost:3002'
const STOMP_PATH = import.meta.env.VITE_STOMP_PATH ?? '/ws'

export default function useRealtime({ tech, author, name, onPointsReceived, onBlueprintDeleted }) {
  const [connStatus, setConnStatus] = useState('disconnected')
  const [socketId, setSocketId] = useState(null)
  const socketRef = useRef(null)
  const stompRef = useRef(null)

  useEffect(() => {
    socketRef.current?.disconnect?.()
    stompRef.current?.deactivate?.()
    socketRef.current = null
    stompRef.current = null
    setConnStatus('disconnected')
    setSocketId(null)

    if (tech === 'none' || !name) return

    if (tech === 'socketio') {
      const s = createSocket(IO_BASE, (status, id) => {
        setConnStatus(status)
        if (id) setSocketId(id)
      })
      socketRef.current = s
      const room = `blueprints.${author}.${name}`

      s.on('connect', () => {
        s.emit('join-room', room)
      })

      s.on('blueprint-update', (upd) => {
        onPointsReceived(upd.points)
      })

      s.on('blueprint-deleted', (data) => {
        onBlueprintDeleted?.(data)
      })

      s.on('disconnect', () => {
        setConnStatus('disconnected')
        setSocketId(null)
      })
    } else if (tech === 'stomp') {
      const brokerURL = STOMP_BASE.replace(/^http/, 'ws') + STOMP_PATH
      const drawTopic = `/topic/blueprints.${author}.${name}`
      const deleteTopic = `/topic/blueprint-deleted.${author}.${name}`
      const c = createStompClient(brokerURL, (status) => {
        setConnStatus(status)
      })
      stompRef.current = c
      c.onConnect = () => {
        setConnStatus('connected')
        c.subscribe(drawTopic, (message) => {
          const upd = JSON.parse(message.body)
          onPointsReceived(upd.points)
        })
        c.subscribe(deleteTopic, (message) => {
          const data = JSON.parse(message.body)
          onBlueprintDeleted?.(data)
        })
      }
      c.activate()
    }

    return () => {
      socketRef.current?.disconnect?.()
      stompRef.current?.deactivate?.()
    }
  }, [tech, author, name])

  function sendPoint(point) {
    if (tech === 'socketio' && socketRef.current?.connected) {
      const room = `blueprints.${author}.${name}`
      socketRef.current.emit('draw-event', { room, author, name, point })
    } else if (tech === 'stomp' && stompRef.current?.connected) {
      stompRef.current.publish({
        destination: '/app/draw',
        body: JSON.stringify({ author, name, point }),
      })
    }
  }

  return { connStatus, socketId, sendPoint }
}
