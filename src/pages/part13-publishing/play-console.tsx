import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function PlayConsolePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Play Console</h1>

      <h2>Definition</h2>
      <p>
        Google Play Console is the platform that Android developers use to distribute, monitor,
        and manage applications published to the Google Play Store. It provides tools for app
        releases, store listing management, crash analysis, pre-launch testing, user feedback, and
        financial reporting. Every Android app destined for public distribution must be configured
        in Play Console before it can reach users.
      </p>

      <h2>Purpose</h2>
      <p>
        The Play Console centralizes the publishing lifecycle. Developers create app releases,
        configure staged rollouts, edit store assets, track performance against Android Vitals
        benchmarks, and respond to user reviews. The console also manages organization-level
        settings such as users and permissions, financial agreements, and Play Integrity rules.
        Without Play Console access, an application cannot be distributed through Google Play.
      </p>

      <Diagram
        title="Play Console Release Pipeline"
        chart={`flowchart TD
    DEV[Development Branch] --> AUTO[Automated Build]
    AUTO --> ARTIFACT[App Bundle / APK]
    ARTIFACT --> INT[Internal Testing]
    INT --> CLOSED[Closed Testing Alpha]
    CLOSED --> OPEN[Open Testing Beta]
    OPEN --> PROD[Production Release]
    PROD --> ROLL[Staged Rollout]
    ROLL --> FULL[Full Production]

    META[Store Listing<br/>Graphics, Description, CTA] --> PROD
    VITALS[Android Vitals<br/>Quality Gate] --> PROD

    INT -->|Crash-free| CLOSED
    CLOSED -->|Vit pass| OPEN
    OPEN -->|Vit pass| PROD

    style INT fill:#8b5cf6
    style PROD fill:#f59e0b
    style VITALS fill:#ef4444`}
      />

      <h2>App Releases and Tracks</h2>
      <p>
        Play Console organizes testing and distribution through testing tracks:
      </p>
      <ul>
        <li><strong>Internal testing</strong> — fastest validation, typically 5-10 testers, same-day publishing, no review</li>
        <li><strong>Closed testing (Alpha)</strong> — larger tester pools, email or Google Group lists</li>
        <li><strong>Open testing (Beta)</strong> — publicly discoverable opt-in, no review hurdle</li>
        <li><strong>Production</strong> — the live store listing visible to all users</li>
      </ul>
      <p>
        Each track accepts an app bundle or APK. Internal testing is the first gate before promoting
        to closed testing.
      </p>

      <h2>Store Listing</h2>
      <p>
        A store listing is the public-facing product page. It includes the app title, short and
        full descriptions, icon, feature graphic, screenshots, promotional videos, category,
        contact details, privacy policy URL, and target audience settings. Store listing content
        must comply with Google Play policies; inaccurate descriptions, fake promotions, or
        undisclosed data collection cause suspension.
      </p>

      <Diagram
        title="Store Listing Components"
        chart={`graph TD
    SL[Store Listing] --> TITLE[App Title]
    SL --> DESC[Short / Full Description]
    SL --> MEDIA[Graphics & Video]
    SL --> CAT[Category & Tags]
    SL --> CONTACT[Contact & Privacy]
    SL --> TARGET[Target Audience]

    TARGET --> DAS[Data Safety Section]
    DAS --> COLLECT[Data Collection]
    DAS --> SHARE[Data Sharing]
    DAS --> ENCRYPT[Encryption]

    MEDIA --> ICON[Icon 512x512]
    MEDIA --> FEATURE[Feature Graphic 1024x500]
    MEDIA --> SS[Screenshots up to 8 per type]

    style SL fill:#06b6d4
    style DAS fill:#f59e0b`}
      />

      <h2>Pre-Launch Reports</h2>
      <p>
        When an app bundle is uploaded to any track, Play Console can run a pre-launch report
        using automated testing on a matrix of real devices. The system installs the app, runs
        monkey and UI Automator tests, captures screenshots, and reports crashes, ANRs, and
        performance regressions. This step is critical for identifying device-specific issues
        before a production rollout.
      </p>

      <h2>Android Vitals</h2>
      <p>
        Android Vitals aggregates runtime metrics from user devices that have opted in to
        sharing usage and diagnostics data. Key signals include crash rate, ANR rate, slow
        rendering, frozen frames, and excessive wakeups. Poor Android Vitals scores affect store
        ranking and can prevent new user acquisition. Devs should monitor vitals in Play Console
        and use Android Vitals Dashboard in Android Studio for deeper local analysis.
      </p>

      <Callout type="warning" title="Quality and Policy Gating">
        Google Play uses both automated and human review. Apps with high crash or ANR rates,
        policy violations, or suspicious behavior may be rejected from production. Always verify
        eligibility in the policy center and address theoretical warnings before requesting a
        production rollout.
      </Callout>

      <h2>Kotlin Example: Reading Feature Availability</h2>
      <CodeBlock
        title="Play Feature Availability Query"
        language="kotlin"
        code={`import com.google.android.play.core.ktx.featureAvailability
import com.google.android.play.core.ktx.requests

suspend fun checkFeatureAvailability(context: Context): Boolean {
    val availabilityResult = featureAvailability(context)
    return availabilityResult.available
}`}
      />

      <h2>Summary</h2>
      <p>
        Play Console is the single source of truth for Google Play distribution. It manages
        testing tracks, store listing, pre-launch reports, and Android Vitals. Developers should
        leverage internal testing for rapid feedback, staged rollouts to catch regressions in
        production, and Android Vitals to maintain quality thresholds. A well-maintained Play
        Console setup reduces risk and accelerates the path from code commit to user installation.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part13/app-bundles" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: App Bundles
        </Link>
        <Link to="/part13/ci-cd" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: CI/CD →
        </Link>
      </div>
    </div>
  )
}
