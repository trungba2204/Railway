import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { baiVietService, getErrorMessage } from '@/services/api'
import { BackLink, PageHeader, SectionCard, Button } from '@/components/ui'

export function AdminNewsCreatePage() {
  const navigate = useNavigate()
  const [tieuDe, setTieuDe] = useState('')
  const [danhMucId, setDanhMucId] = useState<number | ''>('')
  const [tomTat, setTomTat] = useState('')
  const [noiDung, setNoiDung] = useState('')
  const [error, setError] = useState('')

  const { data: categories = [] } = useQuery({
    queryKey: ['bai-viet-danh-muc'],
    queryFn: () => baiVietService.getCategories(),
    select: (res) => res.data,
  })

  const mutation = useMutation({
    mutationFn: () =>
      baiVietService.create({
        tieuDe,
        danhMucId: Number(danhMucId),
        tomTat,
        noiDung,
      }),
    onSuccess: (res) => navigate(`/quan-tri/tin-tuc/${res.data.id}`),
    onError: (err) => setError(getErrorMessage(err, 'Lỗi tạo bài viết')),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!tieuDe || !danhMucId || !tomTat || !noiDung) {
      setError('Vui lòng điền đầy đủ thông tin')
      return
    }
    mutation.mutate()
  }

  return (
    <div className="mx-auto max-w-2xl px-8 py-8">
      <BackLink to="/quan-tri/tin-tuc" label="Danh sách tin tức" />
      <PageHeader title="Viết bài mới" description="Soạn bài viết tin tức, gửi duyệt trước khi đăng công khai" />

      <SectionCard>
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">
              Tiêu đề <span className="text-danger">*</span>
            </label>
            <input type="text" value={tieuDe} onChange={(e) => setTieuDe(e.target.value)} className="input" placeholder="Tiêu đề bài viết" />
          </div>

          <div>
            <label className="label">
              Danh mục <span className="text-danger">*</span>
            </label>
            <select value={danhMucId} onChange={(e) => setDanhMucId(e.target.value ? Number(e.target.value) : '')} className="input">
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.ten}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">
              Tóm tắt <span className="text-danger">*</span>
            </label>
            <textarea value={tomTat} onChange={(e) => setTomTat(e.target.value)} className="input" rows={2} placeholder="Tóm tắt ngắn gọn nội dung bài viết" />
          </div>

          <div>
            <label className="label">
              Nội dung <span className="text-danger">*</span>
            </label>
            <textarea value={noiDung} onChange={(e) => setNoiDung(e.target.value)} className="input" rows={8} placeholder="Nội dung bài viết" />
          </div>

          <div className="flex gap-3 border-t border-border pt-5">
            <Button type="submit" loading={mutation.isPending}>
              Lưu nháp
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/quan-tri/tin-tuc')}>
              Hủy
            </Button>
          </div>
        </form>
      </SectionCard>
    </div>
  )
}
