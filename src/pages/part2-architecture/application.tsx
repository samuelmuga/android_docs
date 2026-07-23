import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ApplicationLayerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Application Layer</h1>

      <h2>Definition</h2>
      <p>
        The application layer is where user-facing code runs. It consists of the APK files
        installed on the device, the <code>Application</code> base class that each app
        subclasses, and the lifecycle callbacks that govern how processes, activities, and other
        application components are created, paused, resumed, and destroyed. Unlike the lower
        layers, which are largely fixed by the platform, the application layer is under direct
        developer control: apps package their code and resources into an APK, declare
        components in a manifest, and the Android system instantiates and manages them.
      </p>

      <h2>Position in the Stack</h2>
      <Diagram
        title="Application Layer in Context"
        chart={`graph TD
    A[App APK<br/>classes.dex + resources + native .so] --> B[Application Process<br/>forked from Zygote]
    B --> C[ART Runtime + Framework APIs]
    C --> D[System Services<br/>system_server via Binder]
    D --> E[Hardware via HAL and Kernel]

    style A fill:#3b82f6
    style B fill:#f59e0b
    style C fill:#8b5cf6
    style D fill:#10b981`}
      />

      <h2>The Application Class</h2>
      <p>
        Every app can define a class that extends <code>android.app.Application</code>. The
        system creates one instance of this class before any activity, service, or receiver is
        instantiated. It is the first and last component to run in the process, and it lives for
        the entire process lifetime. Use it to initialize global state, third-party SDKs, and
        dependency injection frameworks.
      </p>

      <CodeBlock
        title="Custom Application class in AndroidManifest.xml and Kotlin"
        kotlin={`// In AndroidManifest.xml:
// <application
//     android:name=".MyApplication"
//     android:icon="@mipmap/ic_launcher"
//     android:label="@string/app_name"
//     ... >

import android.app.Application
import android.content.Context

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        // Runs once per process, before any Activity/Service/Receiver
        // Initialize SDKs, logging, DI containers, etc.
        initializeSentry()
        initDependencyInjection(this)
    }

    override fun onTerminate() {
        super.onTerminate()
        // Called only in emulated environments, not on production devices.
    }
}`}
        java={`// In AndroidManifest.xml:
// <application
//     android:name=".MyApplication"
//     ... >

import android.app.Application;
import android.content.Context;

public class MyApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        // Runs once per process, before any Activity/Service/Receiver
        initializeSentry();
        initDependencyInjection(this);
    }
}`}
      />

      <Callout type="note" title="Process Lifetime vs Component Lifetime">
        The Application object lives for the whole process lifetime, but the process can be
        killed at any time while in the background. Do not store user data in static singletons
        without considering that the process may be recreated and those statics will be null.
      </Callout>

      <h2>Process Model</h2>
      <p>
        Android assigns each app a UID and GID at install time. Every process in the app
        (activities, services, content providers, broadcast receivers) runs under that same UID
        by default. This means they share the same Linux process identity, memory space, and
        file access. The system creates separate processes only when you explicitly request it
        via <code>android:process</code> in the manifest, or when a component runs in a remote
        process (e.g., a service declared with <code>android:process=":remote"</code>).
      </p>

      <Diagram
        title="Default and Remote Process Model"
        chart={`graph TD
    A[App Install<br/>UID=10123, GID=10123] --> B[Main Process<br/>UID=10123<br/>default for all components]
    A --> C[Remote Process<br/>:remote<br/>same UID, separate memory space]
    B --> D[Activity A]
    B --> E[Service S]
    C --> F[Service R (remote)]
    D -. IPC via Binder .-> F
    E -. IPC via Binder .-> F

    style B fill:#3b82f6
    style C fill:#f59e0b
    style D fill:#8b5cf6
    style E fill:#8b5cf6
    style F fill:#f59e0b`}
      />

      <h2>App Lifecycle</h2>
      <p>
        An application process is born when the system needs to run a component. The lifecycle
        is not a single callback chain; each component has its own callbacks, and the system
        decides when the process must be created or reclaimed based on memory pressure and user
        behavior. The sequence for a foreground activity is: process creation (
        <code>Application.onCreate</code>) &rarr; activity instantiation (
        <code>onCreate</code>) &rarr; <code>onStart</code> &rarr; <code>onResume</code>.
        When the user navigates away, the activity receives <code>onPause</code> and
        <code>onStop</code>. The process may persist in a background state or be killed.
      </p>

      <CodeBlock
        title="Activity lifecycle callbacks and their meanings"
        language="text"
        showLineNumbers={true}
        code={`// Callback              | Meaning
// ----------------------|---------------------------------------
// onCreate()            | Activity object created; inflate UI,
//                       | initialize members, bind adapters.
// onStart()             | Activity visible but not in foreground;
//                       | user cannot yet interact.
// onResume()            | Activity in foreground; user can interact.
// onPause()             | Another activity is about to cover this
//                       | one; stop animations, release exclusive
//                       | resources (camera, sensors).
// onStop()              | Activity no longer visible; release larger
//                       | resources if needed.
// onDestroy()           | Activity finishing or system destroying it;
//                       | final cleanup.
// onRestart()           | Activity is restarting after being stopped.`}
      />

      <h2>Task Management</h2>
      <p>
        Android organizes user experiences into <strong>tasks</strong>, which are stacks of
        activities the user interacts with to complete a job. When the user taps an app icon,
        the system either brings an existing task to the foreground or creates a new task with
        a root activity. The <code>ActivityManagerService</code> maintains the task stack in a
        data structure called the <strong>ActivityStacks</strong>, ordered by recency. The
        system uses the back stack to navigate with the back button and to restore tasks after
        configuration changes or process death.
      </p>

      <Diagram
        title="Activity Stack and Task Structure"
        chart={`graph TD
    T[Task: com.example.app] --> A[Activity A<br/>Root - HOME]
    T --> B[Activity B<br/>Push on top]
    T --> C[Activity C<br/>Push on top]
    C -. onBackPressed or finish .-> B
    B -. onBackPressed or finish .-> A

    style A fill:#10b981
    style B fill:#8b5cf6
    style C fill:#f59e0b`}
      />

      <h2>Launch Modes</h2>
      <p>
        Each activity is declared with a <strong>launch mode</strong> in the manifest that
        controls how it is instantiated within a task:
      </p>
      <ul>
        <li>
          <code>standard</code> — default. A new instance is always created and pushed on top
          of the task, even if an existing instance is already present.
        </li>
        <li>
          <code>singleTop</code> — if an instance of the activity is already at the top of the
          task, reuse it and deliver the new intent via <code>onNewIntent()</code>.
        </li>
        <li>
          <code>singleTask</code> — at most one instance per task. If it exists anywhere in
          the task, all activities above it are destroyed and it is brought to the top.
        </li>
        <li>
          <code>singleInstance</code> — like <code>singleTask</code>, but the task contains
          only this activity; no other activities can launch into its task.
        </li>
      </ul>

      <CodeBlock
        title="Launch modes in the manifest"
        language="xml"
        showLineNumbers={true}
        code={`<activity
    android:name=".MainActivity"
    android:launchMode="singleTop" />  <!-- Reuse if already on top -->

<activity
    android:name=".SearchActivity"
    android:launchMode="singleTask" /> <!-- One instance per task -->

<activity
    android:name=".AlarmActivity"
    android:launchMode="singleInstance" /> <!-- Isolated task, only this activity -->`}
      />

      <h2>Process Lifecycle</h2>
      <p>
        The system may kill an app's process at any time to reclaim memory, especially when the
        app is in the background. The <code>ActivityManagerService</code> uses a combination of
        process importance, memory pressure, and the low-memory killer (LMK) to decide what to
        terminate. Processes are ranked from foreground (most protected) to cached (least
        protected). Because background processes are killable, apps must save persistent state
        in <code>onSaveInstanceState()</code> and <code>onPause()</code> so they can restore it
        after recreation.
      </p>

      <Callout type="warning" title="Background execution limits">
        Android imposes strict background execution limits starting in Android 8.0 (API 26).
        Background apps cannot keep background services running; they must use foreground
        services with a notification, WorkManager, or JobScheduler. These limits exist to
        prevent apps from consuming CPU, memory, and battery when the user is not interacting
        with them.
      </Callout>

      <QuizCard
        question="What happens if you press Back from the root activity of a task?"
        options={[
          'The app process is immediately killed',
          'The activity finishes and the task stack is empty; the system returns to the home screen',
          'The activity is recreated with onNewIntent()',
          'The system prompts the user to choose a launch mode'
        ]}
        correctIndex={1}
        explanation="Finishing the root activity of a task empties the stack. Because there are no more activities in the task, the system brings the user back to the home screen or the previous task."
      />

      <QuizCard
        question="Which launch mode guarantees at most one instance of the activity in the entire system, running in its own isolated task?"
        options={[
          'standard',
          'singleTop',
          'singleTask',
          'singleInstance'
        ]}
        correctIndex={3}
        explanation="singleInstance is like singleTask but the activity is the only member of its task; no other activities can ever be launched into that task."
      />

      <ExerciseCard
        title="Trace an app process from cold start to background"
        difficulty="Intermediate"
        description="Describe the exact sequence from when the user taps a launcher icon until the process is eligible to be killed in the background. Include the launcher activity, Application.onCreate, Activity lifecycle callbacks, and the process importance level the system assigns."
        solution="User taps launcher icon -> ActivityManagerService (AMS) resolves the activity (may start a new task or bring existing task to front) -> AMS asks Zygote to fork -> Zygote forks app process -> child process initializes ART and calls Application.onCreate() -> activity instance created, calls onCreate(), onStart(), onResume() -> activity is now in the RESUMED state, process importance is IMPORTANCE_FOREGROUND -> user presses Home or switches apps -> activity calls onPause(), onStop() -> process moves to IMPORTANCE_BACKGROUND or IMPORTANCE_CACHED -> LMK may kill this process when memory is low."
      />

      <h2>Summary</h2>
      <p>
        The application layer sits at the top of the Android stack and consists of the APK, the
        Application object, and the component lifecycle. Android organizes user interactions into
        tasks of activities, controlled by launch modes and managed by ActivityManagerService.
        Processes are created on demand and can be killed at any time, so apps must persist
        state and respect background execution limits.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/framework" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Framework Layer
        </Link>
        <Link to="/part2/zygote" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Zygote and System Server →
        </Link>
      </div>
    </div>
  )
}
