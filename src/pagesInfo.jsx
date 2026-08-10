import React, { useMemo } from 'react'
import { useI18n } from './i18n.jsx'
import { EMERGENCY, TRANSPORT_MODES, ROUTES, PICKUP_POINTS, PHOTO_SPOTS, SUNRISE_SUNSET, IMPORTANT_CONTACTS, place } from './data/index.js'
import { weatherNow, forecast, fmtDuration } from './utils.js'
import { HCard } from './ui.jsx'
import { Link } from './router.jsx'

export function WeatherPage() {
  const { t } = useI18n()
  const w = useMemo(() => weatherNow(), [])
  const f = useMemo(() => forecast(), [])
  const now = new Date()
  const month = now.getMonth()
  const times = SUNRISE_SUNSET.times.find((x) => x.month === month + 1) || SUNRISE_SUNSET.times[0]

  const seasonLabel = () => {
    const key = `weather.${w.season}`
    const v = t(key)
    return v === key ? w.season : v
  }

  const sunrisePlaces = SUNRISE_SUNSET.sunriseSpots.map(place).filter(Boolean)
  const sunsetPlaces = SUNRISE_SUNSET.sunsetSpots.map(place).filter(Boolean)

  return (
    <div>
      <div className="container">
        <h1 className="page-title">🌤️ {t('weather.title')}</h1>
        <p className="page-sub">{seasonLabel()} · {t('weather.today')}</p>
      </div>

      <div className="weather-big">
        <div className="wt">{t('weather.today')} · {now.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'short' })}</div>
        <div className="wtv">{w.emoji} {w.temp}°C <span style={{ fontSize: 16, fontWeight: 600, opacity: 0.9 }}>feels {w.feels}°</span></div>
        <div style={{ marginTop: 4, fontWeight: 600 }}>{w.condition}</div>
        <div className="weather-grid">
          <div className="statcard" style={{ background: 'rgba(255,255,255,0.14)' }}>
            <div className="sv" style={{ fontSize: 20 }}>🌧️ {w.rainProb}%</div>
            <div className="sl">{t('weather.rain')}</div>
          </div>
          <div className="statcard" style={{ background: 'rgba(255,255,255,0.14)' }}>
            <div className="sv" style={{ fontSize: 20 }}>💧 {w.humidity}%</div>
            <div className="sl">{t('weather.humidity')}</div>
          </div>
          <div className="statcard" style={{ background: 'rgba(255,255,255,0.14)' }}>
            <div className="sv" style={{ fontSize: 20 }}>🌞 UV {w.uv}</div>
            <div className="sl">{t('weather.uv')}</div>
          </div>
          <div className="statcard" style={{ background: 'rgba(255,255,255,0.14)' }}>
            <div className="sv" style={{ fontSize: 20 }}>🌅 {times.sunrise}</div>
            <div className="sl">{t('weather.sunrise')} · arrive early</div>
          </div>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">💡 {t('weather.tip')}</h2>
        <div className="panel" style={{ margin: '10px 0 0' }}>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55 }}>
            {w.goodDay ? '✅ ' : '☔ '}
            {w.recommendation}
          </p>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">📅 {t('weather.forecast')}</h2>
        <div className="list" style={{ marginTop: 10 }}>
          {f.map((d) => (
            <div key={d.label + d.day} className="route-opt">
              <span style={{ fontSize: 22 }}>{d.emoji}</span>
              <div className="rn">{d.label}</div>
              <div className="rd">🌧️ {d.rain}%</div>
              <div className="rt">{d.day}° / {d.night}°</div>
            </div>
          ))}
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">🌅 {t('home.bestSunrise')}</h2>
        <p className="muted small" style={{ marginTop: 4 }}>{t('weather.sunrise')} ~{times.sunrise} · {t('weather.sunriseNote')}</p>
        <div className="scroll-x" style={{ padding: '8px 0' }}>
          {sunrisePlaces.map((p) => (
            <div key={p.id} style={{ width: 136, flexShrink: 0 }}><SunriseCard p={p} /></div>
          ))}
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">🌇 Sunset</h2>
        <p className="muted small" style={{ marginTop: 4 }}>{t('weather.sunset')} ~{times.sunset}</p>
        <div className="scroll-x" style={{ padding: '8px 0' }}>
          {sunsetPlaces.map((p) => (
            <div key={p.id} style={{ width: 136, flexShrink: 0 }}><SunriseCard p={p} /></div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SunriseCard({ p }) {
  return (
    <Link to={`/place/${p.id}`} className="pcard">
      <div className="pcard-media" style={{ background: 'linear-gradient(135deg,#2b7fd0,#38b6ff)' }}>
        <span style={{ fontSize: 44 }}>{p.emoji}</span>
      </div>
      <div className="pcard-body">
        <div className="name">{p.name}</div>
        <div className="sub">{p.sunriseSpot ? `🌅 ${p.sunriseSpot.time}` : p.sunsetSpot ? `🌇 ${p.sunsetSpot.time}` : ''}</div>
      </div>
    </Link>
  )
}

export function TransportPage() {
  const { t } = useI18n()
  return (
    <div>
      <div className="container">
        <h1 className="page-title">🚕 {t('transport.title')}</h1>
        <p className="page-sub">{t('transport.typicalRoutes')} · {t('transport.pricePerKm')}</p>
      </div>

      {TRANSPORT_MODES.map((m) => (
        <div key={m.id} className="trip-day">
          <div className="trip-day-head">
            <span>{m.emoji} {m.label}</span>
            <span className="muted small">~{m.speedKmh} km/h</span>
          </div>
          <div className="trip-day-body">
            <p className="muted small" style={{ margin: '2px 0 10px' }}>{m.desc}</p>
            <div className="tags" style={{ marginBottom: 8 }}>
              {m.tips.map((tip) => <span key={tip} className="tag">💡 {tip}</span>)}
            </div>
            <div className="muted small bold" style={{ marginBottom: 6 }}>📍 {t('transport.pickups')}</div>
            {m.pickup.map((p) => <div key={p} className="small" style={{ marginBottom: 4 }}>• {p}</div>)}
          </div>
        </div>
      ))}

      <div className="container" style={{ marginTop: 6 }}>
        <h2 className="section-title">🧭 {t('transport.typicalRoutes')}</h2>
      </div>
      {ROUTES.map((r) => (
        <div key={r.id} className="trip-day">
          <div className="trip-day-head"><span>{r.emoji} {r.name}</span></div>
          <div className="trip-day-body">
            <p className="muted small" style={{ margin: '0 0 8px' }}>{r.desc}</p>
            <table className="tbl">
              <tbody>
                <tr><td>🛺 Tuk-tuk</td><td>{fmtDuration(r.tuktuk.minutes)}</td><td className="bold">{r.tuktuk.price || '−'}</td></tr>
                <tr><td>🚕 Taxi</td><td>{fmtDuration(r.taxi.minutes)}</td><td className="bold">{r.taxi.price || '−'}</td></tr>
                <tr><td>🚲 Bicycle</td><td>{fmtDuration(r.bike.minutes)}</td><td className="bold">{r.bike.note || '−'}</td></tr>
              </tbody>
            </table>
            <div className="tag" style={{ marginTop: 8 }}>✅ {r.bestMode}</div>
          </div>
        </div>
      ))}

      <div className="container" style={{ marginTop: 6 }}>
        <h2 className="section-title">📍 {t('transport.pickups')}</h2>
      </div>
      <div className="list" style={{ padding: '0 14px' }}>
        {PICKUP_POINTS.map((p) => (
          <div key={p.name} className="fact" style={{ border: '1px solid var(--line)', boxShadow: 'none' }}>
            <span className="fe">{p.emoji}</span>
            <div>
              <div className="fv">{p.name}</div>
              <div className="fl">{p.from} → {p.to}</div>
              <div className="fl">{p.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PhotoPage() {
  const { t } = useI18n()
  return (
    <div>
      <div className="container">
        <h1 className="page-title">📸 {t('home.photoSpots')}</h1>
        <p className="page-sub">{t('photo.bestTime')} · {t('photo.crowd')} · {t('photo.score')}</p>
      </div>
      <div className="list" style={{ padding: '0 14px' }}>
        {PHOTO_SPOTS.map((s) => {
          const p = s.placeId ? place(s.placeId) : null
          return (
            <div key={s.id} className={p ? 'hcard' : 'fact'} style={p ? {} : { border: '1px solid var(--line)', boxShadow: 'none' }}>
              {p && (
                <div className="thumb" style={{ background: 'linear-gradient(135deg,#7a5cc0,#4a2f8a)' }}>
                  <span style={{ fontSize: 34 }}>{p.emoji}</span>
                </div>
              )}
              <div className="body">
                <div className="name">{s.name || (p && p.name)}</div>
                <div className="sub">📸 {t('photo.score')}: {s.score}/5</div>
                <div className="tags" style={{ marginTop: 4 }}>
                  <span className="tag">⏰ {t('photo.bestTime')}: {s.time}</span>
                  <span className="tag">👥 {t('photo.crowd')}: {s.crowd}</span>
                </div>
                {p ? <small className="muted" style={{ marginTop: 4 }}>{s.note}</small> : <div className="sub">{s.note}</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function EmergencyPage() {
  const { t } = useI18n()
  const hospitals = EMERGENCY.filter((e) => ['hospital', 'clinic'].includes(e.emergencyType))
  const police = EMERGENCY.filter((e) => e.emergencyType === 'police')
  const fire = EMERGENCY.filter((e) => e.emergencyType === 'fire')
  const pharmacies = EMERGENCY.filter((e) => e.emergencyType === 'pharmacy')
  const money = EMERGENCY.filter((e) => ['atm', 'bank', 'exchange'].includes(e.emergencyType))
  const other = EMERGENCY.filter((e) => !['hospital', 'clinic', 'police', 'fire', 'pharmacy', 'atm', 'bank', 'exchange'].includes(e.emergencyType))

  return (
    <div>
      <div className="container">
        <h1 className="page-title">🚨 {t('help.title')}</h1>
        <p className="page-sub">{t('help.offline')}</p>
      </div>

      <div className="section">
        <h2 className="section-title">📞 {t('help.contacts')}</h2>
        <div className="phone-list" style={{ marginTop: 8 }}>
          {IMPORTANT_CONTACTS.map((c) => (
            <div key={c.label} className="phone-item">
              <span className="pe">{c.emoji}</span>
              <div className="pn">{c.label}</div>
              <a href={`tel:${c.value.replace(/[^\d+]/g, '')}`} className="calling">{t('help.call')} · {c.value} →</a>
            </div>
          ))}
        </div>
      </div>

      <HelpGroup title={`🚑 ${t('help.hospitals')}`} list={hospitals} />
      <HelpGroup title="👮 Police" list={police} />
      <HelpGroup title="🚒 Fire" list={fire} />
      <HelpGroup title={`💊 ${t('help.atm')}`} list={pharmacies} />
      <HelpGroup title="🏧 ATMs & money" list={money} />
      <HelpGroup title="🛂 More" list={other} />
    </div>
  )
}

function HelpGroup({ title, list }) {
  if (!list.length) return null
  return (
    <div className="section">
      <h2 className="section-title" style={{ marginBottom: 10 }}>{title}</h2>
      <div className="list">
        {list.map((e) => (
          <HCard key={e.id} place={e} trailing={e.phone ? <a href={`tel:${e.phone}`} className="calling">📞 {e.phone}</a> : null} />
        ))}
      </div>
    </div>
  )
}