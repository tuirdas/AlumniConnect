import { useState, useEffect } from 'react';
import { Search, Briefcase, Mail } from 'lucide-react';

interface Alumni {
  id: string;
  name: string;
  department: string;
  passout_year: number;
  current_company?: string;
  current_position?: string;
  email: string;
}

export default function AlumniDirectory() {
  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');

  useEffect(() => {
    fetchAlumni();
  }, [search, department, year]);

  const fetchAlumni = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (department) params.append('department', department);
      if (year) params.append('passout_year', year);

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/alumni/directory?${params}`,
        { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } }
      );
      const data = await response.json();
      setAlumni(data);
    } catch (error) {
      console.error('Error fetching alumni:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F4C81] to-[#1a5fa0] p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Alumni Directory</h1>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Name</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search alumni..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C81]"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C81]"
              >
                <option value="">All Departments</option>
                <option value="CSE">Computer Science</option>
                <option value="ECE">Electronics</option>
                <option value="ME">Mechanical</option>
                <option value="CE">Civil</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Passout Year</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F4C81]"
              >
                <option value="">All Years</option>
                {[...Array(10)].map((_, i) => {
                  const y = new Date().getFullYear() - i;
                  return <option key={y} value={y}>{y}</option>;
                })}
              </select>
            </div>
          </div>
        </div>

        {/* Alumni Grid */}
        {loading ? (
          <div className="text-center text-white py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alumni.map((person) => (
              <div key={person.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
                <div className="bg-gradient-to-r from-[#0F4C81] to-[#FF8A00] h-24"></div>
                <div className="p-6 -mt-12 relative z-10">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{person.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{person.department} • {person.passout_year}</p>
                  {person.current_company && (
                    <div className="flex items-center text-gray-700 mb-2">
                      <Briefcase size={16} className="mr-2" />
                      <span className="text-sm">{person.current_position} at {person.current_company}</span>
                    </div>
                  )}
                  <button
                    onClick={() => window.location.href = `mailto:${person.email}`}
                    className="w-full mt-4 bg-[#FF8A00] text-white py-2 rounded-lg hover:bg-orange-600 transition flex items-center justify-center"
                  >
                    <Mail size={16} className="mr-2" />
                    Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && alumni.length === 0 && (
          <div className="text-center text-white py-12">
            <p className="text-lg">No alumni found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
