import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ShortcutManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>ShortcutManager</h1>

      <h2>Definition</h2>
      <p>
        ShortcutManager is the system API for declaring, updating, and managing app shortcuts
        that appear in the launcher and the Google Assistant suggestions surface. It is accessed
        via <code>context.getSystemService(Context.SHORTCUT_SERVICE)</code>.
      </p>

      <h2>Purpose</h2>
      <p>
        Shortcuts let users jump directly into a specific screen or action without navigating
        through the app. Android supports static shortcuts declared in XML, dynamic shortcuts
        published at runtime, and pinned shortcuts that persist across app updates via the
        system launcher.
      </p>

      <Diagram
        title="Shortcut Types"
        chart={`flowchart LR
    A[ShortcutManager] --> S[Static Shortcuts]
    A --> D[Dynamic Shortcuts]
    A --> P[Pinned Shortcuts]
    
    S --> XML[AndroidManifest.xml]
    D --> API[setDynamicShortcuts]
    P --> REQ[requestPinShortcut]
    
    P --> LAUNCHER[Launcher DB]
    XML --> LAUNCHER
    API --> LAUNCHER
    
    style A fill:#8b5cf6
    style S fill:#06b6d4
    style D fill:#f59e0b
    style P fill:#10b981`}
      />

      <h2>Static Shortcuts</h2>
      <p>
        Static shortcuts are declared in XML inside the app's res/xml directory and referenced
        from the manifest. They are always available and do not require runtime permissions.
        Use them for universal entry points such as "New message" or "Compose".
      </p>

      <CodeBlock
        title="res/xml/shortcuts.xml"
        language="xml"
        code={`<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
    <shortcut
        android:shortcutId="compose"
        android:enabled="true"
        android:icon="@drawable/ic_compose"
        android:shortcutShortLabel="@string/shortcut_compose"
        android:shortcutLongLabel="@string/shortcut_compose_long">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="com.example.app"
            android:targetClass="com.example.app.ComposeActivity" />
        <categories android:name="android.shortcut.conversation" />
    </shortcut>
</shortcuts>`}
      />

      <CodeBlock
        title="Manifest Reference for Static Shortcuts"
        language="xml"
        code={`<activity android:name=".MainActivity">
    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
    </intent-filter>

    <meta-data
        android:name="android.app.shortcuts"
        android:resource="@xml/shortcuts" />
</activity>`}
      />

      <h2>Dynamic Shortcuts</h2>
      <p>
        Dynamic shortcuts are built in code and updated at runtime. They are ideal for context-aware
        actions, such as "Resume last video" or "Open next appointment". Call
        <code>setDynamicShortcuts()</code> to publish or replace the list.
      </p>

      <CodeBlock
        title="Publishing Dynamic Shortcuts"
        language="kotlin"
        code={`val shortcutManager = getSystemService(Context.SHORTCUT_SERVICE) as ShortcutManager

if (shortcutManager.isRateLimitResetExceeded || shortcutManager.isRequestPinShortcutSupported) {
    val shortcuts = listOf(
        ShortcutInfo.Builder(context, "resume")
            .setShortLabel("Resume")
            .setLongLabel("Resume last video")
            .setIcon(Icon.createWithResource(context, R.drawable.ic_resume))
            .setIntent(Intent(context, VideoActivity::class.java).apply {
                action = Intent.ACTION_VIEW
                putExtra("video_id", "last")
            })
            .build()
    )
    shortcutManager.setDynamicShortcuts(shortcuts)
}`}
      />

      <h2>Pinned Shortcuts</h2>
      <p>
        Pinned shortcuts appear in the launcher permanently until the user removes them. Use
        <code>requestPinShortcut()</code> to ask the system to pin a shortcut. The launcher may
        reject the request, so always check <code>isRequestPinShortcutSupported</code> first.
        Pinned shortcuts survive app updates because the launcher persists them.
      </p>

      <CodeBlock
        title="Requesting a Pinned Shortcut"
        language="kotlin"
        code={`val shortcutManager = getSystemService(Context.SHORTCUT_SERVICE) as ShortcutManager
val pinnedShortcut = ShortcutInfo.Builder(context, "new_message")
    .setShortLabel("New Message")
    .setLongLabel("Compose a new message")
    .setIcon(Icon.createWithResource(context, R.drawable.ic_compose))
    .setIntent(Intent(context, ComposeActivity::class.java))
    .build()

if (shortcutManager.isRequestPinShortcutSupported) {
    shortcutManager.requestPinShortcut(pinnedShortcut, null)
}`}
      />

      <h2>Updating and Removing Shortcuts</h2>
      <p>
        Call <code>updateShortcuts()</code> to modify an existing dynamic shortcut without
        replacing the entire list. To remove a single dynamic shortcut, use
        <code>removeDynamicShortcuts()</code>. Pinned shortcuts are not removed automatically;
        they remain until the user dismisses them or the app calls
        <code>removeAllDynamicShortcuts()</code>.
      </p>

      <CodeBlock
        title="Updating a Dynamic Shortcut"
        language="kotlin"
        code={`val updated = ShortcutInfo.Builder(context, "resume")
    .setShortLabel("Resume Episode 3")
    .setLongLabel("Resume Episode 3 of Android Basics")
    .setIntent(Intent(context, VideoActivity::class.java).apply {
        putExtra("episode_id", 3)
    })
    .build()

shortcutManager.updateShortcuts(listOf(updated))

// To remove all dynamic shortcuts:
shortcutManager.removeAllDynamicShortcuts()`}
      />

      <Callout type="warning" title="Rate Limits">
        Android limits how often dynamic shortcuts can be replaced to prevent spam. If
        <code>isRateLimitResetExceeded</code> returns true, the launcher has blocked further updates.
        Respect the limit and use <code>updateShortcuts</code> instead of replacing the entire list.
      </Callout>

      <QuizCard
        question="Which method persists shortcuts in the launcher across app updates?"
        options={['setDynamicShortcuts', 'updateShortcuts', 'requestPinShortcut', 'removeDynamicShortcuts']}
        correctIndex={2}
        explanation="requestPinShortcut pins a shortcut in the launcher database. Static and dynamic shortcuts are replaced each time the app updates and may not persist unless they are also pinned."
      />

      <ExerciseCard
        title="Context-Aware Shortcuts"
        description="Write a helper that rebuilds the dynamic shortcuts list every time the user opens the app. Include a pinned shortcut for composing a new email and a dynamic shortcut for the most recently opened inbox folder."
        difficulty="Intermediate"
        solution={`class MailShortcutPublisher(private val context: Context) {
    private val sm = context.getSystemService(Context.SHORTCUT_SERVICE) as ShortcutManager

    fun publish(inboxId: String) {
        val compose = ShortcutInfo.Builder(context, "compose")
            .setShortLabel("Compose")
            .setIcon(Icon.createWithResource(context, R.drawable.ic_compose))
            .setIntent(Intent(context, ComposeActivity::class.java))
            .build()

        val openInbox = ShortcutInfo.Builder(context, "inbox")
            .setShortLabel("Open Inbox")
            .setIntent(Intent(context, MailListActivity::class.java).apply {
                putExtra("folder_id", inboxId)
            })
            .build()

        sm.setDynamicShortcuts(listOf(compose, openInbox))
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        ShortcutManager lets your app expose the most relevant actions directly from the launcher.
        Use static shortcuts for universal entry points, dynamic shortcuts for context-aware actions,
        and pinned shortcuts for persistent user-pinned entries.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/sensor-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Sensor Manager
        </Link>
        <Link to="/part4/storage-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Storage Manager →
        </Link>
      </div>
    </div>
  )
}
