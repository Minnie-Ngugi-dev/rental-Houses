import { Link } from 'react-router-dom'
import { Badge, Stars } from '../common/index.jsx'
import { formatKES } from '../../utils/index.js'

export function PropertyCard({ property, onSave, isSaved, compact = false }) {
  const primary = property.images?.find(i => i.isPrimary) || property.images?.[0]

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 group">
      {/* Image */}
      <div className="relative overflow-hidden">
        <Link to={`/properties/${property._id}`}>
          {primary ? (
            <img src={primary.url} alt={property.title}
              className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-44 bg-gradient-to-br from-blue-50 to-sky-100 flex items-center justify-center text-5xl">
              {property.propertyType === 'townhouse' || property.propertyType === 'maisonette' ? '🏡' : '🏢'}
            </div>
          )}
        </Link>

        {/* Overlay badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {property.moderationStatus === 'approved' && (
            <Badge variant="verified">✓ Verified</Badge>
          )}
          {property.isFeatured && (
            <Badge variant="featured">⭐ Featured</Badge>
          )}
        </div>

        <div className="absolute top-3 right-10">
          <Badge variant={property.status === 'vacant' ? 'vacant' : 'occupied'}>
            {property.status === 'vacant' ? '● Vacant' : '○ Occupied'}
          </Badge>
        </div>

        {/* Save button */}
        {onSave && (
          <button
            onClick={(e) => { e.preventDefault(); onSave(property._id) }}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-base shadow transition-all cursor-pointer ${
              isSaved ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-400 hover:text-red-500'
            }`}>
            {isSaved ? '♥' : '♡'}
          </button>
        )}
      </div>

      {/* Content */}
      <Link to={`/properties/${property._id}`} className="block p-4">
        <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
          {property.title}
        </h3>
        <p className="text-xs text-gray-500 mb-3">
          📍 {property.location?.estate ? `${property.location.estate}, ` : ''}{property.location?.town}, {property.location?.county}
        </p>

        <div className="flex gap-3 text-xs text-gray-600 mb-3">
          {property.bedrooms > 0 && <span>🛏 {property.bedrooms}</span>}
          {property.bathrooms > 0 && <span>🚿 {property.bathrooms}</span>}
          {property.size && <span>📐 {property.size.toLocaleString()} sqft</span>}
        </div>

        {property.rating?.count > 0 && (
          <div className="mb-2.5">
            <Stars rating={property.rating.average} count={property.rating.count} />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <span className="text-blue-600 font-bold text-base">{formatKES(property.price?.amount)}</span>
            <span className="text-xs text-gray-400">/{property.price?.period || 'mo'}</span>
          </div>
          <span className="text-xs text-gray-400">👁 {property.viewCount || 0}</span>
        </div>
      </Link>
    </div>
  )
}

export function PropertyFilters({ filters, onChange, onClear }) {
  const { COUNTIES, KENYAN_LOCATIONS, PROPERTY_TYPES, AMENITIES } = require('../../utils/index.js')

  const set = (key, val) => onChange({ ...filters, [key]: val })

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-24">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-900">Filters</h3>
        <button onClick={onClear} className="text-xs text-blue-500 hover:text-blue-700 cursor-pointer font-medium">Clear all</button>
      </div>

      <div className="space-y-5">
        {/* County */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">County</label>
          <select value={filters.county || ''} onChange={e => set('county', e.target.value)}
            className="w-full input-base">
            <option value="">All Counties</option>
            {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Town */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">Town / Area</label>
          <select value={filters.town || ''} onChange={e => set('town', e.target.value)}
            className="w-full input-base">
            <option value="">All Areas</option>
            {(filters.county ? KENYAN_LOCATIONS[filters.county] || [] : Object.values(KENYAN_LOCATIONS).flat())
              .map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Type */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">Property Type</label>
          <div className="grid grid-cols-2 gap-1.5">
            {PROPERTY_TYPES.map(({ value, label }) => (
              <button key={value}
                onClick={() => set('propertyType', filters.propertyType === value ? '' : value)}
                className={`py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${
                  filters.propertyType === value
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'border-gray-200 text-gray-600 hover:border-blue-200 hover:bg-blue-50'
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Budget */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">Budget (KES/month)</label>
          <div className="flex gap-2">
            <input type="number" placeholder="Min" value={filters.minPrice || ''}
              onChange={e => set('minPrice', e.target.value)}
              className="w-full px-2.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
            <input type="number" placeholder="Max" value={filters.maxPrice || ''}
              onChange={e => set('maxPrice', e.target.value)}
              className="w-full px-2.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
        </div>

        {/* Bedrooms */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">Bedrooms</label>
          <div className="flex gap-1.5">
            {[{ value: '', label: 'Any' }, { value: '0', label: 'Studio' }, { value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3+' }].map(({ value, label }) => (
              <button key={value} onClick={() => set('bedrooms', value)}
                className={`flex-1 py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${
                  filters.bedrooms === value
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'border-gray-200 text-gray-600 hover:border-blue-200'
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
