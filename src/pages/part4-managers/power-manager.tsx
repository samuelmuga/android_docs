import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function PowerManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>PowerManager</h1>

      <h2>Definition</h2>
      <p>
        PowerManager is a system service that provides APIs for controlling device power states,
        including WakeLocks, battery optimization, and device idle modes. It is accessed via
        <code>context.getSystemService(Context.POWER_SERVICE)</code>.
      </p>

      <h2>Purpose</h2>
      <p>
        Apps use PowerManager to keep the CPU or screen on while performing critical work such as
        playing audio, tracking location, or executing a long network transfer. Without a WakeLock,
        the system may suspend or deep-sleep the device mid-operation.
      </p>

      <h2>WakeLock Modes</h2>
      <p>
        WakeLocks are flags that tell the kernel which hardware resources must stay active. The
        most common modes are <code>PARTIAL_WAKE_LOCK</code> (CPU only), <code>SCREEN_DIM_WAKE_LOCK</code>,
        <code>SCREEN_BRIGHT_WAKE_LOCK</code>, and <code>FULL_WAKE_LOCK</code>. Acquire the lock
        before the work begins and release it immediately after.
      </p>

      <CodeBlock
        title="Acquiring and Releasing a WakeLock"
        language="kotlin"
        code={`al pm = getSystemService(Context.POWER_SERVICE) as PowerManager
val wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "MyApp::DownloadWakelock")

wakeLock.setReferenceCounted(false)

fun startDownload() {
    if (!wakeLock.isHeld) {
        wakeLock.acquire(10 * 60 * 1000L) // 10 minutes timeout
    }
    // Perform background work
}

fun stopDownload() {
    if (wakeLock.isHeld) {
        wakeLock.release()
    }
}`}
      />

      <Callout type="warning" title="WakeLock Safety">
        Always supply a timeout to <code>acquire()</code>. If your app crashes or loses the
        reference before calling <code>release()</code>, the timeout prevents a permanent battery drain.
      </Callout>

      <h2>Power Save Mode</h2>
      <p>
        Battery Saver restricts background activity, reduces CPU performance, and forces
        background apps into App Standby. Check <code>isPowerSaveMode</code> to adapt your
        app's behavior, such as reducing sync frequency or disabling non-essential animations.
      </p>

      <CodeBlock
        title="Monitoring Power Save Mode"
        language="kotlin"
        code={`al pm = getSystemService(Context.POWER_SERVICE) as PowerManager
val receiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_POWER_SAVE_MODE_CHANGED) {
            val saved = pm.isPowerSaveMode
            if (saved) {
                // Reduce background work
                viewModel.reduceSyncFrequency()
            } else {
                viewModel.restoreSyncFrequency()
            }
        }
    }
}`}
      />

      <h2>Device Idle and Battery Optimization</h2>
      <p>
        Android's Doze mode suspends background work when the device is stationary and the screen
        is off. <code>isDeviceIdleMode()</code> reports whether the device is currently idle.
        <code>isIgnoringBatteryOptimizations()</code> tells you whether your app has been exempted.
        ACTION_DEVICE_IDLE is broadcast when the device enters idle mode, but regular apps should
        rely on JobScheduler instead of listening to this broadcast.
      </p>

      <Diagram
        title="Doze State Transitions"
        chart={`tateDiagram-v2
    [*] --> Active
    Active --> Idle: screen off + stationary
    Idle --> LightIdle: maintenance window
    LightIdle --> Idle: maintenance ends
    Idle --> Active: screen on / motion
    Active --> DeepSleep: sustained idle
    
    note right of Idle
        isDeviceIdleMode = true
        alarms deferred
        network blocked
    end note`}
      />

      <CodeBlock
        title="Checking Idle and Optimization Status"
        language="kotlin"
        code={`al pm = getSystemService(Context.POWER_SERVICE) as PowerManager
val isIdle = pm.isDeviceIdleMode
val isIgnoring = pm.isIgnoringBatteryOptimizations(packageName)

if (isIdle) {
    Log.w("Power", "Doze is active — background work may be deferred")
}

if (!isIgnoring) {
    val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
        .setData(Uri.parse("package:\$packageName"))
    startActivityForResult(intent, REQUEST_IGNORE_OPTIMIZATION)
}`}
      />

      <h2>Requesting Ignoring Battery Optimizations</h2>
      <p>
        Most apps should not request OEM exemption. If your app performs foreground services,
        alarm-clock behavior, or high-priority FCM messaging, it may request exemption via
        <code>ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS</code>. The user must grant the exception
        manually in Settings.
      </p>

      <CodeBlock
        title="Manifest and Runtime Request"
        language="kotlin"
        code={`manifest>
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
</manifest>

val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
    data = Uri.parse("package:\$packageName")
}
startActivity(intent)`}
      />

      <Callout type="warning" title="ACTION_DEVICE_IDLE">
        ACTION_DEVICE_IDLE is a broadcast sent when the device enters idle mode. Only
        privileged system apps should listen for this action. Regular apps should rely on
        JobScheduler with setRequiresDeviceIdle(false) for normal background work.
      </Callout>

      <QuizCard
        question="Which WakeLock keeps only the CPU running while allowing the screen to turn off?"
        options={['FULL_WAKE_LOCK', 'PARTIAL_WAKE_LOCK', 'SCREEN_BRIGHT_WAKE_LOCK', 'SCREEN_DIM_WAKE_LOCK']}
        correctIndex={1}
        explanation="PARTIAL_WAKE_LOCK guarantees the CPU stays on. The screen and keyboard backlight may turn off, which saves battery while background work continues."
      />

      <QuizCard
        question="Which API reports whether the device is in Doze mode?"
        options={['isIgnoringBatteryOptimizations', 'isDeviceIdleMode', 'isPowerSaveMode', 'isInteractive']}
        correctIndex={1}
        explanation="isDeviceIdleMode returns true when the device is in deep idle. PowerManager also exposes isPowerSaveMode for battery-saver state."
      />

      <ExerciseCard
        title="Audio Playback Wakelock Helper"
        description="Create a small helper class that acquires a PARTIAL_WAKE_LOCK when playback starts and releases it when playback stops. Use a timeout of 30 minutes and setReferenceCounted to false."
        difficulty="Beginner"
        solution={`lass PlaybackWakeLock(private val context: Context) {
    private val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
    private val wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "AudioApp::Playback")

    init {
        wakeLock.setReferenceCounted(false)
    }

    fun acquire() {
        if (!wakeLock.isHeld) {
            wakeLock.acquire(30 * 60 * 1000L)
            Log.d("Wakelock", "Acquired")
        }
    }

    fun release() {
        if (wakeLock.isHeld) {
            wakeLock.release()
            Log.d("Wakelock", "Released")
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        PowerManager governs device idle and WakeLock behavior. Use PARTIAL_WAKE_LOCK sparingly for
        critical background work, always supply a timeout, and prefer foreground services with
        ongoing notifications instead of unbounded wake holds.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/package-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Package Manager
        </Link>
        <Link to="/part4/print-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Print Manager →
        </Link>
      </div>
    </div>
  )
}
