import { useState, useEffect } from 'react'
import { Loader2, CheckCircle, XCircle, Edit2 } from 'lucide-react'
import api from '../../services/api'

interface Event {
  id: string
  title: string
  description: string
  event_date: string
  location: string
  event_type: string
  status: string
  created_at: string
}

const PRIMARY_COLOR = "#0F4C81"
const BG_COLOR = "#F5F7FA"

export default function ManageEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>("")

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const url = statusFilter 
          ? `/api/faculty/events?status_filter=${statusFilter}`
          : '/api/faculty/events'
        const response = await api.get(url)
        setEvents(response.data)
      } catch (err) {
        console.error('Error fetching events:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchEvents()
  }, [statusFilter])

  const handleApprove = async (eventId: string) => {
    try {
      await api.post(`/api/faculty/events/${eventId}/approve`)
      setEvents(events.map(e => e.id === eventId ? {...e, status: 'approved'} : e))
    } catch (err) {
      console.error('Error approving event:', err)
    }
  }

  const handleReject = async (eventId: string) => {
    try {
      await api.post(`/api/faculty/events/${eventId}/reject`)
      setEvents(events.map(e => e.id === eventId ? {...e, status: 'rejected'} : e))
    } catch (err) {
      console.error('Error rejecting event:', err)
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG_COLOR }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Manage Events</h1>
          <p className="mt-2 text-gray-600">Create and approve events for your department</p>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex gap-4">
            <button
              onClick={() => setStatusFilter("")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === "" 
                  ? 'text-white' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
              style={{ backgroundColor: statusFilter === "" ? PRIMARY_COLOR : 'transparent' }}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter("pending")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === "pending" 
                  ? 'text-white' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
              style={{ backgroundColor: statusFilter === "pending" ? PRIMARY_COLOR : 'transparent' }}
            >
              Pending
            </button>
            <button
              onClick={() => setStatusFilter("approved")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === "approved" 
                  ? 'text-white' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
              style={{ backgroundColor: statusFilter === "approved" ? PRIMARY_COLOR : 'transparent' }}
            >
              Approved
            </button>
          </div>
        </div>

        {/* Events List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: PRIMARY_COLOR }} />
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-500">No events found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div key={event.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{event.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{event.description.substring(0, 100)}...</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    event.status === 'approved' 
                      ? 'bg-green-100 text-green-800'
                      : event.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {event.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                  <div>📍 {event.location}</div>
                  <div>🕐 {new Date(event.event_date).toLocaleDateString()}</div>
                  <div>🎯 {event.event_type}</div>
                </div>

                {event.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(event.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-white font-medium transition-colors"
                      style={{ backgroundColor: '#16A34A' }}
                    >
                      <CheckCircle size={16} />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(event.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-white font-medium transition-colors"
                      style={{ backgroundColor: '#DC2626' }}
                    >
                      <XCircle size={16} />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
