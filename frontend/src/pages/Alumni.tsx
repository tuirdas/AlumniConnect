import { useState, useEffect } from 'react'
import { Search, Briefcase, Mail, Building2, Loader2 } from 'lucide-react'
import api from '../services/api'

interface Alumni {
  id: string
  name: string
  department: string
  passout_year: number
  email: string
  current_company?: string
  current_position?: string
  profile_photo_url?: string
  professional?: {
    workplace?: string
    designation?: string
    industry?: string
    skills?: string[]
  }
}

function Alumni() {
  const [alumni, setAlumni] = useState<Alumni[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [passoutYear, setPassoutYear] = useState('')
  const [departments, setDepartments] = useState<string[]>([])
  const [years, setYears] = useState<number[]>([])

  useEffect(() => {
    fetchAlumni()
  }, [search, department, passoutYear])

  useEffect(() => {
    const currentYear = new Date().getFullYear()
    const yearsList = Array.from({ length: 20 }, (_, i) => currentYear - i)
    setYears(yearsList)
    
    getDepartments()
  }, [])

  const getDepartments = async () => {
    try {
      const response = await api.get('/api/alumni/directory?limit=1000')
      const depts = new Set<string>()
      response.data.forEach((item: any) => {
        if (item.department) depts.add(item.department)
      })
      setDepartments(Array.from(depts).sort())
    } catch (err) {
      console.log('Could not fetch departments')
    }
  }

  const fetchAlumni = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (department) params.append('department', department)
      if (passoutYear) params.append('passout_year', passoutYear)

      const response = await api.get(`/api/alumni/directory?${params}&limit=100`)
      setAlumni(response.data)
    } catch (err) {
      console.error('Error fetching alumni:', err)
      setAlumni([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Alumni Network</h1>
          <p className="text-gray-600">Connect with our accomplished alumni community</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search by Name</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search alumni..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Passout Year</label>
              <select
                value={passoutYear}
                onChange={(e) => setPassoutYear(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">All Years</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Alumni Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : alumni.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alumni.map((person) => (
              <div key={person.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
                {/* Header Gradient */}
                <div className="h-24 bg-gradient-to-r from-blue-600 to-orange-500"></div>

                {/* Profile Content */}
                <div className="px-6 pb-6 pt-4">
                  {/* Profile Photo */}
                  <div className="-mt-16 mb-4 flex justify-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-2xl border-4 border-white overflow-hidden">
                      {person.profile_photo_url ? (
                        <img src={person.profile_photo_url} alt={person.name} className="w-full h-full object-cover" />
                      ) : (
                        person.name.charAt(0)
                      )}
                    </div>
                  </div>

                  {/* Name */}
                  <h3 className="text-xl font-bold text-gray-900 text-center mb-1">{person.name}</h3>

                  {/* Designation or Position */}
                  {(person.current_position || person.professional?.designation) && (
                    <p className="text-center text-gray-600 font-medium mb-2">
                      {person.current_position || person.professional?.designation}
                    </p>
                  )}

                  {/* Info */}
                  <div className="space-y-2 mb-4 text-sm text-gray-600">
                    {(person.current_company || person.professional?.workplace) && (
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        {person.current_company || person.professional?.workplace}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      {person.department} • {person.passout_year}
                    </div>
                  </div>

                  {/* Skills */}
                  {person.professional?.skills && person.professional.skills.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2">
                        {person.professional.skills.slice(0, 3).map((skill, idx) => (
                          <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                            {skill}
                          </span>
                        ))}
                        {person.professional.skills.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                            +{person.professional.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Contact Button */}
                  {person.email && (
                    <a
                      href={`mailto:${person.email}`}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition text-sm border-t pt-4"
                    >
                      <Mail className="w-4 h-4" />
                      Connect
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500 text-lg">No alumni found matching your filters</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Alumni
