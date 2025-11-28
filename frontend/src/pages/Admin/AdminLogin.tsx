import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../App'
import { adminLogin } from '../../services/auth'
import FormField from '../../components/FormField'
import { AlertCircle, Loader2, ShieldCheck } from 'lucide-react'

function AdminLogin() {
  const navigate = useNavigate()
  const { setAuth } = useAuth()
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await adminLogin(form)
      setAuth(result.user, result.access_token)
      navigate('/admin/dashboard')
    } catch (err: unknown) {
      interface ApiError {
        response?: {
          data?: {
            detail?: string
          }
        }
      }
      const apiError = err as ApiError
      setError(apiError.response?.data?.detail || 'Invalid admin credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-bg flex items-center justify-center py-12">
      <div className="max-w-md w-full px-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
          <p className="text-gray-600 mt-2">Access the administration panel</p>
        </div>

        <div className="card">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-danger">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <FormField
              label="Admin Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-4"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Login as Admin'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          <Link to="/login" className="hover:underline">
            User Login
          </Link>
          {' | '}
          <Link to="/" className="hover:underline">
            Back to Home
          </Link>
        </p>
      </div>
    </div>
  )
}

export default AdminLogin
