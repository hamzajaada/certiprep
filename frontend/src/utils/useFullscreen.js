import { useCallback, useEffect, useState } from 'react'

// Plein écran du navigateur (API Fullscreen, avec le préfixe webkit pour Safari)
const fsElement = () => document.fullscreenElement ?? document.webkitFullscreenElement ?? null

export function useFullscreen() {
  const supported = typeof document !== 'undefined' && !!(document.fullscreenEnabled ?? document.webkitFullscreenEnabled)
  const [active, setActive] = useState(() => !!fsElement())

  useEffect(() => {
    const onChange = () => setActive(!!fsElement())
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('webkitfullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('webkitfullscreenchange', onChange)
    }
  }, [])

  const enter = useCallback(async () => {
    const el = document.documentElement
    try {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' })
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen()
    } catch {
      /* refusé par le navigateur : on reste en mode normal */
    }
  }, [])

  const exit = useCallback(async () => {
    if (!fsElement()) return
    try {
      if (document.exitFullscreen) await document.exitFullscreen()
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen()
    } catch {
      /* ignore */
    }
  }, [])

  const toggle = useCallback(() => (fsElement() ? exit() : enter()), [enter, exit])

  return { supported, active, enter, exit, toggle }
}
