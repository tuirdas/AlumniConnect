import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../App'
import api from '../services/api'
import Card from '../components/Card'
import Badge from '../components/Badge'
import { Briefcase, MapPin, Building, Clock, ExternalLink, Plus, Loader2 } from 'lucide-react'

interface Job {
  id: string
  title: string
  company: string
  description: string
  location: string
  job_type: string
  salary_range: string | null
  application_link: string | null
  created_by_name: string | null
  approved: boolean
  created_at: string
}

function Jobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [myJobs, setMyJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'all' | 'my'>('all')

  const canPostJob = user?.role === 'alumni' && user?.membership_status === 'active'

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const [allJobsRes, myJobsRes] = await Promise.all([
        api.get('/api/jobs'),
        user?.role === 'alumni' ? api.get('/api/jobs/my/postings') : Promise.resolve({ data: [] })
      ])
      setJobs(allJobsRes.data)
      setMyJobs(myJobsRes.data || [])
    } catch {
      setError('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const getJobTypeBadge = (type: string) => {
    const variants: Record<string, 'primary' | 'accent' | 'success' | 'neutral'> = {
      'full-time': 'primary',
      'part-time': 'accent',
      'contract': 'neutral',
      'internship': 'success'
    }
    return variants[type] || 'neutral'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const displayJobs = tab === 'my' ? myJobs : jobs

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Opportunities</h1>
          <p className="text-gray-600 mt-1">Explore career opportunities from fellow alumni</p>
        </div>
        {canPostJob && (
          <Link to="/jobs/create" className="btn-primary">
            <Plus className="w-4 h-4" />
            Post a Job
          </Link>
        )}
      </div>

      {canPostJob && (
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              tab === 'all'
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All Jobs
          </button>
          <button
            onClick={() => setTab('my')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              tab === 'my'
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            My Posted Jobs ({myJobs.length})
          </button>
        </div>
      )}

      {!canPostJob && user?.role !== 'admin' && (
        <Card className="mb-6 bg-primary-50 border-primary-100">
          <p className="text-primary-700 text-sm">
            {user?.role === 'student' 
              ? 'As a student, you can browse jobs but cannot post. Job posting is available to alumni with active membership.'
              : 'Complete your membership payment to post job opportunities.'}
          </p>
        </Card>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-danger mb-6">
          {error}
        </div>
      )}

      {displayJobs.length === 0 ? (
        <Card className="text-center py-12">
          <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {tab === 'my' ? 'No Jobs Posted Yet' : 'No Jobs Posted Yet'}
          </h3>
          <p className="text-gray-600">
            {tab === 'my' 
              ? 'You haven\'t posted any jobs yet.'
              : 'Be the first to post a job opportunity for the community.'}
          </p>
          {canPostJob && (
            <Link to="/jobs/create" className="btn-primary mt-4 inline-flex">
              <Plus className="w-4 h-4" />
              Post a Job
            </Link>
          )}
        </Card>
      ) : (
        <div className="space-y-4">
          {displayJobs.map((job) => (
            <Card key={job.id} className="hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    {tab === 'my' && (
                      <Badge variant={job.approved ? 'success' : 'neutral'}>
                        {job.approved ? 'Approved' : 'Pending'}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {job.title}
                      </h3>
                      <div className="flex items-center gap-2 text-gray-600 mb-2">
                        <Building className="w-4 h-4" />
                        <span>{job.company}</span>
                      </div>
                    </div>
                    <Badge variant={getJobTypeBadge(job.job_type)}>
                      {job.job_type}
                    </Badge>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{job.location}</span>
                    </div>
                    {job.salary_range && (
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-gray-700">{job.salary_range}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(job.created_at)}</span>
                    </div>
                    {job.created_by_name && (
                      <span className="text-primary">
                        Posted by {job.created_by_name}
                      </span>
                    )}
                  </div>
                </div>

                {job.application_link && (
                  <a
                    href={job.application_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary whitespace-nowrap"
                  >
                    Apply <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default Jobs
