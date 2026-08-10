import { defaults, CITY_CENTER, ANGKOR_ENTERPRISE, AIRPORT } from './core.js'

export const TRANSPORT_MODES = [
  {
    id: 'tuktuk',
    emoji: '🛺',
    label: 'Tuk-tuk',
    desc: 'The classic Siem Reap ride — a motorbike pulling a carriage. Metered apps (PassApp, Grab) work great; always agree the price for the loop routes.',
    pricePerKm: 0.9,
    speedKmh: 20,
    tips: ['App fares are fixed', 'Temple loop: $15-20 a day', 'Always negotiate before riding', 'Tipping $1-2 for a good driver is a bonus'],
    pickup: ['Old Market roundabout', 'Pub Street taxi rank', 'Night Market', 'Any temple car park']
  },
  {
    id: 'taxi',
    emoji: '🚕',
    label: 'Taxi',
    desc: 'Comfortable air-conditioned cars for airport runs, far temples and the floating villages. Book through apps or your hotel.',
    pricePerKm: 1.2,
    speedKmh: 40,
    tips: ['Airport & city ~$12-15', 'Banteay Srei round trip ~$40', 'AC cars only from licensed desks'],
    pickup: ['Airport taxi desk', 'Https taxis at hotels', 'Grab app']
  },
  {
    id: 'tcb',
    emoji: '🚐',
    label: 'Tour bus / van',
    desc: 'Shared minibuses for sunrise tours and far sites like Beng Mealea or Koh Ker. Cheapest for solo travellers; runs set circuits.',
    pricePerKm: 0.5,
    speedKmh: 35,
    tips: ['Sunrise tours ~$15-25pp', 'Koh Ker full day ~$45pp', 'Buy tickets at any hotel desk'],
    pickup: ['Hotel lobbies (arranged)', 'Old Market tour desks']
  },
  {
    id: 'bicycle',
    emoji: '🚲',
    label: 'Bicycle',
    desc: 'Flat, quiet roads make the small circuit (12-18 km) easy and lovely on two wheels. Rented for $1-3 a day. Watch the heat — go early.',
    pricePerKm: 0.05,
    speedKmh: 12,
    tips: ['Rental $1-3/day', 'Small circuit: 2-3 hours', 'Take water and sunscreen', 'Buy the Angkor pass card for entry'],
    pickup: ['Most hostels & hotels', 'Bike shops on Sivatha', 'The Green Bike station']
  },
  {
    id: 'ebike',
    emoji: '🛵',
    label: 'Motorbike / e-bike',
    desc: 'E-scooters and e-bikes (from $8/day) cover the whole park quickly. A Cambodian licence (or an accompanying driver) is now required for petrol bikes.',
    pricePerKm: 0.06,
    speedKmh: 30,
    tips: ['e-bikes $8-12/day', 'Petrol needs a licence', 'Park for free by the temples', 'Sunrise to avoid midday heat'],
    pickup: ['e-bike rentals on Sivatha', 'Hotels arrange delivery']
  }
]

export const ROUTES = [
  defaults({ id: 'route-town-angkorwat', name: 'Town centre → Angkor Wat', from: 'pub-street', to: 'angkor-wat', emoji: '🛕', type: 'route',
    tuktuk: { minutes: 15, price: '$2-4' }, taxi: { minutes: 12, price: '$5-7' }, bike: { minutes: 45, price: '$1', note: '6.7 km' },
    desc: 'Straight down Charles de Gaulle / Apsara Road. Sunrise drivers know the best viewpoint car parks.',
    bestMode: '🛺 Tuk-tuk (from $2) or 🚲 bike at dawn' }),
  defaults({ id: 'route-town-banteaysrei', name: 'Town centre → Banteay Srei', from: 'pub-street', to: 'banteay-srei', emoji: '🌸', type: 'route',
    tuktuk: { minutes: 55, price: '$15-20' }, taxi: { minutes: 45, price: '$30-40' }, bike: { minutes: 180, price: 'rental', note: '32 km' },
    desc: 'One long straight road northeast through evergreen countryside and a great silk/rice scenery. Combine with Kbal Spean.',
    bestMode: '🚕 Taxi or 🛺 tuk-tuk — a full half-day trip' }),
  defaults({ id: 'route-town-bengmealea', name: 'Town centre → Beng Mealea', from: 'pub-street', to: 'beng-mealea', emoji: '🏯', type: 'route',
    tuktuk: { minutes: 110, price: '$30-40' }, taxi: { minutes: 90, price: '$50-60' }, bike: { minutes: 300, price: 'not advised', note: '64 km' },
    desc: 'An adventurous half-day through sugarcane and jungle; many drivers will wait while you explore the ruins.',
    bestMode: '🧑‍🤝‍🧑 Shared taxi or early tuk-tuk + Banteay Srei combo' }),
  defaults({ id: 'route-town-floating', name: 'Town centre → Kampong Phluk', from: 'pub-street', to: 'kampong-phluk', emoji: '🛶', type: 'route',
    tuktuk: { minutes: 40, price: '$8-12' }, taxi: { minutes: 35, price: '$15-20' }, bike: { minutes: 120, note: '16 km' },
    desc: 'South on National Road 6, then through rice fields to the pier. Boat fee is separate (~$15-20).',
    bestMode: '🛺 Tuk-tuk to the pier, then the boat' }),
  defaults({ id: 'route-town-airport', name: 'Town centre → Airport (new)', from: 'pub-street', to: 'airport', emoji: '✈️', type: 'route',
    tuktuk: { minutes: 0, price: 'not advised' }, taxi: { minutes: 55, price: '$25-30' }, bike: { minutes: 0, note: '~40 km' },
    desc: 'The new Siem Reap Angkor International airport sits 40 km east of town on National Road 6. Allow 60+ minutes by car.',
    bestMode: '🚕 Taxi / shuttle — allow 60-75 min' }),
  defaults({ id: 'route-town-phnompenh', name: 'Siem Reap → Phnom Penh', from: 'pub-street', to: null, emoji: '🚌', type: 'route',
    tuktuk: { minutes: 0, price: 'n/a' }, taxi: { minutes: 300, price: '$50-60' }, bike: { minutes: 0, note: '314 km' },
    desc: 'Buses (Giant Ibis, Mekong Express) run the highway in about 5-6 hours for $12-18. Or fly — the airport is 40 km away.',
    bestMode: '🚌 Sleeper/normal bus or ✈️ flight' })
]

