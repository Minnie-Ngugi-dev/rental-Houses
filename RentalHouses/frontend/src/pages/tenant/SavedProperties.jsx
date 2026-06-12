import { Link } from 'react-router-dom'
import { useFavorites, useToggleFavorite } from '../../hooks/useFavorites.js'
import { PropertySkeleton, EmptyState, Button, Badge } from '../../components/common/index.jsx'
import { formatKES } from '../../utils/index.js'

function SavedCard({ favorite }) {
  const p = favorite.property
  const { remove } = useToggleFavorite(p?._id)
  if (!p) return null
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all">
      <div className="relative bg-gradient-to-br from-blue-50 to-sky-100 h-40 flex items-center justify-center text-5xl">🏢
        <button onClick={() => remove.mutate()} className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center text-xs cursor-pointer hover:bg-red-600">✕</button>
        <Badge variant={p.status === 'vacant' ? 'vacant' : 'occupied'} className="absolute bottom-2 left-2">{p.status}</Badge>
      </div>
      <div className="p-3">
        <Link to={`/properties/${p._id}`} className="text-sm font-semibold text-gray-900 hover:text-blue-600 line-clamp-1 block">{p.title}</Link>
        <p className="text-xs text-gray-500 mt-0.5">📍 {p.location?.town}, {p.location?.county}</p>
        <p className="text-blue-600 font-bold text-sm mt-1">{formatKES(p.price?.amount)}<span className="text-gray-400 font-normal text-xs">/mo</span></p>
        <div className="flex gap-1.5 mt-2 text-xs text-gray-600">
          {p.bedrooms > 0 && <span>🛏 {p.bedrooms}</span>}
          {p.bathrooms > 0 && <span>🚿 {p.bathrooms}</span>}
        </div>
      </div>
    </div>
  )
}

export default function SavedProperties() {
  const { data, isLoading } = useFavorites({})
  const favorites = data?.favorites || []

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-heading">Saved Properties</h1>
          <p className="text-gray-500 text-sm mt-0.5">{favorites.length} saved propert{favorites.length !== 1 ? 'ies' : 'y'}</p>
        </div>
        <Link to="/search"><Button variant="secondary">Browse More →</Button></Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => <PropertySkeleton key={i} />)}
        </div>
      ) : favorites.length === 0 ? (
        <EmptyState icon="♡" title="No saved properties yet"
          description="Browse listings and tap the heart icon to save properties you love."
          action={<Link to="/search"><Button>Browse Properties →</Button></Link>} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {favorites.map(f => <SavedCard key={f._id} favorite={f} />)}
        </div>
      )}
    </div>
  )
}
