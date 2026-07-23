import { Link } from 'react-router-dom'

export default function ComingSoon() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-6xl mb-4">🚀</div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
        Coming Soon
      </h1>
      <p className="text-slate-600 dark:text-slate-400 max-w-md mb-6">
        This chapter is currently being written. Check back later for updates.
      </p>
      <Link
        to="/"
        className="text-primary hover:text-primary-dark font-medium"
      >
        ← Back to Home
      </Link>
    </div>
  )
}
