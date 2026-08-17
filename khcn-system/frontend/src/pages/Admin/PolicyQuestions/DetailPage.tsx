import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { cauHoiChinhSachService, getErrorMessage } from '@/services/api'
import type { CauHoiDto } from '@/types/api'
import { BackLink, PageHeader, StatusBadge, LoadingState, ErrorState, SectionCard, Button } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  MO: { label: 'Chờ trả lời', tone: 'warning' },
  DA_TRA_LOI: { label: 'Đã trả lời', tone: 'success' },
}

export function AdminPolicyQuestionsDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')

  const { data: question, isLoading, error: loadError } = useQuery<CauHoiDto>({
    queryKey: ['cau-hoi-chinh-sach', id],
    queryFn: async () => (await cauHoiChinhSachService.getById(Number(id))).data,
  })

  const answerMutation = useMutation({
    mutationFn: () => cauHoiChinhSachService.addAnswer(Number(id), answer),
    onSuccess: () => {
      setAnswer('')
      setError('')
      queryClient.invalidateQueries({ queryKey: ['cau-hoi-chinh-sach', id] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể gửi câu trả lời')),
  })

  const handleAnswer = () => {
    setError('')
    if (!answer.trim()) {
      setError('Vui lòng nhập nội dung trả lời')
      return
    }
    answerMutation.mutate()
  }

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )
  if (loadError || !question)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không thể tải câu hỏi." />
      </div>
    )

  const meta = statusMeta[question.trangThai] ?? { label: question.trangThai, tone: 'neutral' as BadgeTone }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <BackLink to="/quan-tri/hoi-dap-chinh-sach" label="Danh sách câu hỏi" />
      <PageHeader
        title={question.tieuDe}
        description={`Người hỏi: ${question.nguoiHoiHoTen ?? '—'} · ${new Date(question.createdAt).toLocaleDateString('vi-VN')}`}
        action={<StatusBadge label={meta.label} tone={meta.tone} />}
      />

      <div className="space-y-5">
        <SectionCard title="Nội dung câu hỏi">
          <p className="whitespace-pre-line text-body text-text-primary">{question.noiDung}</p>
        </SectionCard>

        <SectionCard title={`Câu trả lời (${question.cauTraLoi.length})`}>
          {question.cauTraLoi.length === 0 ? (
            <p className="text-body-sm text-text-muted">Chưa có câu trả lời nào.</p>
          ) : (
            <div className="space-y-4">
              {question.cauTraLoi.map((a) => (
                <div key={a.id} className="rounded border border-border p-4">
                  <p className="whitespace-pre-line text-body text-text-primary">{a.noiDung}</p>
                  <p className="mt-2 text-caption text-text-muted">
                    {a.nguoiTraLoiHoTen ?? '—'} · {new Date(a.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-5 border-t border-border pt-5">
            <label className="label">Trả lời câu hỏi này</label>
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} className="input mb-3" rows={3} />
            <Button size="sm" loading={answerMutation.isPending} onClick={handleAnswer}>
              Gửi trả lời
            </Button>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
