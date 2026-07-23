import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ServicesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Services</h1>

      <p>
        A Service is an application component that performs operations without a user interface.
        It runs in the background and can continue executing after the component that started it
        is destroyed, subject to the platform's background execution limits. Services are used
        for work that must run independently of any screen, such as network transfers, media
        playback, and data synchronization.
      </p>

      <h2>Definition</h2>

      <p>
        A Service is a subclass of <code>android.app.Service</code> that the system instantiates
        and manages through lifecycle callbacks. A Service has no user interface. It runs in the
        hosting application's process and, by default, on that process's main thread. A Service
        does not automatically create a thread; any long-running or blocking work must be
        explicitly moved off the main thread. The system may stop a Service to reclaim resources,
        and the <code>onStartCommand()</code> return value tells the system whether and how to
        recreate it.
      </p>

      <h2>Purpose</h2>

      <p>
        The purpose of a Service is to host work that outlives the lifecycle of Activities and
        that has no direct visual representation. Because a Service is a first-class component
        tracked by the ActivityManagerService, a process hosting an active Service is given a
        higher process priority than a process hosting only background Activities, reducing the
        likelihood that the system kills it under memory pressure.
      </p>

      <h2>Framework Package</h2>

      <ul>
        <li><code>android.app.Service</code> — base class for all services</li>
        <li><code>android.app.IntentService</code> — deprecated queued worker service (use WorkManager)</li>
        <li><code>android.os.IBinder</code> — interface returned from <code>onBind()</code></li>
        <li><code>android.os.Binder</code> — base implementation for local binding</li>
        <li><code>androidx.core.app.ServiceCompat</code> — compatibility helpers for foreground services</li>
      </ul>

      <h2>Service Types</h2>

      <h3>Started Service</h3>
      <p>
        A started service is launched by calling <code>startService()</code> or
        <code> startForegroundService()</code>. It runs indefinitely until it calls
        <code> stopSelf()</code> or another component calls <code>stopService()</code>. A started
        service does not return a result to the caller. This type is appropriate for
        fire-and-forget operations such as uploading a file.
      </p>

      <h3>Bound Service</h3>
      <p>
        A bound service offers a client-server interface. Components bind to it by calling
        <code> bindService()</code>, obtaining an <code>IBinder</code> through a
        <code> ServiceConnection</code> that allows them to call methods on the service. A bound
        service exists only while at least one component is bound to it; when the last client
        unbinds, the system destroys the service. Multiple clients can bind to a single service
        simultaneously.
      </p>

      <h3>Foreground Service</h3>
      <p>
        A foreground service performs an operation that is noticeable to the user and therefore
        must display a persistent status-bar notification. It is created by calling
        <code> startForeground()</code> within the service. Foreground services are exempt from
        most background execution limits. On Android 9 (API 28) and above, the
        <code> FOREGROUND_SERVICE</code> permission is required, and on Android 14 (API 34) a
        foreground service type must be declared.
      </p>

      <Diagram
        title="Service Types and Activation Paths"
        chart={`flowchart TD
    subgraph Started
        S1[startService / startForegroundService] --> S2[onCreate once]
        S2 --> S3[onStartCommand each call]
        S3 --> S4[Runs until stopSelf / stopService]
        S4 --> S5[onDestroy]
    end

    subgraph Bound
        B1[bindService] --> B2[onCreate once]
        B2 --> B3[onBind returns IBinder]
        B3 --> B4[Client calls methods]
        B4 --> B5[unbindService when last client leaves]
        B5 --> B6[onUnbind then onDestroy]
    end

    F[startForeground] --> FN[Persistent notification shown]

    style S1 fill:#8b5cf6
    style B1 fill:#06b6d4
    style F fill:#f59e0b`}
      />

      <h2>Service Lifecycle</h2>

      <p>
        The Service lifecycle depends on how it was activated. A started service follows
        <code> onCreate()</code> → <code>onStartCommand()</code> → running →
        <code> onDestroy()</code>. A bound service follows <code>onCreate()</code> →
        <code> onBind()</code> → bound → <code>onUnbind()</code> → <code>onDestroy()</code>. A
        service that is both started and bound is only destroyed after it has been both stopped
        and fully unbound. <code>onCreate()</code> is called at most once per service instance;
        <code> onStartCommand()</code> is called once for every <code>startService()</code> call.
      </p>

      <Diagram
        title="Combined Started and Bound Service Lifecycle"
        chart={`sequenceDiagram
    participant Client
    participant System
    participant Service

    Client->>System: startService(intent)
    System->>Service: onCreate()
    System->>Service: onStartCommand()
    Note over Service: Running (started)

    Client->>System: bindService(intent)
    System->>Service: onBind()
    Note over Service: Also bound

    Client->>System: unbindService()
    System->>Service: onUnbind()
    Note over Service: Still started, not destroyed

    Client->>System: stopService()
    System->>Service: onDestroy()`}
      />

      <h2>onStartCommand Return Values</h2>

      <ul>
        <li><code>START_NOT_STICKY</code> — do not recreate the service if the system kills it after <code>onStartCommand()</code> returns, unless there are pending Intents</li>
        <li><code>START_STICKY</code> — recreate the service but deliver a null Intent, suitable for media players</li>
        <li><code>START_REDELIVER_INTENT</code> — recreate the service and redeliver the last Intent, suitable for jobs that must complete</li>
      </ul>

      <h2>Kotlin Example: Started Service</h2>

      <CodeBlock
        title="Started Service with Background Thread"
        language="kotlin"
        kotlin={`import android.app.Service
import android.content.Intent
import android.os.IBinder

class UploadService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val filePath = intent?.getStringExtra("FILE_PATH")
        Thread {
            uploadFile(filePath)
            // Stop only the work identified by this startId
            stopSelf(startId)
        }.start()
        // Redeliver the intent if the process is killed mid-upload
        return START_REDELIVER_INTENT
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun uploadFile(path: String?) { /* blocking network I/O */ }
}`}
        java={`import android.app.Service;
import android.content.Intent;
import android.os.IBinder;

public class UploadService extends Service {
    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        final String filePath = intent != null ? intent.getStringExtra("FILE_PATH") : null;
        new Thread(() -> {
            uploadFile(filePath);
            stopSelf(startId);
        }).start();
        return START_REDELIVER_INTENT;
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    private void uploadFile(String path) { /* blocking network I/O */ }
}`}
      />

      <h2>Kotlin Example: Bound Service</h2>

      <CodeBlock
        title="Local Bound Service"
        language="kotlin"
        kotlin={`import android.app.Service
import android.content.Intent
import android.os.Binder
import android.os.IBinder

class CounterService : Service() {
    private var count = 0
    private val binder = LocalBinder()

    inner class LocalBinder : Binder() {
        fun getService(): CounterService = this@CounterService
    }

    override fun onBind(intent: Intent?): IBinder = binder

    fun increment(): Int = ++count
}

// Client side
private val connection = object : android.content.ServiceConnection {
    override fun onServiceConnected(name: android.content.ComponentName?, service: IBinder?) {
        val binder = service as CounterService.LocalBinder
        val counterService = binder.getService()
        counterService.increment()
    }
    override fun onServiceDisconnected(name: android.content.ComponentName?) {}
}`}
        java={`import android.app.Service;
import android.content.Intent;
import android.os.Binder;
import android.os.IBinder;

public class CounterService extends Service {
    private int count = 0;
    private final IBinder binder = new LocalBinder();

    public class LocalBinder extends Binder {
        public CounterService getService() { return CounterService.this; }
    }

    @Override
    public IBinder onBind(Intent intent) { return binder; }

    public int increment() { return ++count; }
}`}
      />

      <h2>Kotlin Example: Foreground Service</h2>

      <CodeBlock
        title="Foreground Service with Notification"
        language="kotlin"
        kotlin={`import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

class PlaybackService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        createChannel()
        val notification: Notification = NotificationCompat.Builder(this, "playback")
            .setContentTitle("Playing")
            .setSmallIcon(R.drawable.ic_play)
            .build()
        startForeground(1, notification)
        return START_STICKY
    }

    private fun createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                "playback", "Playback", NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`}
        java={`import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;

public class PlaybackService extends Service {
    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        createChannel();
        Notification notification = new NotificationCompat.Builder(this, "playback")
            .setContentTitle("Playing")
            .setSmallIcon(R.drawable.ic_play)
            .build();
        startForeground(1, notification);
        return START_STICKY;
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                "playback", "Playback", NotificationManager.IMPORTANCE_LOW);
            getSystemService(NotificationManager.class).createNotificationChannel(channel);
        }
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}`}
      />

      <Callout type="warning" title="startForegroundService Timeout">
        When you call <code>startForegroundService()</code>, the system holds the app responsible
        for calling <code>startForeground()</code> within five seconds. Failure to do so results
        in a <code>ForegroundServiceDidNotStartInTimeException</code> and the service is stopped.
        Always call <code>startForeground()</code> at the beginning of
        <code> onStartCommand()</code>.
      </Callout>

      <h2>Use Cases</h2>

      <ul>
        <li>Started service: uploading logs, sending analytics, one-off synchronization</li>
        <li>Bound service: exposing an in-process API such as a playback engine to Activities</li>
        <li>Foreground service: music playback, active navigation, ongoing fitness tracking</li>
      </ul>

      <Callout type="note" title="Prefer WorkManager for Deferrable Work">
        For background work that is deferrable and must survive process death or reboot, use
        <code> WorkManager</code> rather than a raw Service. WorkManager respects battery and
        background limits automatically. Use a Service only for work that must run immediately
        and continuously while the app is active.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Always move blocking work off the main thread inside a Service</li>
        <li>Call <code>stopSelf(startId)</code> with the correct start id to avoid stopping newer work</li>
        <li>Return the correct restart policy from <code>onStartCommand()</code> for your use case</li>
        <li>Declare the correct <code>foregroundServiceType</code> on Android 10+ and 14+</li>
        <li>Unbind from a bound service in the appropriate lifecycle callback to release it</li>
        <li>Prefer WorkManager for deferrable, guaranteed background work</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Assuming a Service runs on its own thread and blocking the main thread</li>
        <li>Forgetting to call <code>startForeground()</code> after <code>startForegroundService()</code></li>
        <li>Leaking a bound service by never calling <code>unbindService()</code></li>
        <li>Using a started service for deferrable work that WorkManager should handle</li>
        <li>Returning <code>START_STICKY</code> for jobs that must not be silently restarted with a null Intent</li>
        <li>Ignoring background execution limits introduced in Android 8.0</li>
      </ul>

      <h2>Interview Questions</h2>

      <ul>
        <li>What are the three types of services and how does each differ in lifecycle?</li>
        <li>On which thread does a Service run, and what are the implications?</li>
        <li>What is the difference between <code>START_STICKY</code> and <code>START_REDELIVER_INTENT</code>?</li>
        <li>Why must a foreground service display a notification, and by when?</li>
        <li>When should you use WorkManager instead of a Service?</li>
        <li>How do multiple clients bind to and share a single bound service?</li>
      </ul>

      <QuizCard
        question="A bound service is destroyed when..."
        options={[
          'stopSelf() is called',
          'onStartCommand() returns',
          'the last bound client unbinds',
          'the device rotates'
        ]}
        correctIndex={2}
        explanation="A purely bound service exists only while at least one client is bound to it. When the last client calls unbindService(), the system calls onUnbind() and then destroys the service. (A service that was also started must additionally be stopped before it is destroyed.)"
      />

      <QuizCard
        question="Which onStartCommand() return value redelivers the last Intent if the service is killed?"
        options={['START_NOT_STICKY', 'START_STICKY', 'START_REDELIVER_INTENT', 'START_FLAG_RETRY']}
        correctIndex={2}
        explanation="START_REDELIVER_INTENT recreates the service after it is killed and redelivers the most recent Intent, ensuring the requested work is retried. START_STICKY recreates the service but delivers a null Intent, and START_NOT_STICKY does not recreate it."
      />

      <QuizCard
        question="What must happen within five seconds of calling startForegroundService()?"
        options={[
          'The service must call stopSelf()',
          'The service must call startForeground() with a notification',
          'The client must call bindService()',
          'The service must finish its work'
        ]}
        correctIndex={1}
        explanation="After startForegroundService(), the system requires the service to call startForeground() and post a notification within about five seconds. Otherwise the system throws ForegroundServiceDidNotStartInTimeException and stops the service."
      />

      <ExerciseCard
        title="Countdown Foreground Service"
        description="Build a foreground service that counts down from 60 seconds, updating a persistent notification every second, and stops itself when the countdown reaches zero. Ensure it does not block the main thread."
        difficulty="Intermediate"
        solution={`class CountdownService : Service() {
    override fun onStartCommand(i: Intent?, f: Int, id: Int): Int {
        val n = buildNotification(60)
        startForeground(1, n)
        Thread {
            for (s in 60 downTo 1) {
                Thread.sleep(1000)
                getSystemService(NotificationManager::class.java)
                    .notify(1, buildNotification(s))
            }
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf(id)
        }.start()
        return START_NOT_STICKY
    }
    override fun onBind(i: Intent?): IBinder? = null
    private fun buildNotification(sec: Int): Notification = /* build with sec */ TODO()
}`}
      />

      <ExerciseCard
        title="Bound Calculator Service"
        description="Create a bound service that exposes add and multiply methods to an Activity. The Activity should bind on start, call the methods, display the results, and unbind on stop without leaking the connection."
        difficulty="Advanced"
        solution={`class MathService : Service() {
    inner class LocalBinder : Binder() { fun service() = this@MathService }
    private val binder = LocalBinder()
    override fun onBind(i: Intent?): IBinder = binder
    fun add(a: Int, b: Int) = a + b
    fun multiply(a: Int, b: Int) = a * b
}

// Activity
private var service: MathService? = null
private val conn = object : ServiceConnection {
    override fun onServiceConnected(n: ComponentName?, b: IBinder?) {
        service = (b as MathService.LocalBinder).service()
    }
    override fun onServiceDisconnected(n: ComponentName?) { service = null }
}
override fun onStart() { super.onStart(); bindService(Intent(this, MathService::class.java), conn, BIND_AUTO_CREATE) }
override fun onStop() { super.onStop(); unbindService(conn) }`}
      />

      <h2>Summary</h2>

      <p>
        A Service is a UI-less component for background work, running on the main thread of its
        host process unless work is explicitly offloaded. Started services run until stopped and
        use the <code>onStartCommand()</code> return value to control restart behavior; bound
        services expose an interface to clients and live only while bound; foreground services
        perform user-visible work behind a mandatory notification and are exempt from most
        background limits. For deferrable, guaranteed background work, WorkManager is preferred
        over a raw Service. Correct threading, lifecycle handling, and adherence to platform
        background restrictions are essential for reliable services.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/components" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Application Components
        </Link>
        <Link to="/part1/broadcast-receivers" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Broadcast Receivers →
        </Link>
      </div>
    </div>
  )
}
