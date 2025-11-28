import { useState } from 'react'
import { useAuth } from '../App'
import { updateProfile } from '../services/auth'
import Card from '../components/Card'
import FormField from '../components/FormField'
import Badge from '../components/Badge'
import { Loader2, AlertCircle, CheckCircle, Lock } from 'lucide-react'

function Profile() {
  const { user, setAuth } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [form, setForm] = useState({
    name: user?.name || '',
    dob: user?.dob ? user.dob.split('T')[0] : '',
    phone: user?.phone || '',
    email: user?.email || ''
  })

  if (!user) return null

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const updatedUser = await updateProfile(form)
      const token = localStorage.getItem('token') || ''
      setAuth(updatedUser, token)
      setSuccess('Profile updated successfully')
    } catch (err: unknown) {
      interface ApiError {
        response?: {
          data?: {
            detail?: string
          }
        }
      }
      const apiError = err as ApiError
      setError(apiError.response?.data?.detail || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Profile</h1>

      <div className="grid gap-6">
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Status</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Role</p>
              <Badge variant={user.role === 'alumni' ? 'success' : 'primary'} size="md">
                {user.role}
              </Badge>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Membership</p>
              <Badge variant={user.membership_status === 'active' ? 'success' : 'danger'} size="md">
                {user.membership_status}
              </Badge>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Verified Information</h2>
          <p className="text-sm text-gray-600 mb-4 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            These fields are verified and cannot be changed. Contact admin to report errors.
          </p>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Registration Number</label>
              <input
                type="text"
                value={user.registration_number}
                disabled
                className="input-disabled"
              />
            </div>
            <div>
              <label className="label">Passout Year</label>
              <input
                type="text"
                value={user.passout_year}
                disabled
                className="input-disabled"
              />
            </div>
            <div>
              <label className="label">Department</label>
              <input
                type="text"
                value={user.department}
                disabled
                className="input-disabled"
              />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Edit Profile</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-danger">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-success">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <FormField
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <FormField
              label="Date of Birth"
              name="dob"
              type="date"
              value={form.dob}
              onChange={handleChange}
              required
            />

            <FormField
              label="Phone Number"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              required
            />

            <FormField
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-4"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default Profile
