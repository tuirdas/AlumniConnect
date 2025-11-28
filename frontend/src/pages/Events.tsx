import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Card from '../components/Card'
import Badge from '../components/Badge'
import { Calendar, MapPin, Users, IndianRupee, Loader2 } from 'lucide-react'

interface Event {
  id: string
  _id?: string
  title: string
  department: string
  description: string
  event_date: string
  location: string
  is_paid: boolean
  fee_amount: number
  attendees_count: number
  created_at: string
}

function Events() {
  const [events, setEvents] = useState<Event[]>([])
  const [featuredEventIds, setFeaturedEventIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const eventsRes = await api.get('/api/events')
      const events = Array.isArray(eventsRes.data) 
        ? eventsRes.data.map(e => ({...e, id: e._id || e.id})) 
        : []
      setEvents(events)

      const featuredRes = await api.get('/api/admin/content/events-featured').catch(() => ({ data: { event_ids: [] } }))
      setFeaturedEventIds(featuredRes.data.event_ids || [])
    } catch (err) {
      setError('Failed to load events')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const sortedEvents = events.sort((a, b) => {
    const aFeatured = featuredEventIds.includes(a.id || a._id || '')
    const bFeatured = featuredEventIds.includes(b.id || b._id || '')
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
          <h1 className="text-2xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-600 mt-1">Discover alumni events and reunions</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-danger mb-6">
          {error}
        </div>
      )}

      {sortedEvents.length === 0 ? (
        <Card className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Events Yet</h3>
          <p className="text-gray-600">Check back later for upcoming events and reunions.</p>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedEvents.map((event) => {
            const eventId = event.id || event._id
            const isFeatured = featuredEventIds.includes(eventId)
            return (
              <Link key={eventId} to={`/events/${eventId}`}>
                <Card hover className="h-full relative">
                  {isFeatured && (
                    <div className="absolute top-3 right-3 bg-accent text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Featured
                    </div>
                  )}
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant={event.is_paid ? 'accent' : 'success'}>
                      {event.is_paid ? 'Paid' : 'Free'}
                    </Badge>
                    {event.department !== 'All' && (
                      <Badge variant="neutral">{event.department}</Badge>
                    )}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {event.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {event.description}
                  </p>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      {formatDate(event.event_date)}
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      {event.location}
                    </div>
                    {event.is_paid && (
                      <div className="flex items-center gap-2 text-accent font-semibold">
                        <IndianRupee className="w-4 h-4" />
                        ₹{event.fee_amount}
                      </div>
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

export default Events
