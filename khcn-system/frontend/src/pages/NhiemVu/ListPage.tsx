import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, ChevronRight } from 'lucide-react'
import { nhiemVuService } from '@/services/api'
import type { NhiemVuListDto } from '@/types/api'
import { useState } from 'react'
import { PageHeader, StatusBadge, EmptyState, LoadingState, ErrorState } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DE_XUAT: { label: 'Đề xuất', tone: 'neutral' },
  DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
  DA_NGHIEM_THU_TCT: { label: 'Đã nghiệm thu', tone: 'success' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
  KHONG_HOAN_THANH_CHU_QUAN: { label: 'Không hoàn thành (chủ quan)', tone: 'danger' },
  KHONG_HOAN_THANH_KHACH_QUAN: { label: 'Không hoàn thành (khách quan)', tone: 'warning' },
  HUY: { label: 'Hủy', tone: 'danger' },
}

export function NhiemVuListPage() {
  const navigate = useNavigate()
  const [year, setYear] = useState<number>(new Date().getFullYear())
  const [status, setStatus] = useState('')

  const { data: nhiemVus, isLoading, isError } = useQuery({
    queryKey: ['nhiem-vu', year, status],
    queryFn: () => nhiemVuService.getAll(year, status || undefined),
    select: (res) => res.data as NhiemVuListDto[],
  })

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Nhiệm vụ khoa học & công nghệ"
        description="Danh sách nhiệm vụ KHCN theo năm kế hoạch và trạng thái thực hiện"
        action={
          <button onClick={() => navigate('/nhiem-vu/create')} className="btn-primary btn-md">
            <Plus size={15} />
            Tạo nhiệm vụ
          </button>
        }
      />

      <div className="card mb-4 p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Năm kế hoạch</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value, 10))}
              className="input"
            />
          </div>
          <div>
            <label className="label">Trạng thái</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="input">
              <option value="">Tất cả trạng thái</option>
              <option value="DE_XUAT">Đề xuất</option>
              <option value="DANG_THUC_HIEN">Đang thực hiện</option>
              <option value="HOAN_THANH">Hoàn thành</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState />
        ) : !nhiemVus || nhiemVus.length === 0 ? (
          <EmptyState
            title="Chưa có nhiệm vụ nào"
            description="Không tìm thấy nhiệm vụ phù hợp với bộ lọc hiện tại. Hãy thử thay đổi năm hoặc trạng thái."
            action={
              <button onClick={() => navigate('/nhiem-vu/create')} className="btn-primary btn-sm">
                <Plus size={14} />
                Tạo nhiệm vụ mới
              </button>
            }
          />
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-label text-text-muted">Mã nhiệm vụ</th>
                <th className="px-5 py-3 text-label text-text-muted">Tên nhiệm vụ</th>
                <th className="px-5 py-3 text-label text-text-muted">Năm</th>
                <th className="px-5 py-3 text-label text-text-muted">Trạng thái</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {nhiemVus.map((nv) => {
                const meta = statusMeta[nv.trangThai] ?? { label: nv.trangThai, tone: 'neutral' as BadgeTone }
                return (
                  <tr
                    key={nv.id}
                    onClick={() => navigate(`/nhiem-vu/${nv.id}`)}
                    className="cursor-pointer border-b border-border last:border-0 hover:bg-background"
                  >
                    <td className="px-5 py-3.5 text-body-sm text-text-secondary">
                      {nv.maNhiemVu || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-body text-text-primary">{nv.tenNhiemVu}</td>
                    <td className="px-5 py-3.5 text-body-sm text-text-secondary">{nv.namKeHoach}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <ChevronRight size={16} className="inline text-text-muted" />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
