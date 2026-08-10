import React, { useState } from 'react'
import { useHashRoute, Link, navigate } from './router.jsx'
import { useI18n } from './i18n.jsx'
import { useStore } from './store.jsx'
import { HomePage, SearchPage, NearMePage, FavoritesPage } from './pagesHome.jsx'
import { ExploreTemples, ExploreFood, ExploreHotels, ExploreAttractions, ExploreAll, MapPage } from './pagesExplore.jsx'
import { TripPage, BudgetPage, TicketsPage } from './pagesPlan.jsx'
import { WeatherPage, TransportPage, PhotoPage, EmergencyPage } from './pagesInfo.jsx'
import SettingsPage from './pagesSettings.jsx'
import PlaceDetail from './detail.jsx'

const MORE = [
  { to: '/search', emoji: '🔎', label: 'nav.search' },
  { to: '/near', emoji: '📍', label: 'nav.near' },
  { to: '/weather', emoji: '🌤️', label: 'nav.weather' },
  { to: '/transport', emoji: '🚕', label: 'nav.transport' },
  { to: '/budget', emoji: '💰', label: 'nav.budget' },
  { to: '/tickets', emoji: '🎟️', label: 'nav.tickets' },
  { to: '/photos', emoji: '📸', label: 'home.photoSpots' },
  { to: '/emergency', emoji: '🚨', label: 'nav.help' },
  { to: '/settings', emoji: '⚙️', label: 'nav.settings' }
]

const NAV = [
  { to: '/home', emoji: '🏠', label: 'nav.home' },
  { to: '/explore', emoji: '🗺️', label: 'nav.explore' },
  { to: '/favorites', emoji: '❤️', label: 'nav.favorites' },
  { to: '/trip', emoji: '📅', label: 'nav.trip' }
]

export default function App() {
  const path = useHashRoute()
  const { t } = useI18n()
  const store = useStore()
  const [moreOpen, setMoreOpen] = useState(false)

  const segs = path.split('/').filter(Boolean)

  let page
  if (segs[0] === 'place') {
    page = <PlaceDetail id={segs[1] || ''} />
  } else if (segs[0] === 'search') {
    page = <SearchPage />
  } else if (segs[0] === 'near') {
    page = <NearMePage />
  } else if (segs[0] === 'favorites') {
    page = <FavoritesPage />
  } else if (segs[0] === 'trip') {
    page = <TripPage />
  } else if (segs[0] === 'weather') {
    page = <WeatherPage />
  } else if (segs[0] === 'transport') {
    page = <TransportPage />
  } else if (segs[0] === 'budget') {
    page = <BudgetPage />
  } else if (segs[0] === 'tickets') {
    page = <TicketsPage />
  } else if (segs[0] === 'emergency') {
    page = <EmergencyPage />
  } else if (segs[0] === 'settings') {
    page = <SettingsPage />
  } else if (segs[0] === 'photos') {
    page = <PhotoPage />
  } else if (segs[0] === 'explore') {
    const tab = segs[1] || 'all'
    page = tab === 'temples' ? <ExploreTemples /> : tab === 'food' ? <ExploreFood /> : tab === 'hotels' ? <ExploreHotels /> : tab === 'attractions' ? <ExploreAttractions /> : tab === 'map' ? <MapPage /> : <ExploreAll />
  } else {
    page = <HomePage />
  }

  return (
    <>
      <header className="topbar">
        <Link to="/home" className="topbar-logo" style={{ color: '#fff' }}>
          <span className="palm">🌴</span>
          <span>
            {t('app.title')}
            <span className="sub">SIEM REAP · CAMBODIA</span>
          </span>
        </Link>
        <span className="offline-pill on" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
          {store.online ? '📶' : '📶✕'}
        </span>
        <button className="topbar-ico" onClick={() => navigate('/settings')} aria-label="Settings">⚙️</button>
        {store.favorites.length > 0 && (
          <button className="topbar-ico" onClick={() => navigate('/favorites')} aria-label="Favorites">❤️</button>
        )}
        <button className="topbar-ico" onClick={() => navigate('/emergency')} aria-label="Emergency">🚨</button>
      </header>

      {!store.online && (
        <div className="offline-banner">
          📶 {t('offline.banner')}
        </div>
      )}

      {store.sync && (
        <div className="sync-toast" onClick={store.dismissSync}>
          {store.sync === 'syncing' ? <>🔄 {t('syncing')}</> : <>☁️ {t('sync.complete')}</>}
        </div>
      )}

      <main className="app">{page}</main>

      {moreOpen && (
        <div className="modal-back" onClick={() => setMoreOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title" style={{ marginBottom: 14 }}>☰ More</h3>
            <div className="grid" style={{ gap: 10 }}>
              {MORE.map((m) => (
                <Link key={m.to} to={m.to} className="quick" onClick={() => setMoreOpen(false)}>
                  <div className="qe">{m.emoji}</div>
                  <div className="qt">{t(m.label)}</div>
                </Link>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setMoreOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <nav className="nav">
        <div className="nav-inner">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`nav-item ${path.startsWith(n.to) && n.to !== '/home' ? 'active' : (path === '/home' && n.to === '/home') ? 'active' : ''}`}
            >
              <span className="n" style={{ position: 'relative' }}>
                {n.emoji}
                {n.to === '/favorites' && store.favorites.length > 0 && (
                  <span className="nav-count">{store.favorites.length}</span>
                )}
                {n.to === '/trip' && store.trip.days.reduce((s, d) => s + d.items.length, 0) > 0 && (
                  <span className="nav-count">{store.trip.days.reduce((s, d) => s + d.items.length, 0)}</span>
                )}
              </span>
              {t(n.label)}
            </Link>
          ))}
          <button className={`nav-item ${moreOpen ? 'active' : ''}`} onClick={() => setMoreOpen(!moreOpen)}>
            <span className="n">☰</span>More
          </button>
        </div>
      </nav>
    </>
  )
}