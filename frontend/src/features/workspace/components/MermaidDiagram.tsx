import { useEffect, useId, useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { cx } from '../../../components/ui/cx'
import styles from './MermaidDiagram.module.css'

type MermaidDiagramProps = {
  source: string
}

type RenderState =
  | { status: 'loading' }
  | { status: 'ready'; svg: string }
  | { status: 'error' }

type View = 'diagram' | 'code'

const LIGHT_COLORS = {
  background: '#ffffff',
  primaryColor: '#dbeafe',
  primaryBorderColor: '#3b82f6',
  primaryTextColor: '#1e293b',
  secondaryColor: '#dcfce7',
  tertiaryColor: '#f1f5f9',
  lineColor: '#475569',
  textColor: '#1e293b',
  mainBkg: '#dbeafe',
  nodeBorder: '#3b82f6',
  clusterBkg: '#f8fafc',
  clusterBorder: '#cbd5e1',
  edgeLabelBackground: '#ffffff',
  noteBkgColor: '#fef9c3',
  noteTextColor: '#1e293b',
  noteBorderColor: '#eab308',
}

const DARK_COLORS = {
  background: '#000000',
  primaryColor: '#14152b',
  primaryBorderColor: '#8b7cff',
  primaryTextColor: '#ececff',
  secondaryColor: '#0f1f17',
  tertiaryColor: '#0a0a0a',
  lineColor: '#b8b4f5',
  textColor: '#ececff',
  mainBkg: '#14152b',
  nodeBorder: '#8b7cff',
  clusterBkg: '#0a0a0f',
  clusterBorder: '#3b3566',
  edgeLabelBackground: '#000000',
  noteBkgColor: '#1a1608',
  noteTextColor: '#fde68a',
  noteBorderColor: '#ca8a04',
}

const DIAGRAM_FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"

function isDarkTheme(): boolean {
  return document.documentElement.getAttribute('data-theme') === 'dark'
}

function useIsDark(): boolean {
  const [dark, setDark] = useState(isDarkTheme)

  useEffect(() => {
    const observer = new MutationObserver(() => setDark(isDarkTheme()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  return dark
}

export default function MermaidDiagram({ source }: MermaidDiagramProps) {
  const reactId = useId()
  const dark = useIsDark()
  const [state, setState] = useState<RenderState>({ status: 'loading' })
  const [view, setView] = useState<View>('diagram')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false
    const elementId = `mermaid-${reactId.replace(/[^a-zA-Z0-9]/g, '')}`

    async function render() {
      setState({ status: 'loading' })
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: DIAGRAM_FONT,
          themeVariables: { fontFamily: DIAGRAM_FONT, fontSize: '13px', ...(dark ? DARK_COLORS : LIGHT_COLORS) },
          flowchart: { nodeSpacing: 28, rankSpacing: 32, padding: 8, diagramPadding: 4 },
          sequence: { diagramMarginX: 8, diagramMarginY: 8, messageMargin: 28 },
        })
        await mermaid.parse(source)
        const { svg } = await mermaid.render(elementId, source)
        if (!cancelled) setState({ status: 'ready', svg })
      } catch {
        if (!cancelled) setState({ status: 'error' })
      } finally {
        document.getElementById(`d${elementId}`)?.remove()
      }
    }

    void render()
    return () => {
      cancelled = true
    }
  }, [source, dark, reactId])

  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  function download() {
    if (state.status !== 'ready') return
    try {
      const url = URL.createObjectURL(new Blob([state.svg], { type: 'image/svg+xml' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'diagram.svg'
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      return
    }
  }

  const showCode = view === 'code' || state.status === 'error'

  return (
    <div className={styles.block}>
      <div className={styles.header}>
        <div className={styles.toggle} role="tablist" aria-label="Diagram view">
          <button
            type="button"
            role="tab"
            aria-selected={!showCode}
            disabled={state.status === 'error'}
            className={cx(styles.tab, !showCode && styles.tabActive)}
            onClick={() => setView('diagram')}
          >
            Diagram
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={showCode}
            className={cx(styles.tab, showCode && styles.tabActive)}
            onClick={() => setView('code')}
          >
            Code
          </button>
        </div>
        <div className={styles.tools}>
          {state.status === 'ready' && !showCode && (
            <button type="button" className={styles.tool} onClick={download} aria-label="Download diagram as SVG">
              <Download size={14} aria-hidden="true" />
              SVG
            </button>
          )}
          <button type="button" className={styles.tool} onClick={copy} aria-label="Copy diagram source">
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {showCode ? (
        <>
          {state.status === 'error' && (
            <p className={styles.note}>This diagram couldn&apos;t be rendered, so the source is shown instead.</p>
          )}
          <pre className={styles.pre}>
            <code>{source}</code>
          </pre>
        </>
      ) : state.status === 'ready' ? (
        <div className={styles.canvas} dangerouslySetInnerHTML={{ __html: state.svg }} />
      ) : (
        <p className={styles.loading} aria-busy="true">
          Rendering diagram…
        </p>
      )}
    </div>
  )
}
