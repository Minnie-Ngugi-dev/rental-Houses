import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useProperty } from '../../hooks/useProperties.js'
import { useToggleFavorite } from '../../hooks/useFavorites.js'
import { useAuthStore } from '../../store/authStore.js'
import { useUIStore } from '../../store/uiStore.js'
import { reviewService } from '../../services/review.service.js'
import { useQuery } from '@tanstack/react-query'
import { Badge, Button, Stars, StarRating, Alert, Modal, EmptyState, LoadingScreen } from '../../components/common/index.jsx'
import { formatKES, timeAgo, AMENITIES, openWhatsApp } from '../../utils/index.js'

export default function PropertyDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const addToast = useUIStore(s => s.addToast)
  const [activeTab, setActiveTab] = useState('details')
  const [activeImg, setActiveImg] = useState(0)
  const [showContact, setShowContact] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' })
  const [submitting, setSubmitting] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)

  const { data, isLoading, error } = useProperty(id)
  const property = data?.property
  const isSaved = data?.isSaved
  const similar = data?.similar || []

  const { data: reviewsData, refetch: refetchReviews } = useQuery({
    queryKey: ['reviews', 'property', id],
    queryFn: () => reviewService.getReviews('property', id),
    enabled: !!id,
    select: r => r.data,
  })

  const { add: addFav, remove: removeFav } = useToggleFavorite(id)

  const handleSave = () => {
    if (!user) { addToast('Sign in to save properties', 'info'); return }
    if (isSaved) removeFav.mutate()
    else addFav.mutate()
  }

  const handleReviewSubmit = async () => {
    if (!reviewForm.body.trim()) { addToast('Please write a review', 'error'); return }
    setSubmitting(true)
    try {
      await reviewService.createReview('property', id, reviewForm)
      addToast('Review submitted!', 'success')
      setShowReview(false)
      refetchReviews()
    } catch (e) { addToast(e?.message || 'Failed', 'error') }
    finally { setSubmitting(false) }
  }

  if (isLoading) return <LoadingScreen message="Loading property..." />
  if (error || !property) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="text-5xl mb-4">404</div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">Property not found</h2>
      <Button onClick={() => navigate('/search')}>Browse Properties</Button>
    </div>
  )

  const images = property.images || []
  const amenityInfo = (key) => AMENITIES.find(a => a.value === key)

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <nav className="flex items-center gap-2 text-xs text-gray-400 mb-4">
        <Link to="/" className="hover:text-blue-500">Home</Link><span>/</span>
        <Link to="/search" className="hover:text-blue-500">Search</Link><span>/</span>
        <span className="text-gray-600 truncate max-w-48">{property.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Gallery */}
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
            <div className="relative bg-gradient-to-br from-blue-50 to-sky-100">
              {images.length > 0 ? (
                <img src={images[activeImg]?.url} alt={property.title} className="w-full h-72 sm:h-96 object-cover" />
              ) : (
                <div className="w-full h-72 flex items-center justify-center text-8xl">🏢</div>
              )}
              <div className="absolute top-4 left-4 flex gap-2 flex-wrap">
                {property.moderationStatus === 'approved' && <Badge variant="verified">✓ Verified</Badge>}
                {property.isFeatured && <Badge variant="featured">⭐ Featured</Badge>}
                <Badge variant={property.status === 'vacant' ? 'vacant' : 'occupied'}>
                  {property.status === 'vacant' ? '● Vacant' : '○ Occupied'}
                </Badge>
              </div>
              <button onClick={handleSave}
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-md cursor-pointer transition-all ${isSaved ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-400 hover:text-red-500'}`}>
                {isSaved ? '♥' : '♡'}
              </button>
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${activeImg === i ? 'border-blue-500' : 'border-transparent'}`}>
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title block */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 font-heading mb-1">{property.title}</h1>
                <p className="text-gray-500 text-sm">📍 {[property.location?.estate, property.location?.town, property.location?.county].filter(Boolean).join(', ')}</p>
                {property.rating?.count > 0 && <div className="mt-1.5"><Stars rating={property.rating.average} count={property.rating.count} size="md" /></div>}
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-2xl font-black text-blue-600">{formatKES(property.price?.amount)}</div>
                <div className="text-xs text-gray-400">per {property.price?.period || 'month'}</div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3 bg-gray-50 rounded-xl p-4 mb-4">
              {[
                property.bedrooms > 0 && ['🛏', `${property.bedrooms} Beds`],
                property.bathrooms > 0 && ['🚿', `${property.bathrooms} Baths`],
                property.size && ['📐', `${property.size.toLocaleString()} sqft`],
                ['🏘️', property.propertyType?.toUpperCase()],
              ].filter(Boolean).map(([icon, label]) => (
                <div key={label} className="text-center">
                  <div className="text-xl">{icon}</div>
                  <div className="text-xs text-gray-600 mt-0.5 font-medium">{label}</div>
                </div>
              ))}
            </div>
            <Alert variant="warning">
              <strong>Safety:</strong> Never pay money before viewing in person. Nyumba does not facilitate upfront payments.
            </Alert>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="flex border-b border-gray-100">
              {['Details','Amenities','Reviews','Location'].map(t => (
                <button key={t} onClick={() => setActiveTab(t.toLowerCase())}
                  className={`flex-1 py-3.5 text-sm font-medium cursor-pointer transition-all ${activeTab === t.toLowerCase() ? 'text-blue-600 border-b-2 border-blue-500 bg-blue-50/40' : 'text-gray-500 hover:text-gray-700'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="p-6">
              {activeTab === 'details' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-700 leading-relaxed">{property.description}</p>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Lease Terms</h3>
                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                      {[['Deposit', `${property.leaseTerms?.depositMonths || 2} months`],['Min Duration', property.leaseTerms?.minDuration ? `${property.leaseTerms.minDuration} mo` : 'Flexible'],['Pets', property.leaseTerms?.petsAllowed ? '✓ Allowed' : '✗ No'],['Smoking', property.leaseTerms?.smokingAllowed ? '✓ Allowed' : '✗ No']].map(([k,v]) => (
                        <div key={k} className="flex justify-between pb-2 border-b border-gray-50">
                          <span className="text-gray-500">{k}</span><span className="font-medium">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 'amenities' && (
                property.amenities?.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {property.amenities.map(a => {
                      const info = amenityInfo(a)
                      return (
                        <div key={a} className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3.5 py-2.5">
                          <span className="text-xl">{info?.icon || '✓'}</span>
                          <span className="text-sm text-gray-700 font-medium">{info?.label || a}</span>
                        </div>
                      )
                    })}
                  </div>
                ) : <EmptyState icon="🛋️" title="No amenities listed" description="The landlord hasn't specified amenities." />
              )}
              {activeTab === 'reviews' && (
                <div>
                  {reviewsData?.summary?.count > 0 && (
                    <div className="flex items-center gap-6 bg-blue-50 rounded-xl p-4 mb-5">
                      <div className="text-center">
                        <div className="text-4xl font-black text-blue-600">{reviewsData.summary.average}</div>
                        <Stars rating={reviewsData.summary.average} size="md" />
                        <div className="text-xs text-gray-500 mt-1">{reviewsData.summary.count} reviews</div>
                      </div>
                    </div>
                  )}
                  <div className="space-y-4 mb-5">
                    {(reviewsData?.reviews || []).map(r => (
                      <div key={r._id} className="border border-gray-100 rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">{r.author?.firstName?.[0]}</div>
                          <div><p className="text-sm font-semibold">{r.author?.firstName} {r.author?.lastName}</p><Stars rating={r.rating} /></div>
                          <span className="ml-auto text-xs text-gray-400">{timeAgo(r.createdAt)}</span>
                        </div>
                        {r.title && <p className="text-sm font-medium mb-1">{r.title}</p>}
                        <p className="text-sm text-gray-600">{r.body}</p>
                      </div>
                    ))}
                  </div>
                  {!reviewsData?.reviews?.length && <EmptyState icon="⭐" title="No reviews yet" description="Be the first to review this property." />}
                  {user?.role === 'tenant' && <Button onClick={() => setShowReview(true)} variant="secondary">✍ Write a Review</Button>}
                </div>
              )}
              {activeTab === 'location' && (
                <div>
                  <p className="text-sm text-gray-700 mb-3">📍 {[property.location?.address, property.location?.estate, property.location?.town, property.location?.county].filter(Boolean).join(', ')}</p>
                  <div className="bg-gray-100 rounded-xl h-48 flex items-center justify-center text-gray-400 text-sm">🗺️ Map integration — Google Maps renders here</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sticky top-6">
            <h3 className="font-semibold text-gray-900 mb-4">Contact Landlord</h3>
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">{property.owner?.firstName?.[0]}{property.owner?.lastName?.[0]}</div>
              <div>
                <p className="font-semibold text-sm">{property.owner?.firstName} {property.owner?.lastName}</p>
                {property.owner?.rating?.count > 0 && <Stars rating={property.owner.rating.average} count={property.owner.rating.count} />}
              </div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 mb-4">
              <div className="flex justify-between text-sm mb-1"><span className="text-gray-500">Monthly rent</span><span className="font-semibold">{formatKES(property.price?.amount)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Deposit</span><span className="font-semibold">{formatKES((property.leaseTerms?.depositMonths || 2) * (property.price?.amount || 0))}</span></div>
              <div className="border-t border-blue-200 mt-2 pt-2 flex justify-between text-sm font-bold">
                <span>Total to move in</span><span className="text-blue-600">{formatKES(((property.leaseTerms?.depositMonths || 2) + 1) * (property.price?.amount || 0))}</span>
              </div>
            </div>
            <div className="space-y-2.5">
              <Button className="w-full !bg-emerald-500 hover:!bg-emerald-600"
                onClick={() => openWhatsApp(property.owner?.phone || '', property.title)}>
                💬 WhatsApp Landlord
              </Button>
              <Button variant="secondary" className="w-full">📞 Call Landlord</Button>
              <Button variant="outline" className="w-full" onClick={() => setShowContact(true)}>✉️ Send Inquiry</Button>
            </div>
            <div className="flex gap-4 mt-4 pt-4 border-t border-gray-100 text-center">
              <div className="flex-1"><p className="text-sm font-semibold">{property.viewCount || 0}</p><p className="text-xs text-gray-400">Views</p></div>
              <div className="flex-1"><p className="text-sm font-semibold">{property.saveCount || 0}</p><p className="text-xs text-gray-400">Saves</p></div>
            </div>
            <button onClick={() => setReportOpen(true)} className="w-full mt-3 text-xs text-red-400 hover:text-red-600 cursor-pointer">🚩 Report this listing</button>
          </div>
        </div>
      </div>

      <Modal open={showContact} onClose={() => setShowContact(false)} title="Send Inquiry">
        <Alert variant="warning" className="mb-4">Never pay money before viewing in person.</Alert>
        <textarea rows={4} placeholder="Hi, I'm interested in your property..."
          className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none mb-3" />
        <Button className="w-full" onClick={() => { setShowContact(false); addToast('Inquiry sent!', 'success') }}>Send Inquiry</Button>
      </Modal>

      <Modal open={showReview} onClose={() => setShowReview(false)} title="Write a Review">
        <div className="space-y-4">
          <div><label className="text-sm font-medium text-gray-700 block mb-2">Rating</label><StarRating value={reviewForm.rating} onChange={r => setReviewForm(f => ({ ...f, rating: r }))} /></div>
          <input value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))} placeholder="Review title"
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
          <textarea value={reviewForm.body} onChange={e => setReviewForm(f => ({ ...f, body: e.target.value }))} rows={4} placeholder="Share your experience..."
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
          <Button onClick={handleReviewSubmit} loading={submitting} className="w-full">Submit Review</Button>
        </div>
      </Modal>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report Listing">
        <div className="space-y-3">
          <select className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none">
            {[['fake_listing','Fake listing'],['scam_attempt','Scam attempt'],['wrong_information','Wrong info'],['spam','Spam']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <textarea rows={3} placeholder="Describe the issue..." className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 resize-none" />
          <Button variant="danger" className="w-full" onClick={() => { setReportOpen(false); addToast('Report submitted.', 'success') }}>Submit Report</Button>
        </div>
      </Modal>
    </div>
  )
}
