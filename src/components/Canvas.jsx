import { useEffect, useRef, useCallback } from 'react'

export default function Canvas({ points, onCanvasClick }) {
  const canvasRef = useRef(null)

  const drawAll = useCallback((pts) => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, 600, 400)
    if (!pts || pts.length === 0) return

    ctx.strokeStyle = '#1565c0'
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.fillStyle = '#1565c0'

    ctx.beginPath()
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y)
    })
    ctx.stroke()

    pts.forEach(p => {
      ctx.beginPath()
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2)
      ctx.fill()
    })
  }, [])

  useEffect(() => { drawAll(points) }, [points, drawAll])

  function handleClick(e) {
    const rect = e.target.getBoundingClientRect()
    const point = { x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) }
    onCanvasClick(point)
  }

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={400}
      style={{ border: '1px solid #ddd', borderRadius: 12, cursor: 'crosshair' }}
      onClick={handleClick}
    />
  )
}
