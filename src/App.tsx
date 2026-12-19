import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import { AgentTerminal } from './components/AgentTerminal'
import { CodeBlock } from './components/CodeBlock'
import { Icon, LogoRune, RuneGlyph, type IconName } from './components/Icon'
import { Reveal } from './components/Reveal'
import { ShowcaseGallery } from './components/Showcase'
import { SpringCard } from './components/SpringCard'
import { media } from './lib/assets'
import { useCopy } from './lib/clipboard'
import { springPath } from './lib/springCurve'

const REPO = 'https://github.com/anomalyco/rune'
const DOCS = `${REPO}/blob/dev/crates/rune/README.md`
const EXAMPLES = `${REPO}/tree/dev/examples`
const COMPONENTS = 'https://anoma.ly/rune/components/'
const CLI_DOCS = `${REPO}/blob/dev/crates/rune-cli/README.md`
const REACT_GUIDE = `${REPO}/blob/dev/REACT.md`
const ELECTRON_GUIDE = `${REPO}/blob/dev/ELECTRON.md`
const ARCHITECTURE = `${REPO}/blob/dev/ARCHITECTURE.md`
const CHANGELOG = `${REPO}/blob/dev/CHANGELOG.md`
const HELLO = `${EXAMPLES}/hello`

const NAV_LINKS = [
  { label: '能力全景', href: '#capabilities' },
  { label: '弹簧实验', href: '#lab' },
  { label: '真实作品', href: '#showcase' },
  { label: '工具箱', href: '#toolkit' },
  { label: '智能体', href: '#agents' },
  { label: '快速开始', href: '#start' },
]

const HERO_STATS = [
  { value: '6', unit: '端', label: '同一份 Rust 代码' },
  { value: '120', unit: 'Hz', label: '解析弹簧与动效' },
  { value: '1', unit: '条', label: '统一 GPU 绘制管线' },
  { value: '0', unit: '依赖', label: '布局引擎自研' },
]

type Platform = { icon: IconName; name: string; note: string }

const PLATFORMS: Platform[] = [
  { icon: 'command', name: 'macOS', note: '原生 Metal 后端' },
  { icon: 'monitor', name: 'Windows', note: 'wgpu · DirectX 12' },
  { icon: 'terminal', name: 'Linux', note: 'X11 与 Wayland' },
  { icon: 'smartphone', name: 'iOS', note: '嵌入 UIKit / SwiftUI' },
  { icon: 'smartphone', name: 'Android', note: 'SurfaceView · Kotlin' },
  { icon: 'globe', name: 'Web', note: 'WebGPU · Canvas' },
]

const MOTION_CURVES = [
  { label: '干脆', path: springPath(0.25, 0, 144, 62), color: '#7aa7ff' },
  { label: '顺滑', path: springPath(0.4, 0, 144, 62), color: '#b99cff' },
  { label: '回弹', path: springPath(0.5, 0.3, 144, 62), color: '#ffbd7a' },
]

const HERO_CURVE = springPath(0.5, 0.3, 168, 46)

type ToolkitItem = {
  key: string
  name: string
  label: string
  desc: string
  meta: string
  accent: string
}

const TOOLKIT: ToolkitItem[] = [
  {
    key: 'kit',
    name: 'rune-kit',
    label: '组件与主题',
    desc: '按钮、菜单、表格、Markdown、富文本编辑器与 OpenCode 主题，全部原生渲染。',
    meta: '含 80 种语言语法高亮',
    accent: 'blue',
  },
  {
    key: 'fx',
    name: 'rune-fx',
    label: 'GPU 特效通道',
    desc: '液态金属、长虹玻璃、辉光、网格渐变与故障艺术，作为独立通道接入 Rune 帧。',
    meta: '自定义 Compositor',
    accent: 'violet',
  },
  {
    key: 'light',
    name: 'rune-light',
    label: '实时灯光与玻璃',
    desc: '让按键斜面、边缘高光与环境光响应光源，画出有重量的材质。',
    meta: 'SDF 光照',
    accent: 'amber',
  },
  {
    key: 'mermaid',
    name: 'rune-mermaid',
    label: '原生图表',
    desc: '流程图、时序图、甘特图、类图与 C4 等 17 种图表，不启动浏览器。',
    meta: '17 种图表类型',
    accent: 'teal',
  },
  {
    key: 'cli',
    name: 'rune-cli',
    label: '全流程命令行',
    desc: 'rune new、dev、check、doctor 与 bundle：从脚手架到已签名的桌面安装包。',
    meta: '跨平台 · 不依赖 Bash',
    accent: 'green',
  },
  {
    key: 'headless',
    name: 'rune-headless',
    label: '无头测试原语',
    desc: '不打开窗口就能驱动点击、键盘、文本输入、时钟与无障碍断言。',
    meta: 'WAI-ARIA 行为原语',
    accent: 'cyan',
  },
  {
    key: 'register',
    name: 'rune-register',
    label: '组件故事浏览器',
    desc: '用注册宏收集组件故事，配合 --playground 浏览主题、缩放与减少动态效果。',
    meta: 'App::playground',
    accent: 'rose',
  },
  {
    key: 'psychoscript',
    name: 'rune-psychoscript',
    label: '沙箱脚本 UI',
    desc: '在纯 Rust 沙箱中运行 JavaScript UI 脚本，支持 signals 与 1,000 行虚拟列表。',
    meta: '可选 crate',
    accent: 'orange',
  },
]

