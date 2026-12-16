import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { PlayerColor } from '../game/players.ts'
import { CornerDots } from './CornerDots.tsx'

/** Pixels on each side of the saved PNG, whatever the size of the pad on screen. */
const SIZE = 512
const PEN_WIDTH = 42

interface Point {
  x: number
  y: number
}

interface InitialPadProps {
  label: string
  /** PNG data URL, or '' while nothing is drawn. */
  drawing: string
  color: PlayerColor
  onChange: (drawing: string) => void
}

export function InitialPad({ label, drawing, color, onChange }: InitialPadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stroke = useRef<{ pointer: number; last: Point; middle: Point } | null>(null)
  const [savedDrawing] = useState(drawing)
  const [drawingNow, setDrawingNow] = useState(false)

  // Bring back the saved drawing when the screen opens, in the player's current color.
  useEffect(() => {
    if (!savedDrawing) return
    const image = new Image()
    let cancelled = false
    image.onload = () => {
      const canvas = canvasRef.current
      const pen = canvas?.getContext('2d')
      if (cancelled || !canvas || !pen) return
      pen.clearRect(0, 0, SIZE, SIZE)
      pen.drawImage(image, 0, 0, SIZE, SIZE)
      tint(pen, canvas.dataset.ink ?? '')
    }
    image.src = savedDrawing
    return () => {
      cancelled = true
    }
  }, [savedDrawing])

  useEffect(() => {
    const pen = canvasRef.current?.getContext('2d')
    if (pen) tint(pen, color.ink)
  }, [color.ink])

  const pointAt = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const area = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - area.left) / area.width) * SIZE,
      y: ((event.clientY - area.top) / area.height) * SIZE,
    }
  }

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const pen = event.currentTarget.getContext('2d')
    if (!pen || stroke.current || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = pointAt(event)
    pen.lineWidth = PEN_WIDTH
    pen.lineCap = 'round'
    pen.lineJoin = 'round'
    pen.strokeStyle = color.ink
    // A zero-length line leaves a round dot, so a single tap also draws.
    line(pen, point, point, point)
    stroke.current = { pointer: event.pointerId, last: point, middle: point }
    setDrawingNow(true)
  }

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const pen = event.currentTarget.getContext('2d')
    const current = stroke.current
    if (!pen || current?.pointer !== event.pointerId) return
    const point = pointAt(event)
    // Curving between midpoints keeps fast strokes smooth.
    const middle = { x: (current.last.x + point.x) / 2, y: (current.last.y + point.y) / 2 }
    line(pen, current.middle, current.last, middle)
    stroke.current = { ...current, last: point, middle }
  }

  const end = (event: PointerEvent<HTMLCanvasElement>) => {
    const pen = event.currentTarget.getContext('2d')
    const current = stroke.current
    if (!pen || current?.pointer !== event.pointerId) return
    line(pen, current.middle, current.last, current.last)
    stroke.current = null
    setDrawingNow(false)
    onChange(event.currentTarget.toDataURL('image/png'))
  }

  const clear = () => {
    canvasRef.current?.getContext('2d')?.clearRect(0, 0, SIZE, SIZE)
    onChange('')
  }

  return (
    <div className="initial-box initial-pad">
      {!drawing && !drawingNow && (
        <svg className="initial-hint" aria-hidden="true" viewBox="0 0 24 24">
          <path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5z M14.5 6l3.5 3.5" />
        </svg>
      )}
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        role="img"
        aria-label={label}
        data-ink={color.ink}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      />
      <CornerDots />
      {drawing && (
        <button type="button" className="initial-clear" aria-label="Apagar o desenho" onClick={clear}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5" />
          </svg>
        </button>
      )}
    </div>
  )
}

function line(pen: CanvasRenderingContext2D, from: Point, control: Point, to: Point) {
  pen.beginPath()
  pen.moveTo(from.x, from.y)
  pen.quadraticCurveTo(control.x, control.y, to.x, to.y)
  pen.stroke()
}

/** Repaints everything already drawn, keeping its shape. */
function tint(pen: CanvasRenderingContext2D, color: string) {
  pen.save()
  pen.globalCompositeOperation = 'source-in'
  pen.fillStyle = color
  pen.fillRect(0, 0, SIZE, SIZE)
  pen.restore()
}
