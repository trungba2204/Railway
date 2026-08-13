import { ReactNode } from 'react'
import { Pagination } from './Pagination'
import { LoadingState } from './LoadingState'

interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  align?: 'left' | 'right'
}

interface TableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  onRowClick?: (row: T) => void
  page: number
  pageSize: number
  totalCount: number
  onPageChange: (page: number) => void
  loading?: boolean
  empty?: ReactNode
}

export function Table<T>({
  columns, rows, rowKey, onRowClick, page, pageSize, totalCount, onPageChange, loading = false, empty,
}: TableProps<T>) {
  if (loading) return <LoadingState />
  if (rows.length === 0) {
    return <>{empty ?? <div className="p-8 text-center text-body-sm text-text-muted">Không có dữ liệu</div>}</>
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-3 text-label text-text-muted ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-border last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-background' : ''}`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-5 py-3.5 text-body-sm text-text-secondary ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} pageSize={pageSize} totalCount={totalCount} onPageChange={onPageChange} />
    </div>
  )
}
