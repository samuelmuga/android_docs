'use client'

import { useState, useEffect, useRef } from 'react'
import { ZoomIn, ZoomOut, Download } from 'lucide-react'
import mermaid from 'mermaid'
import { useTheme } from '../../hooks/use-theme'

interface DiagramProps {
  chart: string
  title?: string
}

export function Diagram({ chart, title }: DiagramProps) {
  const [zoom, setZoom] = useState(1)
  const [svg, setSvg] = useState<string>('')
  const containerRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()
  const id = useRef(`mermaid-${Math.random().toString(36).substr(2, 9)}`)

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, system-ui, sans-serif',
    })

    const renderDiagram = async () => {
      try {
        const { svg } = await mermaid.render(id.current, chart)
        setSvg(svg)
      } catch (error) {
        console.error('Mermaid render error:', error)
      }
    }

    renderDiagram()
  }, [chart, theme])

  const handleDownload = () => {
    if (svg) {
      const blob = new Blob([svg], { type: 'image/svg+xml' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${title || 'diagram'}.svg`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  return (
    <div className="my-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      {title && (
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{title}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-slate-500 w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom(z => Math.min(2, z + 0.25))}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownload}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
              title="Download SVG"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      <div className="overflow-auto p-4 md:p-8 flex justify-center bg-slate-50/50 dark:bg-slate-950/50">
        <div
          ref={containerRef}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
          className="transition-transform duration-200 ease-out"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
    </div>
  )
}
