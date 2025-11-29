import { useState, useEffect } from 'react'
import { Users, Loader2, Mail } from 'lucide-react'
import api from '../../services/api'

interface Alumni {
  id: string
  name: string
  email: string
  passout_year: number
  current_company?: string
  is_blocked: boolean
}

const PRIMARY_COLOR = "#0F4C81"
const BG_COLOR = "#F5F7FA"

export default function ManageAlumni() {
  const [alumni, setAlumni] = useState<Alumni[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAlumni = async () => {
      try {
        const response = await api.get('/api/faculty/alumni')
        setAlumni(response.data)
      } catch (err) {
        console.error('Error fetching alumni:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAlumni()
  }, [])

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG_COLOR }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Alumni</h1>
            <p className="mt-2 text-gray-600">View and manage department alumni</p>
          </div>
          <Users size={40} style={{ color: PRIMARY_COLOR }} className="opacity-20" />
        </div>

        {/* Alumni List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: PRIMARY_COLOR }} />
          </div>
        ) : alumni.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-500">No alumni found</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead style={{ backgroundColor: PRIMARY_COLOR }}>
                <tr className="text-white">
                  <th className="px-6 py-3 text-left text-sm font-medium">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Year</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Company</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {alumni.map((person, idx) => (
                  <tr key={person.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{person.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{person.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{person.passout_year}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{person.current_company || '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      <button className="flex items-center gap-2 px-3 py-1 rounded text-white text-xs font-medium" style={{ backgroundColor: PRIMARY_COLOR }}>
                        <Mail size={14} />
                        Message
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
