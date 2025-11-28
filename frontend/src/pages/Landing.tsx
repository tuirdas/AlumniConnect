import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Users, Briefcase, Calendar, ArrowRight, CheckCircle, ChevronLeft, ChevronRight, Clock, MapPin, MessageSquare } from 'lucide-react'
import api from '../services/api'

interface Event {
  _id: string
  title: string
  event_date: string
  location: string
  department: string
}

interface Announcement {
  _id: string
  title: string
  content: string
  created_at: string
}

function Landing() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loadingEvents, setLoadingEvents] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const eventsRes = await api.get('/api/events').catch(() => ({ data: [] }))
      const announcementsRes = await api.get('/api/announcements').catch(() => ({ data: [] }))
      
      const eventsList = Array.isArray(eventsRes.data) ? eventsRes.data : []
      const announcementsList = Array.isArray(announcementsRes.data) ? announcementsRes.data : []
      
      setUpcomingEvents(eventsList.slice(0, 3))
      setAnnouncements(announcementsList.slice(0, 3))
    } catch (error) {
      console.error('Failed to fetch data:', error)
      setUpcomingEvents([])
      setAnnouncements([])
    } finally {
      setLoadingEvents(false)
    }
  }

  const galleryImages = [
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1517457373614-b7152f800fd1?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop'
  ]

  const features = [
    {
      icon: Users,
      title: 'Connect with Alumni',
      description: 'Build lasting connections with graduates from all departments and batches'
    },
    {
      icon: Briefcase,
      title: 'Job Opportunities',
      description: 'Access exclusive job postings from alumni at leading companies'
    },
    {
      icon: Calendar,
      title: 'Events & Reunions',
      description: 'Stay updated on alumni meetups, reunions, and networking events'
    }
  ]

  const benefits = [
    'Verified alumni network',
    'Exclusive job board',
    'Event registrations with QR tickets',
    'Department-wise networking',
    'Professional community'
  ]

  const news = [
    {
      title: 'Alumni Success Story: From Startup to Scale-up',
      date: 'Nov 25, 2025',
      category: 'Success'
    },
    {
      title: 'New Mentorship Program Launched',
      date: 'Nov 20, 2025',
      category: 'Program'
    },
    {
      title: 'Annual Alumni Meet 2025 - Registrations Open',
      date: 'Nov 15, 2025',
      category: 'Event'
    }
  ]

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % galleryImages.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative min-h-screen bg-gradient-to-br from-primary via-blue-600 to-blue-800 text-white flex items-center overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -mr-48 -mt-48"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full -ml-48 -mb-48"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm">
                <GraduationCap className="w-5 h-5" />
                <span className="text-sm font-medium">Welcome to Alumni Portal</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Connect, Grow, and Give Back
              </h1>
              <p className="text-lg opacity-90 mb-8 max-w-xl">
                Join our vibrant community of alumni making an impact. Network with fellow graduates, explore career opportunities, and contribute to our college's success.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-semibold transition transform hover:scale-105"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 text-white px-8 py-4 rounded-lg font-semibold transition backdrop-blur-sm"
                >
                  Login
                </Link>
              </div>
            </div>
            
            <div className="relative hidden md:flex justify-center items-center">
              <div className="w-64 h-64 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <GraduationCap className="w-40 h-40 opacity-40" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Join Our Alumni Network?</h2>
            <p className="text-gray-600 text-lg">Experience the power of community and career growth</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-8 text-center border-t-4 border-primary">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Carousel */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-12">Gallery</h2>
          
          <div className="relative group">
            <div className="w-full h-96 rounded-lg overflow-hidden shadow-xl">
              <img 
                src={galleryImages[currentSlide]}
                alt={`Gallery ${currentSlide}`}
                className="w-full h-full object-cover transition duration-500"
              />
            </div>

            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-primary/80 hover:bg-primary text-white p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-primary/80 hover:bg-primary text-white p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div className="flex justify-center gap-2 mt-6">
              {galleryImages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`w-3 h-3 rounded-full transition ${
                    idx === currentSlide ? 'bg-primary w-8' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
              <Link to="/events" className="text-primary hover:text-blue-700 font-semibold flex items-center gap-2">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {upcomingEvents.map((event) => (
                <Link key={event._id} to={`/events/${event._id}`}>
                  <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition overflow-hidden h-full">
                    <div className="bg-gradient-to-r from-primary to-blue-700 h-2"></div>
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{event.title}</h3>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-primary" />
                          {new Date(event.event_date).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-primary" />
                          {event.location}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Benefits Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-primary text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold mb-8">Member Benefits</h2>
              <div className="space-y-4">
                {benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 flex-shrink-0 text-accent" />
                    <span className="text-lg">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg p-8 flex items-center justify-center backdrop-blur-sm">
              <div className="text-center">
                <Users className="w-24 h-24 mx-auto mb-4 opacity-40" />
                <p className="text-xl opacity-90">Join thousands of alumni in our network</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* News/Announcements */}
      {announcements.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Latest News</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {announcements.map((announcement) => (
                <div key={announcement._id} className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-6 border-l-4 border-primary">
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-sm text-gray-500">
                      {new Date(announcement.created_at).toLocaleDateString('en-IN')}
                    </div>
                    <MessageSquare className="w-5 h-5 text-primary opacity-50" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{announcement.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-3">{announcement.content}</p>
                  <Link to="/announcements" className="text-primary hover:text-blue-700 text-sm font-medium mt-4 inline-flex items-center gap-1">
                    Read More <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary to-blue-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Join Our Community?</h2>
          <p className="text-lg opacity-90 mb-8">Be part of a network dedicated to growth, support, and giving back</p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 bg-accent hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-semibold transition transform hover:scale-105"
          >
            Get Started Now
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Landing
