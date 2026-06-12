import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { aiService } from '../../services/ai.service.js'
import { useUIStore } from '../../store/uiStore.js'

const SUGGESTIONS = [
  '1 bedroom near Westlands under 20k',
  '2BR in Karen with parking and wifi',
  'Pet-friendly bedsitter in Kilimani',
  'Furnished studio near JKIA',
  'Family house in Langata with garden',
  'Affordable 2 bedroom Kasarani',
]

export default function AISearchBar({ onResults, className = '' }) {
  const navigate = useNavigate()
  const addToast = useUIStore(s => s.addToast)
  const [query, setQuery] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [parsed, setParsed] = useState(null)
  const inputRef = useRef(null)

  const search = useMutation({
    mutationFn: (q) => aiService.naturalLanguageSearch({ query: q }),
    onSuccess: (res) => {
      setParsed(res.data.parsed)
      if (onResults) onResults(res.data)
      else {
        const p = res.data.parsed
        const params = new URLSearchParams()
        if (p.town) params.set('town', p.town)
        if (p.county) params.set('county', p.county)
        if (p.propertyType) params.set('propertyType', p.propertyType)
        if (p.maxPrice) params.set('maxPrice', p.maxPrice)
        if (p.minPrice) params.set('minPrice', p.minPrice)
        if (p.bedrooms) params.set('bedrooms', p.bedrooms)
        if (query) params.set('q', query)
        navigate(`/search?${params.toString()}`)
      }
    },
    onError: () => addToast('Search failed. Try again.', 'error'),
  })

  const handleSearch = () => {
    if (!query.trim()) return
    setShowSuggestions(false)
    search.mutate(query)
  }

  return (
    <div className={`relative ${className}`}>
      <div className="flex items-center bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="pl-4 text-gray-400 flex-shrink-0">
          {search.isPending ? (
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className="text-xl">✨</span>
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setShowSuggestions(true) }}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder="Try: 2BR near Westlands under 40k with parking..."
          className="flex-1 px-4 py-4 text-sm bg-transparent focus:outline-none placeholder:text-gray-400"
        />
        <button
          onClick={handleSearch}
          disabled={!query.trim() || search.isPending}
          className="m-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap">
          {search.isPending ? 'Searching...' : '🔍 Search'}
        </button>
      </div>

      {/* AI badge */}
      <div className="absolute -top-2 left-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
        AI Powered
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && !query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 shadow-lg z-50 overflow-hidden">
          <p className="px-4 py-2 text-xs text-gray-400 font-medium border-b border-gray-100">Try searching for...</p>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => { setQuery(s); setShowSuggestions(false); inputRef.current?.focus() }}
              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 cursor-pointer transition-colors">
              <span className="text-base">🔍</span>{s}
            </button>
          ))}
        </div>
      )}

      {/* Parsed filters display */}
      {parsed && parsed.confidence > 0.4 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="text-xs text-gray-500">Searching for:</span>
          {parsed.town && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">📍 {parsed.town}</span>}
          {parsed.propertyType && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">🏠 {parsed.propertyType}</span>}
          {parsed.maxPrice && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">💰 under KES {Number(parsed.maxPrice).toLocaleString()}</span>}
          {parsed.amenities?.map(a => <span key={a} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">✓ {a}</span>)}
        </div>
      )}
    </div>
  )
}
