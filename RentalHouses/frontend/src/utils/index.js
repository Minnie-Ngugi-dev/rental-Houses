// src/utils/formatters.js
import { formatDistanceToNow, format } from 'date-fns'

export const formatKES = (amount) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)

export const formatDate = (date) => format(new Date(date), 'dd MMM yyyy')
export const timeAgo = (date) => formatDistanceToNow(new Date(date), { addSuffix: true })
export const formatNumber = (n) => new Intl.NumberFormat('en-KE').format(n)

// src/utils/constants.js
export const PROPERTY_TYPES = [
  { value: 'bedsitter', label: 'Bedsitter' },
  { value: 'studio',    label: 'Studio' },
  { value: '1br',       label: '1 Bedroom' },
  { value: '2br',       label: '2 Bedrooms' },
  { value: '3br',       label: '3 Bedrooms' },
  { value: '4br+',      label: '4+ Bedrooms' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'maisonette',label: 'Maisonette' },
  { value: 'commercial',label: 'Commercial' },
]

export const PROPERTY_STATUSES = [
  { value: 'vacant',           label: 'Vacant',           color: 'sky' },
  { value: 'occupied',         label: 'Occupied',         color: 'gray' },
  { value: 'under_maintenance',label: 'Under Maintenance', color: 'amber' },
  { value: 'coming_soon',      label: 'Coming Soon',      color: 'purple' },
]

export const AMENITIES = [
  { value: 'parking',           label: 'Parking',           icon: '🚗' },
  { value: 'gym',               label: 'Gym',               icon: '💪' },
  { value: 'swimming_pool',     label: 'Swimming Pool',     icon: '🏊' },
  { value: 'security_guard',    label: 'Security Guard',    icon: '👮' },
  { value: 'cctv',              label: 'CCTV',              icon: '📹' },
  { value: 'borehole',          label: 'Borehole',          icon: '💧' },
  { value: 'backup_generator',  label: 'Generator',         icon: '⚡' },
  { value: 'wifi',              label: 'WiFi',              icon: '📶' },
  { value: 'balcony',           label: 'Balcony',           icon: '🌅' },
  { value: 'servant_quarters',  label: 'Servant Quarters',  icon: '🏠' },
  { value: 'garden',            label: 'Garden',            icon: '🌿' },
  { value: 'rooftop',           label: 'Rooftop',           icon: '🏙️' },
  { value: 'elevator',          label: 'Elevator',          icon: '🛗' },
  { value: 'solar',             label: 'Solar',             icon: '☀️' },
  { value: 'piped_water',       label: 'Piped Water',       icon: '🚿' },
  { value: 'prepaid_electricity',label:'Prepaid Electricity',icon: '🔌' },
  { value: 'fibre_ready',       label: 'Fibre Ready',       icon: '🔗' },
  { value: 'furnished',         label: 'Furnished',         icon: '🪑' },
  { value: 'pet_friendly',      label: 'Pet Friendly',      icon: '🐾' },
]

export const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'oldest',     label: 'Oldest First' },
  { value: 'price_asc',  label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating',     label: 'Best Rated' },
]

export const USER_ROLES = {
  tenant:   { label: 'Tenant',   icon: '🏠', color: 'blue' },
  landlord: { label: 'Landlord', icon: '🏘️',  color: 'green' },
  agent:    { label: 'Agent',    icon: '👤', color: 'purple' },
  admin:    { label: 'Admin',    icon: '⚙️',  color: 'gray' },
}

// src/utils/kenyanLocations.js
export const KENYAN_LOCATIONS = {
  'Nairobi': [
    'Westlands', 'Kilimani', 'Lavington', 'Karen', 'Parklands',
    'Kasarani', 'Ruaka', 'Kileleshwa', 'South B', 'South C',
    'Umoja', 'Embakasi', 'Langata', 'Hurlingham', 'Upper Hill',
    'Runda', 'Muthaiga', 'Gigiri', 'Kahawa West', 'Githurai',
    'Zimmerman', 'Pipeline', 'Donholm', 'Buruburu', 'Eastleigh',
    'Pangani', 'Ngara', 'Mlolongo', 'Rongai',
  ],
  'Mombasa': ['Nyali', 'Bamburi', 'Kisauni', 'Likoni', 'Mvita', 'Shanzu', 'Mikindani'],
  'Kisumu':  ['Milimani', 'Mamboleo', 'Kondele', 'Nyalenda', 'Lolwe', 'Migosi'],
  'Nakuru':  ['Milimani', 'Pipeline', 'Section 58', 'Freehold', 'Lanet', 'Flamingo'],
  'Eldoret': ['Elgon View', 'Pioneer', 'Huruma', 'Langas', 'Kapsoya', 'Annex'],
  'Thika':   ['Township', 'Makongeni', 'Gatuanyaga', 'Stadium Road'],
  'Nyeri':   ['Kimathi Way', 'Ruring\'u', 'Gatitu'],
  'Malindi': ['Town Centre', 'Shella', 'Silversands'],
}

export const COUNTIES = Object.keys(KENYAN_LOCATIONS)

export const openWhatsApp = (phone, propertyTitle, url) => {
  const msg = encodeURIComponent(
    `Hi, I found your property on Nyumba and I'm interested in "${propertyTitle}".\n${url || window.location.href}`
  )
  window.open(`https://wa.me/${phone.replace(/\D/g, '')}?text=${msg}`, '_blank')
}
