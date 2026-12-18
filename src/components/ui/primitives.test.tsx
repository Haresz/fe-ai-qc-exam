// @vitest-environment jsdom

import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { StatusPill } from '@/components/ui/status-pill'
import { Stepper } from '@/components/ui/stepper'
import { Toast } from '@/components/ui/toast'
import { copy } from '@/copy/id'

afterEach(() => {
  vi.useRealTimers()
})

describe('UI primitives', () => {
  it('keeps button touch targets at least 44px tall', () => {
    render(<Button>{copy.app.save}</Button>)
    expect(screen.getByRole('button', { name: copy.app.save })).toHaveClass('min-h-11')
  })

  it('pairs status text with an icon', () => {
    const { container } = render(<StatusPill label={copy.review.uncertain} tone="warning" />)
    expect(screen.getByText(copy.review.uncertain)).toBeVisible()
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('binds a field label and announces its error', () => {
    render(<FormField name="email" label={copy.auth.email} hint={copy.auth.subtitle} error={copy.form.required} />)
    const input = screen.getByLabelText(copy.auth.email)
    expect(input).toHaveClass('h-12')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(copy.form.required)).toHaveAttribute('aria-live', 'polite')
    expect(input.getAttribute('aria-describedby')).toContain('email-hint')
    expect(input.getAttribute('aria-describedby')).toContain('email-error')
  })

  it('lets teachers revisit completed steps and locks future steps', () => {
    const onSelect = vi.fn()
    render(
      <Stepper
        label={copy.steps.title}
        items={[
          { key: 'answer-key', label: copy.steps.answerKey, state: 'completed', onSelect },
          { key: 'scoring', label: copy.steps.scoring, state: 'active' },
          { key: 'submissions', label: copy.steps.submissions, state: 'locked', hint: copy.steps.lockedSubmissions },
        ]}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: new RegExp(copy.steps.answerKey) }))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: new RegExp(copy.steps.submissions) })).toBeDisabled()
    expect(screen.getByText(copy.steps.lockedSubmissions)).toBeVisible()
  })

  it('dismisses a toast after four seconds', () => {
    vi.useFakeTimers()
    const onDismiss = vi.fn()
    render(<Toast message={copy.review.saved} onDismiss={onDismiss} />)
    act(() => vi.advanceTimersByTime(4000))
    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('supports an undo action on a toast', () => {
    const onAction = vi.fn()
    const onDismiss = vi.fn()
    render(<Toast message={copy.exams.archived} actionLabel={copy.app.undo} onAction={onAction} onDismiss={onDismiss} />)
    fireEvent.click(screen.getByRole('button', { name: copy.app.undo }))
    expect(onAction).toHaveBeenCalledOnce()
    expect(onDismiss).toHaveBeenCalledOnce()
  })
})