const METRICS = [
  { value: '2,600+', label: '框架、组件与动效测试' },
  { value: '80', label: '种语言语法高亮' },
  { value: '17', label: '种原生 Mermaid 图表' },
  { value: '30', label: '个 crate 发布快照' },
]

const HEADLESS_FLAGS = [
  '--snap',
  '--tree',
  '--script',
  '--trace',
  '--strip',
  '--video',
  '--html',
  '--json',
  '--playground',
]

const VIEW_CODE = `fn view(s: &State, _: &mut Cx<State>) -> El {
    let t = tok::theme(true);
    let label = text(if s.on { "开灯" } else { "关灯" })
        .font(type_::TITLE).color(t.text);
    let knob = el().key("knob").size(18.0, 18.0).radius(9.0).fill(t.knob)
        .absolute(if s.on { 18.0 } else { 2.0 }, 2.0);
    let switch = el().key("switch").role("switch").label("灯光").checked(s.on)
        .focusable(true).size(38.0, 22.0).radius(11.0)
        .fill(if s.on { tok::accent(0, true) } else { t.control_off })
        .motion(motion::SNAPPY)
        .on_press(|s: &mut State| s.on = !s.on)
        .child(knob);
    col().w_full().h_full().center().gap(16.0).fill(t.bg)
        .child(label).child(switch)
}`

const INSTALL_CLI = `cargo install --git https://github.com/anomalyco/rune \\
  --rev <dev-rev> rune-cli`

const NEW_PROJECT = `rune new my-app
cd my-app
rune dev`

const SHIP_APP = `rune check     # 校验固定版本并运行 cargo check
rune doctor    # 检查工具链与平台依赖
rune bundle    # 生成 macOS / Windows / Linux 安装包`

const CARGO_DEP = `[dependencies]
rune = { git = "https://github.com/anomalyco/rune", rev = "<dev-rev>" }`

const AGENT_PROMPT = `请用 Rune（github.com/anomalyco/rune）为我构建这个应用。
从 examples/hello 和 examples/README.md 开始，并在完成前用无头模式渲染 PNG、导出元素树来检查你的工作。`

