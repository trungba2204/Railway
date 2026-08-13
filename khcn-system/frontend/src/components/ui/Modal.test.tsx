import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Modal } from './Modal'

describe('Modal', () => {
  it('renders content only when open and calls onClose', () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Modal open={false} onClose={onClose} title="Xác nhận">
        Nội dung
      </Modal>,
    )
    expect(screen.queryByText('Nội dung')).not.toBeInTheDocument()

    rerender(
      <Modal open onClose={onClose} title="Xác nhận">
        Nội dung
      </Modal>,
    )
    expect(screen.getByText('Nội dung')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /đóng/i }))
    expect(onClose).toHaveBeenCalled()
  })
})
