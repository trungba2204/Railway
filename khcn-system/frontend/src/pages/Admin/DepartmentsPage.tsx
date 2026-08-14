import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Building2, AlertCircle } from 'lucide-react'
import { phongBanService, getErrorMessage } from '@/services/api'
import type { PhongBanDto } from '@/types/api'
import { PageHeader, EmptyState, ErrorState, LoadingState, Button, Modal } from '@/components/ui'

function buildTree(departments: PhongBanDto[]): (PhongBanDto & { depth: number })[] {
  const byParent = new Map<number | null, PhongBanDto[]>()
  for (const d of departments) {
    const key = d.parentPhongBanId
    byParent.set(key, [...(byParent.get(key) ?? []), d])
  }

  const result: (PhongBanDto & { depth: number })[] = []
  const visit = (parentId: number | null, depth: number) => {
    for (const d of byParent.get(parentId) ?? []) {
      result.push({ ...d, depth })
      visit(d.id, depth + 1)
    }
  }
  visit(null, 0)
  return result
}

export function DepartmentsPage() {
  const queryClient = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ maPhongBan: '', tenPhongBan: '', parentPhongBanId: '' })

  const { data: departments, isLoading, isError } = useQuery({
    queryKey: ['phong-ban'],
    queryFn: () => phongBanService.getAll(),
    select: (res) => res.data,
  })

  const createMutation = useMutation({
    mutationFn: () =>
      phongBanService.create({
        maPhongBan: form.maPhongBan,
        tenPhongBan: form.tenPhongBan,
        parentPhongBanId: form.parentPhongBanId ? Number(form.parentPhongBanId) : undefined,
      }),
    onSuccess: () => {
      setShowCreate(false)
      setForm({ maPhongBan: '', tenPhongBan: '', parentPhongBanId: '' })
      setError('')
      queryClient.invalidateQueries({ queryKey: ['phong-ban'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể tạo phòng ban')),
  })

  const handleCreate = () => {
    setError('')
    if (!form.maPhongBan || !form.tenPhongBan) {
      setError('Vui lòng điền mã và tên phòng ban')
      return
    }
    createMutation.mutate()
  }

  const tree = departments ? buildTree(departments) : []

  return (
    <div>
      <PageHeader
        title="Phòng ban"
        description="Cơ cấu tổ chức phòng ban của đơn vị"
        action={
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={15} />
            Tạo phòng ban
          </Button>
        }
      />

      {isError ? (
        <ErrorState />
      ) : isLoading ? (
        <LoadingState />
      ) : tree.length === 0 ? (
        <EmptyState icon={Building2} title="Chưa có phòng ban nào" />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-label text-text-muted">Tên phòng ban</th>
                <th className="px-5 py-3 text-label text-text-muted">Mã</th>
              </tr>
            </thead>
            <tbody>
              {tree.map((d) => (
                <tr key={d.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3 text-body text-text-primary" style={{ paddingLeft: `${20 + d.depth * 24}px` }}>
                    {d.depth > 0 && <span className="mr-1.5 text-text-muted">└</span>}
                    {d.tenPhongBan}
                  </td>
                  <td className="px-5 py-3 text-body-sm text-text-secondary">{d.maPhongBan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Tạo phòng ban mới"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreate(false)}>
              Hủy
            </Button>
            <Button loading={createMutation.isPending} onClick={handleCreate}>
              Tạo phòng ban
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
            <label className="label">Mã phòng ban</label>
            <input type="text" value={form.maPhongBan} onChange={(e) => setForm({ ...form, maPhongBan: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Tên phòng ban</label>
            <input type="text" value={form.tenPhongBan} onChange={(e) => setForm({ ...form, tenPhongBan: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Phòng ban cha (tùy chọn)</label>
            <select
              value={form.parentPhongBanId}
              onChange={(e) => setForm({ ...form, parentPhongBanId: e.target.value })}
              className="input"
            >
              <option value="">-- Không có --</option>
              {departments?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.tenPhongBan}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  )
}
