import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function CiCdPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>CI/CD for Android</h1>

      <h2>Definition</h2>
      <p>
        Continuous Integration and Continuous Delivery (CI/CD) for Android is the practice of
        automatically building, testing, and releasing Android applications whenever code changes
        are committed to version control. For Android, CI/CD pipelines compile APKs or app
        bundles, run unit and instrumentation tests, execute lint and static analysis, generate
        signed artifacts, distribute to test tracks, and monitor release health.
      </p>

      <h2>Purpose</h2>
      <p>
        Manual releases are slow, error-prone, and fail to scale with team size. CI/CD guarantees
        that every merge to the main branch produces a verifiable, reproducible build. Automated
        testing catches regressions early. Automated signing and upload reduce human error.
        Together, these practices increase shipping velocity, enforce policy gates, and produce an
        auditable release history.
      </p>

      <Diagram
        title="Android CI/CD Pipeline"
        chart={`lowchart TD
    PUSH[git push] --> CI[CI Server]

    CI --> CHECKOUT[Checkout Code]
    CHECKOUT --> INSTALL[Install JDK / SDK]
    INSTALL --> CACHE[Cache Gradle]
    CACHE --> BUILD[./gradlew assembleDebug]
    BUILD --> LINT[./gradlew lintDebug]
    LINT --> UNIT[Run Unit Tests]
    UNIT --> INSTR[Run Instrumentation Tests]
    INSTR --> SIGN[Sign App Bundle]
    SIGN --> UPLOAD[Upload to Play Console]
    UPLOAD --> NOTIFY[Slack / Email Notification]

    UNIT -->|Failure| FAIL[Blocker]
    INSTR -->|Failure| FAIL

    style CI fill:#8b5cf6
    style FAIL fill:#ef4444
    style UPLOAD fill:#06b6d4`}
      />

      <h2>GitHub Actions</h2>
      <p>
        GitHub Actions is one of the most popular CI/CD platforms for Android because it integrates
        tightly with GitHub. A typical workflow file defines a job that checks out the repository,
        caches Gradle dependencies, configures the JDK and Android SDK, builds the project, runs
        tests, and uploads the resulting APK or AAB as an artifact or to the Play Console.
      </p>

      <h2>GitHub Actions Workflow Example</h2>
      <CodeBlock
        title=".github/workflows/android.yml"
        language="yaml"
        code={`ame: Android CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Cache Gradle
        uses: actions/cache@v4
        with:
          path: |
            ~/.gradle/caches
            ~/.gradle/wrapper
          key: gradle-\${{ hashFiles('**/*.gradle*', '**/gradle-wrapper.properties') }}
          restore-keys: gradle-

      - name: Grant execute permission for gradlew
        run: chmod +x gradlew

      - name: Build Debug APK
        run: ./gradlew assembleDebug

      - name: Run Unit Tests
        run: ./gradlew testDebugUnitTest

      - name: Run Lint
        run: ./gradlew lintDebug

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk`}
      />

      <h2>Fastlane</h2>
      <p>
        Fastlane is an alternative to raw CI platform scripts. It provides actions and lanes
        for every step of the Android release pipeline: building, signing, uploading to Play
        Console, taking screenshots, delivering metadata, and waiting for rollout completion.
        Fastlane abstracts platform-specific details into a <code>Fastfile</code>, making
        pipelines portable across GitHub Actions, CircleCI, GitLab CI, and Bitrise.
      </p>

      <h2>Gradle Play Publisher Plugin</h2>
      <p>
        The <code>com.github.triplet.play</code> Gradle Play Publisher plugin uploads app
        bundles and tracks metadata directly from a Gradle build. It supports sending testers
        emails, promoting builds between tracks, and updating store listing metadata without
        leaving the build file. The plugin runs after a successful build and can bypass
        additional CI scripting for many teams.
      </p>

      <h2>Fastlane Lane Example</h2>
      <CodeBlock
        title="fastlane/Fastfile"
        language="ruby"
        code={`ane :internal do
  gradle(task: "bundle", build_type: "Release")
  upload_to_play_store(
    track: "internal",
    aab: "app/build/outputs/bundle/release/app-release.aab",
    skip_upload_metadata: false,
    skip_upload_images: false,
    skip_upload_screenshots: false
  )
end`}
      />

      <Diagram
        title="CI Test Pyramid for Android"
        chart={`raph TD
    T1[Unit Tests<br/>JUnit / MockK<br/>Fast, plentiful] --> T2[Instrumentation Tests<br/>Espresso / Compose Test<br/>Medium speed]
    T2 --> T3[End-to-End Tests<br/>Firebase Test Lab<br/>Slow, real devices]

    T1 -->|Most tests| P[PASS Gate]
    T2 -->|Critical flows| P
    T3 -->|Smoke tests| P

    P --> D[Deploy to Track]

    style T1 fill:#06b6d4
    style T3 fill:#f59e0b
    style P fill:#8b5cf6`}
      />

      <h2>Automated Testing in CI</h2>
      <p>
        CI/CD is only valuable if the pipeline gates merges on passing tests. Android CI should
        run unit tests with <code>./gradlew test</code> and instrumentation tests with Espresso
        or Compose Test using the Gradle Connected Check plugin or Firebase Test Lab. UI tests
        should be written to be hermetic and use mocks or fake data to avoid flaky external
        dependencies.
      </p>

      <h2>Beta Distribution</h2>
      <p>
        Beta distribution moves binaries from CI to human testers. Internal testing provides
        fast feedback from developers and QA. Closed testing uses Google Groups or email lists.
        Open testing makes the app discoverable to the public without a production review. CI
        should promote the same signed artifact through all tracks to guarantee parity between
        what testers see and what will ship to production.
      </p>

      <QuizCard
        question="Which Fastlane action uploads an Android App Bundle to the internal testing track?"
        options={[
          'gradle(task: "assemble")',
          'upload_to_play_store(track: "internal")',
          'build_android_app',
          'pilot'
        ]}
        correctIndex={1}
        explanation="upload_to_play_store is the Fastlane action that uploads an AAB or APK to a Play Console track. gradle builds the app, build_android_app is deprecated, and pilot is used for iOS TestFlight."
      />

      <ExerciseCard
        title="GitHub Actions Multi-Module Pipeline"
        description="Create a GitHub Actions workflow for a multi-module Android project with modules: app, core, data, domain, and presentation. Cache Gradle, run unit tests for all modules, run lint for all modules, and upload the signed release AAB as an artifact."
        difficulty="Intermediate"
        solution={`obs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - uses: actions/cache@v4
        with:
          path: ~/.gradle/caches
          key: gradle-\${{ hashFiles('**/*.gradle*', 'gradle/wrapper/gradle-wrapper.properties') }}
      - run: ./gradlew test lint bundleRelease`}
      />

      <ExerciseCard
        title="Fastlane Internal Testing Automation"
        description="Write a Fastlane lane that builds a release AAB, uploads it to the internal track, and notifies a Slack channel if the upload succeeds. Add error handling to notify a different channel on failure."
        difficulty="Advanced"
        solution={`ane :internal_ci do
  gradle(task: "bundle", build_type: "Release")
  begin
    upload_to_play_store(track: "internal")
    slack(message: "Build uploaded to internal track :white_check_mark:")
  rescue => e
    slack(message: "Upload failed :x:#{e.message}")
    raise
  end
end`}
      />

      <Callout type="tip" title="Caching Gradle Efficiently">
        Cache the Gradle wrapper and the ~/.gradle/caches directory by keying on the gradle
        files. Invalidating the cache manually on major Gradle version changes prevents corrupted
        build states. Use actions/cache@v4 with restore-keys for partial hits.
      </Callout>

      <h2>Summary</h2>
      <p>
        CI/CD for Android automates compilation, testing, signing, and distribution. GitHub
        Actions, Fastlane, and the Gradle Play Publisher plugin are the three primary automation
        tools. A healthy pipeline gates merges on passing tests, caches build artifacts aggressively,
        and promotes only signed binaries through testing tracks to production.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part13/play-console" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Play Console
        </Link>
        <Link to="/part13/app-bundles" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: App Bundles →
        </Link>
      </div>
    </div>
  )
}



