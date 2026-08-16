import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { vanBanService, getErrorMessage } from '@/services/api'
import { BackLink, PageHeader, SectionCard, Button } from '@/components/ui'

export function AdminDocumentsCreatePage() {
  const navigate = useNavigate()
  const [nam, setNam] = useState<number>(new Date().getFullYear())
  const [soHieuVanBan, setSoHieuVanBan] = useState('')
  const [trichYeuVanBan, setTrichYeuVanBan] = useState('')
  const [nguoiKy, setNguoiKy] = useState('')
  const [ngayBanHanh, setNgayBanHanh] = useState('')
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      vanBanService.create({
        nam,
        soHieuVanBan,
        trichYeuVanBan,
        nguoiKy,
        ngayBanHanh,
      }),
    onSuccess: (res) => navigate(`/quan-tri/van-ban/${res.data.id}`),
    onError: (err) => setError(getErrorMessage(err, 'Lỗi tạo văn bản')),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!soHieuVanBan || !trichYeuVanBan || !nguoiKy || !ngayBanHanh) {
      setError('Vui lòng điền đầy đủ thông tin')
      return
    }
    mutation.mutate()
  }

  return (
    <div className="mx-auto max-w-2xl px-8 py-8">
      <BackLink to="/quan-tri/van-ban" label="Danh sách văn bản" />
      <PageHeader title="Tạo văn bản mới" description="Nhập thông tin văn bản, đính kèm file sau khi lưu" />

      <SectionCard>
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="label">
                Năm <span className="text-danger">*</span>
              </label>
              <input type="number" value={nam} onChange={(e) => setNam(Number(e.target.value))} className="input" />
            </div>
            <div>
              <label className="label">
                Số hiệu văn bản <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={soHieuVanBan}
                onChange={(e) => setSoHieuVanBan(e.target.value)}
                placeholder="VD: 123/QĐ-ĐS"
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">
              Trích yếu <span className="text-danger">*</span>
            </label>
            <textarea
              value={trichYeuVanBan}
              onChange={(e) => setTrichYeuVanBan(e.target.value)}
              className="input"
              rows={2}
              placeholder="Trích yếu nội dung văn bản"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="label">
                Người ký <span className="text-danger">*</span>
              </label>
              <input type="text" value={nguoiKy} onChange={(e) => setNguoiKy(e.target.value)} className="input" />
            </div>
            <div>
              <label className="label">
                Ngày ban hành <span className="text-danger">*</span>
              </label>
              <input type="date" value={ngayBanHanh} onChange={(e) => setNgayBanHanh(e.target.value)} className="input" />
            </div>
          </div>

          <div className="flex gap-3 border-t border-border pt-5">
            <Button type="submit" loading={mutation.isPending}>
              Lưu văn bản
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/quan-tri/van-ban')}>
              Hủy
            </Button>
          </div>
        </form>
      </SectionCard>
    </div>
  )
}
