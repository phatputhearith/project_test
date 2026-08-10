import React, { useEffect, useState } from 'react'
import { useI18n, LANGS } from './i18n.jsx'
import { useStore } from './store.jsx'
import { navigate } from './router.jsx'
import { ALL_PLACES } from './data/index.js'
import { HCard } from './ui.jsx'

export default function SettingsPage() {
  const { t, lang, setLang } = useI18n()
  const store = useStore()
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(store.settings.mapDownloaded)
  const [installEvt, setInstallEvt] = useState(null)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallEvt(e)
    }
    const installed = () => setInstallEvt(null)
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', installed)
    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])

  const installApp = () => {
    if (!installEvt) return
    installEvt.prompt()
    installEvt.userChoice.then(() => setInstallEvt(null))
  }

  const startDownload = () => {
    if (done || progress > 0) return
    let p = 0
    const iv = setInterval(() => {
      p += 8
      setProgress(p)
      if (p >= 100) {
        clearInterval(iv)
        store.downloadMap()
        setDone(true)
      }
    }, 120)
  }

  const recents = [...store.recent].map((id) => ALL_PLACES.find((p) => p.id === id)).filter(Boolean)

  return (
    <div>
      <div className="container">
        <h1 className="page-title">⚙️ {t('settings.title')}</h1>
      </div>

      <div className="section">
        <h2 className="section-title" style={{ fontSize: 15 }}>🌐 {t('settings.language')}</h2>
        <p className="muted small" style={{ margin: '4px 0 10px' }}>{t('settings.languageDesc')}</p>
        <div className="grid" style={{ gap: 8 }}>
          {LANGS.map((l) => (
            <button
              key={l.code}
              className={`chip ${lang === l.code ? 'active gold' : ''}`}
              style={{ justifyContent: 'center' }}
              onClick={() => setLang(l.code)}
            >
              {l.flag} {l.native}
            </button>
          ))}
        </div>
      </div>

      <div className="section">
        <h2 className="section-title" style={{ fontSize: 15 }}>📶 {t('settings.offline')}</h2>
        <p className="muted small" style={{ margin: '4px 0 10px' }}>{t('settings.downloadMapDesc')}</p>
        <div className="panel" style={{ margin: 0 }}>
          {done ? (
            <div className="bold" style={{ color: 'var(--green)' }}>✓ {t('settings.downloaded')} · {t('settings.downloadState')}</div>
          ) : progress > 0 ? (
            <div>
              <div className="muted small" style={{ marginBottom: 6 }}>{t('settings.downloading')} {progress}%</div>
              <div style={{ height: 8, borderRadius: 99, background: 'var(--bg2)', overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'var(--green)', transition: 'width 0.2s' }} />
              </div>
            </div>
          ) : (
            <button className="btn btn-primary btn-block" onClick={startDownload}>⬇️ {t('settings.downloadMap')}</button>
          )}
          <p className="muted small" style={{ margin: '6px 0 0', fontSize: 12 }}>
            🎫 {store.settings.mapDownloaded ? `${ALL_PLACES.length} places & routes stored` : 'Nothing downloaded yet.'}
          </p>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title" style={{ fontSize: 15 }}>📲 {t('settings.install')}</h2>
        <div className="panel" style={{ margin: 0 }}>
          {installEvt ? (
            <button className="btn btn-primary btn-block" onClick={installApp}>📲 {t('settings.install')}</button>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>📱 {t('settings.installHint')}</p>
          )}
        </div>
      </div>

      <div className="section">
        <h2 className="section-title" style={{ fontSize: 15 }}>👤 {t('settings.account')}</h2>        <div className="panel" style={{ margin: 0 }}>
          <div className="bold">🎒 {t('settings.guest')}</div>
          <p className="muted small" style={{ margin: '6px 0 0' }}>{t('settings.guestDesc')}</p>
          <button
            className="btn btn-ghost btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => alert('✉️ Account & cloud sync is coming in a future update. Everything already works offline on this device.')}
          >
            ⏳ {t('settings.comingSoon')}
          </button>
        </div>
      </div>

      {recents.length > 0 && (
        <div className="section">
          <h2 className="section-title" style={{ fontSize: 15 }}>🕗 Recently viewed</h2>
          <div className="list" style={{ marginTop: 10 }}>
            {recents.slice(0, 5).map((p) => <HCard key={p.id} place={p} />)}
          </div>
        </div>
      )}

      <div className="section">
        <h2 className="section-title" style={{ fontSize: 15 }}>ℹ️ {t('settings.about')}</h2>
        <div className="panel" style={{ margin: 0 }}>
          <p className="muted small" style={{ margin: '0 0 8px' }}>{t('settings.aboutDesc')}</p>
          <button
            className="btn btn-danger btn-block"
            onClick={() => { if (confirm(t('trip.confirmClear'))) { store.clearAll(); navigate('/home') } }}
          >
            🗑 {t('settings.clear')}
          </button>
          <p className="muted small" style={{ margin: '8px 0 0', fontSize: 11 }}>Version 1.0 · Made with 🧡 for travellers</p>
        </div>
      </div>
    </div>
  )
}