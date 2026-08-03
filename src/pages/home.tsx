import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Smartphone, Code, Zap, Shield, Users } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
          Android Engineering Handbook
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
          A comprehensive, professional reference manual for Android development.
          From architecture fundamentals to advanced topics, this handbook covers
          everything you need to become an expert Android engineer.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 mt-6 md:mt-8">
          <Link
            to="/part1/architecture-overview"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            Start Reading <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/interview"
            className="inline-flex items-center gap-2 px-6 py-3 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Interview Questions
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 my-12">
        {[
          { icon: BookOpen, title: 'Comprehensive Coverage', desc: '14 parts covering fundamentals, architecture, frameworks, managers, and more.' },
          { icon: Smartphone, title: 'Practical Examples', desc: 'Thousands of Kotlin and Java code examples with detailed explanations.' },
          { icon: Code, title: 'Professional Quality', desc: 'Written like official documentation, not tutorials. Precise, technical, reference-grade.' },
          { icon: Zap, title: 'Offline Access', desc: 'Works completely offline after installation. No backend required.' },
          { icon: Shield, title: 'Best Practices', desc: 'Security, performance, and debugging guidance from real-world engineering.' },
          { icon: Users, title: 'Interview Ready', desc: 'Hundreds of interview questions with detailed answers and explanations.' },
        ].map((feature, i) => (
          <div key={i} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <feature.icon className="w-8 h-8 text-primary mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
            <p className="text-slate-600 dark:text-slate-400">{feature.desc}</p>
          </div>
        ))}
      </div>

      <div className="my-12">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Handbook Structure</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { part: 'Part I', title: 'Android Fundamentals', topics: 'Activities, Fragments, Services, Broadcast Receivers, Content Providers, Intents' },
            { part: 'Part II', title: 'Android Architecture', topics: 'Linux Kernel, HAL, Native Libraries, ART, Framework, Binder IPC' },
            { part: 'Part III', title: 'Android Framework', topics: 'View System, Layouts, Resources, Styles, Animation, Input' },
            { part: 'Part IV', title: 'Android Managers', topics: '33+ system managers with API references, examples, and diagrams' },
            { part: 'Part V', title: 'Kotlin', topics: 'Coroutines, Flow, Generics, Delegation, Sealed Classes, DSLs' },
            { part: 'Part VI', title: 'Jetpack Compose', topics: 'Runtime, Compiler, Layout, Material 3, Navigation, Animations' },
            { part: 'Part VII', title: 'Architecture Patterns', topics: 'MVVM, MVP, MVI, Clean Architecture, Repository, DI' },
            { part: 'Part VIII', title: 'Networking', topics: 'HTTP, Retrofit, OkHttp, WebSockets, gRPC' },
            { part: 'Part IX', title: 'Databases', topics: 'Room, SQLite, DataStore, Migrations, Type Converters' },
            { part: 'Part X', title: 'Background Processing', topics: 'WorkManager, Coroutines, Foreground Services, JobScheduler' },
            { part: 'Part XI', title: 'Device APIs', topics: 'Sensors, Camera, Location, Bluetooth, NFC' },
            { part: 'Part XII', title: 'Testing', topics: 'Unit Testing, Instrumented Testing, UI Testing, Compose Testing' },
            { part: 'Part XIII', title: 'Publishing', topics: 'App Bundles, Play Console, CI/CD' },
            { part: 'Part XIV', title: 'Projects', topics: '4 complete mini-projects with full source code and solutions' },
          ].map((section, i) => (
            <Link
              key={i}
              to={`\${section.part.toLowerCase().replace(' ', '-').replace(/parts/, 'part')}`}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-primary dark:hover:border-primary transition-colors block"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-primary">{section.part}</span>
                <h3 className="font-semibold text-slate-900 dark:text-white">{section.title}</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{section.topics}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="my-12 p-6 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">How to Use This Handbook</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">1. Sequential Reading</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Start from Part I and work through each chapter. Each part builds on previous knowledge.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">2. Reference Lookup</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Use the sidebar navigation, search, or index to find specific topics quickly.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">3. Practice</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Complete exercises, build projects, and use the review sheets to reinforce learning.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
