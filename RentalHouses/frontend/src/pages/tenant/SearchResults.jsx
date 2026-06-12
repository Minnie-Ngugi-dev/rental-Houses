// ── SearchResults ──────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProperties } from '../../hooks/useProperties.js'
import { useFavorites, useToggleFavorite } from '../../hooks/useFavorites.js'
import { useAuthStore } from '../../store/authStore.js'
import { useUIStore } from '../../store/uiStore.js'
import { PropertyCard } from '../../components/property/PropertyCard.jsx'
import { Button, PropertySkeleton, EmptyState, Pagination, Select } from '../../components/common/index.jsx'
import { PROPERTY_TYPES, COUNTIES, KENYAN_LOCATIONS, SORT_OPTIONS } from '../../utils/index.js'
import { useDebounce } from '../../hooks/useDebounce.js'

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const user = useAuthStore(s => s.user)
  const addToast = useUIStore(s => s.addToast)

  const [filters, setFilters] = useState({
    county: searchParams.get('county') || '',
    town: searchParams.get('town') || '',
    propertyType: searchParams.get('propertyType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    status: 'vacant',
    sortBy: 'newest',
    page: 1,
    limit: 12,
    q: searchParams.get('q') || '',
  })
  const [searchInput, setSearchInput] = useState(filters.q)
  const debouncedSearch = useDebounce(searchInput, 400)
  const [view, setView] = useState('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const apiFilters = { ...filters, q: debouncedSearch }
  const { data, isLoading, isFetching } = useProperties(apiFilters)
  const properties = data?.properties || []
  const pagination = data?.pagination

  // Favorites
  const { data: favData } = useFavorites({})
  const savedIds = favData?.favorites?.map(f => f.property?._id) || []

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v, page: 1 }))
  const clearFilters = () => setFilters({ county: '', town: '', propertyType: '', minPrice: '', maxPrice: '', bedrooms: '', status: 'vacant', sortBy: 'newest', page: 1, limit: 12, q: '' })

  const FilterPanel = () => (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-900">Filters</h3>
        <button onClick={clearFilters} className="text-xs text-blue-500 hover:text-blue-700 cursor-pointer font-medium">Clear all</button>
      </div>
      <div className="space-y-5">
        <Select label="County" value={filters.county} onChange={v => setFilter('county', v)}
          options={[{ value: '', label: 'All Counties' }, ...COUNTIES.map(c => ({ value: c, label: c }))]} />
        <Select label="Town / Area" value={filters.town} onChange={v => setFilter('town', v)}
          options={[{ value: '', label: 'All Areas' }, ...(filters.county && KENYAN_LOCATIONS[filters.county] ? KENYAN_LOCATIONS[filters.county] : Object.values(KENYAN_LOCATIONS).flat()).map(t => ({ value: t, label: t }))]} />
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Property Type</label>
          <div className="grid grid-cols-2 gap-1.5">
            {PROPERTY_TYPES.map(({ value, label }) => (
              <button key={value} onClick={() => setFilter('propertyType', filters.propertyType === value ? '' : value)}
                className={`py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${filters.propertyType === value ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-200 text-gray-600 hover:border-blue-200'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Budget (KES/month)</label>
          <div className="flex gap-2">
            <input type="number" placeholder="Min" value={filters.minPrice}
              onChange={e => setFilter('minPrice', e.target.value)}
              className="w-full px-2.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
            <input type="number" placeholder="Max" value={filters.maxPrice}
              onChange={e => setFilter('maxPrice', e.target.value)}
              className="w-full px-2.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Bedrooms</label>
          <div className="flex gap-1.5">
            {[{ v: '', l: 'Any' }, { v: '0', l: 'Studio' }, { v: '1', l: '1' }, { v: '2', l: '2' }, { v: '3', l: '3+' }].map(({ v, l }) => (
              <button key={v} onClick={() => setFilter('bedrooms', v)}
                className={`flex-1 py-1.5 text-xs rounded-lg border cursor-pointer transition-all ${filters.bedrooms === v ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-200 text-gray-600 hover:border-blue-200'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Availability</label>
          <div className="flex gap-2">
            {[{ v: 'vacant', l: '● Vacant only' }, { v: '', l: 'All listings' }].map(({ v, l }) => (
              <button key={l} onClick={() => setFilter('status', v)}
                className={`flex-1 py-1.5 text-xs rounded-lg border cursor-pointer transition-all ${filters.status === v ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-200 text-gray-600 hover:border-blue-200'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Search bar */}
      <div className="mb-5 flex gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input value={searchInput} onChange={e => setSearchInput(e.target.value)}
            placeholder="Search by name, location, description..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white" />
        </div>
        <Button variant="outline" onClick={() => setFiltersOpen(!filtersOpen)} className="md:hidden">⚙️ Filters</Button>
      </div>

      <div className="flex gap-6">
        {/* Filters sidebar */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}>
          <div className="md:sticky md:top-6">
            <FilterPanel />
          </div>
        </aside>

        {/* Results */}
        <main className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">
              {isFetching ? 'Searching...' : `${pagination?.total || 0} properties found`}
              {filters.county && <span className="text-gray-400"> in {filters.town || filters.county}</span>}
            </div>
            <div className="flex items-center gap-3">
              <Select value={filters.sortBy} onChange={v => setFilter('sortBy', v)}
                options={SORT_OPTIONS.map(o => ({ value: o.value, label: o.label }))} />
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                {[['⊞', 'grid'], ['≡', 'list']].map(([icon, v]) => (
                  <button key={v} onClick={() => setView(v)}
                    className={`px-2.5 py-1.5 text-sm cursor-pointer transition-colors ${view === v ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array(6).fill(0).map((_, i) => <PropertySkeleton key={i} />)}
            </div>
          ) : properties.length === 0 ? (
            <EmptyState icon="🔍" title="No properties found"
              description="Try adjusting your filters or search terms to find more results."
              action={<Button variant="secondary" onClick={clearFilters}>Clear All Filters</Button>} />
          ) : (
            <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
              {properties.map(p => (
                <PropertyCard key={p._id} property={p} isSaved={savedIds.includes(p._id)}
                  onSave={user ? undefined : () => addToast('Sign in to save properties', 'info')} />
              ))}
            </div>
          )}

          {pagination && (
            <Pagination page={pagination.page} pages={pagination.pages}
              onPage={p => setFilter('page', p)} />
          )}
        </main>
      </div>
    </div>
  )
}
