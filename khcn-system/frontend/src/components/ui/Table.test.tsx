import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Table } from './Table'

interface Row {
  id: number
  name: string
}
const rows: Row[] = [
  { id: 1, name: 'Alpha' },
  { id: 2, name: 'Beta' },
]
const columns = [{ key: 'name', header: 'Tên', render: (r: Row) => r.name }]

describe('Table', () => {
  it('renders rows, handles row click, and shows pagination range', () => {
    const onRowClick = vi.fn()
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
        page={1}
        pageSize={20}
        totalCount={2}
        onPageChange={vi.fn()}
      />,
    )
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText(/1–2 trong tổng số 2/)).toBeInTheDocument()
    fireEvent.click(screen.getByText('Beta'))
    expect(onRowClick).toHaveBeenCalledWith(rows[1])
  })

  it('shows the empty state when rows is empty', () => {
    render(
      <Table
        columns={columns}
        rows={[]}
        rowKey={(r: Row) => r.id}
        page={1}
        pageSize={20}
        totalCount={0}
        onPageChange={vi.fn()}
        empty={<div>Không có dữ liệu</div>}
      />,
    )
    expect(screen.getByText('Không có dữ liệu')).toBeInTheDocument()
  })
})
