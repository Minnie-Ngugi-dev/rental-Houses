import { useQuery } from '@tanstack/react-query'
import { aiService } from '../../services/ai.service.js'

const formatKES = n => `KES ${Number(n).toLocaleString()}`

export default function PriceInsights({ town, propertyType }) {
  const { data, isLoading } = useQuery({
    queryKey: ['price-insights', town, propertyType],
    queryFn: () => aiService.getPriceInsights(town, propertyType),
    enabled: !!(town && propertyType),
    select: r => r.data,
    staleTime: 1000 * 60 * 30,
  })

  if (!town || !propertyType) return null
  if (isLoading) return (
    <div className="bg-blue-50 rounded-xl p-4 animate-pulse">
      <div className="h-3 bg-blue-200 rounded w-40 mb-2" />
      <div className="h-5 bg-blue-200 rounded w-28" />
    </div>
  )
  if (!data?.stats) return null

  const { average, minimum, maximum, sampleSize, priceRange } = data.stats

  return (
    <div className="bg-gradient-to-br from-blue-50 to-sky-50 border border-blue-100 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">📊</span>
        <span className="text-sm font-semibold text-blue-800">Market Insights — {town}</span>
        <span className="text-xs text-blue-500 ml-auto">{sampleSize} listings</span>
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Average</p>
          <p className="text-sm font-bold text-blue-700">{formatKES(average)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Lowest</p>
          <p className="text-sm font-bold text-emerald-600">{formatKES(minimum)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Highest</p>
          <p className="text-sm font-bold text-gray-700">{formatKES(maximum)}</p>
        </div>
      </div>
      <p className="text-xs text-blue-600 mt-3 text-center">
        💡 Fair price range: {formatKES(priceRange.low)} – {formatKES(priceRange.high)}/mo
      </p>
    </div>
  )
}
