import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/api/index'
import { useAuthStore } from '@/store/authStore'

function Field({ name, label, type = 'text', placeholder, required = true, value, onChange, error }) {
  return (
    <div>
      <label
        className="block text-xs font-medium mb-1.5"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
      </label>

      <input
        className="input-base"
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
      />

      {error && (
        <p className="text-xs mt-1" style={{ color: '#f87171' }}>
          {error}
        </p>
      )}
    </div>
  )
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    displayName: '',
  })

  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    try {
      const { data } = await authApi.register(form)

      setAuth(data.token, {
        userId: data.userId,
        username: data.username,
        displayName: data.displayName,
      })

      navigate('/')
    } catch (err) {
      const body = err.response?.data

      if (body && typeof body === 'object' && !body.error) {
        setErrors(body)
      } else {
        setErrors({ _global: body?.error || 'Registration failed' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--bg-base)' }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <h1 className="font-display text-4xl font-bold tracking-tight text-white">
            relay
          </h1>

          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
            Create your account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            name="displayName"
            label="Display name"
            placeholder="How others see you"
            required={false}
            value={form.displayName}
            onChange={set('displayName')}
            error={errors.displayName}
          />

          <Field
            name="username"
            label="Username"
            placeholder="lowercase, no spaces"
            value={form.username}
            onChange={set('username')}
            error={errors.username}
          />

          <Field
            name="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
            error={errors.email}
          />

          <Field
            name="password"
            label="Password"
            type="password"
            placeholder="Min 6 characters"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
          />

          {errors._global && (
            <div
              className="text-xs px-3 py-2.5 rounded-xl"
              style={{
                background: 'rgba(239,68,68,0.1)',
                color: '#f87171',
                border: '1px solid rgba(239,68,68,0.2)',
              }}
            >
              {errors._global}
            </div>
          )}

          <button className="btn-primary mt-2" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="hover:underline" style={{ color: 'var(--accent)' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}