import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Landmark, AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { authService, getErrorMessage } from '@/services/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await authService.login({ username, password })
      login(res.data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(getErrorMessage(err, 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-primary text-white">
            <Landmark size={22} strokeWidth={2} />
          </div>
          <h1 className="text-h1 text-text-primary">Hệ thống Quản lý KHCN</h1>
          <p className="mt-1 text-body-sm text-text-secondary">
            Tổng công ty Đường sắt Việt Nam
          </p>
        </div>

        <div className="card p-7">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="username" className="label">
                Tên đăng nhập
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input"
                placeholder="Nhập tên đăng nhập"
                disabled={loading}
                autoComplete="username"
              />
            </div>

            <div>
              <label htmlFor="password" className="label">
                Mật khẩu
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="Nhập mật khẩu"
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger"
              >
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !username || !password}
              className="btn-primary btn-md w-full"
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-caption text-text-muted">
          © {new Date().getFullYear()} Tổng công ty Đường sắt Việt Nam
        </p>
      </div>
    </div>
  )
}
