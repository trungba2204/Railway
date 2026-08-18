import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { nhiemVuService } from '@/services/api'
import type { NhiemVuDto } from '@/types/api'
import { LoadingState, ErrorState, StatusBadge, SectionCard, Field, FieldGrid } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

// Same status label/tone mapping as the internal list page and the public
// list page — DE_XUAT intentionally omitted (anonymous callers never
// receive a DE_XUAT task; the API 404s the detail endpoint for those ids).
const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
  DA_NGHIEM_THU_TCT: { label: 'Đã nghiệm thu', tone: 'success' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
  KHONG_HOAN_THANH_CHU_QUAN: { label: 'Không hoàn thành (chủ quan)', tone: 'danger' },
  KHONG_HOAN_THANH_KHACH_QUAN: { label: 'Không hoàn thành (khách quan)', tone: 'warning' },
  HUY: { label: 'Hủy', tone: 'danger' },
}

function formatDate(value?: string | null): string {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('vi-VN')
}

export function TasksDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: nv, isLoading, error } = useQuery<NhiemVuDto>({
    queryKey: ['public-nhiem-vu-detail', id],
    queryFn: async () => (await nhiemVuService.getById(Number(id))).data,
  })

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )

  if (error || !nv)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không tìm thấy nhiệm vụ hoặc nhiệm vụ chưa được công bố." />
        <Link to="/khoa-hoc-cong-nghe" className="mt-4 inline-block text-body-sm font-medium text-secondary hover:underline">
          ← Quay lại danh sách nhiệm vụ
        </Link>
      </div>
    )

  const meta = statusMeta[nv.trangThai] ?? { label: nv.trangThai, tone: 'neutral' as BadgeTone }

  return (
    <div className="mx-auto max-w-3xl animate-fade-up px-8 py-8">
      <Link
        to="/khoa-hoc-cong-nghe"
        className="mb-4 inline-block text-body-sm font-medium text-secondary transition-transform duration-150 hover:-translate-y-px hover:underline active:translate-y-0"
      >
        ← Danh sách nhiệm vụ
      </Link>

      <div className="flex items-center gap-2">
        <span className="text-caption font-medium uppercase tracking-wide text-text-muted">
          {nv.maNhiemVu || '—'}
        </span>
        <StatusBadge label={meta.label} tone={meta.tone} />
      </div>
      <h1 className="mt-2 text-display text-text-primary">{nv.tenNhiemVu}</h1>

      <div className="mt-6 space-y-5">
        <SectionCard title="Thông tin chung">
          <FieldGrid>
            <Field label="Năm kế hoạch">{nv.namKeHoach}</Field>
            <Field label="Chủ nhiệm">{nv.chuNhiemHoTen ?? '—'}</Field>
            <Field label="Đơn vị chủ trì">{nv.donViChuTriTen ?? '—'}</Field>
            <Field label="Lĩnh vực">{nv.linhVucTen ?? '—'}</Field>
            <Field label="Ngày bắt đầu">{formatDate(nv.ngayBatDau)}</Field>
            <Field label="Ngày kết thúc">{formatDate(nv.ngayKetThuc)}</Field>
          </FieldGrid>
        </SectionCard>

        {(nv.mucTieu || nv.noiDungChinh) && (
          <SectionCard title="Nội dung">
            <FieldGrid>
              {nv.mucTieu && (
                <Field label="Mục tiêu" span={2}>
                  {nv.mucTieu}
                </Field>
              )}
              {nv.noiDungChinh && (
                <Field label="Nội dung chính" span={2}>
                  {nv.noiDungChinh}
                </Field>
              )}
            </FieldGrid>
          </SectionCard>
        )}
      </div>
    </div>
  )
}
