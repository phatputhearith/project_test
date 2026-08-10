import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'

const KEY = 'sr-guide-v1'

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

const StoreContext = createContext(null)

export function AppProvider({ children }) {
  const [favorites, setFavorites] = useState(() => read('sr-favs', []))
  const [reviews, setReviews] = useState(() => read('sr-reviews', {}))
  const [trip, setTrip] = useState(() => read('sr-trip', { days: [] }))
  const [settings, setSettings] = useState(() => read('sr-settings', {}))
  const [location, setLocation] = useState(() => read('sr-loc', null))
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))
  const [sync, setSync] = useState(null)
  const [recent, setRecent] = useState(() => read('sr-recent', []))
  const onlineRef = useRef(online)

  useEffect(() => {
    const on = () => {
      if (!onlineRef.current) {
        setSync('syncing')
        setTimeout(() => setSync('done'), 1400)
      }
      onlineRef.current = true
      setOnline(true)
    }
    const off = () => {
      onlineRef.current = false
      setOnline(false)
    }
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  useEffect(() => {
    write('sr-favs', favorites)
  }, [favorites])
  useEffect(() => {
    write('sr-reviews', reviews)
  }, [reviews])
  useEffect(() => {
    write('sr-trip', trip)
  }, [trip])
  useEffect(() => {
    write('sr-settings', settings)
  }, [settings])
  useEffect(() => {
    write('sr-loc', location)
  }, [location])
  useEffect(() => {
    write('sr-recent', recent)
  }, [recent])

  const toggleFav = (id) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  const addReview = (placeId, rating, text, date) =>
    setReviews((all) => ({
      ...all,
      [placeId]: [{ rating, text, date, ts: Date.now() }, ...(all[placeId] || [])]
    }))

  const tripHas = (id) => trip.days.some((d) => d.items.includes(id))

  const addToTrip = (id, dayIdx = 0) => {
    if (tripHas(id)) return
    setTrip((tr) => {
      const days = tr.days.length ? tr.days.slice() : [{ items: [] }]
      const idx = Math.min(dayIdx, days.length - 1)
      days[idx] = { ...days[idx], items: [...days[idx].items, id] }
      return { days }
    })
  }

  const removeFromTrip = (dayIdx, id) =>
    setTrip((tr) => ({
      days: tr.days.map((d, i) =>
        i === dayIdx ? { ...d, items: d.items.filter((x) => x !== id) } : d
      )
    }))

  const moveInDay = (dayIdx, from, to) =>
    setTrip((tr) => {
      const days = tr.days.map((d, i) => (i === dayIdx ? { ...d, items: d.items.slice() } : d))
      const items = days[dayIdx].items
      if (to < 0 || to >= items.length) return tr
      const [it] = items.splice(from, 1)
      items.splice(to, 0, it)
      return { days }
    })

  const addDay = () => setTrip((tr) => ({ days: [...tr.days, { items: [] }] }))

  const loadPlan = (plan) =>
    setTrip({
      days: plan.map((d) => ({
        title: d.title,
        note: d.note,
        items: d.items.slice()
      }))
    })

  const clearTrip = () => setTrip({ days: [] })

  const setGeoLocation = (lat, lng, source = 'geo') =>
    setLocation({ lat, lng, source })

  const useCenter = () => {
    const c = { lat: 13.3617, lng: 103.8606, source: 'center' }
    setLocation(c)
    return c
  }

  const clearLocation = () => setLocation(null)

  const pushRecent = (id) =>
    setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 12))

  const downloadMap = () =>
    setSettings((s) => ({ ...s, mapDownloaded: true }))

  const clearAll = () => {
    setFavorites([])
    setReviews({})
    setTrip({ days: [] })
    setRecent([])
  }

  const value = useMemo(
    () => ({
      favorites,
      reviews,
      trip,
      settings,
      location,
      online,
      sync,
      recent,
      toggleFav,
      addReview,
      tripHas,
      addToTrip,
      removeFromTrip,
      moveInDay,
      addDay,
      loadPlan,
      clearTrip,
      setGeoLocation,
      useCenter,
      clearLocation,
      pushRecent,
      downloadMap,
      clearAll,
      dismissSync: () => setSync(null)
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [favorites, reviews, trip, settings, location, online, sync, recent]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside AppProvider')
  return ctx
}

// effective rating = base + any user reviews averaged in
export function effectiveRating(place, reviews) {
  const list = reviews[place.id]
  if (!list || !list.length) return place.rating
  const avg = list.reduce((s, r) => s + r.rating, 0) / list.length
  return Math.round(((place.rating * 3 + avg) / 4) * 10) / 10
}