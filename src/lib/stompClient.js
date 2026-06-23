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
  return client
}
