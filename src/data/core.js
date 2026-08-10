export const CITY_CENTER = { lat: 13.3617, lng: 103.8606, label: 'Pub Street / Old Market' }
export const ANGKOR_ENTERPRISE = { lat: 13.4005, lng: 103.868, label: 'Angkor ticket office' }
export const AIRPORT = { lat: 13.4108, lng: 103.8128, label: 'Siem Reap–Angkor International Airport' }

export const W = (file, w = 900) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${w}`

export const defaults = (o) => ({
  rating: 4.5,
  reviewCount: 120,
  priceLevel: 0,
  price: null,
  tags: [],
  facilities: [],
  photo: null,
  phone: null,
  address: '',
  hours: null,
  fee: 0,
  feeNote: '',
  time: 60,
  food: [],
  rooms: [],
  lat: null,
  lng: null,
  sunriseSpot: null,
  sunsetSpot: null,
  photoSpot: null,
  ...o
})