import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Plus, FileText } from 'lucide-react'
import { vanBanService } from '@/services/api'
import type { VanBanListDto } from '@/types/api'
import { PageHeader, StatusBadge, EmptyState, ErrorState, Table, Button } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  NHAP: { label: 'Nháp', tone: 'neutral' },
  CHO_DUYET: { label: 'Chờ duyệt', tone: 'warning' },
  DA_DUYET: { label: 'Đã duyệt', tone: 'success' },
  TU_CHOI: { label: 'Bị từ chối', tone: 'danger' },
}

export function DocumentsListPage() {
  const navigate = useNavigate()
  const [nam, setNam] = useState<number>(new Date().getFullYear())

  const { data: documents, isLoading, isError } = useQuery({
    queryKey: ['van-ban', nam],
    queryFn: () => vanBanService.getAll(nam),
    select: (res) => res.data,
  })

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Văn bản"
        description="Quản lý văn bản, quyết định, công văn của đơn vị"
        action={
          <Button onClick={() => navigate('/van-ban/tao-moi')}>
            <Plus size={15} />
            Tạo văn bản
          </Button>
        }
      />

      <div className="card mb-4 p-4">
        <div className="max-w-xs">
          <label className="label">Năm ban hành</label>
          <input type="number" value={nam} onChange={(e) => setNam(parseInt(e.target.value, 10))} className="input" />
        </div>
      </div>

      {isError ? (
        <ErrorState />
      ) : (
        <Table
          columns={[
            { key: 'soHieu', header: 'Số hiệu', render: (v: VanBanListDto) => v.soHieuVanBan },
            { key: 'trichYeu', header: 'Trích yếu', render: (v: VanBanListDto) => v.trichYeuVanBan },
            { key: 'nguoiKy', header: 'Người ký', render: (v: VanBanListDto) => v.nguoiKy },
            {
              key: 'ngayBanHanh',
              header: 'Ngày ban hành',
              render: (v: VanBanListDto) => new Date(v.ngayBanHanh).toLocaleDateString('vi-VN'),
            },
            {
              key: 'status',
              header: 'Trạng thái',
              render: (v: VanBanListDto) => {
                const meta = statusMeta[v.trangThai] ?? { label: v.trangThai, tone: 'neutral' as BadgeTone }
                return <StatusBadge label={meta.label} tone={meta.tone} />
              },
            },
          ]}
          rows={documents ?? []}
          rowKey={(v) => v.id}
          onRowClick={(v) => navigate(`/van-ban/${v.id}`)}
          page={1}
          pageSize={Math.max(documents?.length ?? 1, 1)}
          totalCount={documents?.length ?? 0}
          onPageChange={() => {}}
          loading={isLoading}
          empty={
            <EmptyState
              icon={FileText}
              title="Chưa có văn bản nào"
              description="Không tìm thấy văn bản phù hợp với năm đã chọn."
              action={
                <Button size="sm" onClick={() => navigate('/van-ban/tao-moi')}>
                  <Plus size={14} />
                  Tạo văn bản mới
                </Button>
              }
            />
          }
        />
      )}
    </div>
  )
}
