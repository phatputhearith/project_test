import React, { useState, useEffect } from 'react'
import { navigate } from './router.jsx'
import { useStore, effectiveRating } from './store.jsx'
import { useI18n } from './i18n.jsx'
import { place as getPlace, cuisineLabel, hotelType, typeLabel } from './data/index.js'
import { CITY_CENTER } from './data/index.js'
import { distKm, fmtDistance, routeOptions, fmtDuration, openNowText } from './utils.js'
import { PlaceMedia, Stars, FavButton, GRADIENTS } from './ui.jsx'

const FACILITY_EMOJI = {
  pool: '🏊',
  breakfast: '🍳',
  wifi: '📶',
  parking: '🚗',
  spa: '💆',
  fitness: '🏋️',
  garden: '🌳',
  bar: '🍸',
  bikes: '🚲',
  rooftop: '🛗',
  yoga: '🧘',
  massage: '💆',
  cinema: '🎬',
  restaurant: '🍽️',
  'kids-pool': '👶'
}

export default function PlaceDetail({ id }) {
  const place = getPlace(id)
  const { t } = useI18n()
  const store = useStore()
  if (!place) {
    return (
      <div className="container">
        <div className="empty">
          <div className="e">🤔</div>Place not found
        </div>
        <button className="btn btn-primary btn-block" onClick={() => navigate('/explore')}>Back</button>
      </div>
    )
  }

  useEffect(() => {
    store.pushRecent && store.pushRecent(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const from = store.location || CITY_CENTER
  const km = distKm(from, place)
  const routes = routeOptions(from, place)
  const rating = effectiveRating(place, store.reviews)
  const myReviews = store.reviews[place.id] || []

  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`
  const wazeUrl = `https://waze.com/ul?ll=${place.lat}%2C${place.lng}&navigate=yes`

  return (
    <div className="app-place">
      <div style={{ position: 'relative' }}>
        {place.photo ? (
          <PhotoHero place={place} />
        ) : (
          <div className="detail-hero" style={{ background: GRADIENTS[place.type] || 'linear-gradient(135deg,#1c8a5d,#0c5c3a)' }}>
            <span style={{ fontSize: 78, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.3))' }}>{place.emoji}</span>
          </div>
        )}
        <button className="detail-back" style={{ position: 'absolute' }} onClick={() => navigate(-1)}>←</button>
        <div className="detail-fav" style={{ position: 'absolute' }}><FavButton id={place.id} size="standalone" /></div>
      </div>

      <div className="detail-body">
        <h1 className="detail-title">{place.name}</h1>
        <p className="detail-short">{place.short}</p>
        <Stars rating={rating} reviews={place.reviewCount + myReviews.length} />

        <div className="detail-chips">
          <span className="tag">{typeLabel(place.type)?.emoji} {typeLabel(place.type)?.label}</span>
          {place.type === 'food' && place.food.map((f) => (
            <span key={f} className="tag">{cuisineLabel(f)?.emoji} {cuisineLabel(f)?.label}</span>
          ))}
          {place.type === 'hotel' && hotelType(place.hotelType) && (
            <span className="tag">{hotelType(place.hotelType).emoji} {hotelType(place.hotelType).label}</span>
          )}
          {place.price && <span className="tag">💰 {place.price}</span>}
        </div>

        <div className="facts">
          {place.hours && (
            <div className="fact"><span className="fe">🕐</span><div><div className="fl">{t('place.hours')}</div><div className="fv">{place.hours} <OpenPill place={place} /></div></div></div>
          )}
          {place.fee != null && (
            <div className="fact"><span className="fe">🎟️</span><div><div className="fl">{t('place.fee')}</div><div className="fv">{place.fee === 0 ? (t('price.free')) : `$${place.fee}`}{place.feeNote ? ` · ${place.feeNote}` : ''}</div></div></div>
          )}
          <div className="fact"><span className="fe">⏱️</span><div><div className="fl">{t('place.time')}</div><div className="fv">{fmtDuration(place.time)}</div></div></div>
          {km != null && (
            <div className="fact"><span className="fe">📍</span><div><div className="fl">{t('place.distance')}</div><div className="fv">{fmtDistance(km)} from you</div></div></div>
          )}
          {place.address && (
            <div className="fact" style={{ gridColumn: '1 / -1' }}><span className="fe">🗺️</span><div><div className="fl">Address</div><div className="fv">{place.address}</div></div></div>
          )}
          {place.phone && (
            <div className="fact" style={{ gridColumn: '1 / -1' }}><span className="fe">📞</span><div><div className="fl">Phone</div><a href={`tel:${place.phone}`} className="fv" style={{ color: 'var(--green)' }}>{place.phone}</a></div></div>
          )}
        </div>

        <p className="about-text">{place.desc}</p>

        {place.type === 'hotel' && place.rooms && place.rooms.length > 0 && (
          <FactBlock emoji="🛏️" title={t('hotel.rooms')}>
            <div className="tags">{place.rooms.map((r) => <span key={r} className="tag">🛏️ {r}</span>)}</div>
          </FactBlock>
        )}
        {place.type === 'hotel' && place.facilities && (
          <FactBlock emoji="⭐" title={t('hotel.facilities')}>
            <div className="tags">{place.facilities.map((f) => <span key={f} className="tag">{FACILITY_EMOJI[f] || '✓'} {facilityName(f, t)}</span>)}</div>
          </FactBlock>
        )}

        {place.tags && place.tags.length > 0 && (
          <FactBlock emoji="🏷️" title="Tags">
            <div className="tags">{place.tags.map((tg) => <span key={tg} className="tag"># {tg}</span>)}</div>
          </FactBlock>
        )}

        {place.sunriseSpot && (
          <Highlight emoji="🌅" title={t('home.bestSunrise')} lines={[`Best: ${place.sunriseSpot.bestTime}`, `Arrive ~${place.sunriseSpot.time}`, `Crowd: ${place.sunriseSpot.crowd}`]} />
        )}
        {place.sunsetSpot && (
          <Highlight emoji="🌇" title="Sunset" lines={[`Best: ${place.sunsetSpot.bestTime}`, `Arrive ~${place.sunsetSpot.time}`, `Crowd: ${place.sunsetSpot.crowd}`]} />
        )}
        {place.photoSpot && (
          <Highlight emoji="📸" title={`${t('home.photoSpots')} · ${place.photoSpot.score}/5`} lines={[
            `${t('photo.bestTime')}: ${place.photoSpot.time}`,
            `${t('photo.crowd')}: ${place.photoSpot.crowd}`,
            place.photoSpot.note
          ]} />
        )}

        <div className="divider" />

        <h3 className="section-title" style={{ marginBottom: 8 }}>🧭 {t('place.navigate')}</h3>
        <FromLine from={from} />
        <div style={{ marginTop: 10 }}>
          {routes.map((r) => (
            <div key={r.key} className="route-opt">
              <span className="re">{r.emoji}</span>
              <div style={{ minWidth: 0 }}>
                <div className="rn">{r.label}</div>
                <div className="rd">{fmtDistance(r.km)} · {r.cost}</div>
              </div>
              <div className="rt">{fmtDuration(r.minutes)}</div>
            </div>
          ))}
        </div>
        <div className="push-row">
          <a className="btn btn-primary btn-block" href={mapsUrl} target="_blank" rel="noreferrer">🗺️ {t('place.openMaps')}</a>
          <a className="btn btn-ghost btn-block" href={wazeUrl} target="_blank" rel="noreferrer">🧭 Waze</a>
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>📶 {t('place.offlineRoute')}</p>

        <div className="divider" />
        <TripAddButtons id={place.id} store={store} t={t} />

        <div className="divider" />
        <Reviews id={place.id} place={place} myReviews={myReviews} store={store} t={t} rating={rating} />
      </div>
    </div>
  )
}

function PhotoHero({ place }) {
  const [err, setErr] = useState(false)
  return (
    <div
      className="detail-hero"
      style={{ background: GRADIENTS[place.type] || 'linear-gradient(135deg,#1c8a5d,#0c5c3a)', position: 'relative' }}
    >
      {!err && (
        <img
          src={place.photo}
          alt={place.name}
          onError={() => setErr(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      <span style={{ fontSize: 78, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))', position: 'relative', zIndex: 1 }}>{place.emoji}</span>
    </div>
  )
}

function OpenPill({ place }) {
  const txt = openNowText(place)
  if (!txt) return null
  const open = txt.startsWith('Open')
  return <span className={`offline-pill ${open ? '' : 'on'}`}>{txt}</span>
}

function FromLine({ from }) {
  const { t } = useI18n()
  return (
    <p className="muted small" style={{ margin: '4px 0' }}>
      {from.source === 'geo' ? '📍 Your location' : `📍 ${t('near.useCentre')} (${CITY_CENTER.label})`}
    </p>
  )
}

function FactBlock({ emoji, title, children }) {
  return (
    <div style={{ marginTop: 14 }}>
      <h4 className="section-title" style={{ fontSize: 15, marginBottom: 8 }}>{emoji} {title}</h4>
      {children}
    </div>
  )
}

function Highlight({ emoji, title, lines }) {
  return (
    <div style={{ marginTop: 14, background: 'var(--gold-soft)', borderRadius: 14, padding: 12 }}>
      <h4 className="section-title" style={{ fontSize: 14.5, marginBottom: 6 }}>{emoji} {title}</h4>
      {lines.map((l) => <div key={l} className="small" style={{ margin: '2px 0' }}>{l}</div>)}
    </div>
  )
}

function facilityName(f, t) {
  const key = `fac.${f}`
  const tval = t(key)
  return tval === key ? f : tval
}

function TripAddButtons({ id, store, t }) {
  const { tripHas, addToTrip, trip } = store
  const inTrip = tripHas(id)
  const targetDay = Math.max(0, trip.days.length - 1)
  return (
    <div>
      <button
        className={`btn btn-block ${inTrip ? 'btn-ghost' : 'btn-gold'}`}
        disabled={inTrip}
        onClick={() => addToTrip(id, targetDay)}
      >
        {inTrip ? `✓ ${t('place.inTrip')}` : `📅 ${t('place.addTrip')} → ${trip.days.length ? `${t('trip.dayPrefix')} ${targetDay + 1}` : t('trip.dayPrefix') + ' 1'}`}
      </button>
    </div>
  )
}

function Reviews({ id, place, myReviews, store, t }) {
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [date, setDate] = useState('')
  const [ok, setOk] = useState(false)
  const submit = () => {
    if (!text.trim()) return
    store.addReview(id, rating, text.trim(), date)
    setText('')
    setDate('')
    setRating(5)
    setOk(true)
    setTimeout(() => setOk(false), 2500)
  }
  return (
    <div>
      <h3 className="section-title" style={{ marginBottom: 12 }}>⭐ {t('review.title')}</h3>

      <div className="panel" style={{ margin: 0, marginBottom: 14 }}>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>{t('review.write')}</div>
        <div className="star-input">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>★</button>
          ))}
        </div>
        <div className="field">
          <label>{t('review.comment')}</label>
          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="field">
          <label>{t('review.date')}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <button className="btn btn-primary btn-block" disabled={!text.trim()} onClick={submit}>
          {ok ? `💚 ${t('review.posted')}` : t('review.submit')}
        </button>
      </div>

      {myReviews.length === 0 && <div className="muted small">{t('review.empty')}</div>}
      {myReviews.map((r, i) => (
        <div key={i} className="hcard" style={{ marginBottom: 8 }}>
          <div className="body" style={{ padding: 10 }}>
            <div className="name" style={{ fontSize: 13.5 }}><Stars rating={r.rating} /></div>
            <div className="sub">{r.text}</div>
            {r.date && <div className="sub small">📅 {r.date}</div>}
          </div>
        </div>
      ))}
    </div>
  )
}