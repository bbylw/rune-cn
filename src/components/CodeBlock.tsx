import { Fragment, type ReactNode } from 'react'
import { useCopy } from '../lib/clipboard'
import { Icon } from './Icon'

export type CodeLanguage = 'rust' | 'toml' | 'bash' | 'text'

const RUST_KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'const',
  'continue',
  'crate',
  'dyn',
  'else',
  'enum',
  'extern',
  'false',
  'fn',
  'for',
  'if',
  'impl',
  'in',
  'let',
  'loop',
  'match',
  'mod',
  'move',
  'mut',
  'pub',
  'ref',
  'return',
  'self',
  'Self',
  'static',
  'struct',
  'super',
  'trait',
  'true',
  'type',
  'unsafe',
  'use',
  'where',
  'while',
])

const RUST_TOKEN =
  /(\/\/[^\n]*)|("(?:\\.|[^"\\])*")|(#!?\[[^\]]*\])|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*!?)/g

function highlightRust(code: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  let key = 0
  for (const match of code.matchAll(RUST_TOKEN)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(<Fragment key={key++}>{code.slice(last, index)}</Fragment>)
    const [whole, comment, str, attr, num, ident] = match
    let cls = ''
    if (comment) cls = 'tok-comment'
    else if (str) cls = 'tok-str'
    else if (attr) cls = 'tok-attr'
    else if (num) cls = 'tok-num'
    else if (ident) {
      const after = code[index + whole.length]
      if (ident.endsWith('!')) cls = 'tok-macro'
      else if (RUST_KEYWORDS.has(ident)) cls = 'tok-kw'
      else if (/^[A-Z]/.test(ident)) cls = 'tok-type'
      else if (after === '(') cls = 'tok-fn'
      else if (code[index - 1] === '.' || code.slice(Math.max(0, index - 2), index) === '::')
        cls = 'tok-fn'
    }
    nodes.push(
      <span key={key++} className={cls || undefined}>
        {whole}
      </span>,
    )
    last = index + whole.length
  }
  if (last < code.length) nodes.push(<Fragment key={key++}>{code.slice(last)}</Fragment>)
  return nodes
}

const TOML_TOKEN =
  /(#[^\n]*)|("(?:\\.|[^"\\])*")|(\b\d+(?:\.\d+)?\b)|(^[ \t]*[A-Za-z_][\w.-]*)(?==)|(\btrue\b|\bfalse\b)/gm

function highlightToml(code: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  let key = 0
  for (const match of code.matchAll(TOML_TOKEN)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(<Fragment key={key++}>{code.slice(last, index)}</Fragment>)
    const [whole, comment, str, num, tableKey, bool] = match
    let cls = ''
    if (comment) cls = 'tok-comment'
    else if (str) cls = 'tok-str'
    else if (num) cls = 'tok-num'
    else if (tableKey) cls = 'tok-key'
    else if (bool) cls = 'tok-kw'
    nodes.push(
      <span key={key++} className={cls || undefined}>
        {whole}
      </span>,
    )
    last = index + whole.length
  }
  if (last < code.length) nodes.push(<Fragment key={key++}>{code.slice(last)}</Fragment>)
  return nodes
}

const BASH_TOKEN =
  /(^[ \t]*#[^\n]*)|("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|(^[ \t]*[a-z][\w.-]*)(?=[ \t])|([ \t]--?[A-Za-z][\w-]*)/gm

function highlightBash(code: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  let key = 0
  for (const match of code.matchAll(BASH_TOKEN)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(<Fragment key={key++}>{code.slice(last, index)}</Fragment>)
    const [whole, comment, dq, sq, cmd, flag] = match
    let cls = ''
    if (comment) cls = 'tok-comment'
    else if (dq || sq) cls = 'tok-str'
    else if (cmd) cls = 'tok-cmd'
    else if (flag) cls = 'tok-flag'
    nodes.push(
      <span key={key++} className={cls || undefined}>
        {whole}
      </span>,
    )
    last = index + whole.length
  }
  if (last < code.length) nodes.push(<Fragment key={key++}>{code.slice(last)}</Fragment>)
  return nodes
}

function highlight(code: string, language: CodeLanguage): ReactNode[] {
  if (language === 'rust') return highlightRust(code)
  if (language === 'toml') return highlightToml(code)
  if (language === 'bash') return highlightBash(code)
  return [code]
}

const LANGUAGE_LABEL: Record<CodeLanguage, string> = {
  rust: 'Rust',
  toml: 'TOML',
  bash: 'Shell',
  text: 'Text',
}

export function CodeBlock({
  code,
  language = 'rust',
  filename,
  badge,
  className = '',
}: {
  code: string
  language?: CodeLanguage
  filename?: string
  badge?: string
  className?: string
}) {
  const { copied, copy } = useCopy()
  return (
    <figure className={`codeblock ${className}`.trim()}>
      <figcaption className="codeblock-head">
        <span className="codeblock-file">{filename ?? LANGUAGE_LABEL[language]}</span>
        <span className="codeblock-tools">
          {badge ? <span className="codeblock-badge">{badge}</span> : null}
          <button
            type="button"
            className={`copy-btn ${copied ? 'is-copied' : ''}`}
            onClick={() => void copy(code)}
            aria-label={copied ? '已复制代码' : '复制代码'}
          >
            <Icon name={copied ? 'check' : 'copy'} size={14} />
            <span>{copied ? '已复制' : '复制'}</span>
          </button>
        </span>
      </figcaption>
      <pre className="codeblock-body" tabIndex={0}>
        <code>{highlight(code, language)}</code>
      </pre>
    </figure>
  )
}
