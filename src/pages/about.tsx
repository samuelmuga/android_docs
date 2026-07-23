import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>About This Handbook</h1>
      <p>The Android Engineering Handbook is a comprehensive professional reference manual.</p>
      <Link to="/" className="text-primary hover:text-primary-dark">← Back to Home</Link>
    </div>
  )
}
