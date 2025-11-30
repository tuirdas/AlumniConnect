import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, MapPin, Clock, DollarSign, Loader2, Search } from 'lucide-react'
import api from '../services/api'

interface Job {
  id: string
  _id?: string
  title: string
  company: string
  location: string
  job_type: string
  salary_range: string
  description: string
  department: string
  created_at: string
}

const PRIMARY_COLOR = "#0F4C81"
const BG_COLOR = "#F5F7FA"

export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<string>('')
  const [selectedLocation, setSelectedLocation] = useState<string>('')

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/jobs')
      setJobs(response.data || [])
    } catch (err) {
      console.error('Error fetching jobs:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = !selectedType || job.job_type === selectedType
    const matchesLocation = !selectedLocation || job.location === selectedLocation
    return matchesSearch && matchesType && matchesLocation
  })

  const formatSalaryInRupee = (salary: string) => {
    if (!salary) return 'Not specified'
    if (salary.includes('₹')) return salary
    if (salary.includes('$')) return salary.replace(/\$/g, '₹')
    if (/^\d/.test(salary)) return `₹${salary}`
    return `₹${salary}`
  }

  const jobTypes = [...new Set(jobs.map(j => j.job_type))]
  const locations = [...new Set(jobs.map(j => j.location))]

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG_COLOR }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Find Your Next Opportunity</h1>
          <p className="text-gray-600">Discover career opportunities from top employers</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search jobs or companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <Link
              to="/jobs/create"
              className="px-6 py-2 rounded-lg text-white font-medium transition-all hover:shadow-lg whitespace-nowrap text-center"
              style={{ backgroundColor: PRIMARY_COLOR }}
            >
              Post a Job
            </Link>
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Job Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="">All Types</option>
                {jobTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Location</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="">All Locations</option>
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Jobs List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: PRIMARY_COLOR }} />
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <Briefcase className="mx-auto mb-4 text-gray-400" size={48} />
            <p className="text-gray-500 text-lg">No jobs found matching your criteria</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map(job => {
              const jobId = job.id || job._id
              return (
                <Link key={jobId} to={`/jobs/${jobId}`}>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all group cursor-pointer">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{job.title}</h3>
                        <p className="text-gray-600 font-medium">{job.company}</p>
                        <p className="text-sm text-gray-500 mt-1">{job.department}</p>

                        <div className="flex flex-wrap gap-3 mt-3">
                          <div className="flex items-center gap-1 text-gray-600">
                            <Briefcase size={16} />
                            <span className="text-sm">{job.job_type}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <MapPin size={16} />
                            <span className="text-sm">{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <DollarSign size={16} />
                            <span className="text-sm">{formatSalaryInRupee(job.salary_range)}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <Clock size={16} />
                            <span className="text-sm">{new Date(job.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        <button
                          className="px-6 py-2 rounded-lg text-white font-medium transition-all hover:shadow-lg whitespace-nowrap"
                          style={{ backgroundColor: PRIMARY_COLOR }}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* Stats */}
        <div className="mt-12 grid grid-cols-3 gap-4 text-center">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <p className="text-3xl font-bold" style={{ color: PRIMARY_COLOR }}>{jobs.length}</p>
            <p className="text-gray-600">Active Jobs</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <p className="text-3xl font-bold" style={{ color: PRIMARY_COLOR }}>{jobTypes.length}</p>
            <p className="text-gray-600">Job Types</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <p className="text-3xl font-bold" style={{ color: PRIMARY_COLOR }}>{locations.length}</p>
            <p className="text-gray-600">Locations</p>
          </div>
        </div>
      </div>
    </div>
  )
}
