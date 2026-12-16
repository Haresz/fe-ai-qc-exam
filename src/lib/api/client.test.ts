import { describe, expect, it } from 'vitest'
import { copy } from '@/copy/id'
import { ApiError, messageForError } from './client'

describe('messageForError', () => {
  it('maps known API codes to Indonesian messages', () => {
    const err = new ApiError('scoring_total_mismatch', 400, 'bad')
    expect(messageForError(err)).toBe(copy.errors.scoring_total_mismatch)
  })

  it('falls back to generic for unknown codes', () => {
    const err = new ApiError('something_else', 500, 'bad')
    expect(messageForError(err)).toBe(copy.errors.generic)
  })

  it('maps network failures', () => {
    expect(messageForError(new Error('NETWORK_ERROR'))).toBe(copy.errors.network)
  })
})
