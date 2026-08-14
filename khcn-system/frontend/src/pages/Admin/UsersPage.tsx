import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Lock, Unlock, AlertCircle, ShieldCheck } from 'lucide-react'
import { userService, roleService, getErrorMessage } from '@/services/api'
import type { UserListDto } from '@/types/api'
import { PageHeader, StatusBadge, EmptyState, ErrorState, Table, Button, Modal } from '@/components/ui'

export function AdminUsersPage() {
  const queryClient = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ username: '', email: '', hoTen: '', initialPassword: '', roleId: '' })

  const { data: users, isLoading, isError } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
    select: (res) => res.data,
  })

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => roleService.getAll(),
    select: (res) => res.data,
  })

  const createMutation = useMutation({
    mutationFn: () =>
      userService.create({
        username: form.username,
        email: form.email,
        hoTen: form.hoTen,
        initialPassword: form.initialPassword,
        roleIds: form.roleId ? [Number(form.roleId)] : [],
      }),
    onSuccess: () => {
      setShowCreate(false)
      setForm({ username: '', email: '', hoTen: '', initialPassword: '', roleId: '' })
      setError('')
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (err) => setError(getErrorMessage(err, 'Không thể tạo người dùng')),
  })

  const toggleActiveMutation = useMutation({
    mutationFn: (user: UserListDto) => (user.isActive ? userService.lock(user.id) : userService.unlock(user.id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })

  const handleCreate = () => {
    setError('')
    if (!form.username || !form.email || !form.hoTen || !form.initialPassword) {
      setError('Vui lòng điền đầy đủ thông tin')
      return
    }
    createMutation.mutate()
  }

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Người dùng"
        description="Quản lý tài khoản người dùng hệ thống"
        action={
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={15} />
            Tạo người dùng
          </Button>
        }
      />

      {isError ? (
        <ErrorState />
      ) : (
        <Table
          columns={[
            { key: 'hoTen', header: 'Họ tên', render: (u: UserListDto) => u.hoTen },
            { key: 'username', header: 'Tên đăng nhập', render: (u: UserListDto) => u.username },
            { key: 'email', header: 'Email', render: (u: UserListDto) => u.email },
            {
              key: 'roles',
              header: 'Vai trò',
              render: (u: UserListDto) => (
                <div className="flex flex-wrap gap-1">
                  {u.roles.map((r) => (
                    <StatusBadge key={r} label={r} tone="info" />
                  ))}
                </div>
              ),
            },
            {
              key: 'status',
              header: 'Trạng thái',
              render: (u: UserListDto) => <StatusBadge label={u.isActive ? 'Hoạt động' : 'Đã khóa'} tone={u.isActive ? 'success' : 'danger'} />,
            },
            {
              key: 'actions',
              header: '',
              align: 'right',
              render: (u: UserListDto) => (
                <button
                  onClick={() => toggleActiveMutation.mutate(u)}
                  className="inline-flex items-center gap-1 text-body-sm font-medium text-primary hover:underline"
                >
                  {u.isActive ? <Lock size={13} /> : <Unlock size={13} />}
                  {u.isActive ? 'Khóa' : 'Mở khóa'}
                </button>
              ),
            },
          ]}
          rows={users ?? []}
          rowKey={(u) => u.id}
          page={1}
          pageSize={Math.max(users?.length ?? 1, 1)}
          totalCount={users?.length ?? 0}
          onPageChange={() => {}}
          loading={isLoading}
          empty={
            <EmptyState icon={ShieldCheck} title="Chưa có người dùng nào" />
          }
        />
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Tạo người dùng mới"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCreate(false)}>
              Hủy
            </Button>
            <Button loading={createMutation.isPending} onClick={handleCreate}>
              Tạo người dùng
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
            <label className="label">Họ tên</label>
            <input type="text" value={form.hoTen} onChange={(e) => setForm({ ...form, hoTen: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Tên đăng nhập</label>
            <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Mật khẩu ban đầu</label>
            <input
              type="password"
              value={form.initialPassword}
              onChange={(e) => setForm({ ...form, initialPassword: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">Vai trò</label>
            <select value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })} className="input">
              <option value="">-- Chọn vai trò --</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  )
}
