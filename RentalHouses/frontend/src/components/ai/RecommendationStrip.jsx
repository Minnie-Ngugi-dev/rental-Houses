import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { aiService } from '../../services/ai.service.js'
import { useAuthStore } from '../../store/authStore.js'
import { PropertySkeleton } from '../common/index.jsx'

const formatKES = n => `KES ${Number(n).toLocaleString()}`

export default function RecommendationStrip({ limit = 4 }) {
  const user = useAuthStore(s => s.user)
  const { data, isLoading } = useQuery({
    queryKey: ['recommendations', user?._id],
    queryFn: () => aiService.getRecommendations({ limit }),
    select: r => r.data,
    staleTime: 1000 * 60 * 10,
  })

  if (isLoading) return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {Array(4).fill(0).map((_, i) => <PropertySkeleton key={i} />)}
    </div>
  )

  const properties = data?.recommendations || []
  if (!properties.length) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">✨</span>
          <h3 className="font-semibold text-gray-900">
            {data?.personalized ? 'Recommended For You' : 'Featured Picks'}
          </h3>
          {data?.personalized && (
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">AI Personalised</span>
          )}
        </div>
        <Link to="/search" className="text-xs text-blue-500 hover:text-blue-700">View all →</Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {properties.map(p => (
          <Link key={p._id} to={`/properties/${p._id}`}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all group">
            <div className="bg-gradient-to-br from-blue-50 to-sky-100 h-28 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform">🏢</div>
            <div className="p-3">
              <p className="text-xs font-semibold text-gray-900 line-clamp-1 group-hover:text-blue-600">{p.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">📍 {p.location?.town}</p>
              <p className="text-blue-600 font-bold text-sm mt-1">{formatKES(p.price?.amount)}<span className="text-gray-400 font-normal text-xs">/mo</span></p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
