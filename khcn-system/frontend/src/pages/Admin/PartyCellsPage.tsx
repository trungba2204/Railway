import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Landmark, UserPlus, AlertCircle } from 'lucide-react'
import { dangUyService, chiBoService, userService, getErrorMessage } from '@/services/api'
import { PageHeader, EmptyState, LoadingState, Button, Modal, StatusBadge } from '@/components/ui'

const vaiTroLabel: Record<string, string> = {
  BI_THU: 'Bí thư',
  PHO_BI_THU: 'Phó bí thư',
  DANG_VIEN: 'Đảng viên',
}

export function PartyCellsPage() {
  const queryClient = useQueryClient()
  const [selectedChiBoId, setSelectedChiBoId] = useState<number | null>(null)
  const [showCreateDangUy, setShowCreateDangUy] = useState(false)
  const [showCreateChiBo, setShowCreateChiBo] = useState<number | null>(null)
  const [showAddMember, setShowAddMember] = useState(false)
  const [newTen, setNewTen] = useState('')
  const [memberUserId, setMemberUserId] = useState('')
  const [memberVaiTro, setMemberVaiTro] = useState('DANG_VIEN')
  const [error, setError] = useState('')

  const { data: dangUyList = [], isLoading: loadingDangUy } = useQuery({
    queryKey: ['dang-uy'],
    queryFn: () => dangUyService.getAll(),
    select: (res) => res.data,
  })

  const { data: chiBoList = [] } = useQuery({
    queryKey: ['chi-bo'],
    queryFn: () => chiBoService.getAll(),
    select: (res) => res.data,
  })

  const { data: chiBoDetail } = useQuery({
    queryKey: ['chi-bo', selectedChiBoId],
    queryFn: async () => (await chiBoService.getById(selectedChiBoId!)).data,
    enabled: selectedChiBoId != null,
  })

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
    select: (res) => res.data,
    enabled: showAddMember,
  })

  const createDangUyMutation = useMutation({
    mutationFn: () => dangUyService.create(newTen),
    onSuccess: () => {
      setShowCreateDangUy(false)
      setNewTen('')
      queryClient.invalidateQueries({ queryKey: ['dang-uy'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể tạo Đảng ủy')),
  })

  const createChiBoMutation = useMutation({
    mutationFn: () => chiBoService.create(newTen, showCreateChiBo!),
    onSuccess: () => {
      setShowCreateChiBo(null)
      setNewTen('')
      queryClient.invalidateQueries({ queryKey: ['chi-bo'] })
      queryClient.invalidateQueries({ queryKey: ['dang-uy'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể tạo Chi bộ')),
  })

  const addMemberMutation = useMutation({
    mutationFn: () => chiBoService.addMember(selectedChiBoId!, Number(memberUserId), memberVaiTro),
    onSuccess: () => {
      setShowAddMember(false)
      setMemberUserId('')
      setMemberVaiTro('DANG_VIEN')
      setError('')
      queryClient.invalidateQueries({ queryKey: ['chi-bo', selectedChiBoId] })
      queryClient.invalidateQueries({ queryKey: ['chi-bo'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể thêm thành viên')),
  })

  const removeMemberMutation = useMutation({
    mutationFn: (userId: number) => chiBoService.removeMember(selectedChiBoId!, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chi-bo', selectedChiBoId] })
      queryClient.invalidateQueries({ queryKey: ['chi-bo'] })
    },
  })

  return (
    <div>
      <PageHeader
        title="Đảng ủy / Chi bộ"
        description="Cơ cấu tổ chức Đảng của đơn vị"
        action={
          <Button onClick={() => setShowCreateDangUy(true)}>
            <Plus size={15} />
            Tạo Đảng ủy
          </Button>
        }
      />

      {loadingDangUy ? (
        <LoadingState />
      ) : dangUyList.length === 0 ? (
        <EmptyState icon={Landmark} title="Chưa có Đảng ủy nào" />
      ) : (
        <div className="space-y-5">
          {dangUyList.map((du) => (
            <div key={du.id} className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-h3 text-text-primary">{du.ten}</p>
                <Button size="sm" variant="secondary" onClick={() => setShowCreateChiBo(du.id)}>
                  <Plus size={13} />
                  Tạo chi bộ
                </Button>
              </div>
              <div className="space-y-1.5">
                {chiBoList
                  .filter((cb) => cb.dangUyId === du.id)
                  .map((cb) => (
                    <button
                      key={cb.id}
                      onClick={() => setSelectedChiBoId(cb.id)}
                      className={`flex w-full items-center justify-between rounded border px-3 py-2 text-left text-body-sm transition-colors ${
                        selectedChiBoId === cb.id ? 'border-primary bg-primary-light' : 'border-border hover:bg-background'
                      }`}
                    >
                      <span className="text-text-primary">{cb.ten}</span>
                      <span className="text-text-muted">{cb.soThanhVien} thành viên</span>
                    </button>
                  ))}
                {chiBoList.filter((cb) => cb.dangUyId === du.id).length === 0 && (
                  <p className="text-body-sm text-text-muted">Chưa có chi bộ nào.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {chiBoDetail && (
        <div className="card mt-5 p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-h3 text-text-primary">Thành viên: {chiBoDetail.ten}</p>
            <Button size="sm" variant="secondary" onClick={() => setShowAddMember(true)}>
              <UserPlus size={13} />
              Thêm thành viên
            </Button>
          </div>
          {chiBoDetail.thanhVien.length === 0 ? (
            <p className="text-body-sm text-text-muted">Chưa có thành viên nào.</p>
          ) : (
            <div className="space-y-2">
              {chiBoDetail.thanhVien.map((tv) => (
                <div key={tv.id} className="flex items-center justify-between rounded border border-border px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-body-sm text-text-primary">{tv.userHoTen}</span>
                    <StatusBadge label={vaiTroLabel[tv.vaiTro] ?? tv.vaiTro} tone="info" />
                  </div>
                  <button
                    onClick={() => removeMemberMutation.mutate(tv.userId)}
                    className="text-body-sm font-medium text-danger hover:underline"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        open={showCreateDangUy}
        onClose={() => setShowCreateDangUy(false)}
        title="Tạo Đảng ủy mới"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateDangUy(false)}>
              Hủy
            </Button>
            <Button loading={createDangUyMutation.isPending} onClick={() => createDangUyMutation.mutate()}>
              Tạo
            </Button>
          </>
        }
      >
        <label className="label">Tên Đảng ủy</label>
        <input type="text" value={newTen} onChange={(e) => setNewTen(e.target.value)} className="input" />
      </Modal>

      <Modal
        open={showCreateChiBo != null}
        onClose={() => setShowCreateChiBo(null)}
        title="Tạo Chi bộ mới"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreateChiBo(null)}>
              Hủy
            </Button>
            <Button loading={createChiBoMutation.isPending} onClick={() => createChiBoMutation.mutate()}>
              Tạo
            </Button>
          </>
        }
      >
        <label className="label">Tên Chi bộ</label>
        <input type="text" value={newTen} onChange={(e) => setNewTen(e.target.value)} className="input" />
      </Modal>

      <Modal
        open={showAddMember}
        onClose={() => setShowAddMember(false)}
        title="Thêm thành viên chi bộ"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAddMember(false)}>
              Hủy
            </Button>
            <Button loading={addMemberMutation.isPending} onClick={() => addMemberMutation.mutate()}>
              Thêm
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
            <label className="label">Người dùng</label>
            <select value={memberUserId} onChange={(e) => setMemberUserId(e.target.value)} className="input">
              <option value="">-- Chọn người dùng --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.hoTen} ({u.username})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Vai trò</label>
            <select value={memberVaiTro} onChange={(e) => setMemberVaiTro(e.target.value)} className="input">
              <option value="DANG_VIEN">Đảng viên</option>
              <option value="PHO_BI_THU">Phó bí thư</option>
              <option value="BI_THU">Bí thư</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  )
}