function SectionHead({
  eyebrow,
  title,
  lede,
  align = 'left',
}: {
  eyebrow: string
  title: ReactNode
  lede?: ReactNode
  align?: 'left' | 'center'
}) {
  return (
    <div className={`section-head ${align === 'center' ? 'is-center' : ''}`.trim()}>
      <span className="eyebrow">
        <span className="eyebrow-mark" />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      {lede ? <p className="section-lede">{lede}</p> : null}
    </div>
  )
}

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`.trim()}>
      <div className="container nav-inner">
        <a
          href="#top"
          className="brand"
          aria-label="Rune 中文站首页"
          onClick={() => setMenuOpen(false)}
        >
          <LogoRune size={30} />
          <span className="brand-name">Rune</span>
          <span className="brand-pill">中文站</span>
        </a>
        <nav className="nav-links" aria-label="主导航">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <a
            className="btn btn-small btn-ghost nav-github"
            href={REPO}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="github" size={16} />
            <span>GitHub</span>
          </a>
          <button
            type="button"
            className="nav-menu-btn"
            aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>
      {menuOpen ? (
        <div className="mobile-nav" id="mobile-nav">
          <nav className="container" aria-label="移动端导航">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
                <Icon name="arrow-right" size={16} />
              </a>
            ))}
            <a href={REPO} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
              在 GitHub 查看
              <Icon name="arrow-up-right" size={16} />
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-glow hero-glow-a" />
        <div className="hero-glow hero-glow-b" />
        <RuneGlyph className="hero-rune" />
      </div>

      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-badge">
            <span className="live-dot" />
            原生 GPU 渲染的 Rust UI 框架
            <span className="hero-badge-sep" />
            <span className="hero-badge-mono">v0.0.0-dev</span>
          </div>
          <h1>
            用 Rust 写界面，
            <br />
            <span className="chrome-text">让每一帧都原生。</span>
          </h1>
          <p className="hero-lede">
            Rune 把 GPU 渲染器、文本排版、布局引擎和解析弹簧全部装进一个 Rust 框架。没有
            WebView，没有 JavaScript 运行时——只有一份代码，和六个平台上的原生速度。
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary btn-large" href="#start">
              开始构建
              <Icon name="arrow-right" size={18} />
            </a>
            <a className="btn btn-ghost btn-large" href={REPO} target="_blank" rel="noreferrer">
              <Icon name="github" size={18} />
              在 GitHub 查看
            </a>
          </div>
          <div className="hero-tags" aria-label="核心特性">
            <span>自研 GPU 渲染器</span>
            <span>解析弹簧动效</span>
            <span>原生无障碍</span>
            <span>智能体可无头驱动</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="Rune 构建的 OpenCode 桌面应用与实时组件示意">
          <div className="hero-visual-glow" aria-hidden="true" />
          <figure className="hero-shot">
            <div className="hero-shot-bar" aria-hidden="true">
              <span className="win-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="hero-url">opencode — built with Rune</span>
              <span className="hero-shot-tag">原生应用</span>
            </div>
            <div className="hero-shot-img">
              <img
                src={media('opencode-session.webp')}
                alt="由 Rune 绘制的 OpenCode 桌面端会话界面：左侧为项目会话列表，右侧为带代码的对话"
                width={1600}
                height={1025}
                fetchPriority="high"
              />
              <span className="hero-shot-fade" aria-hidden="true" />
            </div>
          </figure>

          <div className="float-card float-motion" aria-hidden="true">
            <div className="fm-head">
              <span>解析弹簧</span>
              <span className="fm-pill">Spring</span>
            </div>
            <svg className="fm-curve" viewBox="0 0 168 46" preserveAspectRatio="none">
              <line
                x1="0"
                y1="36"
                x2="168"
                y2="36"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="13"
                x2="168"
                y2="13"
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="3 4"
              />
              <path
                d={HERO_CURVE}
                fill="none"
                stroke="url(#hero-curve-grad)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="hero-curve-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#7aa7ff" />
                  <stop offset="1" stopColor="#ffbd7a" />
                </linearGradient>
              </defs>
            </svg>
            <div className="fm-foot">
              <strong>120</strong>
              <span>Hz · 中途改变目标，速度不丢</span>
            </div>
          </div>

          <div className="float-orb" aria-hidden="true">
            <div className="float-orb-img">
              <img src={media('orb.webp')} alt="" width={900} height={586} loading="lazy" />
            </div>
            <div className="float-orb-meta">
              <strong>rune-fx</strong>
              <span>GPU 液态金属</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="hero-stats">
          {HERO_STATS.map((stat) => (
            <div className="hero-stat" key={stat.label}>
              <div className="hero-stat-value">
                {stat.value}
                <span>{stat.unit}</span>
              </div>
              <div className="hero-stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function PlatformBar() {
  return (
    <section className="platform-bar" aria-label="支持的平台">
      <div className="container platform-inner">
        <span className="platform-label">同一份 Rust，原生运行在</span>
        <ul className="platform-list">
          {PLATFORMS.map((platform) => (
            <li key={platform.name}>
              <span className="platform-icon">
                <Icon name={platform.icon} size={17} />
              </span>
              <span className="platform-text">
                <strong>{platform.name}</strong>
                <small>{platform.note}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Capabilities() {
  return (
    <section className="section capabilities" id="capabilities">
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="能力全景 · CAPABILITIES"
            title={
              <>
                不套壳，不将就。
                <br />
                界面层的每一件事，Rune 自己做。
              </>
            }
            lede="从字形栅格化到弹簧解算，从布局到无障碍树，Rune 用一套自研的 Rust 核心覆盖整条渲染链路。你不用拼凑五个库，也不必向 WebView 让步。"
          />
        </Reveal>

        <div className="bento">
          <Reveal className="bento-cell bento-render" delay={0}>
            <article className="cap-card cap-render">
              <div className="cap-top">
                <span className="cap-index">01 / 渲染</span>
                <h3>自己的 GPU 渲染器</h3>
                <p>
                  一条实例化的 128
                  字节超级四边形管线，画出圆角、边框、解析式高斯阴影、渐变、矢量路径、图片与字形。阴影和模糊不需要离屏位图，每个图元都带柔和裁剪。
                </p>
              </div>
              <div className="render-media">
                <img
                  src={media('fx-glow.webp')}
                  alt="Rune 的 GPU 辉光特效：按钮、卡片边框与文字的光晕"
                  loading="lazy"
                  width={1280}
                  height={720}
                />
                <div className="render-media-top">
                  <span>一条管线</span>
                  <span className="render-arrow">→</span>
                  <span>圆角 · 阴影 · 渐变 · 矢量 · 模糊</span>
                </div>
                <div className="render-media-bottom">
                  <span className="chip-dot" />
                  rune-fx 实时绘制
                </div>
              </div>
            </article>
          </Reveal>

          <Reveal className="bento-cell bento-motion" delay={80}>
            <article className="cap-card cap-motion">
              <span className="cap-index">02 / 动效</span>
              <h3>解析弹簧，不是缓动曲线</h3>
              <p>
                <code>Spring::new(时长, 回弹)</code>{' '}
                用弹簧方程精确推进。中途改变目标，位置和速度都保留；颜色在 OKLab
                中插值，布局逐边动画，静止的边不会抖动。
              </p>
              <div className="motion-visual" aria-hidden="true">
                <svg viewBox="0 0 144 62" preserveAspectRatio="none">
                  {MOTION_CURVES.map((curve) => (
                    <path
                      key={curve.label}
                      d={curve.path}
                      fill="none"
                      stroke={curve.color}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  ))}
                </svg>
                <div className="motion-legend">
                  {MOTION_CURVES.map((curve) => (
                    <span key={curve.label}>
                      <i style={{ background: curve.color }} />
                      {curve.label}
                    </span>
                  ))}
                </div>
              </div>
              <a className="text-link" href="#lab">
                亲手试一试
                <Icon name="arrow-down" size={15} />
              </a>
            </article>
          </Reveal>

          <Reveal className="bento-cell bento-layout" delay={0}>
            <article className="cap-card">
              <span className="cap-index">03 / 布局</span>
              <h3>零依赖布局引擎</h3>
              <p>
                自研的迭代式 SoA 引擎，完整实现 Flexbox、CSS Grid 与 Block。
                <code>#![forbid(unsafe_code)]</code>，不引入 Taffy，也不向浏览器借布局。
              </p>
              <div className="layout-visual" aria-hidden="true">
                <div className="lv-row">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="lv-grid">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="lv-caption">
                  <span>flex</span>
                  <span>grid</span>
                  <span>block</span>
                </div>
              </div>
            </article>
          </Reveal>

          <Reveal className="bento-cell bento-text" delay={80}>
            <article className="cap-card">
              <span className="cap-index">04 / 文本与编辑</span>
              <h3>从字形到输入法，一字不差</h3>
              <p>
                Parley 排版、两级缓存、原生输入法桥接、富文本编辑、多光标、拼写检查与 HTML
                剪贴板。连字体平滑都按平台单独调校。
              </p>
              <div className="text-visual" aria-hidden="true">
                <div className="tv-line">
                  <span>字形</span>
                  <span className="tv-selected">断行</span>
                  <span>光标</span>
                  <span className="tv-ime">输入法</span>
                  <span className="tv-caret" />
                </div>
                <div className="tv-tags">
                  <span>IME</span>
                  <span>多光标</span>
                  <span>拼写检查</span>
                  <span>富文本剪贴板</span>
                </div>
              </div>
            </article>
          </Reveal>

          <Reveal className="bento-cell bento-agent" delay={160}>
            <article className="cap-card">
              <span className="cap-index">05 / 智能体</span>
              <h3>生来就能被智能体驱动</h3>
              <p>
                每个应用都能无头运行：渲染
                PNG、导出元素树、回放脚本输入、录制视频。智能体可以自己写、自己跑、自己看。
              </p>
              <div className="agent-mini" aria-hidden="true">
                <code>
                  <span className="am-p">$</span> app --snap frame.png
                </code>
                <code>
                  <span className="am-ok">✓</span> 1 frame written
                </code>
                <code>
                  <span className="am-p">$</span> app --tree --json
                </code>
                <code>
                  <span className="am-ok">✓</span> element tree ready
                </code>
              </div>
              <a className="text-link" href="#agents">
                看看如何工作
                <Icon name="arrow-right" size={15} />
              </a>
            </article>
          </Reveal>

          <Reveal className="bento-cell bento-platforms" delay={0}>
            <article className="cap-card cap-platforms">
              <div className="platforms-head">
                <div>
                  <span className="cap-index">06 / 跨平台</span>
                  <h3>一套代码，六端原生。</h3>
                  <p>
                    桌面端使用系统原生窗口、菜单、托盘与输入法；移动端嵌入 UIKit、SwiftUI 与 Android
                    SurfaceView；浏览器里跑在 WebGPU 画布上，并提供语义化 DOM 镜像。
                  </p>
                </div>
                <a
                  className="btn btn-small btn-ghost"
                  href={`${REPO}/tree/dev/examples`}
                  target="_blank"
                  rel="noreferrer"
                >
                  查看平台示例
                  <Icon name="arrow-up-right" size={15} />
                </a>
              </div>
              <ul className="platform-tiles">
                {PLATFORMS.map((platform) => (
                  <li key={platform.name}>
                    <span className="platform-tile-icon">
                      <Icon name={platform.icon} size={18} />
                    </span>
                    <strong>{platform.name}</strong>
                    <small>{platform.note}</small>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Lab() {
  return (
    <section className="section lab" id="lab">
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="交互实验室 · MOTION LAB"
            title={
              <>
                它不是一个开关，
                <br />
                是一组会记住速度<span className="nowrap">的弹簧。</span>
              </>
            }
            lede="左边是真实的 Rune 视图代码，右边是等价的交互预览。切换预设、点击开关、把滑块甩出去——不管在什么时候改变目标，弹簧都会从当前位置与速度重新出发。"
          />
        </Reveal>

        <div className="lab-grid">
          <Reveal className="lab-code">
            <CodeBlock
              code={VIEW_CODE}
              language="rust"
              filename="examples/hello/src/main.rs"
              badge="15 行视图代码"
            />
            <div className="lab-notes">
              <div>
                <span>01</span>
                <strong>解析解算</strong>
                <p>按弹簧方程推进位置与速度，不靠逐帧猜贝塞尔曲线。</p>
              </div>
              <div>
                <span>02</span>
                <strong>保留速度</strong>
                <p>随时更改目标，都从当前姿态平滑转向，不出现跳变。</p>
              </div>
              <div>
                <span>03</span>
                <strong>静止即零开销</strong>
                <p>没有动画时一帧不画；系统开启“减少动态效果”时自动降级。</p>
              </div>
            </div>
          </Reveal>

          <Reveal className="lab-stage" delay={120}>
            <div className="lab-stage-head">
              <span className="lab-live">
                <span className="live-dot" />
                LIVE · 交互演示
              </span>
              <span className="lab-stage-note">代码 → 预览</span>
            </div>
            <SpringCard />
            <p className="lab-stage-caption">
              拖住滑块、切换预设、点击开关。这个预览用同一套弹簧参数在浏览器里实时计算，对应 Rune 的
              <code>Spring::new(duration, bounce)</code>。
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

const MATERIALS = [
  {
    title: '液态金属',
    tag: 'Metal · rune-fx',
    copy: '实时反射与流动的铬面，把金属的冷与重画出来。',
    image: media('fx-liquid-metal.webp'),
    alt: '液态金属着色器效果：黑色背景上一团高反射的铬面',
  },
  {
    title: '长虹玻璃',
    tag: 'Glass · rune-fx',
    copy: '细密棱纹把背后的内容折射、切碎，再晕开。',
    image: media('fx-fluted-glass.webp'),
    alt: '长虹玻璃着色器效果：棱纹玻璃折射出橙色、紫色与青色的色块',
  },
  {
    title: '实时灯光',
    tag: 'Light · rune-light',
    copy: '卡片、波形与按钮响应光源，边缘高光会呼吸。',
    image: media('light-emissive.webp'),
    alt: 'rune-light 实时灯光示例：录音面板上的卡片、红色录音按钮与青色进度条被光晕照亮',
  },
]

function VideoBand() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  const start = () => {
    const video = videoRef.current
    if (!video) return
    setPlaying(true)
    void video.play().catch(() => setPlaying(false))
  }

  return (
    <div className="video-band">
      <div className="video-copy">
        <span className="eyebrow">
          <span className="eyebrow-mark" />
          RUNE IN MOTION · 00:54
        </span>
        <h3>
          五十四秒，
          <br />
          看 Rune 真正跑起来。
        </h3>
        <p>
          真实应用、rune-kit 组件与 GPU
          特效的连续混剪。没有网页录屏，没有后期合成的界面——画面里的每一次滚动、回弹与折射，都是
          Rune 在它自己的渲染器里画出来的。
        </p>
        <ul className="video-points">
          <li>
            <Icon name="check" size={15} />
            真实应用与组件
          </li>
          <li>
            <Icon name="check" size={15} />
            GPU 特效实时渲染
          </li>
          <li>
            <Icon name="check" size={15} />
            60 fps 原始录屏
          </li>
        </ul>
      </div>
      <div className={`video-shell ${playing ? 'is-playing' : ''}`.trim()}>
        <video
          ref={videoRef}
          className="demo-video"
          src={media('rune-demo.mp4')}
          poster={media('video-poster.webp')}
          controls={playing}
          playsInline
          preload="none"
          onEnded={() => setPlaying(false)}
        />
        {!playing ? (
          <button
            type="button"
            className="video-cover"
            onClick={start}
            aria-label="播放 Rune 演示视频"
          >
            <span className="video-play">
              <Icon name="play" size={26} />
            </span>
            <span className="video-cover-hint">点击播放 · 00:54</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}

function Showcase() {
  return (
    <section className="section showcase" id="showcase">
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="真实作品 · SHOWCASE"
            title={
              <>
                不是概念图，
                <br />
                是 Rune 画出来的帧。
              </>
            }
            lede="金属、玻璃与光不是贴图，而是 GPU 着色器实时计算的材质。下面每一张图都直接来自 Rune 的渲染结果——包括一个完整的 AI 编程桌面应用。"
          />
        </Reveal>

        <div className="materials">
          {MATERIALS.map((material, index) => (
            <Reveal key={material.title} delay={index * 90}>
              <figure className="material">
                <div className="material-img">
                  <img src={material.image} alt={material.alt} loading="lazy" />
                </div>
                <figcaption>
                  <span className="material-tag">{material.tag}</span>
                  <h3>{material.title}</h3>
                  <p>{material.copy}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="opencode">
            <div className="opencode-copy">
              <span className="eyebrow">
                <span className="eyebrow-mark" />
                FLAGSHIP APP · OPENCODE
              </span>
              <h3>
                OpenCode 的桌面端，
                <br />
                是 Rune 的第一次大考。
              </h3>
              <p>
                Rune 的第一个大型实战，是把 OpenCode
                的桌面应用完整重建，并把标准再抬高一点：长会话流式输出、Markdown
                与代码高亮、原生窗口外观、滚动惯性与键盘操作。
              </p>
              <ul className="opencode-points">
                <li>
                  <Icon name="check" size={16} />
                  流式会话与工具调用卡片，长文持续追加也不掉帧
                </li>
                <li>
                  <Icon name="check" size={16} />
                  原生菜单、托盘、多窗口共享状态与深链接
                </li>
                <li>
                  <Icon name="check" size={16} />
                  同一套组件在桌面与 Web 上保持一致体验
                </li>
              </ul>
              <div className="opencode-actions">
                <a className="btn btn-ghost" href={COMPONENTS} target="_blank" rel="noreferrer">
                  打开在线组件画廊
                  <Icon name="arrow-up-right" size={16} />
                </a>
                <a className="text-link" href={ELECTRON_GUIDE} target="_blank" rel="noreferrer">
                  从 Electron 迁移
                  <Icon name="arrow-right" size={15} />
                </a>
              </div>
            </div>
            <figure className="opencode-shot">
              <div className="shot-chrome" aria-hidden="true">
                <span className="win-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>OpenCode · 会话视图</span>
                <span className="shot-chrome-tag">由 Rune 绘制</span>
              </div>
              <img
                src={media('opencode-session.webp')}
                alt="OpenCode 桌面端会话界面，由 Rune 渲染：侧栏是会话列表，主区域是带工具调用与代码的对话"
                loading="lazy"
                width={1600}
                height={1025}
              />
              <figcaption>真实截图 · 2560 × 1640 原始渲染</figcaption>
            </figure>
          </div>
        </Reveal>

        <ShowcaseGallery />

        <Reveal>
          <VideoBand />
        </Reveal>
      </div>
    </section>
  )
}

function Toolkit() {
  return (
    <section className="section toolkit" id="toolkit">
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="工具箱 · TOOLKIT"
            title={
              <>
                你只管写界面，
                <br />
                其余交给 Rune。
              </>
            }
            lede="框架之外，还有一整套围绕真实应用打磨的配套 crate：组件、特效、灯光、图表、命令行与无头测试。它们共享同一个渲染器、主题系统与无障碍语义。"
          />
        </Reveal>

        <Reveal>
          <div className="metrics">
            {METRICS.map((metric) => (
              <div className="metric" key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="toolkit-grid">
          {TOOLKIT.map((tool, index) => (
            <Reveal key={tool.key} delay={(index % 4) * 70}>
              <article className={`tool-card accent-${tool.accent}`}>
                <div className="tool-head">
                  <span className="tool-icon" aria-hidden="true">
                    {tool.key}
                  </span>
                  <span className="tool-label">{tool.label}</span>
                </div>
                <h3>{tool.name}</h3>
                <p>{tool.desc}</p>
                <div className="tool-meta">
                  <span className="chip-dot" />
                  {tool.meta}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function AgentPrompt() {
  const { copied, copy } = useCopy()
  return (
    <div className="prompt-card">
      <div className="prompt-head">
        <span>
          <Icon name="sparkles" size={16} />
          把这段提示词交给你的编码智能体
        </span>
        <button
          type="button"
          className={`copy-btn ${copied ? 'is-copied' : ''}`.trim()}
          onClick={() => void copy(AGENT_PROMPT)}
          aria-label={copied ? '已复制提示词' : '复制提示词'}
        >
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
      <p className="prompt-text">{AGENT_PROMPT}</p>
    </div>
  )
}

function Agents() {
  return (
    <section className="section agents" id="agents">
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="为智能体而生 · AGENT-NATIVE"
            title={
              <>
                它能自己运行，
                <br />
                所以智能体能自己<span className="nowrap">检查。</span>
              </>
            }
            lede="Rune 的每个应用都自带无头运行时：真实渲染器、真实布局引擎、确定性的虚拟时钟，不需要显示器，也不需要人盯着。写代码的智能体可以自己截图、读元素树、回放输入，然后自己改到对为止。"
          />
        </Reveal>

        <div className="agents-grid">
          <Reveal className="agents-terminal">
            <AgentTerminal />
            <div className="flag-cloud" aria-label="无头工具参数">
              {HEADLESS_FLAGS.map((flag) => (
                <code key={flag}>{flag}</code>
              ))}
            </div>
          </Reveal>

          <Reveal className="agents-side" delay={120}>
            <ul className="agents-points">
              <li>
                <span className="point-icon">
                  <Icon name="eye" size={18} />
                </span>
                <div>
                  <strong>看得见</strong>
                  <p>
                    <code>--snap</code> 把任意一帧渲染成 PNG；<code>--video</code> 与{' '}
                    <code>--strip</code> 记录整段交互动画。
                  </p>
                </div>
              </li>
              <li>
                <span className="point-icon">
                  <Icon name="layers" size={18} />
                </span>
                <div>
                  <strong>读得懂</strong>
                  <p>元素树可以导出为 JSON：键、角色、焦点与布局矩形一目了然，断言不必靠猜。</p>
                </div>
              </li>
              <li>
                <span className="point-icon">
                  <Icon name="terminal" size={18} />
                </span>
                <div>
                  <strong>跑得动</strong>
                  <p>
                    <code>--script</code> 回放带时间戳的点击、拖动与键盘输入，在{' '}
                    <code>cargo test</code> 里驱动同一个运行时。
                  </p>
                </div>
              </li>
            </ul>

            <AgentPrompt />

            <div className="agents-note">
              <Icon name="spark" size={16} />
              <span>
                调试构建默认包含无头工具链；发布构建启用 <code>tooling</code> 特性即可保留。
              </span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

const TABS = [
  { id: 'cli', label: 'Rune CLI', hint: '推荐' },
  { id: 'manual', label: '手动添加依赖' },
  { id: 'migrate', label: '从 React / Electron 迁移' },
] as const

type TabId = (typeof TABS)[number]['id']

function StartTabs() {
  const [tab, setTab] = useState<TabId>('cli')
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    else return
    event.preventDefault()
    const target = TABS[next]
    setTab(target.id)
    tabRefs.current[target.id]?.focus()
  }

  return (
    <>
      <div className="start-tabs" role="tablist" aria-label="选择上手方式">
        {TABS.map((item, index) => (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[item.id] = el
            }}
            type="button"
            role="tab"
            id={`start-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`start-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            className={tab === item.id ? 'is-active' : ''}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {item.label}
            {'hint' in item ? <span>{item.hint}</span> : null}
          </button>
        ))}
      </div>

      <div
        className="start-panel"
        role="tabpanel"
        id={`start-panel-${tab}`}
        aria-labelledby={`start-tab-${tab}`}
      >
        {tab === 'cli' ? (
          <div className="steps">
            <div className="step">
              <div className="step-copy">
                <span className="step-num">01</span>
                <h3>安装 Rune CLI</h3>
                <p>一个命令拿到脚手架、开发循环、依赖校验与桌面打包工具。无需 Bash 或 Python。</p>
              </div>
              <CodeBlock code={INSTALL_CLI} language="bash" filename="终端 · 安装 CLI" />
            </div>
            <div className="step">
              <div className="step-copy">
                <span className="step-num">02</span>
                <h3>创建项目并启动</h3>
                <p>
                  <code>rune new</code>{' '}
                  会生成一个固定好版本的完整项目，带可热更新的视图与一个无头弹簧测试。
                </p>
              </div>
              <CodeBlock
                code={NEW_PROJECT}
                language="bash"
                filename="终端 · 创建并运行"
                badge="约 1 分钟"
              />
            </div>
            <div className="step">
              <div className="step-copy">
                <span className="step-num">03</span>
                <h3>检查、诊断、打包</h3>
                <p>用同一条命令产出 macOS、Windows 与 Linux 的签名安装包，并生成校验回执。</p>
              </div>
              <CodeBlock code={SHIP_APP} language="bash" filename="终端 · 发布" />
            </div>
            <div className="callout">
              <Icon name="shield" size={18} />
              <p>
                需要 Rust 工具链。Windows 使用默认的 MSVC 工具链；Linux 运行时需要{' '}
                <code>libxkbcommon</code> 与 <code>libwayland-client</code>。
                <code>rune doctor</code> 会先帮你把环境检查一遍。
                <a href={CLI_DOCS} target="_blank" rel="noreferrer">
                  CLI 文档 <Icon name="arrow-up-right" size={13} />
                </a>
              </p>
            </div>
          </div>
        ) : null}

        {tab === 'manual' ? (
          <div className="manual-grid">
            <div>
              <CodeBlock
                code={CARGO_DEP}
                language="toml"
                filename="Cargo.toml"
                badge="固定 dev 提交"
              />
              <div className="manual-links">
                <a className="text-link" href={HELLO} target="_blank" rel="noreferrer">
                  从 examples/hello 开始
                  <Icon name="arrow-up-right" size={15} />
                </a>
                <a className="text-link" href={DOCS} target="_blank" rel="noreferrer">
                  阅读框架文档
                  <Icon name="arrow-up-right" size={15} />
                </a>
              </div>
            </div>
            <div className="manual-note">
              <h3>关于预发布版本</h3>
              <p>
                Rune 目前仍处于预发布阶段。请固定一个 <code>dev</code>{' '}
                提交，而不是跟随会移动的分支；
                <code>dev</code> 的历史不会被重写。
              </p>
              <p>
                应用只需要依赖 <code>rune</code> 一个 crate。Rune 不携带任何 vendored
                crate，也不需要在下游工作区添加 <code>[patch.crates-io]</code>。
              </p>
              <div className="manual-stat">
                <span>
                  <strong>30</strong> 个 crate
                </span>
                <span>
                  <strong>0</strong> 个 vendored 依赖
                </span>
                <span>
                  <strong>MIT</strong> 许可证
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {tab === 'migrate' ? (
          <div className="migrate-grid">
            <article className="migrate-card">
              <div className="migrate-head">
                <span className="tool-icon accent-blue" aria-hidden="true">
                  react
                </span>
                <div>
                  <span className="eyebrow">REACT → RUNE</span>
                  <h3>把组件思维带进 Rust</h3>
                </div>
              </div>
              <p>
                视图只是 <code>fn view(&amp;State, &amp;mut Cx) -&gt; El</code>
                。官方迁移指南逐项对照 state、列表、弹窗、焦点与无障碍测试，并附带一个 React 与 Rune
                并排实现、共享同一套测试场景的收件箱示例。
              </p>
              <ul>
                <li>
                  <Icon name="check" size={15} />
                  状态、事件与派生数据的概念对照
                </li>
                <li>
                  <Icon name="check" size={15} />
                  受控输入、对话框与焦点归还
                </li>
                <li>
                  <Icon name="check" size={15} />
                  Testing Library 风格的无头交互测试
                </li>
              </ul>
              <a className="btn btn-ghost" href={REACT_GUIDE} target="_blank" rel="noreferrer">
                阅读 React 迁移指南
                <Icon name="arrow-up-right" size={16} />
              </a>
            </article>
            <article className="migrate-card">
              <div className="migrate-head">
                <span className="tool-icon accent-green" aria-hidden="true">
                  electron
                </span>
                <div>
                  <span className="eyebrow">ELECTRON → RUNE</span>
                  <h3>把 WebView 换成原生渲染</h3>
                </div>
              </div>
              <p>
                迁移指南与 electron-port
                示例覆盖一个桌面应用真正需要的东西：多窗口共享状态、原生菜单与右键菜单、系统托盘、文件对话框与拖放、后台通知、深链接与未保存提醒。
              </p>
              <ul>
                <li>
                  <Icon name="check" size={15} />
                  共享状态多窗口与窗口位置恢复
                </li>
                <li>
                  <Icon name="check" size={15} />
                  托盘、通知、单实例与深链接
                </li>
                <li>
                  <Icon name="check" size={15} />
                  rune bundle 直接产出签名安装包
                </li>
              </ul>
              <a className="btn btn-ghost" href={ELECTRON_GUIDE} target="_blank" rel="noreferrer">
                阅读 Electron 迁移指南
                <Icon name="arrow-up-right" size={16} />
              </a>
            </article>
          </div>
        ) : null}
      </div>
    </>
  )
}

function Start() {
  return (
    <section className="section start" id="start">
      <div className="container">
        <Reveal>
          <SectionHead
            eyebrow="快速开始 · GET STARTED"
            title={
              <>
                三步，
                <br />
                点亮第一个窗口。
              </>
            }
            lede="选一种方式开始：用 rune CLI 从零创建项目，手动把 Rune 加进 Cargo.toml，或者带着现有的 React / Electron 应用迁移过来。"
          />
        </Reveal>

        <Reveal>
          <StartTabs />
        </Reveal>

        <Reveal>
          <div className="final-cta">
            <div className="final-cta-bg" aria-hidden="true">
              <RuneGlyph className="final-rune" />
              <div className="final-glow" />
            </div>
            <span className="eyebrow">
              <span className="eyebrow-mark" />
              准备好开始了吗
            </span>
            <h2>用 Rust，画下一个界面。</h2>
            <p>克隆仓库，读一读 hello，然后让 Rune 为你的下一款应用画出第一帧。</p>
            <div className="final-actions">
              <a className="btn btn-primary btn-large" href={REPO} target="_blank" rel="noreferrer">
                <Icon name="github" size={18} />
                在 GitHub 查看
              </a>
              <a className="btn btn-ghost btn-large" href={DOCS} target="_blank" rel="noreferrer">
                阅读框架文档
                <Icon name="arrow-up-right" size={17} />
              </a>
              <a
                className="btn btn-ghost btn-large"
                href={EXAMPLES}
                target="_blank"
                rel="noreferrer"
              >
                浏览示例
                <Icon name="arrow-up-right" size={17} />
              </a>
            </div>
            <div className="final-note">预发布软件 · 固定 dev 提交 · MIT 许可证</div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#top" className="brand" aria-label="回到页面顶部">
              <LogoRune size={32} />
              <span className="brand-name">Rune</span>
              <span className="brand-pill">中文站</span>
            </a>
            <p>
              用 Rust 编写的原生 GPU 渲染 UI 框架。
              <br />
              自己的渲染器、文本、布局与弹簧。
            </p>
            <div className="footer-badges">
              <span>MIT License</span>
              <span>Rust</span>
              <span>GPU Rendered</span>
            </div>
          </div>

          <div className="footer-cols">
            <div>
              <h4>本站内容</h4>
              <a href="#capabilities">能力全景</a>
              <a href="#lab">弹簧实验</a>
              <a href="#showcase">真实作品</a>
              <a href="#toolkit">工具箱</a>
              <a href="#agents">智能体</a>
            </div>
            <div>
              <h4>资源</h4>
              <a href={REPO} target="_blank" rel="noreferrer">
                GitHub 仓库
              </a>
              <a href={DOCS} target="_blank" rel="noreferrer">
                框架文档
              </a>
              <a href={COMPONENTS} target="_blank" rel="noreferrer">
                在线组件画廊
              </a>
              <a href={EXAMPLES} target="_blank" rel="noreferrer">
                示例目录
              </a>
              <a href={CHANGELOG} target="_blank" rel="noreferrer">
                更新日志
              </a>
            </div>
            <div>
              <h4>深入</h4>
              <a href={ARCHITECTURE} target="_blank" rel="noreferrer">
                架构说明
              </a>
              <a href={CLI_DOCS} target="_blank" rel="noreferrer">
                rune CLI 文档
              </a>
              <a href={REACT_GUIDE} target="_blank" rel="noreferrer">
                从 React 迁移
              </a>
              <a href={ELECTRON_GUIDE} target="_blank" rel="noreferrer">
                从 Electron 迁移
              </a>
              <a href={`${REPO}/tree/dev`} target="_blank" rel="noreferrer">
                dev 分支
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            Rune 采用 MIT 许可证。本站为非官方中文社区站点，Rune 由{' '}
            <a href="https://anoma.ly" target="_blank" rel="noreferrer">
              Anomaly
            </a>{' '}
            开发。
          </p>
          <p className="footer-stack">
            本站使用 <strong>Vite+</strong> · <strong>React 19</strong> ·{' '}
            <strong>TypeScript 7</strong> 构建
          </p>
        </div>
      </div>
    </footer>
  )
}

function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 900)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <a
      href="#top"
      className={`to-top ${visible ? 'is-visible' : ''}`.trim()}
      aria-label="回到顶部"
      tabIndex={visible ? 0 : -1}
    >
      <Icon name="arrow-down" size={18} className="to-top-icon" />
    </a>
  )
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <PlatformBar />
        <Capabilities />
        <Lab />
        <Showcase />
        <Toolkit />
        <Agents />
        <Start />
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}
