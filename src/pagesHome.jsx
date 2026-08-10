import React, { useMemo, useRef, useState } from 'react'
import { Link, navigate } from './router.jsx'
import { useI18n } from './i18n.jsx'
import { useStore } from './store.jsx'
import { ALL_PLACES, place, CURATED, FIRST_TIME_PLAN, SMART_RULES } from './data/index.js'
import { searchPlaces, distKm, fmtDistance } from './utils.js'
import { PlaceCard, HCard, Section, EmptyState } from './ui.jsx'

export function HomePage() {
  const { t } = useI18n()
  const store = useStore()
  const [q, setQ] = useState('')

  const byId = (ids) => ids.map(place).filter(Boolean)

  const sections = [
    { key: 'popularToday', label: t('home.popularToday'), emoji: '🔥' },
    { key: 'topRated', label: t('home.topRated'), emoji: '⭐' },
    { key: 'budget', label: t('home.budgetBest'), emoji: '💰' },
    { key: 'family', label: t('home.familyFriendly'), emoji: '👨‍👩‍👧' },
    { key: 'photoSpots', label: t('home.photoSpots'), emoji: '📸' },
    { key: 'sunrise', label: t('home.bestSunrise'), emoji: '🌅' },
    { key: 'night', label: t('home.bestNight'), emoji: '🌙' },
    { key: 'hidden', label: t('home.hiddenGems'), emoji: '💎' }
  ]

  const recomm = useMemo(() => {
    const favs = store.favorites
    const liked = new Set()
    for (const fid of favs) {
      const p = place(fid)
      if (!p) continue
      liked.add(p.type)
      p.food.forEach((f) => liked.add(f))
      p.tags.forEach((tg) => liked.add(tg))
    }
    if (!liked.size) return []
    const out = []
    for (const rule of SMART_RULES) {
      for (const like of rule.like) {
        if (liked.has(like)) {
          rule.also.forEach((id) => {
            if (!favs.includes(id)) out.push({ id, reason: rule.reason })
          })
          break
        }
      }
    }
    const seen = new Set()
    return out.filter((o) => (seen.has(o.id) ? false : (seen.add(o.id), true))).slice(0, 6)
  }, [store.favorites])

  const favCount = store.favorites.length

  return (
    <div>
      <div className="hero">
        <div className="hero-emoji">🌴</div>
        <h1>{t('app.title')}</h1>
        <p>{t('home.discover')} · {t('app.subtitle')}</p>
      </div>

      <div className="searchbar">
        <input
          placeholder={t('home.searchPlaceholder')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && navigate(`/search?q=${encodeURIComponent(q)}`)}
        />
        <span className="mag">🔎</span>
      </div>
      <p className="muted small" style={{ margin: '-6px 18px 12px' }}>💡 {t('home.searchHint')}</p>

      <button className="nearme-btn" onClick={() => navigate('/near')}>📍 {t('home.nearMe')}</button>
      <button
        className="btn btn-gold btn-block"
        style={{ margin: '12px 14px 4px', width: 'calc(100% - 28px)' }}
        onClick={() => navigate('/trip')}
      >
        🎒 {t('home.firstTime')}
      </button>

      <div className="home-quick">
        <Quick emoji="🛕" title={t('c.temples')} sub={ALL_PLACES.filter((p) => p.type === 'temple').length + ' places'} to="/explore/temples" />
        <Quick emoji="🍜" title={t('c.food')} sub={ALL_PLACES.filter((p) => p.type === 'food').length + ' places'} to="/explore/food" />
        <Quick emoji="🏨" title={t('c.hotels')} sub={ALL_PLACES.filter((p) => p.type === 'hotel').length + ' stays'} to="/explore/hotels" />
        <Quick emoji="📸" title={t('c.attractions')} sub={ALL_PLACES.filter((p) => p.type === 'attraction').length + ' places'} to="/explore/attractions" />
        <Quick emoji="🗺️" title={t('c.map')} sub="Interactive map" to="/explore/map" />
        <Quick emoji="📅" title={t('trip.title')} sub={t('trip.totalTime')} to="/trip" />
      </div>

      {favCount > 0 && (
        <Section title={t('favorites.title')} emoji="❤️" link="/favorites">
          <div className="hcard" onClick={() => navigate('/favorites')}>
            <div className="thumb" style={{ background: 'linear-gradient(135deg,#d64545,#8a1f1f)' }}><span style={{ fontSize: 36 }}>❤️</span></div>
            <div className="body">
              <div className="name">{favCount} {t('misc.favorites')}</div>
              <div className="sub">{favoritesBreakdown(store.favorites)}</div>
            </div>
          </div>
        </Section>
      )}

      {sections.map((s) => (
        <Section key={s.key} title={s.label} emoji={s.emoji} link="/explore/all">
          <div className="scroll-x">
            {byId(CURATED[s.key]).map((p) => (
              <div key={p.id} style={{ width: 136, flexShrink: 0 }}><PlaceCard place={p} /></div>
            ))}
          </div>
        </Section>
      ))}

      {recomm.length > 0 && (
        <Section title={t('home.recommendedForYou')} emoji="🧠">
          <div className="list">
            {recomm.map((r) => {
              const p = place(r.id)
              return (
                <div key={r.id}>
                  <HCard place={p} />
                  <div className="rec-reason">{r.reason}</div>
                </div>
              )
            })}
          </div>
        </Section>
      )}
    </div>
  )
}

