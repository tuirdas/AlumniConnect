import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Card from '../components/Card'
import Badge from '../components/Badge'
import { Briefcase, MapPin, Loader2, Plus } from 'lucide-react'
import { useAuth } from '../App'

interface Job {
  id: string
  _id?: string
  title: string
  company: string
  location: string
  job_type: string
  description: string
  salary_range: string
  department: string
  created_at: string
}

function Jobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [featuredJobIds, setFeaturedJobIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const jobsRes = await api.get('/api/jobs')
      const jobs = Array.isArray(jobsRes.data) 
        ? jobsRes.data.map(j => ({...j, id: j._id || j.id})) 
        : []
      setJobs(jobs)

      const featuredRes = await api.get('/api/admin/content/jobs-featured').catch(() => ({ data: { job_ids: [] } }))
      setFeaturedJobIds(featuredRes.data.job_ids || [])
    } catch (err) {
      setError('Failed to load jobs')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const sortedJobs = jobs.sort((a, b) => {
    const aFeatured = featuredJobIds.includes(a.id || a._id || '')
    const bFeatured = featuredJobIds.includes(b.id || b._id || '')
    if (aFeatured === bFeatured) return 0
    return aFeatured ? -1 : 1
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Board</h1>
          <p className="text-gray-600 mt-1">Explore career opportunities from alumni companies</p>
        </div>
        {user?.role === 'alumni' && (
          <Link
            to="/jobs/create"
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-5 h-5" />
            Post Job
          </Link>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-danger mb-6">
          {error}
        </div>
      )}

      {sortedJobs.length === 0 ? (
        <Card className="text-center py-12">
          <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Jobs Posted</h3>
          <p className="text-gray-600">Check back later for new opportunities.</p>
        </Card>
      ) : (
        <div className="grid gap-6">
          {sortedJobs.map((job) => {
            const jobId = job.id || job._id
            const isFeatured = featuredJobIds.includes(jobId)
            return (
              <Link key={jobId} to={`/jobs/${jobId}`}>
                <Card hover className="relative">
                  {isFeatured && (
                    <div className="absolute top-4 right-4 bg-accent text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Featured
                    </div>
                  )}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                      <p className="text-primary font-medium">{job.company}</p>
                    </div>
                    <Badge variant={job.job_type === 'Full-time' ? 'success' : 'primary'}>
                      {job.job_type}
                    </Badge>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{job.description}</p>

                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      {job.location}
                    </div>
                    {job.salary_range && (
                      <div className="text-gray-900 font-semibold">
                        {job.salary_range}
                      </div>
                    )}
                    {job.department !== 'All' && (
                      <Badge variant="neutral">{job.department}</Badge>
                    )}
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Jobs
