import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Users, Briefcase, Calendar, ArrowRight, CheckCircle, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react'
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

interface HomepageContent {
  title: string
  subtitle: string
  description: string
  cta_text: string
  hero_image?: string
}

function Landing() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [homepageContent, setHomepageContent] = useState<HomepageContent>({
    title: 'Alumni Portal',
    subtitle: 'Connect, Grow, and Give Back',
    description: 'Join our vibrant community of alumni making an impact',
    cta_text: 'Get Started'
  })
  const [loadingEvents, setLoadingEvents] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const homepageRes = await api.get('/api/admin/content/homepage').catch(() => ({ data: {} }))
      setHomepageContent({
        title: homepageRes.data.title || 'Alumni Portal',
        subtitle: homepageRes.data.subtitle || 'Connect, Grow, and Give Back',
        description: homepageRes.data.description || 'Join our vibrant community of alumni making an impact',
        cta_text: homepageRes.data.cta_text || 'Get Started',
        hero_image: homepageRes.data.hero_image
      })

      const eventsRes = await api.get('/api/events').catch(() => ({ data: [] }))
      const announcementsRes = await api.get('/api/announcements').catch(() => ({ data: [] }))
      
      const eventsList = Array.isArray(eventsRes.data) ? eventsRes.data : []
      const announcementsList = Array.isArray(announcementsRes.data) ? announcementsRes.data : []
      
      setUpcomingEvents(eventsList.slice(0, 3))
      setAnnouncements(announcementsList.slice(0, 3))
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoadingEvents(false)
    }
  }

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

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % (upcomingEvents.length || 1))
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + (upcomingEvents.length || 1)) % (upcomingEvents.length || 1))
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative min-h-screen bg-gradient-to-br from-primary via-blue-600 to-blue-800 text-white flex items-center">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -mr-48 -mt-48"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full -ml-48 -mb-48"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                {homepageContent.title}
              </h1>
              <h2 className="text-2xl md:text-3xl font-light mb-4 opacity-90">
                {homepageContent.subtitle}
              </h2>
              <p className="text-lg opacity-90 mb-8 max-w-xl">
                {homepageContent.description}
              </p>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 bg-accent hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-semibold transition transform hover:scale-105"
              >
                {homepageContent.cta_text}
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            
            <div className="relative">
              {homepageContent.hero_image ? (
                <img 
                  src={homepageContent.hero_image} 
                  alt="Hero" 
                  className="w-full rounded-lg shadow-2xl"
                />
              ) : (
                <div className="w-full h-96 bg-white/10 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-32 h-32 opacity-30" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Join Our Alumni Network?</h2>
            <p className="text-gray-600 text-lg">Experience the power of our alumni community</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white rounded-lg shadow p-8 hover:shadow-lg transition text-center">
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

      {/* Upcoming Events Carousel */}
      {upcomingEvents.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-12">Upcoming Events</h2>
            
            <div className="relative">
              <div className="bg-white rounded-lg shadow-lg p-8 min-h-64">
                {upcomingEvents[currentSlide] && (
                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-4">
                        {upcomingEvents[currentSlide].title}
                      </h3>
                      <div className="space-y-3 text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-primary" />
                          {new Date(upcomingEvents[currentSlide].event_date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-primary" />
                          {upcomingEvents[currentSlide].location}
                        </div>
                      </div>
                      <Link
                        to="/events"
                        className="mt-6 inline-flex items-center gap-2 text-primary hover:text-blue-700 font-semibold"
                      >
                        View All Events <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={prevSlide}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-14 bg-primary text-white p-2 rounded-full hover:bg-blue-700"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-14 bg-primary text-white p-2 rounded-full hover:bg-blue-700"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              <div className="flex justify-center gap-2 mt-6">
                {upcomingEvents.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`w-3 h-3 rounded-full transition ${
                      idx === currentSlide ? 'bg-primary' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Announcements Section */}
      {announcements.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Latest News</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {announcements.map((news) => (
                <div key={news._id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
                  <div className="text-sm text-gray-500 mb-2">
                    {new Date(news.created_at).toLocaleDateString()}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">{news.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-3">{news.content}</p>
                </div>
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
                    <CheckCircle className="w-6 h-6 flex-shrink-0" />
                    <span className="text-lg">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg p-8 flex items-center justify-center">
              <div className="text-center">
                <Users className="w-24 h-24 mx-auto mb-4 opacity-50" />
                <p className="text-xl opacity-90">Join thousands of alumni in our network</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-900 to-primary text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Connect?</h2>
          <p className="text-lg opacity-90 mb-8">Join our alumni community and unlock exclusive opportunities</p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 bg-accent hover:bg-orange-600 text-white px-8 py-4 rounded-lg font-semibold transition transform hover:scale-105"
          >
            {homepageContent.cta_text}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Landing
