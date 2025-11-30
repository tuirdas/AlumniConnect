import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../App'
import api from '../../services/api'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import { 
  Users, CreditCard, Calendar, Briefcase, 
  Check, Loader2, LogOut, RefreshCw, Upload,
  FileText, Megaphone, Image, Gift, Mail, Settings, CheckCircle,
  Link as LinkIcon, TrendingUp, Eye, Trash2
} from 'lucide-react'

interface DashboardStats {
  total_users: number
  students: number
  alumni: number
  active_members: number
  pending_events: number
  pending_jobs: number
  total_payments: number
  total_revenue: number
}

interface PendingEvent {
  id: string
  title: string
  department: string
  event_date: string
  is_paid: boolean
  fee_amount: number
}

interface PendingJob {
  id: string
  title: string
  company: string
  location: string
  job_type: string
}

function AdminDashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [pendingEvents, setPendingEvents] = useState<PendingEvent[]>([])
  const [pendingJobs, setPendingJobs] = useState<PendingJob[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [dashboardRes, eventsRes, jobsRes] = await Promise.all([
        api.get('/api/admin/dashboard'),
        api.get('/api/admin/pending-events'),
        api.get('/api/admin/pending-jobs')
      ])
      setStats(dashboardRes.data.stats)
      setPendingEvents(eventsRes.data)
      setPendingJobs(jobsRes.data)
    } catch (error) {
      console.error('Failed to fetch admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApproveEvent = async (eventId: string) => {
    setActionLoading(`event-${eventId}`)
    try {
      await api.patch(`/api/admin/events/${eventId}/approve`)
      setPendingEvents(events => events.filter(e => e.id !== eventId))
      if (stats) {
        setStats({ ...stats, pending_events: stats.pending_events - 1 })
      }
    } catch (error) {
      console.error('Failed to approve event:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleApproveJob = async (jobId: string) => {
    setActionLoading(`job-${jobId}`)
    try {
      await api.patch(`/api/admin/jobs/${jobId}/approve`)
      setPendingJobs(jobs => jobs.filter(j => j.id !== jobId))
      if (stats) {
        setStats({ ...stats, pending_jobs: stats.pending_jobs - 1 })
      }
    } catch (error) {
      console.error('Failed to approve job:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleUpgradeStudents = async () => {
    setActionLoading('upgrade')
    try {
      const response = await api.post('/api/admin/cron/upgrade-students')
      alert(response.data.message)
      fetchData()
    } catch (error) {
      console.error('Failed to upgrade students:', error)
    } finally {
      setActionLoading(null)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-bg">
      <header className="bg-primary text-white py-4 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="font-bold">A</span>
            </div>
            <h1 className="text-lg font-semibold">Admin Dashboard</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-white/80 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.total_users || 0}</p>
                <p className="text-sm text-gray-600">Total Users</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.active_members || 0}</p>
                <p className="text-sm text-gray-600">Active Members</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent-50 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.pending_events || 0}</p>
                <p className="text-sm text-gray-600">Pending Events</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats?.pending_jobs || 0}</p>
                <p className="text-sm text-gray-600">Pending Jobs</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <button onClick={() => navigate('/admin/dashboard')} className="p-4 text-center rounded-lg border-2 border-primary bg-primary-50 hover:bg-primary-100 transition-colors">
              <TrendingUp size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Dashboard</p>
            </button>
            <button onClick={() => navigate('/admin/student-upload')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Upload size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Import Students</p>
            </button>
            <button onClick={() => navigate('/admin/add-faculty')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Users size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Add Faculty</p>
            </button>
            <button onClick={() => navigate('/admin/events')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Calendar size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Manage Events</p>
            </button>
            <button onClick={() => navigate('/admin/jobs')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Briefcase size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Manage Jobs</p>
            </button>
            <button onClick={() => navigate('/admin/payments')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <CreditCard size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Payments</p>
            </button>
            <button onClick={() => navigate('/admin/alumni')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Eye size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Alumni Accounts</p>
            </button>
            <button onClick={() => navigate('/admin/audit-logs')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <FileText size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Audit Logs</p>
            </button>
            <button onClick={() => navigate('/admin/notices')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Megaphone size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Notices</p>
            </button>
            <button onClick={() => navigate('/admin/content')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Settings size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Content Manager</p>
            </button>
            <button onClick={() => navigate('/admin/gallery')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Image size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Gallery</p>
            </button>
            <button onClick={() => navigate('/admin/mass-email')} className="p-4 text-center rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
              <Mail size={24} className="mx-auto mb-2 text-primary" />
              <p className="font-medium text-sm">Mass Emails</p>
            </button>
          </div>
        </Card>

        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={handleUpgradeStudents}
            disabled={actionLoading === 'upgrade'}
            className="btn-outline"
          >
            {actionLoading === 'upgrade' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Upgrade Eligible Students to Alumni
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Pending Events</h2>
            {pendingEvents.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No pending events</p>
            ) : (
              <div className="space-y-4">
                {pendingEvents.map((event) => (
                  <div key={event.id} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h3 className="font-medium text-gray-900">{event.title}</h3>
                      <p className="text-sm text-gray-600">
                        {event.department} | {new Date(event.event_date).toLocaleDateString()}
                      </p>
                      {event.is_paid && (
                        <Badge variant="accent" size="sm">Rs. {event.fee_amount / 100}</Badge>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveEvent(event.id)}
                        disabled={actionLoading === `event-${event.id}`}
                        className="p-2 bg-success text-white rounded-lg hover:bg-green-600"
                      >
                        {actionLoading === `event-${event.id}` ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Pending Jobs</h2>
            {pendingJobs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No pending jobs</p>
            ) : (
              <div className="space-y-4">
                {pendingJobs.map((job) => (
                  <div key={job.id} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h3 className="font-medium text-gray-900">{job.title}</h3>
                      <p className="text-sm text-gray-600">
                        {job.company} | {job.location}
                      </p>
                      <Badge variant="neutral" size="sm">{job.job_type}</Badge>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveJob(job.id)}
                        disabled={actionLoading === `job-${job.id}`}
                        className="p-2 bg-success text-white rounded-lg hover:bg-green-600"
                      >
                        {actionLoading === `job-${job.id}` ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card className="mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-primary">Rs. {stats?.total_revenue?.toLocaleString() || 0}</p>
              <p className="text-sm text-gray-600">Total Revenue</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-gray-900">{stats?.total_payments || 0}</p>
              <p className="text-sm text-gray-600">Total Payments</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-gray-900">{stats?.alumni || 0}</p>
              <p className="text-sm text-gray-600">Alumni Members</p>
            </div>
          </div>
        </Card>

        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Management Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/admin/add-faculty')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-6 h-6 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Add Faculty</h3>
              </div>
              <p className="text-sm text-gray-600">Add new faculty member manually</p>
            </button>

            <button
              onClick={() => navigate('/admin/add-alumni')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-6 h-6 text-green-600" />
                <h3 className="font-semibold text-gray-900">Add Alumni</h3>
              </div>
              <p className="text-sm text-gray-600">Add new alumni with detailed profile</p>
            </button>

            <button
              onClick={() => navigate('/admin/alumni')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-6 h-6 text-primary" />
                <h3 className="font-semibold text-gray-900">Alumni Accounts</h3>
              </div>
              <p className="text-sm text-gray-600">Manage alumni profiles and memberships</p>
            </button>

            <button
              onClick={() => navigate('/admin/registrations')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="w-6 h-6 text-accent" />
                <h3 className="font-semibold text-gray-900">Registrations</h3>
              </div>
              <p className="text-sm text-gray-600">Approve or reject new registrations</p>
            </button>

            <button
              onClick={() => navigate('/admin/events')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-6 h-6 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Manage Events</h3>
              </div>
              <p className="text-sm text-gray-600">Create, edit, and delete events</p>
            </button>

            <button
              onClick={() => navigate('/admin/jobs')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Briefcase className="w-6 h-6 text-purple-600" />
                <h3 className="font-semibold text-gray-900">Manage Jobs</h3>
              </div>
              <p className="text-sm text-gray-600">Review and approve job postings</p>
            </button>

            <button
              onClick={() => navigate('/admin/announcements')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Megaphone className="w-6 h-6 text-red-600" />
                <h3 className="font-semibold text-gray-900">Announcements</h3>
              </div>
              <p className="text-sm text-gray-600">Create and manage announcements</p>
            </button>

            <button
              onClick={() => navigate('/admin/homepage')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Settings className="w-6 h-6 text-green-600" />
                <h3 className="font-semibold text-gray-900">Homepage Content</h3>
              </div>
              <p className="text-sm text-gray-600">Edit hero section and footer</p>
            </button>

            <button
              onClick={() => navigate('/admin/gallery')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Image className="w-6 h-6 text-pink-600" />
                <h3 className="font-semibold text-gray-900">Gallery</h3>
              </div>
              <p className="text-sm text-gray-600">Upload and manage gallery images</p>
            </button>

            <button
              onClick={() => navigate('/admin/donations')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Gift className="w-6 h-6 text-orange-600" />
                <h3 className="font-semibold text-gray-900">Donations</h3>
              </div>
              <p className="text-sm text-gray-600">View donation stats and reports</p>
            </button>

            <button
              onClick={() => navigate('/admin/mass-email')}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow text-left"
            >
              <div className="flex items-center gap-3 mb-2">
                <Mail className="w-6 h-6 text-cyan-600" />
                <h3 className="font-semibold text-gray-900">Mass Emails</h3>
              </div>
              <p className="text-sm text-gray-600">Send emails to alumni groups</p>
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard
