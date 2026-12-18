import { copy } from '@/copy/id'

export type PreparedImage = {
  file: File
  originalName: string
}

const MAX_LONG_EDGE = 2000
const JPEG_QUALITY = 0.85
const MAX_BYTES = 4 * 1024 * 1024

export function isSupportedImage(file: File): boolean {
  return ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('IMAGE_LOAD_FAILED'))
    }
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('IMAGE_COMPRESS_FAILED'))
        return
      }
      resolve(blob)
    }, 'image/jpeg', quality)
  })
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!isSupportedImage(file)) {
    throw new Error('UNSUPPORTED_IMAGE')
  }

  const img = await loadImage(file)
  const scale = Math.min(1, MAX_LONG_EDGE / Math.max(img.width, img.height))
  const width = Math.max(1, Math.round(img.width * scale))
  const height = Math.max(1, Math.round(img.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('IMAGE_COMPRESS_FAILED')
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0, width, height)

  let quality = JPEG_QUALITY
  let blob = await canvasToBlob(canvas, quality)
  while (blob.size > MAX_BYTES && quality > 0.5) {
    quality -= 0.1
    blob = await canvasToBlob(canvas, quality)
  }

  if (blob.size > MAX_BYTES) {
    throw new Error('IMAGE_TOO_LARGE')
  }

  const name = file.name.replace(/\.[^.]+$/, '') || copy.upload.defaultFileName
  const prepared = new File([blob], `${name}.jpg`, { type: 'image/jpeg' })
  return { file: prepared, originalName: file.name }
}
