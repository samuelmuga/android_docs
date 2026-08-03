'use client'

import { useState } from 'react'
import { Copy, Check, Play } from 'lucide-react'

interface CodeBlockProps {
  code?: string
  language?: string
  title?: string
  showLineNumbers?: boolean
  kotlin?: string
  java?: string
}

export function CodeBlock({ code, language = 'kotlin', title, showLineNumbers = true, kotlin, java }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'kotlin' | 'java'>('kotlin')
  const [showOutput, setShowOutput] = useState(false)

  const displayCode = kotlin && java ? (activeTab === 'kotlin' ? kotlin : java) : (code || '')

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(displayCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const tabs = []
  if (kotlin && java) {
    tabs.push({ id: 'kotlin' as const, label: 'Kotlin' })
    tabs.push({ id: 'java' as const, label: 'Java' })
  }

  return (
    <div className="my-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
      {title && (
        <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 border-b border-slate-200 dark:border-slate-800">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{title}</span>
        </div>
      )}
      {tabs.length > 0 && (
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-4 py-2 text-sm font-medium transition-colors
                ${activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary bg-white dark:bg-slate-900'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
      <div className="relative">
        <pre className="bg-slate-900 text-slate-100 p-3 md:p-4 overflow-x-auto text-sm leading-relaxed">
          <code className={`language-${language}`}>
            {displayCode.split('\n').map((line, i) => (
              <div key={i} className="table-row">
                {showLineNumbers && (
                  <span className="table-cell text-right pr-4 text-slate-500 select-none w-8">{i + 1}</span>
                )}
                <span className="table-cell">{line || ' '}</span>
              </div>
            ))}
          </code>
        </pre>
        <div className="absolute top-2 right-2 flex gap-2">
          {(code || kotlin)?.includes('fun main') && (
            <button
              onClick={() => setShowOutput(!showOutput)}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
              title="Run code"
            >
              <Play className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={copyToClipboard}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
            title="Copy code"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
      {showOutput && (
        <div className="bg-slate-800 border-t border-slate-700 p-4">
          <p className="text-xs text-slate-400 mb-2">Output:</p>
          <pre className="text-green-400 text-sm">Hello, Android!</pre>
        </div>
      )}
    </div>
  )
}
