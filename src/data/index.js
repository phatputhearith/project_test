import { TEMPLES } from './temples.js'
import { ATTRACTIONS } from './attractions.js'
import { RESTAURANTS, CUISINES } from './restaurants.js'
import { CAFES_LIFE } from './cafes.js'
import { HOTELS, HOTEL_TYPES } from './hotels.js'
import { EMERGENCY, IMPORTANT_CONTACTS } from './emergency.js'
import { TRANSPORT_MODES, ROUTES, PICKUP_POINTS, BUDGET_PRESETS, BUDGET_DAILY_ITEMS, TICKET_INFO } from './transport.js'
import { PHOTO_SPOTS, SUNRISE_SUNSET, FIRST_TIME_PLAN, CURATED, SMART_RULES } from './extras.js'
import { CITY_CENTER, ANGKOR_ENTERPRISE, AIRPORT } from './core.js'

export const ALL_PLACES = [...TEMPLES, ...ATTRACTIONS, ...RESTAURANTS, ...CAFES_LIFE, ...HOTELS, ...EMERGENCY]

const BY_ID = {}
for (const p of ALL_PLACES) BY_ID[p.id] = p

export const place = (id) => BY_ID[id] || null

export const TYPE_LABELS = {
  temple: { label: 'Temple', emoji: '🛕', plural: 'Temples' },
  attraction: { label: 'Attraction', emoji: '📸', plural: 'Attractions' },
  food: { label: 'Food', emoji: '🍜', plural: 'Food' },
  hotel: { label: 'Hotel', emoji: '🏨', plural: 'Hotels' },
  emergency: { label: 'Help', emoji: '🚨', plural: 'Help' }
}

export const byType = (type) => ALL_PLACES.filter((p) => p.type === type)

export const foodCategories = Object.keys(CUISINES)

export const cuisineLabel = (key) => (CUISINES[key] ? CUISINES[key] : null)

export const hotelType = (key) => (HOTEL_TYPES[key] ? HOTEL_TYPES[key] : null)

export const typeLabel = (key) => TYPE_LABELS[key]

export const allTags = () => {
  const set = new Set()
  for (const p of ALL_PLACES) for (const t of p.tags) set.add(t)
  for (const p of ALL_PLACES) for (const f of p.facilities) set.add(f)
  return [...set]
}

export { TEMPLES, ATTRACTIONS, RESTAURANTS, CAFES_LIFE, HOTELS, EMERGENCY, CUISINES, HOTEL_TYPES }
export { TRANSPORT_MODES, ROUTES, PICKUP_POINTS, BUDGET_PRESETS, BUDGET_DAILY_ITEMS, TICKET_INFO }
export { PHOTO_SPOTS, SUNRISE_SUNSET, FIRST_TIME_PLAN, CURATED, SMART_RULES }
export { IMPORTANT_CONTACTS }
export { CITY_CENTER, ANGKOR_ENTERPRISE, AIRPORT }