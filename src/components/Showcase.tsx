import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { media } from '../lib/assets'
import { Icon } from './Icon'

type Category = '全部' | '应用' | '组件' | '特效'
type ItemTag = Exclude<Category, '全部'>

type ShowcaseItem = {
  id: string
  title: string
  subtitle: string
  tag: ItemTag
  image: string
  imageLight?: string
  wide?: boolean
  tall?: boolean
  position?: string
  description: string
}

const CATEGORIES: Category[] = ['全部', '应用', '组件', '特效']

const ITEMS: ShowcaseItem[] = [
  {
    id: 'settings',
    title: '设置窗口',
    subtitle: '主题、强调色、动效速度与系统标题栏',
    tag: '应用',
    image: media('settings-dark.webp'),
    imageLight: media('settings-light.webp'),
    description:
      '同一个设置界面，在深色与浅色之间跟随系统切换。开关、滑块、分段控件与标题栏全部由 Rune 原生绘制。',
  },
  {
    id: 'diff',
    title: '拆分差异视图',
    subtitle: 'rune-kit · 语法高亮、逐行对比与并排查看',
    tag: '组件',
    image: media('kit-diff.webp'),
    wide: true,
    description: 'OpenCode 主题下的 Split Diff 组件，展示增删行、折叠区块与多语言代码高亮。',
  },
  {
    id: 'markdown',
    title: 'Markdown 与代码块',
    subtitle: 'rune-kit · 多语言高亮、表格、列表与长文排版',
    tag: '组件',
    image: media('kit-markdown.webp'),
    tall: true,
    position: 'top',
    description: '原生 Markdown 渲染，内置 80 种语言的语法高亮，不依赖 WebView。',
  },
  {
    id: 'plastic',
    title: '塑料与折射',
    subtitle: 'rune-fx · 用着色器模拟键帽材质',
    tag: '特效',
    image: media('fx-plastic.webp'),
    description: '亮面、哑光与液态金属键帽，全部由 GPU 着色器实时计算。',
  },
  {
    id: 'home',
    title: 'OpenCode 首页',
    subtitle: '会话列表、搜索与新建会话，长列表也保持跟手',
    tag: '应用',
    image: media('opencode-home.webp'),
    wide: true,
    description: 'OpenCode 桌面端由 Rune 重建。这是首页的会话列表与搜索。',
  },
  {
    id: 'glow',
    title: '辉光与霓虹',
    subtitle: 'rune-fx · 按钮、边框与文字的光晕',
    tag: '特效',
    image: media('fx-glow.webp'),
    description: '多层高斯辉光在 GPU 中合成，支持呼吸与流动效果。',
  },
  {
    id: 'table',
    title: '数据表格',
    subtitle: 'rune-kit · 对齐、选中与键盘导航',
    tag: '组件',
    image: media('kit-table.webp'),
    description: 'rune-kit 的表格组件，支持主题化、键盘操作与无障碍语义。',
  },
  {
    id: 'streaming',
    title: '流式会话',
    subtitle: '工具调用、思考状态与持续追加的 Markdown',
    tag: '应用',
    image: media('opencode-streaming.webp'),
    wide: true,
    description: '长会话中边生成边排版的流式回复，由 Rune 实时绘制。',
  },
]

export function ShowcaseGallery() {
  const [filter, setFilter] = useState<Category>('全部')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [lightbox, setLightbox] = useState<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const filtered = filter === '全部' ? ITEMS : ITEMS.filter((item) => item.tag === filter)

  const imageFor = (item: ShowcaseItem) =>
    item.id === 'settings' && theme === 'light' && item.imageLight ? item.imageLight : item.image

  useEffect(() => {
    if (lightbox === null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null)
      if (event.key === 'ArrowRight') {
        setLightbox((index) => (index === null ? index : (index + 1) % filtered.length))
      }
      if (event.key === 'ArrowLeft') {
        setLightbox((index) =>
          index === null ? index : (index - 1 + filtered.length) % filtered.length,
        )
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [lightbox, filtered.length])

  const activeItem = lightbox !== null ? filtered[lightbox] : null

  return (
    <div className="gallery-wrap">
      <div className="gallery-head">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-mark" />
            应用与组件
          </span>
          <h3>从完整应用到每一颗控件。</h3>
        </div>
        <div className="filters" role="group" aria-label="筛选作品">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={filter === category ? 'is-active' : ''}
              aria-pressed={filter === category}
              onClick={() => {
                setFilter(category)
                setLightbox(null)
              }}
            >
              {category}
              <span className="filter-count">
                {category === '全部'
                  ? ITEMS.length
                  : ITEMS.filter((item) => item.tag === category).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        已显示 {filtered.length} 件作品
      </p>

      <div className={`gallery ${filter !== '全部' ? 'is-filtered' : ''}`}>
        {filtered.map((item, index) => (
          <article
            key={item.id}
            className={`shot ${item.wide ? 'shot-wide' : ''} ${item.tall ? 'shot-tall' : ''}`.trim()}
          >
            <button
              type="button"
              className="shot-open"
              onClick={() => setLightbox(index)}
              aria-label={`放大查看：${item.title}`}
            >
              <img src={imageFor(item)} alt={item.title} loading="lazy" className="shot-img" />
              <span className="shot-shade" aria-hidden="true" />
              <span className="shot-meta">
                <span className="shot-tag">{item.tag}</span>
                <span className="shot-title">{item.title}</span>
                <span className="shot-sub">{item.subtitle}</span>
              </span>
              <span className="shot-expand" aria-hidden="true">
                <Icon name="arrow-up-right" size={16} />
              </span>
            </button>

            {item.imageLight ? (
              <button
                type="button"
                className="theme-switch"
                onClick={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'}
              >
                <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={14} />
                {theme === 'dark' ? '深色' : '浅色'}
              </button>
            ) : null}
          </article>
        ))}
      </div>

      {activeItem && lightbox !== null
        ? createPortal(
            <div
              className="lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={`作品预览：${activeItem.title}`}
              onClick={(event) => {
                if (event.target === event.currentTarget) setLightbox(null)
              }}
            >
              <div className="lightbox-panel">
                <button
                  ref={closeRef}
                  type="button"
                  className="lightbox-close"
                  onClick={() => setLightbox(null)}
                  aria-label="关闭预览"
                >
                  <Icon name="close" size={20} />
                </button>
                <div className="lightbox-stage">
                  <img src={imageFor(activeItem)} alt={activeItem.title} />
                </div>
                <div className="lightbox-bar">
                  <div className="lightbox-copy">
                    <span className="shot-tag">{activeItem.tag}</span>
                    <strong>{activeItem.title}</strong>
                    <p>{activeItem.description}</p>
                  </div>
                  <div className="lightbox-nav">
                    <span className="lightbox-count">
                      {lightbox + 1} / {filtered.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox((index) =>
                          index === null ? index : (index - 1 + filtered.length) % filtered.length,
                        )
                      }
                      aria-label="上一件作品"
                    >
                      <Icon name="chevron-left" size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox((index) =>
                          index === null ? index : (index + 1) % filtered.length,
                        )
                      }
                      aria-label="下一件作品"
                    >
                      <Icon name="chevron-right" size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
