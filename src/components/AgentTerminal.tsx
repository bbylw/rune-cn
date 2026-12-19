import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

type TermLine = { kind: 'cmd' | 'ok'; text: string }

const LINES: TermLine[] = [
  { kind: 'cmd', text: 'cargo run -p hello -- --snap target/hello.png --scene on' },
  { kind: 'ok', text: '写入 target/hello.png · 单帧无头渲染完成' },
  { kind: 'cmd', text: 'cargo run -p hello -- --tree' },
  { kind: 'ok', text: '元素树已导出 · 键、角色与焦点就绪' },
  { kind: 'cmd', text: 'cargo run -p hello -- --video target/hello.mp4 --script flip.json' },
  { kind: 'ok', text: '视频已录制 · 虚拟时钟逐帧可复现' },
  { kind: 'cmd', text: 'rune dev' },
  { kind: 'ok', text: '热更新完成 · src/view.rs 已生效，状态与滚动位置保留' },
]

export function AgentTerminal() {
  const [visible, setVisible] = useState(0)
  const [inView, setInView] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(LINES.length)
      setInView(true)
      return
    }
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inView || visible >= LINES.length) return
    const timer = window.setTimeout(
      () => setVisible((count) => Math.min(LINES.length, count + 1)),
      visible === 0 ? 420 : 560,
    )
    return () => window.clearTimeout(timer)
  }, [inView, visible])

  const done = visible >= LINES.length

  return (
    <div className="terminal" ref={rootRef}>
      <div className="terminal-head">
        <span className="terminal-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="terminal-title">rune — headless agent loop</span>
        <span className="terminal-clock">
          <span className="live-dot" />
          虚拟时钟 · 120 Hz
        </span>
      </div>
      <div className="terminal-body" aria-label="Rune 无头模式终端演示">
        {LINES.slice(0, visible).map((line, index) => {
          const [first, ...rest] = line.text.split(' ')
          return (
            <div key={index} className={`term-line term-${line.kind}`}>
              {line.kind === 'cmd' ? (
                <>
                  <span className="term-prompt">$</span>
                  <span className="term-text">
                    <span className="term-cmd">{first}</span> {rest.join(' ')}
                  </span>
                </>
              ) : (
                <>
                  <span className="term-mark">✓</span>
                  <span className="term-text">{line.text}</span>
                </>
              )}
            </div>
          )
        })}
        {!done ? (
          <div className="term-line term-cursor-line" aria-hidden="true">
            <span className="term-prompt">$</span>
            <span className="term-cursor" />
          </div>
        ) : null}
      </div>
      <div className="terminal-foot">
        <span className="terminal-foot-note">
          {done ? '演示完成 · 每一步都来自真实 CLI 能力' : '正在无头运行…'}
        </span>
        <button
          type="button"
          className="terminal-replay"
          onClick={() => setVisible(0)}
          disabled={!done}
        >
          <Icon name="refresh" size={14} />
          重新播放
        </button>
      </div>
    </div>
  )
}
