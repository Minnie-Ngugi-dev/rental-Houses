import { Link, useNavigate } from 'react-router-dom'
import { useProperties } from '../../hooks/useProperties.js'
import { PropertyCard } from '../../components/property/PropertyCard.jsx'
import { PropertySkeleton, Button } from '../../components/common/index.jsx'
import AISearchBar from '../../components/ai/AISearchBar.jsx'
import { PROPERTY_TYPES } from '../../utils/index.js'

export default function LandingPage() {
  const navigate = useNavigate()
  const { data, isLoading } = useProperties({ status: 'vacant', isFeatured: true, limit: 6 })
  const featured = data?.properties || []

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #F0FDF4 50%, #FFF7ED 100%)' }}>
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 18px 18px, rgba(59,130,246,0.08) 1px, transparent 0)', backgroundSize: '36px 36px' }} />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 lg:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur border border-blue-100 rounded-full px-4 py-1.5 text-xs text-blue-700 font-semibold mb-7 shadow-sm">
            🏠 Kenya's Most Trusted Property Platform
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 mb-5 leading-tight font-heading">
            Find Your Perfect Home<br />
            <span className="text-gradient">Verified, Fast & Scam-Free</span>
          </h1>
          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
            Browse 500+ verified listings across Kenya. AI-powered search, real-time chat, M-Pesa payments.
          </p>
          <div className="max-w-2xl mx-auto">
            <AISearchBar />
          </div>
          <div className="flex flex-wrap justify-center gap-10 mt-14">
            {[['500+','Verified Listings'],['200+','Verified Agents'],['✨','AI Matching'],['🔒','M-Pesa Escrow']].map(([n,l]) => (
              <div key={l} className="text-center">
                <div className="text-3xl font-black text-blue-600">{n}</div>
                <div className="text-xs text-gray-500 mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="bg-white border-y border-gray-100 py-6">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[['✅','Verified Listings','Reviewed by our team'],['🚫','No Upfront Fees','Pay only when you move in'],['✨','AI-Powered','Smart matching engine'],['💳','M-Pesa Secure','Escrow-protected payments']].map(([icon,title,desc]) => (
            <div key={title} className="flex flex-col items-center text-center gap-1">
              <span className="text-2xl">{icon}</span>
              <span className="text-sm font-semibold text-gray-800">{title}</span>
              <span className="text-xs text-gray-500">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 font-heading">Featured Properties</h2>
            <p className="text-gray-500 text-sm mt-1">Handpicked verified listings</p>
          </div>
          <Link to="/search" className="btn-secondary text-sm">View All →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading ? Array(6).fill(0).map((_,i) => <PropertySkeleton key={i} />) : featured.map(p => <PropertyCard key={p._id} property={p} />)}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-br from-blue-50 to-sky-50/50 py-16">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-900 font-heading text-center mb-10">How Nyumba Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[['1','✨','AI Search','Type what you need in plain English — our AI understands.'],['2','✅','Connect Safely','Verified landlords and agents. Real-time chat. No fake listings.'],['3','💳','Pay Securely','M-Pesa escrow holds deposits until you move in safely.']].map(([n,icon,title,desc]) => (
              <div key={n} className="text-center bg-white rounded-2xl p-7 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white text-xl font-black flex items-center justify-center mx-auto mb-4 font-heading">{n}</div>
                <div className="text-3xl mb-3">{icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by type */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-gray-900 font-heading mb-8 text-center">Browse by Type</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[['🏠','Bedsitter','bedsitter','From KES 8K'],['🏢','1 Bedroom','1br','From KES 15K'],['🏡','2 Bedrooms','2br','From KES 25K'],['🏘️','Townhouse','townhouse','From KES 80K']].map(([icon,label,type,from]) => (
            <Link key={type} to={`/search?propertyType=${type}`}
              className="flex flex-col items-center gap-2 p-5 bg-white rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all text-center group">
              <span className="text-4xl group-hover:scale-110 transition-transform">{icon}</span>
              <span className="text-sm font-semibold text-gray-900">{label}</span>
              <span className="text-xs text-gray-400">{from}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 pb-16">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-10 text-white text-center">
          <h2 className="text-2xl font-bold mb-2 font-heading">List Your Property or Join as an Agent</h2>
          <p className="text-blue-100 mb-7 text-sm">Reach thousands of verified tenants. AI-enhanced listings. Free for first month.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register?role=landlord" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-all">🏘️ List a Property</Link>
            <Link to="/register?role=agent" className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 border border-white/30 text-white rounded-xl font-semibold text-sm hover:bg-white/30 transition-all">👤 Join as Agent</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
