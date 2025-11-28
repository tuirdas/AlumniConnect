import { useState, useEffect } from 'react'
import { useAuth } from '../../App'
import api from '../../services/api'
import { Loader2, AlertCircle, CheckCircle, Upload, Save } from 'lucide-react'

interface ContentData {
  title: string
  subtitle: string
  description: string
  cta_text: string
  hero_image: string | null
}

interface GalleryData {
  images: (string | null)[]
}

function ContentManager() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activeTab, setActiveTab] = useState('homepage')

  const [content, setContent] = useState<ContentData>({
    title: '',
    subtitle: '',
    description: '',
    cta_text: '',
    hero_image: null
  })

  const [sections, setSections] = useState({
    about: { title: '', content: '', image: null },
    contact: { title: '', content: '', image: null },
    features: { title: '', content: '', image: null },
    announcements: { title: '', date: '', image: null },
    news: { title: '', date: '', image: null },
    events: { title: '', date: '', image: null },
    aboutsection: { 
      title: '', 
      description: '', 
      stat1_number: '', 
      stat1_text: '', 
      stat2_number: '', 
      stat2_text: '', 
      stat3_number: '', 
      stat3_text: '' 
    }
  })

  const [gallery, setGallery] = useState<GalleryData>({
    images: []
  })

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    try {
      setLoading(true)
      const homepage = await api.get('/api/admin/content/homepage')
      setContent(homepage.data)
      
      const aboutSection = await api.get('/api/admin/content/sections/about')
      const contactSection = await api.get('/api/admin/content/sections/contact')
      const featuresSection = await api.get('/api/admin/content/sections/features')
      const announcementsSection = await api.get('/api/admin/content/sections/announcements')
      const newsSection = await api.get('/api/admin/content/sections/news')
      const eventsSection = await api.get('/api/admin/content/sections/events')
      const aboutSectionData = await api.get('/api/admin/content/sections/aboutsection')
      
      setSections({
        about: aboutSection.data,
        contact: contactSection.data,
        features: featuresSection.data,
        announcements: announcementsSection.data,
        news: newsSection.data,
        events: eventsSection.data,
        aboutsection: aboutSectionData.data
      })

      const galleryData = await api.get('/api/admin/content/gallery')
      setGallery(galleryData.data)
    } catch (err) {
      setError('Failed to load content')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, section: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setSaving(true)
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/api/admin/content/upload-content-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (activeTab === 'homepage') {
        setContent({ ...content, hero_image: response.data.url })
      } else if (activeTab === 'gallery') {
        const newImages = [...gallery.images, response.data.url]
        setGallery({ images: newImages })
      } else {
        setSections({
          ...sections,
          [section]: { ...sections[section as keyof typeof sections], image: response.data.url }
        })
      }
      setSuccess('Image uploaded successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to upload image')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveGalleryImage = (index: number) => {
    const newImages = gallery.images.filter((_, i) => i !== index)
    setGallery({ images: newImages })
  }

  const handleSaveHomepage = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      await api.post('/api/admin/content/homepage', content)
      setSuccess('Homepage content saved successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to save content')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveSection = async (e: React.FormEvent, sectionKey: string) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const sectionData = sections[sectionKey as keyof typeof sections]
      await api.post('/api/admin/content/sections', {
        section_name: sectionKey,
        title: sectionData.title,
        content: sectionData.content,
        image: sectionData.image
      })
      setSuccess(`${sectionKey} section saved successfully`)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to save section')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const filteredImages = gallery.images.filter(img => img !== null && img !== undefined)
      if (filteredImages.length === 0) {
        setError('Please add at least one image to the gallery')
        setSaving(false)
        return
      }
      await api.post('/api/admin/content/gallery', { images: filteredImages })
      setSuccess('Gallery images saved successfully')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to save gallery images')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Content Manager</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
          <p className="text-danger">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
          <p className="text-success">{success}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('homepage')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'homepage'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Homepage
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'about'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          About Section
        </button>
        <button
          onClick={() => setActiveTab('aboutstats')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'aboutstats'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          About Stats
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'contact'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Contact Section
        </button>
        <button
          onClick={() => setActiveTab('features')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'features'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Features Section
        </button>
        <button
          onClick={() => setActiveTab('gallery')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'gallery'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Gallery (Alumni Moments)
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'announcements'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Quick Announcements
        </button>
        <button
          onClick={() => setActiveTab('news')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'news'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Recent News
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`px-6 py-3 font-medium border-b-2 transition ${
            activeTab === 'events'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Upcoming Events
        </button>
      </div>

      {/* Homepage Tab */}
      {activeTab === 'homepage' && (
        <form onSubmit={handleSaveHomepage} className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hero Title</label>
            <input
              type="text"
              value={content.title}
              onChange={(e) => setContent({ ...content, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
            <input
              type="text"
              value={content.subtitle}
              onChange={(e) => setContent({ ...content, subtitle: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={content.description}
              onChange={(e) => setContent({ ...content, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">CTA Button Text</label>
            <input
              type="text"
              value={content.cta_text}
              onChange={(e) => setContent({ ...content, cta_text: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hero Image</label>
            {content.hero_image && (
              <div className="mb-4 w-full h-48 rounded-lg overflow-hidden">
                <img src={content.hero_image} alt="Hero" className="w-full h-full object-cover" />
              </div>
            )}
            <label className="block px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary transition">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'homepage')}
                disabled={saving}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <Upload className="w-5 h-5" />
                <span>Upload Hero Image</span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Homepage
          </button>
        </form>
      )}

      {/* Quick Announcements Tab */}
      {activeTab === 'announcements' && (
        <form onSubmit={(e) => handleSaveSection(e, 'announcements')} className="bg-white rounded-lg shadow p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">Quick Announcements Section</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Title</label>
            <input
              type="text"
              value={sections.announcements.title}
              onChange={(e) => setSections({
                ...sections,
                announcements: { ...sections.announcements, title: e.target.value }
              })}
              placeholder="e.g., Quick Announcements"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Last Updated Date</label>
            <input
              type="date"
              value={sections.announcements.date}
              onChange={(e) => setSections({
                ...sections,
                announcements: { ...sections.announcements, date: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Header Image</label>
            {sections.announcements.image && (
              <div className="mb-4 w-full h-48 rounded-lg overflow-hidden">
                <img src={sections.announcements.image} alt="Announcements" className="w-full h-full object-cover" />
              </div>
            )}
            <label className="block px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary transition">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'announcements')}
                disabled={saving}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <Upload className="w-5 h-5" />
                <span>Upload Section Image</span>
              </div>
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Section
          </button>
        </form>
      )}

      {/* Recent News Tab */}
      {activeTab === 'news' && (
        <form onSubmit={(e) => handleSaveSection(e, 'news')} className="bg-white rounded-lg shadow p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent News & Updates Section</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Title</label>
            <input
              type="text"
              value={sections.news.title}
              onChange={(e) => setSections({
                ...sections,
                news: { ...sections.news, title: e.target.value }
              })}
              placeholder="e.g., Recent News & Updates"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Last Updated Date</label>
            <input
              type="date"
              value={sections.news.date}
              onChange={(e) => setSections({
                ...sections,
                news: { ...sections.news, date: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Header Image</label>
            {sections.news.image && (
              <div className="mb-4 w-full h-48 rounded-lg overflow-hidden">
                <img src={sections.news.image} alt="News" className="w-full h-full object-cover" />
              </div>
            )}
            <label className="block px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary transition">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'news')}
                disabled={saving}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <Upload className="w-5 h-5" />
                <span>Upload Section Image</span>
              </div>
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Section
          </button>
        </form>
      )}

      {/* Upcoming Events Tab */}
      {activeTab === 'events' && (
        <form onSubmit={(e) => handleSaveSection(e, 'events')} className="bg-white rounded-lg shadow p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">Upcoming Events Section</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Title</label>
            <input
              type="text"
              value={sections.events.title}
              onChange={(e) => setSections({
                ...sections,
                events: { ...sections.events, title: e.target.value }
              })}
              placeholder="e.g., Upcoming Events"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Last Updated Date</label>
            <input
              type="date"
              value={sections.events.date}
              onChange={(e) => setSections({
                ...sections,
                events: { ...sections.events, date: e.target.value }
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Header Image</label>
            {sections.events.image && (
              <div className="mb-4 w-full h-48 rounded-lg overflow-hidden">
                <img src={sections.events.image} alt="Events" className="w-full h-full object-cover" />
              </div>
            )}
            <label className="block px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary transition">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'events')}
                disabled={saving}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <Upload className="w-5 h-5" />
                <span>Upload Section Image</span>
              </div>
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Section
          </button>
        </form>
      )}

      {/* Gallery Tab */}
      {activeTab === 'gallery' && (
        <form onSubmit={handleSaveGallery} className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Carousel Images</h3>
            <p className="text-gray-600 text-sm mb-4">Add images to the "Alumni Moments" carousel on the landing page</p>
            
            {gallery.images.length > 0 && (
              <div className="mb-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                {gallery.images.map((image, idx) => (
                  <div key={idx} className="relative group">
                    <img src={image || ''} alt={`Gallery ${idx}`} className="w-full h-32 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="block px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary transition">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, 'gallery')}
                disabled={saving}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <Upload className="w-5 h-5" />
                <span>Add More Images</span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Gallery
          </button>
        </form>
      )}

      {/* Section Tabs */}
      {['about', 'contact', 'features'].includes(activeTab) && (
        <form onSubmit={(e) => handleSaveSection(e, activeTab)} className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Title</label>
            <input
              type="text"
              value={sections[activeTab as keyof typeof sections].title}
              onChange={(e) =>
                setSections({
                  ...sections,
                  [activeTab]: { ...sections[activeTab as keyof typeof sections], title: e.target.value }
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
            <textarea
              value={sections[activeTab as keyof typeof sections].content}
              onChange={(e) =>
                setSections({
                  ...sections,
                  [activeTab]: { ...sections[activeTab as keyof typeof sections], content: e.target.value }
                })
              }
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Image</label>
            {sections[activeTab as keyof typeof sections].image && (
              <div className="mb-4 w-full h-48 rounded-lg overflow-hidden">
                <img src={sections[activeTab as keyof typeof sections].image} alt="Section" className="w-full h-full object-cover" />
              </div>
            )}
            <label className="block px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary transition">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, activeTab)}
                disabled={saving}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <Upload className="w-5 h-5" />
                <span>Upload Section Image</span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Section
          </button>
        </form>
      )}
    </div>
  )
}

export default ContentManager
