'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react'

interface QuizCardProps {
  question: string
  options: string[]
  correctIndex: number
  explanation?: string
}

export function QuizCard({ question, options, correctIndex, explanation }: QuizCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)

  const handleSelect = (index: number) => {
    if (showResult) return
    setSelected(index)
    setShowResult(true)
  }

  const reset = () => {
    setSelected(null)
    setShowResult(false)
  }

  const isCorrect = selected === correctIndex

  return (
    <div className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-3 py-2 md:px-4 md:py-3 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
        <h4 className="font-semibold text-slate-900 dark:text-white text-sm md:text-base">Knowledge Check</h4>
      </div>
      <div className="p-3 md:p-4">
        <p className="text-slate-700 dark:text-slate-300 mb-4 text-sm md:text-base">{question}</p>
        <div className="space-y-2">
          {options.map((option, index) => {
            let className = 'w-full text-left px-3 md:px-4 py-2 md:py-3 rounded-lg border transition-colors text-sm md:text-base '
            if (!showResult) {
              className += 'border-slate-200 dark:border-slate-700 hover:border-primary hover:bg-primary/5'
            } else if (index === correctIndex) {
              className += 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
            } else if (index === selected && index !== correctIndex) {
              className += 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
            } else {
              className += 'border-slate-200 dark:border-slate-700 opacity-50'
            }

            return (
              <button
                key={index}
                onClick={() => handleSelect(index)}
                disabled={showResult}
                className={className}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                  {showResult && index === correctIndex && (
                    <CheckCircle className="w-5 h-5 ml-auto text-green-500" />
                  )}
                  {showResult && index === selected && index !== correctIndex && (
                    <XCircle className="w-5 h-5 ml-auto text-red-500" />
                  )}
                </div>
              </button>
            )
          })}
        </div>
        {showResult && (
          <div className={`mt-4 p-4 rounded-lg ${isCorrect ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
            <div className="flex items-start gap-2">
              {isCorrect ? (
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
              )}
              <div>
                <p className={`font-medium ${isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  {isCorrect ? 'Correct!' : 'Incorrect'}
                </p>
                {explanation && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{explanation}</p>
                )}
              </div>
            </div>
            <button
              onClick={reset}
              className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <RotateCcw className="w-4 h-4" />
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