export const PICKUP_POINTS = [
  { name: 'Old Market roundabout', emoji: '📍', from: 'Pub Street', to: 'Everywhere', desc: 'The transport hub — taxis, tuk-tuks and bike rentals all wait here.' },
  { name: 'Pub Street taxi rank', emoji: '🛺', from: 'Town centre', to: 'Airport / Phnom Penh', desc: 'Licensed taxis; agree the fare before getting in.' },
  { name: 'Night Market corner', emoji: '🌙', from: 'Evening', to: 'Hotels', desc: 'Cheap tuk-tuk runs back to your hotel after dinner.' },
  { name: 'Angkor ticket office', emoji: '🎟️', from: 'Angkor Enterprise', to: 'Temple entries', desc: 'Buy your pass here and 90% of drivers will wait for you on the loop.' },
  { name: 'Angkor Wat car park', emoji: '🛕', from: 'Sunrise', to: 'All temples', desc: 'Where sunrise tuk-tuks drop you; agree pickup time and exit gate first.' }
]

export const BUDGET_PRESETS = {
  backpacker: { label: 'Backpacker', emoji: '🎒', hotel: 15, food: 12, transport: 5, tickets: 12, note: '$25-$40/day — hostels, street food and shared transport.' },
  normal: { label: 'Normal', emoji: '🙂', hotel: 45, food: 25, transport: 15, tickets: 25, note: '$50-$100/day — boutique hotels, restaurants and private tuk-tuks.' },
  luxury: { label: 'Luxury', emoji: '👑', hotel: 250, food: 80, transport: 50, tickets: 40, note: '$150+/day — resorts, fine dining and private transfers.' }
}

export const BUDGET_DAILY_ITEMS = [
  { key: 'hotel', label: 'Hotel', emoji: '🏨' },
  { key: 'food', label: 'Food', emoji: '🍜' },
  { key: 'transport', label: 'Transport', emoji: '🛺' },
  { key: 'tickets', label: 'Temple tickets', emoji: '🎟️' }
]

export const TICKET_INFO = {
  name: 'Angkor Archaeological Park',
  offices: [
    { name: 'Angkor Enterprise ticket office', emoji: '🎟️', address: 'Charles de Gaulle Blvd, ~2 km before Angkor Wat', hours: '05:00-17:30' },
    { name: 'Online (recommended)', emoji: '🌐', address: 'angkorpass.angkorenterprise.gov.kh', hours: '24 hours', note: 'Pay with card; QR pass on your phone.' },
    { name: 'Teatri Pass Sales', emoji: '🎫', address: 'Large complex on National Road 6 (coming from town)', hours: '04:30-17:30' }
  ],
  passes: [
    { name: '1-Day Pass', price: 37, valid: 'Single day', note: 'Covers every temple in the park, Monuments, Rolous, Banteay Srei, Kbal Spean.' },
    { name: '3-Day Pass', price: 62, valid: 'Any 3 days within 10', note: 'Best value for most visitors — buy this.' },
    { name: '7-Day Pass', price: 72, valid: 'Any 7 days within a month', note: 'For slow travellers and photographers.' }
  ],
  rules: [
    'Photo with your pass: your ticket is personalised and checked at each temple.',
    'Dress respectfully — cover shoulders and knees at all temple sites.',
    'No drones inside the park. No scooter riding inside (temple compounds).',
    'Use the official walkways; climbing the monuments is dangerous and banned.',
    'Beng Mealea & Kbal Spean need the pass; Koh Ker and Beng Mealea have separate site tickets.',
    'Sunrise tickets: arrive at the West (front) gate from 05:00 — no booking needed.'
  ],
  sunriseRules: 'Nobody needs a separate sunrise ticket — your Angkor Pass is valid from the day of purchase. Queue from about 05:00 at the West Gate for Angkor Wat reflection shots.'
}