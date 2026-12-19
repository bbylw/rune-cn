import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'

const PRESETS = [
  { id: 'snappy', label: '干脆', duration: 0.25, bounce: 0 },
  { id: 'smooth', label: '顺滑', duration: 0.4, bounce: 0 },
  { id: 'bouncy', label: '回弹', duration: 0.5, bounce: 0.3 },
] as const

const STOPS = 4
const PUCK = 28

type SpringState = { x: number; v: number; target: number }

type DragState = {
  active: boolean
  pointerId: number
  lastPuckX: number
  lastT: number
  velocity: number
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const nearestStop = (value: number) => Math.round(clamp01(value) * (STOPS - 1)) / (STOPS - 1)

/** Advance a damped spring by dt seconds. Returns true when it has settled. */
function integrate(state: SpringState, duration: number, bounce: number, dt: number): boolean {
  const omega = (2 * Math.PI) / duration
  const stiffness = omega * omega
  const damping = 2 * Math.sqrt(stiffness) * (1 - bounce)
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    const acceleration = -stiffness * (state.x - state.target) - damping * state.v
    state.v += acceleration * h
    state.x += state.v * h
  }
  if (Math.abs(state.x - state.target) < 0.0008 && Math.abs(state.v) < 0.002) {
    state.x = state.target
    state.v = 0
    return true
  }
  return false
}

