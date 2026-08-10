import React, { useState } from 'react'
import { Link, navigate } from './router.jsx'
import { useStore } from './store.jsx'
import { useI18n } from './i18n.jsx'
import { fmtDistance } from './utils.js'
import { typeLabel, cuisineLabel, hotelType } from './data/index.js'
import { ALL_PLACES } from './data/index.js'
import { haversine } from './utils.js'

export const GRADIENTS = {
  temple: 'linear-gradient(135deg,#1c8a5d,#0c5c3a)',
  attraction: 'linear-gradient(135deg,#7a5cc0,#4a2f8a)',
  food: 'linear-gradient(135deg,#e08a2e,#c2571f)',
  hotel: 'linear-gradient(135deg,#3a7cc0,#1f4f8a)',
  emergency: 'linear-gradient(135deg,#d64545,#8a1f1f)',
  cafe: 'linear-gradient(135deg,#9c6a3a,#5f3d1f)'
}

export function placeGradient(place) {
  if (GRADIENTS[place.type]) return GRADIENTS[place.type]
  if (place.food && place.food.includes('cafe')) return GRADIENTS.cafe
  return 'linear-gradient(135deg,#4a9c6c,#25603f)'
}

export function PlaceMedia({ place, size = 'card' }) {
  const [err, setErr] = useState(false)
  const grad = placeGradient(place)
  return (
    <div
      className="pcard-media"
      style={{ height: size === 'thumb' ? '100%' : 116, background: grad, position: 'relative' }}
    >
      {place.photo && !err && (
        <img
          src={place.photo}
          alt={place.name}
          loading="lazy"
          onError={() => setErr(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      <span
        className="em"
        style={{
          fontSize: size === 'hero' ? 78 : 44,
          filter: size === 'hero' ? 'none' : 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))',
          position: 'relative',
          zIndex: 1
        }}
      >
        {place.emoji}
      </span>
    </div>
  )
}

export function Stars({ rating, reviews }) {
  const full = Math.round(rating)
  return (
    <div className="rating">
      <span className="stars">{'★'.repeat(full)}<span style={{ opacity: 0.3 }}>{'★'.repeat(5 - full)}</span></span>
      <span className="score">{rating.toFixed(1)}</span>
      {reviews != null && <span className="reviews-count">({reviews})</span>}
    </div>
  )
}

export function FavButton({ id, size, className = '' }) {
  const { favorites, toggleFav } = useStore()
  const on = favorites.includes(id)
  return (
    <button
      className={`fav ${on ? 'on' : ''} ${size === 'standalone' ? 'standalone' : ''} ${className}`}
      onClick={(e) => {
        e.stopPropagation()
        e.preventDefault()
        toggleFav(id)
      }}
      aria-label="Favorite"
    >
      {on ? '♥' : '♡'}
    </button>
  )
}

export function PlaceCard({ place, showDistance, from }) {
  const { t } = useI18n()
  const km = showDistance && from ? distanceOf(from, place) : null
  const sub = placeSub(place, t)
  return (
    <Link to={`/place/${place.id}`} className="pcard">
      <PlaceMedia place={place} />
      <FavButton id={place.id} />
      <div className="pcard-body">
        <div className="name">{place.emoji} {place.name}</div>
        <div className="sub">
          {km != null && <span>📍 {fmtDistance(km)} · </span>}
          {sub}
        </div>
        <Stars rating={place.rating} reviews={place.reviewCount} />
      </div>
    </Link>
  )
}

export function HCard({ place, showDistance, from, trailing }) {
  const { t } = useI18n()
  const km = showDistance && from ? distanceOf(from, place) : null
  return (
    <Link to={`/place/${place.id}`} className="hcard">
      <div className="thumb" style={{ background: placeGradient(place) }}>
        <span style={{ fontSize: 36, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>{place.emoji}</span>
      </div>
      <div className="body">
        <div className="name">{place.name}</div>
        <div className="sub">
          {km != null && `📍 ${fmtDistance(km)} · `}
          {placeSub(place, t)}
        </div>
        <Stars rating={place.rating} reviews={place.reviewCount} />
        {trailing}
      </div>
    </Link>
  )
}

function placeSub(place, t) {
  if (place.type === 'food') {
    const c = place.food.map((f) => cuisineLabel(f)?.label || f).join(' · ')
    return <span>{place.price ? `${place.price} · ` : ''}{c}</span>
  }
  if (place.type === 'hotel') {
    const ht = hotelType(place.hotelType)
    return <span>{place.price ? `${place.price} · ` : ''}{ht ? ht.label : ''} · {hotelFacs(place)}</span>
  }
  const tl = typeLabel(place.type)
  return <span>{tl ? tl.label : ''}{place.fee ? ` · $${place.fee}${place.feeNote && !place.feeNote.includes('Included') ? '' : ''}` : ''}</span>
}

function hotelFacs(place) {
  const f = place.facilities
  const bits = []
  if (f.includes('pool')) bits.push('🏊')
  if (f.includes('wifi')) bits.push('📶')
  if (f.includes('breakfast')) bits.push('🍳')
  if (f.includes('parking')) bits.push('🚗')
  return bits.join(' ')
}

function distanceOf(from, place) {
  if (!from || place.lat == null || place.lng == null) return null
  return haversine(from.lat, from.lng, place.lat, place.lng)
}

export function Section({ title, emoji, link, children }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2 className="section-title">{emoji && <span className="esc">{emoji}</span>}{title}</h2>
        {link && <Link to={link} className="section-link">See all →</Link>}
      </div>
      {children}
    </section>
  )
}

export function ChipRow({ options, value, onChange, gold }) {
  return (
    <div className="chips">
      {options.map((o) => (
        <button
          key={o.value}
          className={`chip ${gold ? 'gold' : ''} ${value === o.value || (Array.isArray(value) && value.includes(o.value)) ? 'active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({ emoji = '🌴', text }) {
  return (
    <div className="empty">
      <div className="e">{emoji}</div>
      <div>{text}</div>
    </div>
  )
}

export function openPlace(id) {
  navigate(`/place/${id}`)
}

export function Garland({ ids }) {
  const list = ids.map((id) => ALL_PLACES.find((p) => p.id === id)).filter(Boolean)
  if (!list.length) return null
  return (
    <div className="scroll-x">
      {list.map((p) => (
        <div key={p.id} style={{ width: 132, flexShrink: 0 }}>
          <PlaceCard place={p} />
        </div>
      ))}
    </div>
  )
}

export { ALL_PLACES }