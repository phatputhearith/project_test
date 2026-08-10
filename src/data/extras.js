// Curated lists, photo spots, sunrise/sunset reference and first-timer plans.

export const PHOTO_SPOTS = [
  { id: 'photo-angkorwat', placeId: 'angkor-wat', time: '06:00', crowd: 'Medium', score: 4.9, note: 'Classic reflection in the north pond, temple silhouetted.' },
  { id: 'photo-ta-prohm', placeId: 'ta-prohm', time: '09:00', crowd: 'Low', score: 4.8, note: 'The strangler figs entwine the east gate — the iconic shot.' },
  { id: 'photo-bayon', placeId: 'bayon', time: '08:00', crowd: 'High', score: 4.8, note: 'The stone faces glow in low morning light.' },
  { id: 'photo-banteaysrei', placeId: 'banteay-srei', time: '08:30', crowd: 'Medium', score: 4.7, note: 'Pink sandstone devata carvings, better before buses arrive.' },
  { id: 'photo-phnombakheng', placeId: 'phnom-bakheng', time: '17:30', crowd: 'High', score: 4.6, note: 'Sunset over the jungle with Angkor Wat far below.' },
  { id: 'photo-srahsrang', placeId: 'srah-srang', time: '05:45', crowd: 'Low', score: 4.5, note: 'Silent sunrise over the wide royal pool.' },
  { id: 'photo-neakpean', placeId: 'neak-pean', time: '10:00', crowd: 'Low', score: 4.4, note: 'Circular islet in the baray — reflections from the walkway.' },
  { id: 'photo-pubstreet', placeId: 'pub-street', time: '19:30', crowd: 'High', score: 4.6, note: 'Neon and steamy grill smoke after dark.' },
  { id: 'photo-kampong-phluk', placeId: 'kampong-phluk', time: '16:00', crowd: 'Medium', score: 4.7, note: 'Stilted homes mirrored in the late-afternoon water.' },
  { id: 'photo-rice', placeId: null, name: 'Cambodian countryside', time: '06:30', crowd: 'Low', score: 4.8, note: 'Rice paddies, palmyras and mist toward Banteay Srei.' }
]

export const SUNRISE_SUNSET = {
  sunriseSpots: ['angkor-wat', 'srah-srang', 'phnom-bakheng'],
  sunsetSpots: ['phnom-bakheng', 'pre-rup', 'x-bar'],
  times: [
    { month: 1, sunrise: '06:30', sunset: '18:10' },
    { month: 2, sunrise: '06:20', sunset: '18:20' },
    { month: 3, sunrise: '06:05', sunset: '18:20' },
    { month: 4, sunrise: '05:50', sunset: '18:20' },
    { month: 5, sunrise: '05:40', sunset: '18:30' },
    { month: 6, sunrise: '05:40', sunset: '18:40' },
    { month: 7, sunrise: '05:45', sunset: '18:40' },
    { month: 8, sunrise: '05:50', sunset: '18:30' },
    { month: 9, sunrise: '05:55', sunset: '18:10' },
    { month: 10, sunrise: '05:55', sunset: '17:50' },
    { month: 11, sunrise: '06:05', sunset: '17:40' },
    { month: 12, sunrise: '06:20', sunset: '17:45' }
  ]
}

export const FIRST_TIME_PLAN = [
  {
    day: 1, title: 'Day 1 — Angkor', emoji: '🛕', items: [
      'angkor-wat', 'angkor-thom', 'bayon', 'ta-prohm'
    ], note: 'Start at 05:00 for the Angkor Wat sunrise, then a classic small-circuit morning. Beat the heat and the buses by lunch.'
  },
  {
    day: 2, title: 'Day 2 — Explore', emoji: '🌾', items: [
      'banteay-srei', 'kampong-phluk', 'sister-srey', 'pub-street'
    ], note: 'Pink sandstone far temples in the morning (combine Kbal Spean), a stilted-village boat in the afternoon, dinner and pub street at night.'
  },
  {
    day: 3, title: 'Day 3 — Relax', emoji: '☕', items: [
      'old-market', 'artisans-angkor', 'angkor-museum'
    ], note: 'Slow morning: market, crafts and the air-conditioned museum. Afternoon massage, a sunset rooftop drink, and one last Khmer feast.'
  }
]

export const CURATED = {
  popularToday: ['angkor-wat', 'ta-prohm', 'pub-street', 'genevieves', 'phare', 'banteay-srei'],
  topRated: ['amansara', 'cuisine-wat-damnak', 'angkor-wat', 'lum-orng'],
  budget: ['mad-monkey', 'curry-walla', 'pub-street-food', 'genevieves', 'funky-flashpacker', 'the-square'],
  family: ['artisans-angkor', 'butterfly-garden', 'kampong-phluk', 'phare', 'bayon', 'sokha-angkor'],
  photoSpots: ['angkor-wat', 'ta-prohm', 'bayon', 'banteay-srei', 'kampong-phluk'],
  sunrise: ['angkor-wat', 'srah-srang', 'phnom-bakheng'],
  night: ['pub-street', 'x-bar', 'miss-wong', 'red-piano', 'night-market', 'phare'],
  hidden: ['lum-orng', 'por-cuisine', 'miss-wong', 'tevys-place', 'curry-walla', 'west-baray']
}

export const SMART_RULES = [
  { like: ['ta-prohm', 'bayon'], also: ['preah-khan', 'banteay-kdei', 'beng-mealea'], reason: 'You seem to love the atmospheric jungle temples.' },
  { like: ['khmer'], also: ['amok-fusion', 'por-cuisine', 'khmer-kitchen'], reason: 'You love Khmer food — these are local favourites.' },
  { like: ['pool'], also: ['sokha-angkor', 'navutu-dreams', 'funky-flashpacker'], reason: 'Pool lovers will enjoy these stays.' },
  { like: ['sunrise', 'sunset'], also: ['phnom-bakheng', 'pre-rup', 'x-bar'], reason: 'Great light-chasers picks in Siem Reap.' },
  { like: ['budget'], also: ['curry-walla', 'blue-pumpkin', 'mad-monkey'], reason: 'Wallet-friendly finds we rate highly.' }
]