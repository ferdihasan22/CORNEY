import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import './OrderTransition.css'

// This effect runs only when the lazy route inside Suspense has committed.
function OrderPage({ startOrder, onReady }) {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (pathname === '/app/cabang') {
      window.scrollTo({ top: 0, behavior: 'instant' })
      onReady(true)
    }
    return () => onReady(false)
  }, [pathname, onReady])
  return <Outlet context={startOrder} />
}

export default function OrderTransition({ fallback }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [phase, setPhase] = useState(null)
  const [ready, setReady] = useState(false)
  const dialog = useRef(null)

  const startOrder = () => {
    if (phase) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate('/app/cabang')
      return
    }
    setPhase('cover')
  }

  const active = !!phase
  useLayoutEffect(() => {
    if (!active) return
    const panel = dialog.current
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    panel.showModal()
    return () => {
      panel.close()
      document.documentElement.style.overflow = previous
    }
  }, [active])

  useEffect(() => {
    if (!phase) return
    let timer
    if (phase === 'cover') {
      timer = setTimeout(() => {
        setPhase('hold')
        navigate('/app/cabang')
      }, 400)
    } else if (pathname !== '/app/cabang') {
      setPhase(null)
    } else if (phase === 'reveal') {
      timer = setTimeout(() => setPhase(null), 420)
    } else if (ready) {
      timer = setTimeout(() => setPhase('reveal'), 520)
    } else {
      // Leave the normal loading UI accessible on a stalled connection.
      timer = setTimeout(() => setPhase(null), 5000)
    }
    return () => clearTimeout(timer)
  }, [phase, pathname, ready, navigate])

  return (
    <>
      <Suspense fallback={fallback}>
        <OrderPage startOrder={startOrder} onReady={setReady} />
      </Suspense>
      {active && (
        <dialog ref={dialog} className="order-curtain" data-phase={phase} aria-label="Yuk, pilih cabang!" onCancel={() => setPhase(null)}>
          <div className="order-curtain-message">
            <svg aria-hidden="true" viewBox="0 0 116 112" width="116" height="112">
              <ellipse cx="58" cy="100" rx="25" ry="5" fill="#900c16" />
              <g className="order-pin">
                <path d="M58 95C49 86 22 60 22 42a36 36 0 1 1 72 0c0 18-27 44-36 53Z" fill="#ffcb32" stroke="#941617" strokeWidth="4" />
                <path d="M31 34Q36 16 55 15" fill="none" stroke="#fff3ae" strokeWidth="5" strokeLinecap="round" />
                <circle cx="58" cy="42" r="23" fill="#fff9e8" />
                <path d="M49 36v5m18-5v5M51 48q7 9 14 0" fill="none" stroke="#801a13" strokeWidth="4" strokeLinecap="round" />
              </g>
              <path fill="#fff4ad" d="M12 12q1 9 10 10-9 1-10 10Q11 23 2 22q9-1 10-10M99 55q1 13 14 14-13 1-14 14-1-13-14-14 13-1 14-14" />
            </svg>
            <p>Yuk, pilih cabang!</p>
          </div>
        </dialog>
      )}
    </>
  )
}
