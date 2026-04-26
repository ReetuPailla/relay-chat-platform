import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/index'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const navigate  = useNavigate()
  const setAuth   = useAuthStore((s) => s.setAuth)
  const [form, setForm]       = useState({ email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await authApi.login(form)
      setAuth(data.token, {
        userId:      data.userId,
        username:    data.username,
        displayName: data.displayName,
      })
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
         style={{ background: 'var(--bg-base)' }}>
      <div className="w-full max-w-sm">

        <div className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold tracking-tight text-white">relay</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
            Sign in to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5"
                   style={{ color: 'var(--text-secondary)' }}>Email</label>
            <input className="input-base" type="email" placeholder="you@example.com"
                   value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                   required autoFocus />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5"
                   style={{ color: 'var(--text-secondary)' }}>Password</label>
            <input className="input-base" type="password" placeholder="••••••••"
                   value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                   required />
          </div>

          {error && (
            <div className="text-xs px-3 py-2.5 rounded-xl"
                 style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171',
                          border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}

          <button className="btn-primary mt-2" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          No account?{' '}
          <Link to="/register" className="hover:underline" style={{ color: 'var(--accent)' }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
