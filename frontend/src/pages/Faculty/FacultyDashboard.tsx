import { useState, useEffect } from 'react'
import { BarChart3, Users, FileText, Trophy, Loader2, Settings } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

interface DashboardStats {
  department: string
  stats: {
    total_events: number
    pending_events: number
    total_jobs: number
    pending_jobs: number
    total_alumni: number
    total_students: number
  }
}

const PRIMARY_COLOR = "#0F4C81"
const ACCENT_COLOR = "#FF8A00"
const BG_COLOR = "#F5F7FA"

function StatsCard({ icon: Icon, label, value, accent }: any) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <Icon size={40} style={{ color: accent ? ACCENT_COLOR : PRIMARY_COLOR }} className="opacity-20" />
      </div>
    </div>
  )
}

export default function FacultyDashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/api/faculty/dashboard')
        setData(response.data)
      } catch (err) {
        console.error('Error fetching dashboard:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: BG_COLOR }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: PRIMARY_COLOR }} />
      </div>
    )
  }

  const stats = data?.stats || {
    total_events: 0,
    pending_events: 0,
    total_jobs: 0,
    pending_jobs: 0,
    total_alumni: 0,
    total_students: 0
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG_COLOR }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
          <p className="mt-2 text-gray-600">Department: <span className="font-semibold">{data?.department}</span></p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <StatsCard icon={FileText} label="Total Events" value={stats.total_events} />
          <StatsCard icon={FileText} label="Pending Events" value={stats.pending_events} accent />
          <StatsCard icon={Trophy} label="Total Jobs" value={stats.total_jobs} />
          <StatsCard icon={Trophy} label="Pending Jobs" value={stats.pending_jobs} accent />
          <StatsCard icon={Users} label="Department Alumni" value={stats.total_alumni} />
          <StatsCard icon={Users} label="Department Students" value={stats.total_students} />
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a href="/faculty/events" className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <FileText size={24} className="mx-auto mb-2" style={{ color: PRIMARY_COLOR }} />
              <p className="font-medium text-sm">Manage Events</p>
            </a>
            <a href="/faculty/jobs" className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Trophy size={24} className="mx-auto mb-2" style={{ color: PRIMARY_COLOR }} />
              <p className="font-medium text-sm">Manage Jobs</p>
            </a>
            <a href="/faculty/alumni" className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Users size={24} className="mx-auto mb-2" style={{ color: PRIMARY_COLOR }} />
              <p className="font-medium text-sm">View Alumni</p>
            </a>
            <button onClick={() => navigate('/faculty-profile')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors w-full">
              <Settings size={24} className="mx-auto mb-2" style={{ color: PRIMARY_COLOR }} />
              <p className="font-medium text-sm">My Profile</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
