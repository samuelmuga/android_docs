'use client'

import { useState } from 'react'
import { ChevronRight, Lightbulb, AlertTriangle, Info, CheckCircle, BookOpen } from 'lucide-react'

interface ExerciseCardProps {
  title: string
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  solution?: string
}

export function ExerciseCard({ title, description, difficulty, solution }: ExerciseCardProps) {
  const [showSolution, setShowSolution] = useState(false)

  const difficultyColors = {
    Beginner: 'text-green-600 bg-green-50 dark:bg-green-900/20',
    Intermediate: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20',
    Advanced: 'text-red-600 bg-red-50 dark:bg-red-900/20',
  }

  return (
    <div className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" />
          <h4 className="font-semibold text-slate-900 dark:text-white">Exercise: {title}</h4>
        </div>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${difficultyColors[difficulty]}`}>
          {difficulty}
        </span>
      </div>
      <div className="p-4">
        <p className="text-slate-700 dark:text-slate-300 mb-4">{description}</p>
        {solution && (
          <button
            onClick={() => setShowSolution(!showSolution)}
            className="flex items-center gap-2 text-primary hover:text-primary-dark font-medium text-sm"
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${showSolution ? 'rotate-90' : ''}`} />
            {showSolution ? 'Hide Solution' : 'Show Solution'}
          </button>
        )}
        {showSolution && solution && (
          <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Solution:</p>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              {solution}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface TipProps {
  type: 'tip' | 'warning' | 'note' | 'important'
  title?: string
  children: React.ReactNode
}

export function Callout({ type, title, children }: TipProps) {
  const configs = {
    tip: {
      icon: Lightbulb,
      className: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
      iconClassName: 'text-blue-500',
      titleClassName: 'text-blue-700 dark:text-blue-400',
    },
    warning: {
      icon: AlertTriangle,
      className: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
      iconClassName: 'text-yellow-500',
      titleClassName: 'text-yellow-700 dark:text-yellow-400',
    },
    note: {
      icon: Info,
      className: 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
      iconClassName: 'text-slate-500',
      titleClassName: 'text-slate-700 dark:text-slate-300',
    },
    important: {
      icon: CheckCircle,
      className: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
      iconClassName: 'text-green-500',
      titleClassName: 'text-green-700 dark:text-green-400',
    },
  }

  const config = configs[type]
  const Icon = config.icon

  return (
    <div className={`my-4 p-4 rounded-lg border ${config.className}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 mt-0.5 ${config.iconClassName}`} />
        <div>
          {title && (
            <p className={`font-semibold mb-1 ${config.titleClassName}`}>{title}</p>
          )}
          <div className="text-sm text-slate-700 dark:text-slate-300">{children}</div>
        </div>
      </div>
    </div>
  )
}
