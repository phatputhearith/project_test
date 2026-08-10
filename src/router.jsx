import React, { useEffect, useState, useCallback } from 'react'

function parse() {
  const raw = window.location.hash.replace(/^#/, '')
  return raw || '/home'
}

export function useHashRoute() {
  const [path, setPath] = useState(parse)

  useEffect(() => {
    const onHash = () => {
      setPath(parse())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return path
}

export function navigate(to) {
  if (typeof to === 'number') {
    window.history.back()
    return
  }
  if (window.location.hash === `#${to}`) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = to
  }
}

export function Link({ to, className, children, onClick, style }) {
  return (
    <a
      href={`#${to}`}
      className={className}
      style={style}
      onClick={(e) => {
        if (onClick) onClick(e)
        if (e.defaultPrevented) return
      }}
    >
      {children}
    </a>
  )
}

export function usePathParams(path) {
  const parts = path.split('/').filter(Boolean)
  return parts
}