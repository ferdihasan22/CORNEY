import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import './OrderTransition.css'

function BranchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 128 128">
      <path fill="#ffcf38" d="M64 4a45 45 0 0 0-45 45c0 28 27 58 41 72a6 6 0 0 0 8 0c14-14 41-44 41-72A45 45 0 0 0 64 4Z" />
      <circle className="order-pin-center" cx="64" cy="49" r="19" fill="#fff9eb" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 128 128">
      <g transform="rotate(36 64 64)">
        <rect x="58" y="78" width="12" height="54" rx="6" fill="#fff9eb" />
        <rect x="32" y="-3" width="64" height="102" rx="32" fill="#ffcf38" />
        <path className="menu-sauce" pathLength="1" d="M50 23C61 16 99 26 74 34L53 41C32 48 96 48 75 56L54 63C29 71 67 81 78 74" fill="none" stroke="#fff9eb" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  )
}

// This effect runs only when the lazy route inside Suspense has committed.
function OrderPage({ startOrder, onReady, destination }) {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (pathname === destination || (pathname === '/app/cabang' && !destination)) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      onReady(true)
    }
    return () => onReady(false)
  }, [pathname, destination, onReady])
  return <Outlet context={startOrder} />
}

export default function OrderTransition({ fallback }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [phase, setPhase] = useState(null)
  const [destination, setDestination] = useState(null)
  const toMenu = destination?.startsWith('/app/katalog/')
  const message = toMenu ? 'Pilih menu favoritmu!' : 'Yuk, pilih cabang!'
  const [ready, setReady] = useState(false)
  const dialog = useRef(null)

  const startOrder = (branchId) => {
    if (phase) return
    const target = branchId == null ? '/app/cabang' : `/app/katalog/${branchId}`
    setDestination(target)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate(target)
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
        navigate(destination)
      }, 400)
    } else if (pathname !== destination) {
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
  }, [phase, pathname, ready, navigate, destination])

  return (
    <>
      <Suspense fallback={fallback}>
        <OrderPage startOrder={startOrder} onReady={setReady} destination={destination} />
      </Suspense>
      {active && (
        <dialog ref={dialog} className="order-curtain" data-phase={phase} aria-label={message} onCancel={() => setPhase(null)}>
          <div className="order-curtain-message">
            {toMenu ? <MenuIcon /> : <BranchIcon />}
            <p>{message}</p>
          </div>
        </dialog>
      )}
    </>
  )
}
