import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders children and fires onClick', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Lưu</Button>)
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disables and blocks click while loading', () => {
    const onClick = vi.fn()
    render(
      <Button onClick={onClick} loading>
        Lưu
      </Button>,
    )
    const btn = screen.getByRole('button')
    expect(btn).toBeDisabled()
    fireEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })
})
