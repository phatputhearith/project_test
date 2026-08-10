import React, { useMemo, useState } from 'react'
import { useI18n } from './i18n.jsx'
import { useStore } from './store.jsx'
import { ALL_PLACES, CUISINES, HOTEL_TYPES, foodCategories } from './data/index.js'
import { distKm, fmtDistance, openNowText } from './utils.js'
import { PlaceCard, EmptyState } from './ui.jsx'
import { Link } from './router.jsx'
import MapView from './map.jsx'

export function ExploreTemples() { return <ListPage kind="temples" /> }
export function ExploreFood() { return <ListPage kind="food" /> }
export function ExploreHotels() { return <ListPage kind="hotels" /> }
export function ExploreAttractions() { return <ListPage kind="attractions" /> }
export function ExploreAll() { return <ListPage kind="all" /> }

const KINDS = {
  temples: { type: 'temple', title: '🛕', sub: 'Angkor temples' },
  food: { type: 'food', title: '🍜', sub: 'Eat & drink' },
  hotels: { type: 'hotel', title: '🏨', sub: 'Stay' },
  attractions: { type: 'attraction', title: '📸', sub: 'Things to do' },
  all: { type: null, title: '🗺️', sub: 'Everything' }
}

function ListPage({ kind }) {
  const { t } = useI18n()
  const store = useStore()
  const cfg = KINDS[kind]
  const [cuisine, setCuisine] = useState('all')
  const [hotelType, setHotelType] = useState('all')
  const [priceRange, setPriceRange] = useState('all')
  const [sort, setSort] = useState(kind === 'food' || kind === 'hotels' ? 'rating' : 'rating')
  const [favOnly, setFavOnly] = useState(false)
  const [openOnly, setOpenOnly] = useState(false)

  const priceLevels = {
    under: [0, 1],
    mid: [2, 3],
    high: [3, 4]
  }

  const list = useMemo(() => {
    let out = ALL_PLACES.filter((p) => {
      if (cfg.type && p.type !== cfg.type) return false
      if (kind === 'food' && cuisine !== 'all' && !p.food.includes(cuisine)) return false
      if (kind === 'hotels' && hotelType !== 'all' && p.hotelType !== hotelType) return false
      if (kind === 'hotels' && priceRange !== 'all') {
        const [lo, hi] = priceLevels[priceRange]
        if (p.priceLevel < lo || p.priceLevel > hi) return false
      }
      if (favOnly && !store.favorites.includes(p.id)) return false
      if (openOnly && !['Open now'].includes(openNowText(p))) return false
      return true
    })

    const from = store.location
    if (sort === 'distance' && from) {
      out = out
        .map((p) => ({ p, d: distKm(from, p) }))
        .filter((x) => x.d != null)
        .sort((a, b) => a.d - b.d)
        .map((x) => x.p)
    } else if (sort === 'price') {
      out = [...out].sort((a, b) => a.priceLevel - b.priceLevel)
    } else if (sort === 'name') {
      out = [...out].sort((a, b) => a.name.localeCompare(b.name))
    } else {
      out = [...out].sort((a, b) => b.rating - a.rating)
    }
    return out
  }, [kind, cuisine, hotelType, priceRange, sort, favOnly, openOnly, store.favorites, store.location])

  return (
    <div>
      <div className="container">
        <h1 className="page-title">{cfg.title} {kind === 'temples' ? t('explore.temples') : kind === 'food' ? t('explore.food') : kind === 'hotels' ? t('explore.hotels') : kind === 'attractions' ? t('c.attractions') : t('home.allPlaces')}</h1>
        <p className="page-sub">{list.length} places{store.location ? ' · distances from your location' : ''}</p>
      </div>

      {kind === 'food' && (
        <div className="chips" style={{ paddingBottom: 4 }}>
          <button className={`chip ${cuisine === 'all' ? 'active' : ''}`} onClick={() => setCuisine('all')}>All</button>
          {foodCategories.map((c) => (
            <button key={c} className={`chip ${cuisine === c ? 'active' : ''}`} onClick={() => setCuisine(c)}>
              {CUISINES[c].emoji} {CUISINES[c].label}
            </button>
          ))}
        </div>
      )}

      {kind === 'hotels' && (
        <>
          <div className="chips" style={{ paddingBottom: 4 }}>
            <button className={`chip ${hotelType === 'all' ? 'active' : ''}`} onClick={() => setHotelType('all')}>All types</button>
            {Object.keys(HOTEL_TYPES).map((k) => (
              <button key={k} className={`chip ${hotelType === k ? 'active' : ''}`} onClick={() => setHotelType(k)}>
                {HOTEL_TYPES[k].emoji} {HOTEL_TYPES[k].label}
              </button>
            ))}
          </div>
          <div className="chips" style={{ paddingBottom: 4 }}>
            <button className={`chip ${priceRange === 'all' ? 'active' : ''}`} onClick={() => setPriceRange('all')}>💰 Any price</button>
            <button className={`chip ${priceRange === 'under' ? 'active' : ''}`} onClick={() => setPriceRange('under')}>Under $20</button>
            <button className={`chip ${priceRange === 'mid' ? 'active' : ''}`} onClick={() => setPriceRange('mid')}>$20–$100</button>
            <button className={`chip ${priceRange === 'high' ? 'active' : ''}`} onClick={() => setPriceRange('high')}>$100+</button>
          </div>
        </>
      )}

      <div className="panel">
        <div className="panel-row" style={{ marginBottom: 8 }}>
          <span className="muted small bold">{t('explore.sortBy')}:</span>
          <SortChip active={sort === 'rating'} onClick={() => setSort('rating')}>{t('explore.rating')} ⭐</SortChip>
          {kind === 'hotels' || kind === 'food' ? (
            <SortChip active={sort === 'price'} onClick={() => setSort('price')}>{t('explore.price')} 💰</SortChip>
          ) : null}
          {store.location && <SortChip active={sort === 'distance'} onClick={() => setSort('distance')}>{t('explore.distance')} 📍</SortChip>}
          <SortChip active={sort === 'name'} onClick={() => setSort('name')}>A–Z</SortChip>
        </div>
        <div className="panel-row">
          <button className={`filt-chip ${openOnly ? 'active' : ''}`} onClick={() => setOpenOnly(!openOnly)}>🕐 {t('explore.openNow')}</button>
          <button className={`filt-chip ${favOnly ? 'active' : ''}`} onClick={() => setFavOnly(!favOnly)}>❤️ {t('explore.favorite')}</button>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState emoji="🌵" text="Nothing matches those filters — try widening them." />
      ) : (
        <div className="grid" style={{ padding: '0 14px' }}>
          {list.map((p) => (
            <PlaceCard key={p.id} place={p} showDistance={sort === 'distance'} from={store.location} />
          ))}
        </div>
      )}
    </div>
  )
}

