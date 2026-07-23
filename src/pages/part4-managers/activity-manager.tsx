import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ActivityManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>ActivityManager</h1>

      <h2>Definition</h2>
      <p>
        <code>ActivityManager</code> is a client-side facade exposed by the system server's
        <code> ActivityManagerService</code> (AMS). It lets app processes query and influence
        process-level and task-level state: the list of running apps, the recent-tasks stack,
        memory information, and device-level app restrictions. Despite its name, it does not create
        or destroy activities directly &mdash; that responsibility belongs to
        <code> ActivityTaskManagerService</code> (ATMS) on API 29+. <code>ActivityManager</code> is
        the <em>application-facing</em> API that marshals calls across Binder into the system server.
      </p>

      <Callout type="note" title="Naming confusion">
        <code>ActivityManager</code> (app-side, in <code>android.app</code>) is different from
        <code>ActivityManagerService</code> (system-side, in <code>com.android.server.am</code>).
        The manager is a thin proxy; the service owns the real logic.
      </Callout>

      <h2>Responsibilities</h2>
      <ul>
        <li>Retrieving a snapshot of running app processes (<code>getRunningAppProcesses()</code>).</li>
        <li>Retrieving the list of recently launched tasks (<code>getRecentTasks()</code>).</li>
        <li>Querying device memory state via <code>MemoryInfo</code> and low-memory callbacks.</li>
        <li>Killing background processes with <code>killBackgroundProcesses()</code>.</li>
        <li>Reading device/app restrictions set by a Device Policy Controller (<code>getUserRestrictions()</code>).</li>
        <li>Controlling the lock task (kiosk) mode and app task-lock state.</li>
        <li>Querying large-screen/device configuration such as <code>isLowRamDevice()</code>.</li>
      </ul>

      <h2>Framework Package</h2>
      <p>
        The class lives in <code>android.app.ActivityManager</code>. Supporting types such as
        <code> ActivityManager.RunningAppProcessInfo</code>,
        <code> ActivityManager.RunningTaskInfo</code>,
        <code> ActivityManager.MemoryInfo</code>, and
        <code> ActivityManager.AppTask</code> are nested static classes. The system service behind it
        is registered under the context name <code>Context.ACTIVITY_SERVICE</code>.
      </p>

      <CodeBlock
        title="Obtaining the ActivityManager"
        language="kotlin"
        kotlin={`al am = getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager`}
        java={`ctivityManager am =
    (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);`}
      />

      <h2>Related System Service</h2>
      <p>
        On modern Android (API 29+) the AMS delegates task and activity lifecycle orchestration to
        <code> ActivityTaskManagerService</code>. The split exists because activity/task state grew
        large enough to warrant its own service, isolating crashes and reducing lock contention on
        the global AMS lock. Window management (<code>WindowManagerService</code>) and memory
        management (<code>ProcessList</code>, <code>LowMemoryKiller</code> via LMKD) are additional
        collaborators.
      </p>

      <Diagram
        title="ActivityManager call path into the system server"
        chart={`lowchart LR
    A[App Process: ActivityManager] -->|Binder IPC| B[system_server]
    B --> C[ActivityManagerService]
    C --> D[ActivityTaskManagerService\\nAPI 29+]
    C --> E[ProcessList / OomAdjuster]
    C --> F[WindowManagerService]
    D --> G[ActivityStackSupervisor]
    G --> H[Task / Stack / ActivityRecord]`}
      />

      <h2>Activity Lifecycle</h2>
      <p>
        Although <code>ActivityManager</code> itself does not drive lifecycle callbacks, it is the
        entry point through which the system decides <em>when</em> to create, pause, stop, or destroy
        an activity. The canonical lifecycle callbacks are dispatched from the main thread's
        <code>Looper</code> by the system after the AMS/ATMS computes the target state.
      </p>

      <Diagram
        title="Activity lifecycle state machine"
        chart={`tateDiagram-v2
    [*] --> onCreate
    onCreate --> onStart
    onStart --> onResume
    onResume --> onPause
    onPause --> onResume
    onPause --> onStop
    onStop --> onRestart
    onRestart --> onStart
    onStop --> onDestroy
    onDestroy --> [*]`}
      />

      <CodeBlock
        title="Canonical activity lifecycle logging"
        kotlin={`lass LifecycleActivity : AppCompatActivity() {
    override fun onCreate(s: Bundle?) { super.onCreate(s); Log.d(TAG, "onCreate") }
    override fun onStart() { super.onStart(); Log.d(TAG, "onStart") }
    override fun onResume() { super.onResume(); Log.d(TAG, "onResume") }
    override fun onPause() { super.onPause(); Log.d(TAG, "onPause") }
    override fun onStop() { super.onStop(); Log.d(TAG, "onStop") }
    override fun onDestroy() { super.onDestroy(); Log.d(TAG, "onDestroy") }
    companion object { private const val TAG = "Lifecycle" }
}`}
        java={`ublic class LifecycleActivity extends AppCompatActivity {
    private static final String TAG = "Lifecycle";

    @Override protected void onCreate(Bundle s) { super.onCreate(s); Log.d(TAG, "onCreate"); }
    @Override protected void onStart() { super.onStart(); Log.d(TAG, "onStart"); }
    @Override protected void onResume() { super.onResume(); Log.d(TAG, "onResume"); }
    @Override protected void onPause() { super.onPause(); Log.d(TAG, "onPause"); }
    @Override protected void onStop() { super.onStop(); Log.d(TAG, "onStop"); }
    @Override protected void onDestroy() { super.onDestroy(); Log.d(TAG, "onDestroy"); }
}`}
      />

      <h2>Task Stack</h2>
      <p>
        Activities are organized into <em>tasks</em>, which are stacks of
        <code> ActivityRecord</code> objects. The foreground task sits atop the task stack. Launch
        modes (<code>standard</code>, <code>singleTop</code>, <code>singleTask</code>,
        <code>singleInstance</code>) plus intent flags (<code>FLAG_ACTIVITY_NEW_TASK</code>,
        <code>FLAG_ACTIVITY_CLEAR_TOP</code>) determine how a new activity relates to existing tasks.
        The <code>AppTask</code> handle (returned by <code>getAppTasks()</code>) lets an app
        programmatically move its own task to front or finish it.
      </p>

      <CodeBlock
        title="Moving your own task to front via AppTask"
        kotlin={`al tasks = am.appTasks
tasks.firstOrNull()?.moveToFront()`}
        java={`ist<ActivityManager.AppTask> tasks = am.getAppTasks();
if (!tasks.isEmpty()) tasks.get(0).moveToFront();`}
      />

      <h2>Recent Tasks</h2>
      <p>
        <code>getRecentTasks(maxNum, flags)</code> returns a list of
        <code> ActivityManager.RecentTaskInfo</code>. Access is restricted: ordinary apps receive
        only their own tasks unless they hold the
        <code> android.permission.GET_TASKS</code> (deprecated) or are a
        <em>system/foreground</em> app. Since API 21, <code>getRecentTasks()</code> returns an empty
        or self-only list for apps without the real-time task-query permission.
      </p>

      <CodeBlock
        title="Reading your own recent task"
        kotlin={`al recent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
    am.getRecentTasks(5, ActivityManager.RECENT_WITH_EXCLUDED)
} else {
    @Suppress("DEPRECATION")
    am.getRecentTasks(5, ActivityManager.RECENT_IGNORE_UNAVAILABLE)
}
recent.forEach { info ->
    Log.d(TAG, "task id=\${info.id} base=\${info.baseIntent}")
}`}
        java={`ist<ActivityManager.RecentTaskInfo> recent;
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
    recent = am.getRecentTasks(5, ActivityManager.RECENT_WITH_EXCLUDED);
} else {
    recent = am.getRecentTasks(5, ActivityManager.RECENT_IGNORE_UNAVAILABLE);
}
for (ActivityManager.RecentTaskInfo info : recent) {
    Log.d(TAG, "task id=" + info.id + " base=" + info.baseIntent);
}`}
      />

      <h2>Binder Communication</h2>
      <p>
        <code>ActivityManager</code> obtains an <code>IActivityManager</code> Binder proxy from
        <code> ServiceManager.getService("activity")</code>. Every method such as
        <code> getRunningAppProcesses()</code> performs a blocking Binder transaction to the system
        server. Because these transactions cross process boundaries and may block, they should not be
        called on the UI thread in hot paths, especially <code>getRecentTasks()</code> and
        <code>getRunningAppProcesses()</code> on older APIs.
      </p>

      <CodeBlock
        title="The Binder interface behind the manager"
        language="java"
        code={`/ IActivityManager.aidl (simplified)
interface IActivityManager {
    List<RunningAppProcessInfo> getRunningAppProcesses();
    List<RecentTaskInfo> getRecentTasks(int maxNum, int flags, int userId);
    void killBackgroundProcesses(String packageName, int userId);
    void setLockTaskPackages(int userId, in String[] packages);
}`}
      />

      <h2>Permissions</h2>
      <ul>
        <li><code>android.permission.KILL_BACKGROUND_PROCESSES</code> &mdash; required for <code>killBackgroundProcesses()</code>.</li>
        <li><code>android.permission.GET_TASKS</code> (deprecated, API 21) &mdash; was required to see other apps' tasks.</li>
        <li><code>android.permission.REAL_GET_TASKS</code> &mdash; system/Signature permission, grants full task visibility.</li>
        <li><code>android.permission.PACKAGE_USAGE_STATS</code> &mdash; needed by usage-stats based task queries.</li>
        <li><code>android.permission.MANAGE_ACTIVITY_TASKS</code> (API 31+) &mdash; restricted to system apps for task manipulation.</li>
        <li><code>android.permission.LOCK_TASK_MODE</code> &mdash; for lock-task (kiosk) operations.</li>
      </ul>

      <h2>API Level Differences</h2>
      <ul>
        <li><strong>API 21 (Lollipop)</strong>: <code>getRecentTasks()</code> and <code>getRunningTasks()</code> heavily restricted; <code>getRunningAppProcesses()</code> limited to caller's own UID group.</li>
        <li><strong>API 29 (Q)</strong>: Task/activity logic moved to <code>ActivityTaskManagerService</code>; <code>getRunningTasks()</code> removed entirely.</li>
        <li><strong>API 29+</strong>: <code>getMyMemoryState()</code> static helper added for cheap, allocation-free memory queries.</li>
        <li><strong>API 31 (S)</strong>: <code>getAppTasks()</code> is the supported path for per-app task control; <code>AppTask</code> gains more API surface.</li>
      </ul>

      <h2>Public Methods</h2>
      <ul>
        <li><code>getRunningAppProcesses(): List&lt;RunningAppProcessInfo&gt;?</code></li>
        <li><code>getRunningServices(max: Int): List&lt;RunningServiceInfo&gt;?</code></li>
        <li><code>getRecentTasks(maxNum: Int, flags: Int): List&lt;RecentTaskInfo&gt;</code></li>
        <li><code>getAppTasks(): List&lt;AppTask&gt;</code></li>
        <li><code>getMemoryInfo(outInfo: MemoryInfo): Unit</code></li>
        <li><code>getLargeMemoryClass(): Int</code> / <code>getMemoryClass(): Int</code></li>
        <li><code>killBackgroundProcesses(packageName: String): Unit</code></li>
        <li><code>isLowRamDevice(): Boolean</code></li>
        <li><code>isUserAMonkey(): Boolean</code></li>
        <li><code>getUserRestrictions(): Bundle</code> (deprecated in API 34; use <code>DevicePolicyManager</code> / <code>UserManager</code>).</li>
        <li><code>getLockTaskModeState(): Int</code></li>
      </ul>

      <h2>Method Explanations</h2>
      <p>
        <strong>getMemoryInfo</strong> populates a <code>MemoryInfo</code> struct with
        <code>availMem</code>, <code>totalMem</code>, <code>threshold</code> (the low-memory
        watermark), and <code>lowMemory</code>. <strong>getMemoryClass</strong> returns the
        per-app heap ceiling in MB for normal devices, while <strong>getLargeMemoryClass</strong>
        returns the ceiling when <code>largeHeap="true"</code> is set in the manifest.
        <strong>killBackgroundProcesses</strong> requests that the system reclaim a package's
        background processes; it is advisory &mdash; the system may ignore it if the package is
        foreground or protected. <strong>getMyMemoryState</strong> (API 29+) is preferred for
        background memory checks because it avoids object allocation.
      </p>

      <CodeBlock
        title="Querying memory state safely"
        kotlin={`al info = ActivityManager.MemoryInfo()
am.getMemoryInfo(info)
Log.d(TAG, "avail=\${info.availMem / 1024}KB low=\${info.lowMemory}")

val myState = ActivityManager.RecentTaskInfo() // placeholder
val mem = ActivityManager.MemoryInfo()
am.getMemoryInfo(mem)
if (mem.lowMemory) trimCaches()`}
        java={`ctivityManager.MemoryInfo info = new ActivityManager.MemoryInfo();
am.getMemoryInfo(info);
Log.d(TAG, "avail=" + (info.availMem / 1024) + "KB low=" + info.lowMemory);

ActivityManager.MemoryInfo mem = new ActivityManager.MemoryInfo();
am.getMemoryInfo(mem);
if (mem.lowMemory) trimCaches();`}
      />

      <CodeBlock
        title="Killing a background package"
        kotlin={`m.killBackgroundProcesses("com.example.target")
Log.d(TAG, "requested kill of com.example.target")`}
        java={`m.killBackgroundProcesses("com.example.target");
Log.d(TAG, "requested kill of com.example.target");`}
      />

      <h2>App Restrictions</h2>
      <p>
        Enterprise deployments use <code>DevicePolicyManager</code> to set user restrictions (e.g.
        disabling screen capture, blocking installs). Apps can read the effective set via
        <code> getUserRestrictions()</code> (deprecated API 34 in favor of
        <code>UserManager</code>). Common restriction keys include
        <code>UserManager.DISALLOW_INSTALL_APPS</code> and
        <code>UserManager.DISALLOW_SHARE_LOCATION</code>.
      </p>

      <CodeBlock
        title="Reading user restrictions"
        kotlin={`al restrictions = am.userRestrictions
val noInstall = restrictions.getBoolean(UserManager.DISALLOW_INSTALL_APPS, false)
Log.d(TAG, "install apps blocked=\$noInstall")`}
        java={`undle restrictions = am.getUserRestrictions();
boolean noInstall = restrictions.getBoolean(UserManager.DISALLOW_INSTALL_APPS, false);
Log.d(TAG, "install apps blocked=" + noInstall);`}
      />

      <h2>Common Exceptions</h2>
      <ul>
        <li><code>SecurityException</code> &mdash; calling restricted methods without the proper permission (e.g. <code>killBackgroundProcesses</code> without <code>KILL_BACKGROUND_PROCESSES</code>).</li>
        <li><code>NullPointerException</code> &mdash; casting <code>getSystemService</code> result when the service is unavailable (rare, but possible in non-Activity contexts).</li>
        <li><code>IllegalArgumentException</code> &mdash; passing an invalid <code>maxNum</code> or invalid task id to <code>AppTask</code> operations.</li>
      </ul>

      <h2>Performance</h2>
      <p>
        <code>getRunningAppProcesses()</code> and <code>getRecentTasks()</code> allocate and copy
        sizable Parcel structures across Binder; on API &lt; 29 they could scan all processes. Use
        them sparingly and off the UI thread. Prefer <code>getMyMemoryState()</code> over
        <code>getMemoryInfo()</code> in background callbacks to avoid GC pressure.
      </p>

      <Callout type="warning" title="Do not poll">
        Polling <code>getRunningAppProcesses()</code> on a timer is an anti-pattern. Register a
        <code>ComponentCallbacks2</code> / <code>onTrimMemory()</code> listener to react to memory
        pressure instead.
      </Callout>

      <h2>Security</h2>
      <p>
        Because task and process data is sensitive, the platform progressively restricted
        <code>ActivityManager</code> visibility. An unprivileged app can only observe its own tasks
        and processes. Malicious apps cannot enumerate other apps' activities to launch
        attacks &mdash; explicit component targeting with proper permissions is required. Be careful
        when using <code>killBackgroundProcesses</code> in production: aggressive killing may violate
        platform policy and degrade UX.
      </p>

      <h2>Interview Questions</h2>
      <QuizCard
        question="Which system service actually owns activity lifecycle and task state on API 29+?"
        options={[
          'ActivityManagerService only',
          'ActivityTaskManagerService (ATMS)',
          'WindowManagerService',
          'PackageManagerService',
        ]}
        correctIndex={1}
        explanation="On API 29 (Q) the task/activity logic was split out of ActivityManagerService into ActivityTaskManagerService. ActivityManager is just the client proxy."
      />
      <QuizCard
        question="Why is getRunningAppProcesses() on a 1-second timer a bad idea?"
        options={[
          'It returns random data',
          'It allocates/copies Parcel data across Binder and can block the UI thread',
          'It requires root',
          'It crashes on Android 12',
        ]}
        correctIndex={1}
        explanation="These queries perform cross-process Binder transactions that allocate and copy memory. Frequent polling wastes battery and can jank the UI. Use onTrimMemory callbacks instead."
      />
      <QuizCard
        question="What permission is required to call killBackgroundProcesses()?"
        options={[
          'android.permission.KILL_BACKGROUND_PROCESSES',
          'android.permission.GET_TASKS',
          'android.permission.REAL_GET_TASKS',
          'None, it is unprotected',
        ]}
        correctIndex={0}
        explanation="KILL_BACKGROUND_PROCESSES is a normal-permission but must be declared in the manifest to call the method successfully."
      />

      <h2>Exercises</h2>
      <ExerciseCard
        title="Detect low-memory and trim your caches"
        description="Write a helper that uses ActivityManager.MemoryInfo to detect when available memory is below the system threshold, and logs a warning. Wire it to onTrimMemory(level) in an Application subclass."
        difficulty="Beginner"
        solution="Use getMemoryInfo(info) and compare info.availMem to info.threshold. In Application.onTrimMemory, when level >= TRIM_MEMORY_MODERATE, clear in-memory image caches. Prefer getMyMemoryState() on API 29+."
      />
      <ExerciseCard
        title="Build a kiosk lock-task launcher"
        description="Create an activity that, on Android 10+, starts lock task mode using startLockTask() and verifies the mode via getLockTaskModeState(). Explain which permissions and DPC policies are needed for locked mode versus pinned mode."
        difficulty="Advanced"
        solution="Call Activity.startLockTask() from an activity that is either whitelisted by DevicePolicyManager.setLockTaskPackages (locked mode, requires DPC) or simply pinned by the user (pinned mode). getLockTaskModeState() returns LOCK_TASK_MODE_LOCKED (1), PINNED (2), or NONE (0)."
      />

      <Callout type="tip" title="Related pages">
        See <Link to="/managers/window-manager">WindowManager</Link> for surface composition and
        <Link to="/managers/package-manager">PackageManager</Link> for how activities are resolved
        from intents.
      </Callout>

      <Link to="/" className="text-primary hover:text-primary-dark">← Back to Home</Link>
    </div>
  )
}
