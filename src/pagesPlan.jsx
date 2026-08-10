import React, { useMemo, useState } from 'react'
import { useI18n } from './i18n.jsx'
import { useStore } from './store.jsx'
import { place, FIRST_TIME_PLAN, TICKET_INFO, BUDGET_PRESETS, BUDGET_DAILY_ITEMS } from './data/index.js'
import { haversine, fmtDistance, fmtDuration } from './utils.js'
import { EmptyState } from './ui.jsx'
import { Link } from './router.jsx'

export function TripPage() {
  const { t } = useI18n()
  const store = useStore()
  const { trip, loadPlan, addDay, clearTrip, removeFromTrip, moveInDay } = store
  const [drag, setDrag] = useState({ day: -1, from: -1 })

  const daySummary = (items) => {
    let km = 0
    let travelMin = 0
    let visitMin = 0
    const ps = items.map(place).filter(Boolean)
    for (let i = 0; i < ps.length; i++) {
      visitMin += ps[i].time
      if (i > 0) {
        const d = haversine(ps[i - 1].lat, ps[i - 1].lng, ps[i].lat, ps[i].lng)
        km += d
        travelMin += Math.round(((d * 1.3) / 25) * 60)
      }
    }
    return { km, travelMin, visitMin }
  }

  const total = useMemo(() => {
    const agg = { km: 0, travelMin: 0, visitMin: 0 }
    for (const d of trip.days) {
      const s = daySummary(d.items)
      agg.km += s.km
      agg.travelMin += s.travelMin
      agg.visitMin += s.visitMin
    }
    return agg
  }, [trip])

  const placeCount = trip.days.reduce((s, d) => s + d.items.length, 0)

  return (
    <div>
      <div className="container">
        <h1 className="page-title">📅 {t('trip.title')}</h1>
        <p className="page-sub">{t('trip.intro')}</p>
        <div className="push-row">
          <button className="btn btn-gold btn-block" onClick={() => loadPlan(FIRST_TIME_PLAN)}>🎒 {t('trip.startGuide')}</button>
          <button className="btn btn-ghost btn-block" onClick={addDay}>+ {t('trip.dayPrefix')}</button>
        </div>
        {placeCount > 0 && (
          <div className="panel-row" style={{ marginTop: 12, justifyContent: 'space-between' }}>
            <div>
              <div className="bold">📍 {t('trip.totalDistance')}: {fmtDistance(total.km)}</div>
              <div className="muted small">⏱️ {t('trip.totalTime')}: {fmtDuration(total.travelMin)}</div>
              <div className="muted small">⛩️ Visit time: {fmtDuration(total.visitMin)}</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => { if (confirm(t('trip.confirmClear'))) clearTrip() }}>🗑 {t('trip.clear')}</button>
          </div>
        )}
      </div>

      {placeCount === 0 ? (
        <EmptyState emoji="🧳" text={t('trip.empty')} />
      ) : null}

      {trip.days.map((d, di) => {
        const s = daySummary(d.items)
        return (
          <div key={di} className="trip-day">
            <div className="trip-day-head">
              <span>{t('trip.dayPrefix')} {di + 1}{d.title ? ` · ${d.title}` : ''}</span>
              <span className="muted small">{d.items.length} · {fmtDistance(s.km)}</span>
            </div>
            <div className="trip-day-body">
              {d.note && <p className="muted small" style={{ margin: '2px 0 10px' }}>{d.note}</p>}
              {d.items.length === 0 && <div className="muted small" style={{ padding: '8px 4px' }}>{t('trip.addPlace')}</div>}
              {d.items.map((id, i) => {
                const p = place(id)
                if (!p) return null
                return (
                  <div
                    key={id}
                    className="trip-item"
                    draggable
                    onDragStart={() => setDrag({ day: di, from: i })}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (drag.day === di && drag.from !== i) moveInDay(di, drag.from, i)
                      setDrag({ day: -1, from: -1 })
                    }}
                  >
                    <span className="grip">☰</span>
                    <Link to={`/place/${p.id}`} className="tn" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 20 }}>{p.emoji}</span> {p.name}
                    </Link>
                    <button className="btn btn-ghost btn-sm" onClick={() => moveInDay(di, i, Math.max(0, i - 1))} disabled={i === 0}>↑</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => moveInDay(di, i, Math.min(d.items.length - 1, i + 1))} disabled={i === d.items.length - 1}>↓</button>
                    <button className="btn btn-danger btn-sm" onClick={() => removeFromTrip(di, id)}>✕</button>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function BudgetPage() {
  const { t } = useI18n()
  const [vals, setVals] = useState({ hotel: 30, food: 20, transport: 15, tickets: 37 })
  const set = (k) => (e) => setVals((v) => ({ ...v, [k]: Number(e.target.value) || 0 }))
  const total = Object.values(vals).reduce((s, n) => s + n, 0)

  return (
    <div>
      <div className="container">
        <h1 className="page-title">💰 {t('budget.title')}</h1>
        <p className="page-sub">{t('budget.yourDaily')}</p>
      </div>

      <div className="panel">
        <div style={{ fontWeight: 800, marginBottom: 8 }}>{t('budget.presets')}</div>
        <div className="push-row">
          {Object.keys(BUDGET_PRESETS).map((k) => (
            <button key={k} className="btn btn-ghost btn-sm" onClick={() => setVals({ ...BUDGET_PRESETS[k] })}>
              {BUDGET_PRESETS[k].emoji} {BUDGET_PRESETS[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="list" style={{ margin: '0 14px' }}>
        {BUDGET_DAILY_ITEMS.map((it) => (
          <div key={it.key} className="fact" style={{ border: '1px solid var(--line)', boxShadow: 'none' }}>
            <span className="fe">{it.emoji}</span>
            <div style={{ flex: 1 }}>
              <div className="fl">{it.label}</div>
              <div className="fv">${vals[it.key]}</div>
            </div>
            <input
              type="range"
              min="0"
              max="400"
              step="1"
              value={vals[it.key]}
              onChange={set(it.key)}
              style={{ flex: 1, accentColor: 'var(--green)' }}
            />
          </div>
        ))}
      </div>

      <div className="weather-big" style={{ background: 'linear-gradient(135deg,#0f7a4d,#0a5a38)' }}>
        <div className="wt">{t('budget.total')}</div>
        <div className="wtv">${total} <span style={{ fontSize: 15, opacity: 0.8 }}>USD {t('budget.perDay')}</span></div>
        <div style={{ marginTop: 6, fontSize: 13, opacity: 0.9 }}>
          {BUDGET_PRESETS.backpacker.emoji} {BUDGET_PRESETS.backpacker.note}
        </div>
      </div>
    </div>
  )
}

export function TicketsPage() {
  const { t } = useI18n()
  return (
    <div>
      <div className="container">
        <h1 className="page-title">🎟️ {t('tickets.title')}</h1>
        <p className="page-sub">{TICKET_INFO.name}</p>
      </div>

      <div className="weather-big" style={{ background: 'linear-gradient(135deg,#8a6a1f,#c2571f)', marginBottom: 14 }}>
        <div className="wt">{t('tickets.passes')}</div>
        {TICKET_INFO.passes.map((p) => (
          <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
            <div>
              <div className="bold" style={{ fontSize: 15 }}>{p.name}</div>
              <div className="small" style={{ opacity: 0.85 }}>{p.valid}</div>
              <div className="small" style={{ opacity: 0.75 }}>{p.note}</div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 850 }}>${p.price}</div>
          </div>
        ))}
      </div>

      <div className="container">
        <h3 className="section-title" style={{ marginBottom: 10 }}>🏛️ {t('tickets.offices')}</h3>
      </div>
      <div className="list" style={{ padding: '0 14px' }}>
        {TICKET_INFO.offices.map((o) => (
          <div key={o.name} className="fact" style={{ border: '1px solid var(--line)', boxShadow: 'none' }}>
            <span className="fe">{o.emoji}</span>
            <div>
              <div className="fv">{o.name}</div>
              <div className="fl">{o.address}</div>
              <div className="fl">🕐 {o.hours}{o.note ? ` · ${o.note}` : ''}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="container" style={{ marginTop: 16 }}>
        <h3 className="section-title" style={{ marginBottom: 10 }}>🌅 {t('tickets.sunrise')}</h3>
        <div className="panel" style={{ margin: 0 }}>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>{TICKET_INFO.sunriseRules}</p>
        </div>
      </div>

      <div className="container" style={{ marginTop: 16 }}>
        <h3 className="section-title" style={{ marginBottom: 10 }}>📜 {t('tickets.rules')}</h3>
        <div className="panel" style={{ margin: 0 }}>
          {TICKET_INFO.rules.map((r) => (
            <div key={r} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 14 }}>
              <span>•</span><span>{r}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}