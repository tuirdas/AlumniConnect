import { useState, useEffect } from 'react'
import { Plus, Loader2, X, Award } from 'lucide-react'
import api from '../../services/api'
import Card from '../../components/Card'

interface Achievement {
  _id?: string
  title: string
  description: string
  date: string
  category: string
}

const PRIMARY_COLOR = '#0F4C81'
const BG_COLOR = '#F5F7FA'

export default function Achievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [newAchievement, setNewAchievement] = useState({ title: '', description: '', date: '', category: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchAchievements()
  }, [])

  const fetchAchievements = async () => {
    try {
      const response = await api.get('/api/achievements')
      setAchievements(response.data)
    } catch (err) {
      console.error('Error fetching achievements:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newAchievement.title || !newAchievement.date) {
      setError('Please fill in title and date')
      return
    }

    setAdding(true)
    setError('')
    try {
      await api.post('/api/achievements', newAchievement)
      setSuccess('Achievement added successfully!')
      setNewAchievement({ title: '', description: '', date: '', category: '' })
      fetchAchievements()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to add achievement')
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id: string | undefined) => {
    if (!id) return
    try {
      await api.delete(`/api/achievements/${id}`)
      setAchievements(achievements.filter(item => item._id !== id))
    } catch (err) {
      console.error('Error deleting achievement:', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: BG_COLOR }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: PRIMARY_COLOR }} />
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG_COLOR }}>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Faculty Achievements</h1>

        {error && <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">{error}</div>}
        {success && <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">{success}</div>}

        {/* Add Achievement Form */}
        <Card className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Add Achievement</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Achievement Title"
                value={newAchievement.title}
                onChange={(e) => setNewAchievement({ ...newAchievement, title: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="date"
                value={newAchievement.date}
                onChange={(e) => setNewAchievement({ ...newAchievement, date: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="Category (e.g., Research, Teaching, Service)"
                value={newAchievement.category}
                onChange={(e) => setNewAchievement({ ...newAchievement, category: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <textarea
              placeholder="Description"
              value={newAchievement.description}
              onChange={(e) => setNewAchievement({ ...newAchievement, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              rows={3}
            />
            <button
              type="submit"
              disabled={adding}
              className="w-full py-2 rounded-lg text-white font-semibold flex items-center justify-center gap-2"
              style={{ backgroundColor: PRIMARY_COLOR }}
            >
              <Plus className="w-4 h-4" />
              {adding ? 'Adding...' : 'Add Achievement'}
            </button>
          </form>
        </Card>

        {/* Achievements List */}
        {achievements.length === 0 ? (
          <div className="text-center py-12">
            <Award className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No achievements yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {achievements.map((achievement) => (
              <Card key={achievement._id} className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{achievement.title}</h3>
                  {achievement.category && <p className="text-sm text-gray-600 mt-1">{achievement.category}</p>}
                  <p className="text-sm text-gray-600 mt-2">{achievement.description}</p>
                  <p className="text-xs text-gray-500 mt-2">{new Date(achievement.date).toLocaleDateString()}</p>
                </div>
                <button
                  onClick={() => handleDelete(achievement._id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
