import { describe, expect, it } from 'vitest'
import { isSupportedImage } from './image'

describe('image utils', () => {
  it('accepts supported image types', () => {
    expect(isSupportedImage(new File(['x'], 'a.jpg', { type: 'image/jpeg' }))).toBe(true)
    expect(isSupportedImage(new File(['x'], 'a.png', { type: 'image/png' }))).toBe(true)
    expect(isSupportedImage(new File(['x'], 'a.webp', { type: 'image/webp' }))).toBe(true)
  })

  it('rejects unsupported files', () => {
    expect(isSupportedImage(new File(['x'], 'a.pdf', { type: 'application/pdf' }))).toBe(false)
  })
})
