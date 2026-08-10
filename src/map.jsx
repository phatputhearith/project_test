import React, { useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Link } from './router.jsx'

const MARKER_STYLE = {
  temple: { color: '#0f7a4d', emoji: '🛕' },
  attraction: { color: '#5a4bb0', emoji: '📸' },
  food: { color: '#d2691e', emoji: '🍜' },
  hotel: { color: '#1f4f8a', emoji: '🏨' },
  emergency: { color: '#c0392b', emoji: '🚨' }
}

function makeIcon(type) {
  const s = MARKER_STYLE[type] || MARKER_STYLE.attraction
  return L.divIcon({
    className: 'sr-marker',
    html: `<div style="
      width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);
      background:${s.color};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);
      display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);font-size:16px;">${s.emoji}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32]
  })
}

function Centerer({ center }) {
  const map = useMap()
  return null
}

export default function MapView({ places, center, height = 340, focusId }) {
  const icons = useMemo(
    () => ({
      temple: makeIcon('temple'),
      attraction: makeIcon('attraction'),
      food: makeIcon('food'),
      hotel: makeIcon('hotel'),
      emergency: makeIcon('emergency')
    }),
    []
  )

  const fit = useMemo(() => {
    if (focusId) {
      const p = places.find((x) => x.id === focusId)
      if (p) return [p.lat, p.lng]
    }
    return center ? [center.lat, center.lng] : [13.364, 103.86]
  }, [focusId, center, places])

  return (
    <div className="map-wrap" style={{ height }}>
      <MapContainer
        center={fit}
        zoom={center ? 13 : 12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {center && (
          <CircleMarker center={[center.lat, center.lng]} radius={9} pathOptions={{ color: '#0a5a38', fillColor: '#0f7a4d', fillOpacity: 1 }}>
            <Popup>📍 You are here</Popup>
          </CircleMarker>
        )}
        {places.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={icons[p.type] || icons.attraction}>
            <Popup>
              <div style={{ minWidth: 140, fontFamily: 'inherit' }}>
                <div style={{ fontWeight: 800, fontSize: 13 }}>{p.name}</div>
                <div style={{ fontSize: 12, color: '#5c6b63' }}>{p.short}</div>
                <div style={{ fontSize: 11, color: '#e6a90c' }}>{'★'.repeat(Math.round(p.rating))} {p.rating.toFixed(1)}</div>
                <Link to={`/place/${p.id}`} style={{ fontSize: 13, fontWeight: 700 }}>More →</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

export const MAP_LEGEND = [
  { id: 'temple', emoji: '🛕', label: 'Temples' },
  { id: 'food', emoji: '🍜', label: 'Food' },
  { id: 'hotel', emoji: '🏨', label: 'Hotels' },
  { id: 'attraction', emoji: '📸', label: 'Attractions' },
  { id: 'emergency', emoji: '🚨', label: 'Emergency' }
]