export function SpringCard() {
  const [on, setOn] = useState(true)
  const [presetIndex, setPresetIndex] = useState(2)
  const [puckStop, setPuckStop] = useState(0)
  const [dragging, setDragging] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const springs = useRef<Record<'toggle' | 'picker' | 'puck', SpringState>>({
    toggle: { x: 1, v: 0, target: 1 },
    picker: { x: 2, v: 0, target: 2 },
    puck: { x: 0, v: 0, target: 0 },
  })
  const presetRef = useRef(presetIndex)
  const reducedRef = useRef(false)
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef(0)
  const dragRef = useRef<DragState | null>(null)
  const tickRef = useRef<(now: number) => void>(() => {})

  const apply = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    const { toggle, picker, puck } = springs.current
    root.style.setProperty('--toggle-x', toggle.x.toFixed(4))
    root.style.setProperty('--picker-x', picker.x.toFixed(4))
    root.style.setProperty('--puck-x', puck.x.toFixed(4))
  }, [])

  const kick = useCallback(() => {
    if (rafRef.current != null) return
    lastTimeRef.current = 0
    rafRef.current = requestAnimationFrame((now) => {
      rafRef.current = null
      tickRef.current(now)
    })
  }, [])

  tickRef.current = (now: number) => {
    const last = lastTimeRef.current
    const dt = last === 0 ? 1 / 120 : Math.min(0.032, Math.max(0.001, (now - last) / 1000))
    lastTimeRef.current = now
    const preset = PRESETS[presetRef.current]
    const { toggle, picker, puck } = springs.current
    let moving = false

    if (reducedRef.current) {
      for (const spring of [toggle, picker, puck]) {
        spring.x = spring.target
        spring.v = 0
      }
    } else {
      if (!integrate(toggle, preset.duration, preset.bounce, dt)) moving = true
      if (!integrate(picker, preset.duration, preset.bounce, dt)) moving = true
      if (!dragRef.current?.active) {
        const puckDuration = Math.max(0.35, preset.duration * 0.95)
        const puckBounce = Math.max(0, preset.bounce * 0.75)
        if (!integrate(puck, puckDuration, puckBounce, dt)) moving = true
      }
    }

    apply()
    if (moving) {
      rafRef.current = requestAnimationFrame((next) => tickRef.current(next))
    } else {
      lastTimeRef.current = 0
      rafRef.current = null
    }
  }

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      reducedRef.current = media.matches
    }
    update()
    media.addEventListener('change', update)
    apply()
    return () => {
      media.removeEventListener('change', update)
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [apply])

  const toggleLight = () => {
    const next = !on
    setOn(next)
    springs.current.toggle.target = next ? 1 : 0
    kick()
  }

  const choosePreset = (index: number) => {
    if (index === presetIndex) return
    setPresetIndex(index)
    presetRef.current = index
    springs.current.picker.target = index
    kick()
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const travel = rect.width - PUCK
    if (travel <= 0) return
    const pointerX = clamp01((event.clientX - rect.left - PUCK / 2) / travel)
    const current = springs.current.puck.x
    const puckCenter = rect.left + PUCK / 2 + current * travel
    const nearPuck = Math.abs(event.clientX - puckCenter) <= PUCK / 2 + 8

    if (!nearPuck) {
      const stop = nearestStop(pointerX)
      springs.current.puck.target = stop
      setPuckStop(Math.round(stop * (STOPS - 1)))
      kick()
      return
    }

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      lastPuckX: current,
      lastT: performance.now(),
      velocity: 0,
    }
    const puck = springs.current.puck
    puck.v = 0
    puck.target = current
    setDragging(true)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag?.active || drag.pointerId !== event.pointerId) return
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const travel = rect.width - PUCK
    if (travel <= 0) return
    const nextX = clamp01((event.clientX - rect.left - PUCK / 2) / travel)
    const now = performance.now()
    const dt = (now - drag.lastT) / 1000
    if (dt > 0.004) {
      const instant = (nextX - drag.lastPuckX) / dt
      drag.velocity = drag.velocity * 0.55 + instant * 0.45
      drag.lastPuckX = nextX
      drag.lastT = now
    }
    const puck = springs.current.puck
    puck.x = nextX
    puck.target = nextX
    puck.v = drag.velocity
    apply()
  }

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const drag = dragRef.current
    if (!drag?.active || drag.pointerId !== event.pointerId) return
    drag.active = false
    dragRef.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    const puck = springs.current.puck
    const stale = cancelled || performance.now() - drag.lastT > 120
    const velocity = stale ? 0 : Math.max(-7, Math.min(7, drag.velocity))
    const stop = nearestStop(puck.x + velocity * 0.085)
    puck.target = stop
    puck.v = velocity
    setPuckStop(Math.round(stop * (STOPS - 1)))
    kick()
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      next = Math.min(STOPS - 1, puckStop + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      next = Math.max(0, puckStop - 1)
    } else if (event.key === 'Home') {
      next = 0
    } else if (event.key === 'End') {
      next = STOPS - 1
    }
    if (next === null) return
    event.preventDefault()
    setPuckStop(next)
    springs.current.puck.target = next / (STOPS - 1)
    kick()
  }

  const preset = PRESETS[presetIndex]

  return (
    <div className={`spring-card ${dragging ? 'is-dragging' : ''}`.trim()} ref={rootRef}>
      <div className="sc-head">
        <span className="sc-live">
          <span className="live-dot" />
          实时弹簧实验室
        </span>
        <code>
          Spring::new({preset.duration.toFixed(2)}, {preset.bounce.toFixed(1)})
        </code>
      </div>

      <div className="sc-row">
        <div className="sc-label">
          <span className="sc-title">{on ? '开灯' : '关灯'}</span>
          <span className="sc-hint">点击开关，弹簧会在中途重定向</span>
        </div>
        <button
          type="button"
          className="sc-switch"
          role="switch"
          aria-checked={on}
          aria-label="灯光"
          onClick={toggleLight}
        >
          <span className="sc-switch-knob" />
        </button>
      </div>

      <div className="sc-row sc-row-preset">
        <div className="sc-label">
          <span className="sc-title">弹簧预设</span>
          <span className="sc-hint">
            {preset.label} · 时长 {preset.duration.toFixed(2)}s · 回弹 {preset.bounce.toFixed(1)}
          </span>
        </div>
        <div className="sc-segmented" role="radiogroup" aria-label="弹簧预设">
          <span className="sc-thumb" aria-hidden="true" />
          {PRESETS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={presetIndex === index}
              className={presetIndex === index ? 'is-active' : ''}
              onClick={() => choosePreset(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="sc-puck-wrap">
        <div
          ref={trackRef}
          className="sc-track"
          role="slider"
          tabIndex={0}
          aria-label="弹簧滑块"
          aria-valuemin={0}
          aria-valuemax={STOPS - 1}
          aria-valuenow={puckStop}
          aria-valuetext={`第 ${puckStop + 1} 个停靠点，共 ${STOPS} 个`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(event) => finishDrag(event, false)}
          onPointerCancel={(event) => finishDrag(event, true)}
          onKeyDown={handleKeyDown}
        >
          <span className="sc-rail" aria-hidden="true" />
          <span className="sc-lit" aria-hidden="true" />
          {Array.from({ length: STOPS }, (_, index) => (
            <span
              key={index}
              className="sc-dot"
              aria-hidden="true"
              style={{ '--i': index } as CSSProperties}
            />
          ))}
          <span className="sc-puck" aria-hidden="true" />
        </div>
        <div className="sc-track-hint">
          <span>拖住滑块，或者把它甩出去</span>
          <span>松手后回到最近的停靠点</span>
        </div>
      </div>

      <div className="sc-foot">
        <span>
          <span className="live-dot" />
          由 React 模拟 Rune 解析弹簧
        </span>
        <span>视图重建 0 次 · 每帧只改属性</span>
      </div>
    </div>
  )
}
