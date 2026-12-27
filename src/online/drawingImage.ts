import { pack, SIDE, unpack } from './packedDrawing.ts'

/** The size drawings have on the shared tablet too (see InitialPad). */
const SIZE = 512
/** How much the soft edges of an enlarged drawing are sharpened. */
const SHARPEN = 5

function canvasOf(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const pen = canvas.getContext('2d', { willReadFrequently: true })!
  pen.imageSmoothingQuality = 'high'
  return { canvas, pen }
}

/** From the saved PNG to what is sent to the room. */
export async function packDrawing(png: string): Promise<string> {
  const image = new Image()
  image.src = png
  await image.decode()
  const { pen } = canvasOf(SIDE)
  pen.drawImage(image, 0, 0, SIDE, SIDE)
  const { data } = pen.getImageData(0, 0, SIDE, SIDE)
  return pack(data.filter((_, i) => i % 4 === 3))
}

/** Back to a PNG data URL, smooth at full size. Only its shape matters: Initial colors it. */
export function unpackDrawing(packed: string): string {
  if (!packed) return ''
  const small = canvasOf(SIDE)
  const cells = small.pen.createImageData(SIDE, SIDE)
  unpack(packed).forEach((alpha, i) => (cells.data[i * 4 + 3] = alpha))
  small.pen.putImageData(cells, 0, 0)

  const { canvas, pen } = canvasOf(SIZE)
  pen.drawImage(small.canvas, 0, 0, SIZE, SIZE)
  const full = pen.getImageData(0, 0, SIZE, SIZE)
  for (let i = 3; i < full.data.length; i += 4) {
    full.data[i] = (full.data[i]! - 127.5) * SHARPEN + 127.5
  }
  pen.putImageData(full, 0, 0)
  return canvas.toDataURL('image/png')
}
