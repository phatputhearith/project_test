import React from 'react'
import { describe, it, expect, beforeEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { I18nProvider } from './i18n.jsx'
import { AppProvider, useStore } from './store.jsx'
import App from './App.jsx'

const ROUTES = [
  '/home',
  '/search',
  '/search?q=cheap restaurant',
  '/near',
  '/favorites',
  '/trip',
  '/weather',
  '/transport',
  '/budget',
  '/tickets',
  '/emergency',
  '/photos',
  '/settings',
  '/explore',
  '/explore/temples',
  '/explore/food',
  '/explore/hotels',
  '/explore/attractions',
  '/explore/map',
  '/place/angkor-wat',
  '/place/cuisine-wat-damnak',
  '/place/raffles-grand',
  '/place/pub-street'
]

function renderApp() {
  return renderToStaticMarkup(
    <I18nProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </I18nProvider>
  )
}

describe('app renders every route without crashing', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  for (const route of ROUTES) {
    it(route, () => {
      window.history.replaceState(null, '', `#${route}`)
      const html = renderApp()
      expect(html.length).toBeGreaterThan(100)
    })
  }
})

describe('place detail shows key content', () => {
  it('angkor-wat includes navigation rows and facts', () => {
    window.history.replaceState(null, '', '#/place/angkor-wat')
    const html = renderApp()
    expect(html).toContain('Angkor Wat')
    expect(html).toContain('Walking')
    expect(html).toContain('Open in Google Maps')
    expect(html).toContain('Write a review')
  })

  it('restaurant shows cuisines', () => {
    window.history.replaceState(null, '', '#/place/genevieves')
    const html = renderApp()
    expect(html).toContain('Khmer Food')
  })

  it('hotel shows room types and facilities', () => {
    window.history.replaceState(null, '', '#/place/raffles-grand')
    const html = renderApp()
    expect(html).toContain('Room types')
    expect(html).toContain('Swimming pool')
  })
})

describe('search results', () => {
  it('cheap restaurant query returns places', () => {
    window.history.replaceState(null, '', '#/search?q=cheap%20restaurant')
    const html = renderApp()
    expect(html.length).toBeGreaterThan(300)
  })
})

function Probe() {
  const s = useStore()
  return (
    <div>
      <span data-k="fav">{s.favorites.join(',')}</span>
      <span data-k="trips">{JSON.stringify(s.trip)}</span>
      <span data-k="reviews">{JSON.stringify(s.reviews)}</span>
      <span data-k="centerstate">{s.location ? s.location.source : 'none'}</span>
      <button data-k="toggle" onClick={() => s.toggleFav('angkor-wat')}>t</button>
      <button data-k="trip" onClick={() => s.addToTrip('ta-prohm', 0)}>a</button>
      <button data-k="review" onClick={() => s.addReview('bayon', 5, 'Beautiful morning', '2026-08-01')}>r</button>
      <button data-k="center" onClick={() => s.useCenter()}>c</button>
    </div>
  )
}

function mountProbe() {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  act(() => {
    root.render(
      <I18nProvider>
        <AppProvider>
          <Probe />
        </AppProvider>
      </I18nProvider>
    )
  })
  const text = () => host.textContent
  const buttons = () => [...host.querySelectorAll('button')]
  return {
    root, host, text,
    click: (key) => {
      const el = buttons().find((b) => b.getAttribute('data-k') === key)
      if (!el) throw new Error(`NO BUTTON[data-k=${key}] | found=${JSON.stringify(buttons().map((b) => b.getAttribute('data-k')))}`)
      act(() => el.click())
    }
  }
}

describe('store actions', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('toggles favorites and persists', () => {
    const p = mountProbe()
    expect(p.text()).not.toContain('angkor-wat')
    p.click('toggle')
    expect(p.text()).toContain('angkor-wat')
    const saved = window.localStorage.getItem('sr-favs')
    expect(saved).toContain('angkor-wat')
    p.click('toggle')
    expect(p.text()).not.toContain('angkor-wat')
  })

  it('adds to trip and location centre', () => {
    const p = mountProbe()
    p.click('trip')
    expect(p.text()).toContain('ta-prohm')
    p.click('center')
    expect(p.text()).toContain('center')
  })

  it('adds a review', () => {
    const p = mountProbe()
    p.click('review')
    expect(p.text()).toContain('Beautiful morning')
  })

  it('reviews appear in place detail', () => {
    const p = mountProbe()
    p.click('review')
    window.history.replaceState(null, '', '#/place/bayon')
    const html = renderApp()
    expect(html).toContain('Beautiful morning')
  })
})