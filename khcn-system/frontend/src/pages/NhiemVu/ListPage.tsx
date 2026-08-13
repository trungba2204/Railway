import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { nhiemVuService } from '@/services/api'
import type { NhiemVuListDto } from '@/types/api'
import { useState } from 'react'
import { PageHeader, StatusBadge, EmptyState, ErrorState, Table, Button } from '@/components/ui'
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
          <Button onClick={() => navigate('/nhiem-vu/create')}>
            <Plus size={15} />
            Tạo nhiệm vụ
          </Button>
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

      {isError ? (
        <ErrorState />
      ) : (
        <Table
          columns={[
            { key: 'ma', header: 'Mã nhiệm vụ', render: (nv: NhiemVuListDto) => nv.maNhiemVu || '—' },
            { key: 'ten', header: 'Tên nhiệm vụ', render: (nv: NhiemVuListDto) => nv.tenNhiemVu },
            { key: 'nam', header: 'Năm', render: (nv: NhiemVuListDto) => nv.namKeHoach },
            {
              key: 'status',
              header: 'Trạng thái',
              render: (nv: NhiemVuListDto) => {
                const meta = statusMeta[nv.trangThai] ?? { label: nv.trangThai, tone: 'neutral' as BadgeTone }
                return <StatusBadge label={meta.label} tone={meta.tone} />
              },
            },
          ]}
          rows={nhiemVus ?? []}
          rowKey={(nv) => nv.id}
          onRowClick={(nv) => navigate(`/nhiem-vu/${nv.id}`)}
          page={1}
          pageSize={Math.max(nhiemVus?.length ?? 1, 1)}
          totalCount={nhiemVus?.length ?? 0}
          onPageChange={() => {}}
          loading={isLoading}
          empty={
            <EmptyState
              title="Chưa có nhiệm vụ nào"
              description="Không tìm thấy nhiệm vụ phù hợp với bộ lọc hiện tại. Hãy thử thay đổi năm hoặc trạng thái."
              action={
                <Button size="sm" onClick={() => navigate('/nhiem-vu/create')}>
                  <Plus size={14} />
                  Tạo nhiệm vụ mới
                </Button>
              }
            />
          }
        />
      )}
    </div>
  )
}
