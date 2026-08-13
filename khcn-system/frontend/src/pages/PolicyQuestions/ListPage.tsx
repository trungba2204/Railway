import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Plus, MessageCircleQuestion, AlertCircle } from 'lucide-react'
import { cauHoiChinhSachService, getErrorMessage } from '@/services/api'
import type { CauHoiListDto } from '@/types/api'
import { PageHeader, StatusBadge, EmptyState, ErrorState, Table, Button, Modal } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  MO: { label: 'Chờ trả lời', tone: 'warning' },
  DA_TRA_LOI: { label: 'Đã trả lời', tone: 'success' },
}

export function PolicyQuestionsListPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<string>('')
  const [showAsk, setShowAsk] = useState(false)
  const [tieuDe, setTieuDe] = useState('')
  const [noiDung, setNoiDung] = useState('')
  const [error, setError] = useState('')
  const queryClient = useQueryClient()

  const { data: questions, isLoading, isError } = useQuery({
    queryKey: ['cau-hoi-chinh-sach', status],
    queryFn: () => cauHoiChinhSachService.getAll(status || undefined),
    select: (res) => res.data,
  })

  const askMutation = useMutation({
    mutationFn: () => cauHoiChinhSachService.create({ tieuDe, noiDung }),
    onSuccess: () => {
      setShowAsk(false)
      setTieuDe('')
      setNoiDung('')
      setError('')
      queryClient.invalidateQueries({ queryKey: ['cau-hoi-chinh-sach'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể gửi câu hỏi')),
  })

  const handleAsk = () => {
    setError('')
    if (!tieuDe || !noiDung) {
      setError('Vui lòng điền tiêu đề và nội dung câu hỏi')
      return
    }
    askMutation.mutate()
  }

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <PageHeader
        title="Hỏi đáp chính sách"
        description="Đặt câu hỏi về chính sách, quy định của đơn vị"
        action={
          <Button onClick={() => setShowAsk(true)}>
            <Plus size={15} />
            Đặt câu hỏi
          </Button>
        }
      />

      <div className="mb-4 flex gap-2">
        {[
          { value: '', label: 'Tất cả' },
          { value: 'MO', label: 'Chờ trả lời' },
          { value: 'DA_TRA_LOI', label: 'Đã trả lời' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatus(tab.value)}
            className={`rounded px-3 py-1.5 text-body-sm font-medium transition-colors ${
              status === tab.value ? 'bg-primary text-white' : 'border border-border text-text-secondary hover:bg-background'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isError ? (
        <ErrorState />
      ) : (
        <Table
          columns={[
            { key: 'tieuDe', header: 'Câu hỏi', render: (q: CauHoiListDto) => q.tieuDe },
            { key: 'nguoiHoi', header: 'Người hỏi', render: (q: CauHoiListDto) => q.nguoiHoiHoTen || '—' },
            { key: 'soCauTraLoi', header: 'Trả lời', render: (q: CauHoiListDto) => q.soCauTraLoi },
            {
              key: 'status',
              header: 'Trạng thái',
              render: (q: CauHoiListDto) => {
                const meta = statusMeta[q.trangThai] ?? { label: q.trangThai, tone: 'neutral' as BadgeTone }
                return <StatusBadge label={meta.label} tone={meta.tone} />
              },
            },
          ]}
          rows={questions ?? []}
          rowKey={(q) => q.id}
          onRowClick={(q) => navigate(`/hoi-dap-chinh-sach/${q.id}`)}
          page={1}
          pageSize={Math.max(questions?.length ?? 1, 1)}
          totalCount={questions?.length ?? 0}
          onPageChange={() => {}}
          loading={isLoading}
          empty={
            <EmptyState
              icon={MessageCircleQuestion}
              title="Chưa có câu hỏi nào"
              description="Hãy là người đầu tiên đặt câu hỏi."
              action={
                <Button size="sm" onClick={() => setShowAsk(true)}>
                  <Plus size={14} />
                  Đặt câu hỏi
                </Button>
              }
            />
          }
        />
      )}

      <Modal
        open={showAsk}
        onClose={() => setShowAsk(false)}
        title="Đặt câu hỏi mới"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAsk(false)}>
              Hủy
            </Button>
            <Button loading={askMutation.isPending} onClick={handleAsk}>
              Gửi câu hỏi
            </Button>
          </>
        }
      >
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}
        <div className="space-y-4">
          <div>
            <label className="label">Tiêu đề</label>
            <input type="text" value={tieuDe} onChange={(e) => setTieuDe(e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Nội dung câu hỏi</label>
            <textarea value={noiDung} onChange={(e) => setNoiDung(e.target.value)} className="input" rows={4} />
          </div>
        </div>
      </Modal>
    </div>
  )
}
