import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ForegroundServicesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Foreground Services</h1>

      <h2>Definition</h2>
      <p>
        A foreground service performs a task the user is actively aware of and that must keep running
        even under memory pressure. The system treats it as foreground-priority: it is far less
        likely to be killed than a background service. In exchange, the service must display a
        persistent notification in the status bar for its entire lifetime. Since Android 8.0
        (Oreo), background execution limits make foreground services the primary mechanism for
        long-running, user-visible work.
      </p>

      <h2>Notification Requirement</h2>
      <p>
        On <code>onStartCommand</code> (or <code>onStart</code> for the
        <code>Service</code> lifecycle), the service must call <code>startForeground(notificationId,
        notification)</code> within a few seconds (a few seconds per platform; historically ~5s, now
        enforced more strictly with <code>FOREGROUND_SERVICE_TYPE_SHORT_SERVICE</code> on API 34+).
        The notification must use a valid channel and a low or lower importance to avoid silent
        failures. Failing to call <code>startForeground</code> in time triggers a crash
        (<code>MissingForegroundNotificationException</code>).
      </p>

      <CodeBlock
        title="Starting a foreground service"
        language="kotlin"
        kotlin={`class TrackerService : Service() {
    override fun onCreate() {
        super.onCreate()
        val chan = NotificationChannel(
            "track", "Location", NotificationManager.IMPORTANCE_LOW)
        getSystemService(NotificationManager::class.java)
            .createNotificationChannel(chan)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = NotificationCompat.Builder(this, "track")
            .setContentTitle("Tracking")
            .setSmallIcon(R.drawable.ic_notify)
            .setOngoing(true)
            .build()
        startForeground(1, notification)
        return START_STICKY
    }

    override fun onBind(intent: Intent?) = null
}`}
        java={`public class TrackerService extends Service {
    @Override public int onStartCommand(Intent i, int f, int id) {
        Notification n = new NotificationCompat.Builder(this, "track")
            .setContentTitle("Tracking")
            .setSmallIcon(R.drawable.ic_notify)
            .setOngoing(true).build();
        startForeground(1, n);
        return START_STICKY;
    }
    @Override public IBinder onBind(Intent i) { return null; }
}`}
      />

      <Diagram
        title="Foreground service lifecycle"
        chart={`stateDiagram-v2
    [*] --> onCreate
    onCreate --> onStartCommand
    onStartCommand --> startForeground: show notification
    startForeground --> Running
    Running --> onDestroy: stopSelf / stopService
    onDestroy --> [*]`}
      />

      <h2>ForegroundServiceType</h2>
      <p>
        From Android 14 (API 34), every foreground service must declare a
        <code>foregroundServiceType</code> in the manifest and request the matching permission
        (<code>FOREGROUND_SERVICE</code> plus a type-specific permission such as
        <code>FOREGROUND_SERVICE_TYPE_LOCATION</code>). Types include <code>location</code>,
        <code>mediaPlayback</code>, <code>mediaProjection</code>, <code>phoneCall</code>,
        <code>connectedDevice</code>, <code>dataSync</code>, <code>camera</code>,
        <code>microphone</code>, and <code>shortService</code>. The type tells the system which
        resources the service will use and is shown in the notification text on newer releases.
      </p>

      <CodeBlock
        title="Manifest declaration"
        language="kotlin"
        kotlin={`<service
    android:name=".TrackerService"
    android:foregroundServiceType="location"
    android:exported="false" />

<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />`}
        java={`<service
    android:name=".TrackerService"
    android:foregroundServiceType="location" />`}
      />

      <h2>Use Cases</h2>
      <p>
        Use foreground services for active navigation, fitness tracking, music playback, file
        uploads/downloads the user initiated, and VoIP calls. Do not use them for passive sync or
        deferred work &mdash; that belongs to WorkManager. APIs like
        <code>MediaSessionService</code> and <code>Camera2</code> integrate a foreground service type
        so the OS grants the needed access while the notification is shown.
      </p>

      <h2>Starting from Android 14</h2>
      <p>
        On API 34+, <code>Context.startForegroundService()</code> plus a prompt
        <code>startForeground()</code> is still required, but the declared type must match the
        permission, and the service must call <code>startForeground</code> within the type's
        allowed window. For brief tasks, <code>startForeground(type =
        FOREGROUND_SERVICE_TYPE_SHORT_SERVICE)</code> allows a short-lived foreground service without
        some type permissions, but it must stop within a time limit (about 3 minutes, extended if
        the app is visible).
      </p>

      <CodeBlock
        title="Requesting the type at runtime (API 34)"
        language="kotlin"
        kotlin={`val intent = Intent(context, TrackerService::class.java)
context.startForegroundService(intent)

// For location type, ensure permission granted:
val granted = ContextCompat.checkSelfPermission(
    context, Manifest.permission.FOREGROUND_SERVICE_LOCATION) ==
    PackageManager.PERMISSION_GRANTED`}
        java={`Intent i = new Intent(context, TrackerService.class);
context.startForegroundService(i);`}
      />

      <Diagram
        title="Foreground service type to permission mapping"
        chart={`flowchart LR
    A[location] --> B[FOREGROUND_SERVICE_LOCATION]
    C[mediaPlayback] --> D[FOREGROUND_SERVICE_MEDIA_PLAYBACK]
    E[camera] --> F[FOREGROUND_SERVICE_CAMERA]
    G[microphone] --> H[FOREGROUND_SERVICE_MICROPHONE]
    I[dataSync] --> J[FOREGROUND_SERVICE_DATA_SYNC]`}
      />

      <Callout type="warning" title="Never run an indefinite service without startForeground">
        Omitting startForeground or doing it too late throws MissingForegroundNotificationException
        on modern Android. Also, requesting a foregroundServiceType without its permission causes a
        SecurityException. Declare both in the manifest and verify runtime grants.
      </Callout>

      <QuizCard
        question="What must a foreground service do shortly after starting?"
        options={['Show a toast', 'Call startForeground with a persistent notification', 'Bind to an Activity', 'Acquire a wakelock forever']}
        correctIndex={1}
        explanation="A foreground service must call startForeground(notificationId, notification) promptly to display a persistent status-bar notification; otherwise the system throws MissingForegroundNotificationException and may stop the service."
      />

      <QuizCard
        question="On Android 14, what must you declare for a location-tracking foreground service?"
        options={['Only FOREGROUND_SERVICE permission', 'foregroundServiceType="location" plus FOREGROUND_SERVICE_LOCATION permission', 'Nothing extra', 'A background permission only']}
        correctIndex={1}
        explanation="API 34 requires a foregroundServiceType in the manifest and the matching typed permission (FOREGROUND_SERVICE_LOCATION) in addition to the base FOREGROUND_SERVICE permission."
      />

      <ExerciseCard
        title="Music playback service"
        description="Create a foreground service of type mediaPlayback that shows a notification with play/pause actions, declares the required manifest entries and permissions, and stops itself on stopSelf() when playback ends."
        difficulty="Advanced"
        solution={`<service android:name=".PlayerService"
    android:foregroundServiceType="mediaPlayback" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />

// onStartCommand: build MediaStyle notification with actions, startForeground(1, n),
// START_STICKY. When playback ends: stopForeground(true); stopSelf();`}
      />

      <h2>Summary</h2>
      <p>
        Foreground services keep user-visible tasks alive under memory pressure by showing a
        persistent notification and declaring a foregroundServiceType with matching permission.
        Reserve them for active work such as navigation, media, and tracking; use WorkManager for
        deferrable background jobs.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part10/coroutines" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Coroutines
        </Link>
        <Link to="/part10/jobscheduler" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: JobScheduler →
        </Link>
      </div>
    </div>
  )
}
