import { Link } from 'react-router-dom'
import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { Callout } from '../../components/ui/exercise-card'

export default function GlossaryPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Android Glossary</h1>
      <p>
        Alphabetical reference of Android platform and Jetpack terminology. Each entry lists a
        precise definition and its related terms. Use the companion{' '}
        <Link to="/appendix/api-reference">API Reference</Link> for method-level detail and the{' '}
        <Link to="/appendix/interview">Interview Questions</Link> for applied explanations.
      </p>

      <Callout type="note" title="Scope">
        Terms cover the Android framework (Activity, Binder, ART), Jetpack (Room, WorkManager,
        Compose), networking (Retrofit, OkHttp, gRPC), and architecture patterns (MVVM, MVI, Clean
        Architecture).
      </Callout>

      <Diagram
        title="Component and data-flow taxonomy referenced by the glossary"
        chart={`
graph TD
  A[App Process] -->|Zygote fork| B[ART Runtime]
  A --> C[Application Context]
  C --> D[Activity]
  C --> E[Service]
  C --> F[BroadcastReceiver]
  C --> G[ContentProvider]
  D --> H[Fragment]
  D --> I[View / ViewGroup]
  H --> J[ViewModel]
  J --> K[Repository]
  K --> L[Room / SQLite]
  K --> M[Retrofit / OkHttp]
  E --> N[WorkManager / JobScheduler]
  I --> O[Jetpack Compose]
  classDef comp fill:#1e293b,stroke:#475569,color:#fff
  class A,B,C,D,E,F,G,H,I,J,K,L,M,N,O comp
`}
      />

      <h2 id="a-b">A – B</h2>
      <p>Activity, ActivityManager, AlarmManager, Application, AssetManager, AsyncTask, AudioManager</p>

      <h2 id="c-d">C – D</h2>
      <p>Callbacks, Camera, ClipboardManager, Compose, ConnectivityManager, ContentProvider, Context, Coroutines</p>

      <h2 id="e-h">E – H</h2>
      <p>Environment, Espresso, ExoPlayer, Flow, Fragment, Gradle, Graphics</p>

      <h2 id="i-l">I – L</h2>
      <p>Intent, IntentFilter, Interceptors, JIT, JobScheduler, JSON, Kotlin</p>

      <h2 id="m-o">M – O</h2>
      <p>Material Design, Memory Leak, MVI, MVVM, Navigation, NFC, NotificationManager</p>

      <h2 id="p-r">P – R</h2>
      <p>PackageManager, Parcel, Performance, Permissions, PowerManager, ProGuard, RecyclerView</p>

      <h2 id="s-u">S – U</h2>
      <p>SensorManager, Service, SharedPreferences, SQLite, StorageManager, System UI</p>

      <h2 id="v-z">V – Z</h2>
      <p>ViewModel, ViewSystem, WallpaperManager, WebSocket, WorkManager, Zygote</p>

      <h2>Knowledge Check</h2>
      <QuizCard
        question="Which IPC mechanism underlies all Android system-service calls such as ActivityManager and PackageManager?"
        options={['AIDL over Binder', 'HTTP/2', 'SQLite', 'SharedPreferences']}
        correctIndex={0}
        explanation="System services are invoked across process boundaries through Binder, with AIDL-generated stubs/proxies. SQLite and SharedPreferences are local storage, not IPC."
      />

      <QuizCard
        question="What distribution format lets Google Play generate per-device optimized APKs at install time?"
        options={['APK', 'AAB (Android App Bundle)', 'DEX', 'OAT']}
        correctIndex={1}
        explanation="The AAB defers APK generation to Play, which applies Dynamic Delivery to ship only the resources/libraries a device needs."
      />

      <h2>Example: Declaring a component in the Manifest</h2>
      <CodeBlock
        language="xml"
        title="AndroidManifest.xml (excerpt)"
        code={`<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application android:name=".App">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
        <service android:name=".SyncService" android:exported="false" />
    </application>
</manifest>`}
      />

      <div className="mt-8 flex justify-between">
        <Link to="/" className="text-primary hover:text-primary-dark">
          ← Back to Home
        </Link>
        <Link to="/appendix/api-reference" className="text-primary hover:text-primary-dark">
          API Reference →
        </Link>
      </div>
    </div>
  )
}
