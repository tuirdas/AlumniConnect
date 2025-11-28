import { Link } from 'react-router-dom'
import { GraduationCap, Users, Briefcase, Calendar, ArrowRight, CheckCircle } from 'lucide-react'

function Landing() {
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

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900">Alumni Portal</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium">
                Login
              </Link>
              <Link to="/signup" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-primary to-primary-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Your Alumni Network Awaits
            </h1>
            <p className="text-xl text-primary-100 mb-8">
              Connect with fellow graduates, discover career opportunities, and stay engaged with your alma mater through our exclusive alumni portal.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/signup" className="btn bg-white text-primary hover:bg-gray-100 px-6 py-3 text-lg">
                Join Now <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/admin/login" className="btn border-2 border-white text-white hover:bg-white/10 px-6 py-3 text-lg">
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need to Stay Connected
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our alumni portal provides all the tools and features you need to maintain your professional network and stay engaged with your college community.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-neutral-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Why Join Our Alumni Network?
              </h2>
              <p className="text-gray-600 mb-8">
                Become part of a thriving community of graduates who are making a difference in their careers and giving back to their alma mater.
              </p>
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Ready to Join?
              </h3>
              <p className="text-gray-600 mb-6">
                Registration is open for final-year students and alumni. Verify your registration number to get started.
              </p>
              <Link to="/signup" className="btn-primary w-full py-3 text-center block">
                Create Your Account
              </Link>
              <p className="text-center text-sm text-gray-500 mt-4">
                Already have an account? <Link to="/login" className="text-primary hover:underline">Login here</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-primary-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-6 h-6" />
              <span className="font-semibold">Alumni Portal</span>
            </div>
            <p className="text-primary-200 text-sm">
              &copy; {new Date().getFullYear()} Alumni Portal. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
