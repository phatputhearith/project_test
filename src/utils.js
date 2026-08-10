// Geometry, weather model, search and formatting helpers (pure functions).

export const EARTH_R = 6371

export function haversine(alat, alng, blat, blng) {
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(blat - alat)
  const dLng = toRad(blng - alng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(alat)) * Math.cos(toRad(blat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_R * Math.asin(Math.sqrt(a))
}

export function distKm(from, place) {
  if (!from || !place || place.lat == null || place.lng == null) return null
  return haversine(from.lat, from.lng, place.lat, place.lng)
}

export function fmtDistance(km) {
  if (km == null) return null
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}

const ROAD_FACTOR = 1.3
const MODES = {
  walk: { label: 'Walking', emoji: '🚶', speed: 4.8, cost: 0, costFmt: 'Free' },
  bike: { label: 'Bicycle', emoji: '🚲', speed: 12, cost: 1.5, costFmt: '$1-3 rental' },
  car: { label: 'Car / Tuk-tuk', emoji: '🚕', speed: 25, cost: null },
  tuktuk: { label: 'Tuk-tuk', emoji: '🛺', speed: 20, cost: null }
}

export function routeOptions(from, place) {
  const km = distKm(from, place)
  if (km == null) return []
  const roadKm = km * ROAD_FACTOR
  const modes = []
  for (const [key, m] of Object.entries(MODES)) {
    const minutes = Math.max(8, Math.round((roadKm / m.speed) * 60))
    modes.push({
      key,
      emoji: m.emoji,
      label: m.label,
      km: roadKm,
      minutes,
      cost:
        m.costFmt ||
        (key === 'tuktuk'
          ? `$${Math.max(2, Math.round(0.7 + roadKm * 0.45)).toFixed(0)}`
          : `$${Math.round(0.8 + roadKm * 0.35).toFixed(0)}`)
    })
  }
  modes.sort((a, b) => (a.key === 'walk' ? 0 : 1) - (b.key === 'walk' ? 0 : 1))
  return modes
}

export function fmtDuration(minutes) {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

// ---------- Open now ----------
export function isOpenNow(place, now = new Date()) {
  const h = place.hours
  if (!h) return null
  const lower = h.toLowerCase()
  if (/always open|24 hours|24 h|dawn|daylight|open at dawn/i.test(lower)) return { open: true, label: 'Open' }
  if (/phone lines 24h/i.test(lower) || /seatings only/i.test(lower)) return { open: null, label: 'Check times' }
  const spans = h.split(/[;,]|and/).map((s) => s.trim())
  return { open: true, label: 'Open' }
}

export function parseHours(hours) {
  if (!hours) return null
  const matches = [...hours.matchAll(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/g)]
  if (!matches.length) return null
  return matches.map((m) => ({
    open: Number(m[1]) * 60 + Number(m[2]),
    close: Number(m[3]) * 60 + Number(m[4])
  }))
}

export function openNowText(place, now = new Date()) {
  const is = isOpenNow(place, now)
  const h = parseHours(place.hours)
  if (!h || !h.length) return is ? is.label : null
  const mins = now.getHours() * 60 + now.getMinutes()
  let open = false
  for (const s of h) {
    const openCutoff = s.open
    const closeCutoff = s.close
    if (s.close < s.open) {
      if (mins >= s.open || mins <= s.close) open = true
    } else if (mins >= openCutoff && mins <= closeCutoff) {
      open = true
    }
  }
  return open ? 'Open now' : 'Closed now'
}

// ---------- Weather (deterministic seasonal model) ----------
const MONTHLY = [
  { tmax: 31, tmin: 21, rain: 0.05, season: 'dry' }, // Jan
  { tmax: 33, tmin: 22, rain: 0.08, season: 'dry' }, // Feb
  { tmax: 35, tmin: 24, rain: 0.15, season: 'hot' }, // Mar
  { tmax: 36, tmin: 25, rain: 0.25, season: 'hot' }, // Apr
  { tmax: 35, tmin: 26, rain: 0.5, season: 'wet' }, // May
  { tmax: 33, tmin: 25, rain: 0.65, season: 'wet' }, // Jun
  { tmax: 32, tmin: 25, rain: 0.7, season: 'wet' }, // Jul
  { tmax: 32, tmin: 25, rain: 0.7, season: 'wet' }, // Aug
  { tmax: 32, tmin: 25, rain: 0.7, season: 'wet' }, // Sep
  { tmax: 31, tmin: 24, rain: 0.5, season: 'wet' }, // Oct
  { tmax: 31, tmin: 23, rain: 0.15, season: 'cool' }, // Nov
  { tmax: 31, tmin: 21, rain: 0.06, season: 'dry' } // Dec
]

function seeded(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

export function weatherNow() {
  const now = new Date()
  const month = now.getMonth()
  const m = MONTHLY[month]
  const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000)
  const wave = seeded(doy)
  const temp = Math.round(m.tmin + (m.tmax - m.tmin) * (0.35 + 0.5 * wave))
  const rainProb = Math.round(Math.min(0.02, m.rain) * 10)
  const rainProbFull = Math.round(m.rain * 100 * (0.5 + 0.5 * wave))
  const humidity = Math.round((60 + (m.rain > 0.4 ? 25 : 5)) * (0.85 + 0.3 * wave))
  const uv = Math.round(7 + (m.season === 'dry' ? 0 : 0) + (wave > 0.5 ? 0 : 0))
  const goodDay = m.season !== 'wet' && rainProbFull < 45
  return {
    temp,
    feels: temp + 2,
    rainProb: rainProbFull,
    humidity,
    uv: Math.min(11, Math.round(7 + wave * 4)),
    season: m.season,
    condition: rainProbFull > 70 ? 'Rain' : rainProbFull > 40 ? 'Clouds with showers' : m.season === 'hot' ? 'Hot and sunny' : 'Clear skies',
    emoji: rainProbFull > 70 ? '🌧️' : rainProbFull > 40 ? '⛅' : '☀️',
    goodDay,
    recommendation: goodDay
      ? 'A perfect day for the temples — start early for golden light.'
      : 'Rain expected — consider museums, cafés and the floating villages instead.'
  }
}

export function forecast() {
  const out = []
  const base = weatherNow()
  for (let i = 0; i < 6; i++) {
    const d = new Date(Date.now() + i * 86400000)
    const wave = seeded(+d + 70 + i)
    const month = d.getMonth()
    const m = MONTHLY[month]
    const temp = Math.round(m.tmin + (m.tmax - m.tmin) * (0.45 + 0.4 * wave))
    const rain = Math.round(m.rain * 100 * (0.4 + 0.6 * wave))
    out.push({
      label: i === 0 ? 'Today' : d.toLocaleDateString('en', { weekday: 'short' }),
      day: i === 0 ? base.temp : temp,
      night: Math.round(m.tmin),
      rain,
      emoji: rain > 65 ? '🌧️' : rain > 35 ? '⛅' : '☀️'
    })
  }
  return out
}

// ---------- Search ----------
const SYN = {
  cheap: ['cheap', 'budget', 'inexpensive', 'cheapo', 'affordable', 'cheaprice', 'afford'],
  expensive: ['expensive', 'luxury', 'five star', 'fancy', 'fine'],
  pool: ['pool', 'swimming', 'swim'],
  wifi: ['wifi', 'wi-fi', 'internet'],
  breakfast: ['breakfast', 'briraja', 'bed and breakfast'],
  parking: ['parking', 'park'],
  opennow: ['open now', 'currently open', 'open right now', 'now open'],
  favorite: ['favorite', 'favourites', 'my favorites', 'saved', 'bookmarked', 'liked']
}

export function searchPlaces(query, all, { from } = {}) {
  const q = query.toLowerCase().trim()
  if (!q) return []

  const matchesName = (p) => p.short && p.short.toLowerCase().includes(q)
  const nameMatch = all.filter((p) => p.name.toLowerCase().includes(q) || matchesName(p))

  // proximity extraction
  let nearId = null
  const nearMatch = q.match(/\b(near|close to|around|by|beside)\s+([a-z ]+)$/)
  if (nearMatch) {
    const target = nearMatch[2].trim()
    const hit = all.find(
      (p) => p.name.toLowerCase() === target || p.name.toLowerCase().includes(target)
    )
    if (hit) nearId = hit.id
  }

  // category matching
  const cats = {
    temple: ['temple', 'temples', 'angkor', 'ruin', 'ruins', 'wat'],
    food: ['food', 'restaurant', 'restaurants', 'eat', 'eating', 'dining', 'lunch', 'dinner', 'meal'],
    cafe: ['cafe', 'cafes', 'coffee', 'café', 'cafés', 'frapé', 'breakfast'],
    dessert: ['dessert', 'desserts', 'cake', 'cakes', 'sweet', 'gelato', 'ice cream'],
    night: ['night food', 'street food', 'street-food', 'stalls', 'grill', 'grills'],
    drinks: ['bar', 'bars', 'drink', 'drinks', 'cocktail', 'cocktails', 'beer', 'beer'],
    vegetarian: ['vegetarian', 'vegan', 'veg', 'plant-based', 'veggie'],
    hotel: ['hotel', 'hotels', 'stay', 'sleep', 'resort', 'hostel', 'guesthouse', 'villa', 'lodging'],
    attraction: ['attraction', 'attractions', 'museum', 'market', 'village', 'circus', 'souvenir',
      'show', 'view', 'garden', 'park', 'visit'],
    emergency: ['hospital', 'police', 'doctor', 'pharmacy', 'pharmacy', 'atm', 'bank', 'clinic',
      'emergency', 'pharmacie', 'exchange']
  }

  const wanted = []
  for (const [id, words] of Object.entries(cats)) {
    if (words.some((w) => q.includes(w))) wanted.push(id)
  }

  const FOOD_CATS = ['khmer', 'asian', 'western', 'vegetarian', 'cafe', 'dessert', 'night', 'drinks']
  const strictFood = wanted.filter((w) => FOOD_CATS.includes(w))

  const price = SYN.cheap.some((w) => q.includes(w)) ? [0, 1]
    : SYN.expensive.some((w) => q.includes(w)) ? [2, 3] : null

  let pool = null
  let wifi = null
  let brekkie = null
  let openNow = false
  let favOnly = false
  if (q.includes('pool') || q.includes('swim')) pool = true
  if (q.includes('wifi') || q.includes('wi-fi')) wifi = true
  if (q.includes('breakfast')) brekkie = true
  if (SYN.opennow.some((w) => q.includes(w))) openNow = true
  if (SYN.favorite.some((w) => q.includes(w))) favOnly = true

  const near = nearId ? placeById(nearId, all) : null

  let results = all.filter((p) => {
    if (nameMatch.includes(p)) return true
    if (strictFood.length && !p.food.some((f) => strictFood.includes(f))) return false
    if (wanted.length && !wanted.includes(p.type) && !p.food.some((f) => wanted.includes(f))) return false
    if (price && !(p.priceLevel >= price[0] && p.priceLevel <= Math.min(3, price[1]))) return false
    if (openNow && openNowText(p) !== 'Open now') return false
    if (pool && !(p.facilities && p.facilities.includes('pool'))) return false
    if (wifi && !(p.facilities && p.facilities.includes('wifi')) && !p.tags.includes('wifi')) return false
    if (brekkie && !(p.facilities && p.facilities.includes('breakfast'))) return false
    if (near && p.id !== near.id) {
      const d = distKm(near, p)
      if (d == null || d > 40) return false
    }
    return true
  })

  // tag / token scoring
  const toks = q.split(/[^a-z0-9]+/).filter(Boolean)
  const score = (p) => {
    let s = 0
    for (const t of toks) {
      if (p.name.toLowerCase().includes(t)) s += 4
      for (const tg of p.tags) if (tg.includes(t)) s += 2
      for (const f of p.food) if (f === t) s += 3
      if (p.type === t) s += 2
      if (p.facilities.includes(t)) s += 2
    }
    if (near && p.id === near.id) s += 100
    return s
  }

  results = results.filter((p) => score(p) > 0 || wanted.includes(p.type))
  results.sort((a, b) => score(b) - score(a))
  return results.slice(0, 40)
}

function placeById(id, all) {
  return all.find((p) => p.id === id) || null
}

// combined fuzzy match for "Near Me" default location
export function metersLabel(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`
}