function SortChip({ active, onClick, children }) {
  return (
    <button className={`filt-chip ${active ? 'active' : ''}`} onClick={onClick}>{children}</button>
  )
}

export function MapPage() {
  const { t } = useI18n()
  const store = useStore()
  const [show, setShow] = useState({
    temple: true,
    food: true,
    hotel: true,
    attraction: true,
    emergency: false
  })
  const visible = useMemo(
    () => ALL_PLACES.filter((p) => p.lat != null && show[p.type]),
    [show]
  )
  const from = store.location

  const legend = [
    { id: 'temple', emoji: '🛕', label: t('c.temples') },
    { id: 'food', emoji: '🍜', label: t('c.food') },
    { id: 'hotel', emoji: '🏨', label: t('c.hotels') },
    { id: 'attraction', emoji: '📸', label: t('c.attractions') },
    { id: 'emergency', emoji: '🚨', label: t('c.help') }
  ]

  return (
    <div>
      <div className="container">
        <h1 className="page-title">🗺️ {t('explore.map')}</h1>
        <p className="page-sub">{t('home.searchHint') ? 'Tap a marker for details' : ''}</p>
        {from && <span className="tag">📍 You: {fmtDistance(0)}</span>}
      </div>
      <div className="legend">
        {legend.map((l) => (
          <button
            key={l.id}
            className={`chip ${show[l.id] ? 'active' : ''}`}
            onClick={() => setShow((s) => ({ ...s, [l.id]: !s[l.id] }))}
          >
            {l.emoji} {l.label}
          </button>
        ))}
      </div>
      <MapView places={visible} center={from} height={420} />
      <div className="list" style={{ padding: '10px 14px' }}>
        {visible.slice(0, 30).map((p) => (
          <Link key={p.id} to={`/place/${p.id}`} className="hcard">
            <div className="thumb" style={{ background: 'linear-gradient(135deg,#1c8a5d,#0c5c3a)' }}>
              <span style={{ fontSize: 32 }}>{p.emoji}</span>
            </div>
            <div className="body">
              <div className="name">{p.name}</div>
              <div className="sub">⭐ {p.rating.toFixed(1)}{from ? ` · ${fmtDistance(distKm(from, p))}` : ''}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}