function favoritesBreakdown(ids) {
  let temple = 0
  let food = 0
  let hotel = 0
  let att = 0
  for (const id of ids) {
    const p = place(id)
    if (!p) continue
    if (p.type === 'temple') temple++
    else if (p.type === 'food') food++
    else if (p.type === 'hotel') hotel++
    else att++
  }
  const bits = []
  if (temple) bits.push(`🛕 ${temple}`)
  if (food) bits.push(`🍜 ${food}`)
  if (hotel) bits.push(`🏨 ${hotel}`)
  if (att) bits.push(`📸 ${att}`)
  return bits.join(' · ')
}

function Quick({ emoji, title, sub, to }) {
  return (
    <Link to={to} className="quick">
      <div className="qe">{emoji}</div>
      <div><div className="qt">{title}</div><div className="qs">{sub}</div></div>
    </Link>
  )
}

function useQuery() {
  const m = window.location.hash.match(/search\?q=([^&]*)/)
  return m ? decodeURIComponent(m[1]) : ''
}

export function SearchPage() {
  const { t } = useI18n()
  const store = useStore()
  const [q, setQ] = useState(useQuery())
  const inputRef = useRef(null)

  const results = useMemo(() => (q.trim() ? searchPlaces(q, ALL_PLACES, { from: store.location }) : []), [q, store.location])
  const from = store.location

  const goTo = (id) => navigate(`/place/${id}`)

  return (
    <div>
      <div className="container">
        <h1 className="page-title">🔎 {t('nav.search')}</h1>
        <div className="searchbar" style={{ margin: '4px 0 10px' }}>
          <input
            ref={inputRef}
            autoFocus
            placeholder={t('home.searchPlaceholder')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <span className="mag">🔎</span>
        </div>
        <div className="chips" style={{ padding: '0 0 10px' }}>
          {[
            { v: 'cheap restaurant', l: '💰 cheap restaurant' },
            { v: 'temple near Angkor Wat', l: '🛕 near Angkor Wat' },
            { v: 'hotel with pool', l: '🏊 hotel with pool' },
            { v: 'coffee', l: '☕ coffee' },
            { v: 'vegetarian food', l: '🥗 vegetarian' }
          ].map((c) => (
            <button key={c.v} className="chip" onClick={() => setQ(c.v)}>{c.l}</button>
          ))}
        </div>
      </div>

      {q.trim() === '' ? (
        <EmptyState emoji="🔎" text={t('home.searchHint')} />
      ) : results.length === 0 ? (
        <EmptyState emoji="🌵" text="No results — try “coffee”, “hotel with pool” or “temples near Angkor Wat”." />
      ) : (
        <div className="list" style={{ padding: '0 14px' }}>
          {results.map((p) => (
            <div key={p.id} onClick={() => goTo(p.id)}>
              <HCard place={p} showDistance={!!from} from={from} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function NearMePage() {
  const { t } = useI18n()
  const store = useStore()
  const [status, setStatus] = useState(store.location ? 'ready' : 'idle')

  const ask = () => {
    if (!navigator.geolocation) {
      store.useCenter()
      setStatus('ready')
      return
    }
    setStatus('asking')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        store.setGeoLocation(pos.coords.latitude, pos.coords.longitude)
        setStatus('ready')
      },
      () => {
        store.useCenter()
        setStatus('center')
      },
      { enableHighAccuracy: true, timeout: 12000 }
    )
  }

  const useCenterBtn = () => {
    store.useCenter()
    setStatus('center')
  }

  const from = store.location

  const groups = useMemo(() => {
    const pick = (filters, type, max) =>
      ALL_PLACES.filter((p) => filters(p) && p.lat != null)
        .map((p) => ({ p, d: distKm(from, p) }))
        .filter((x) => x.d != null)
        .sort((a, b) => a.d - b.d)
    return {
      temples: pick((p) => p.type === 'temple', 'temple', 40).slice(0, 5),
      food: pick((p) => p.type === 'food', 'food', 40).slice(0, 8),
      cafes: pick((p) => p.type === 'food' && p.food.includes('cafe'), 'food', 40).slice(0, 4),
      hotels: pick((p) => p.type === 'hotel', 'hotel', 40).slice(0, 5),
      money: pick((p) => p.type === 'emergency' && ['atm', 'bank', 'exchange'].includes(p.emergencyType), 'emergency', 40).slice(0, 3),
      help: pick((p) => p.type === 'emergency' && ['pharmacy', 'hospital', 'police'].includes(p.emergencyType), 'emergency', 40).slice(0, 4)
    }
  }, [from])

  if (!from) {
    return (
      <div className="container">
        <h1 className="page-title">📍 {t('near.title')}</h1>
        <p className="page-sub">{t('near.shareDesc')}</p>
        <div className="panel" style={{ margin: 0 }}>
          <div style={{ textAlign: 'center', padding: '8px 0 14px' }}>
            <div style={{ fontSize: 48 }}>📍</div>
            <p style={{ fontWeight: 800, fontSize: 16 }}>{t('near.share')}</p>
            <p className="muted small" style={{ marginBottom: 14 }}>{t('near.shareDesc')}</p>
            <button className="btn btn-primary btn-block" style={{ marginBottom: 10 }} onClick={ask}>
              📡 {status === 'asking' ? '…' : t('near.giveAccess')}
            </button>
            <button className="btn btn-ghost btn-block" onClick={useCenterBtn}>
              {t('near.useCentre')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="container">
        <h1 className="page-title">📍 {t('near.title')}</h1>
        <p className="page-sub">
          {from.source === 'geo' ? 'Using your live location' : t('near.denied')}
        </p>
        <button className="btn btn-ghost btn-sm" onClick={ask}>📍 {t('near.giveAccess')}</button>
      </div>
      <NearGroup title={`🛕 ${t('near.temples')}`} rows={groups.temples} from={from} />
      <NearGroup title={`🍜 ${t('near.food')}`} rows={groups.food} from={from} />
      <NearGroup title={`☕ ${t('near.cafes')}`} rows={groups.cafes} from={from} />
      <NearGroup title={`🏨 ${t('near.hotels')}`} rows={groups.hotels} from={from} />
      <NearGroup title={`🏧 ${t('near.atms')}`} rows={groups.money} from={from} />
      <NearGroup title={`💊 ${t('near.help')}`} rows={groups.help} from={from} />
    </div>
  )
}

function NearGroup({ title, rows, from }) {
  if (!rows.length) return null
  return (
    <Section title={title}>
      <div className="list">
        {rows.map(({ p, d }) => (
          <HCard key={p.id} place={p} showDistance from={from} />
        ))}
      </div>
    </Section>
  )
}

export function FavoritesPage() {
  const { t } = useI18n()
  const store = useStore()
  const favs = store.favorites.map(place).filter(Boolean)
  const counts = { temple: 0, food: 0, hotel: 0, attraction: 0, other: 0 }
  for (const p of favs) {
    if (counts[p.type] != null) counts[p.type]++
    else counts.other++
  }
  const groups = {
    temple: favs.filter((p) => p.type === 'temple'),
    food: favs.filter((p) => p.type === 'food'),
    hotel: favs.filter((p) => p.type === 'hotel'),
    attraction: favs.filter((p) => p.type === 'attraction'),
    other: favs.filter((p) => !['temple', 'food', 'hotel', 'attraction'].includes(p.type))
  }

  return (
    <div>
      <div className="container">
        <h1 className="page-title">❤️ {t('favorites.title')}</h1>
        <p className="page-sub">🛕 {counts.temple} · 🍜 {counts.food} · 🏨 {counts.hotel} · 📸 {counts.attraction}</p>
      </div>
      {favs.length === 0 ? (
        <EmptyState emoji="❤️" text={t('favorites.empty')} />
      ) : (
        <div className="list" style={{ padding: '0 14px' }}>
          {favs.map((p) => (
            <HCard key={p.id} place={p} />
          ))}
        </div>
      )}
    </div>
  )
}