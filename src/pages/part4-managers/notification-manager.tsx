import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function NotificationManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Notification Manager</h1>

      <h2>Overview</h2>
      <p>
        The <strong>NotificationManager</strong> is the system service that displays
        notifications in the status bar, lock screen, and notification shade. On Android 8.0
        (API 26) and later, notifications must be posted to a
        <strong>NotificationChannel</strong>. Use <strong>NotificationCompat</strong> from
        AndroidX to ensure backward compatibility across API levels.
      </p>

      <h2>NotificationChannel</h2>
      <p>
        A <strong>NotificationChannel</strong> groups notifications by purpose and controls
        their behavior: importance level, sound, vibration pattern, lights, and lockscreen
        visibility. Channels must be created once before any notification is posted. Users
        can later modify channel behavior in system settings.
      </p>

      <Diagram
        title="Notification Architecture"
        chart={`graph TD
    NM[NotificationManager] -->|create| CH[NotificationChannel]
    NM -->|notify| N[NotificationCompat.Builder]
    N --> CH
    CH -->|IMPORTANCE_HIGH| UI[Status Bar / Shade]
    CH -->|IMPORTANCE_LOW| UI2[Silent Notification]
    FG[Foreground Service] -->|startForeground| NM
    NM -.->|Manage| IC[NotificationCompat]`}
      />

      <h2>Importance Levels</h2>
      <p>
        Importance levels determine interruption behavior:
        <code>IMPORTANCE_NONE</code> (no UI), <code>IMPORTANCE_MIN</code> (status bar only),
        <code>IMPORTANCE_LOW</code> (no sound), <code>IMPORTANCE_DEFAULT</code> (sound, no
        heads-up), <code>IMPORTANCE_HIGH</code> (heads-up popup), and
        <code>IMPORTANCE_MAX</code> (critical alert sound, persistent heads-up).
      </p>

      <CodeBlock
        title="Creating a NotificationChannel"
        language="kotlin"
        code={`val channelId = "messages"
val channelName = "Messages"
val importance = NotificationManager.IMPORTANCE_HIGH
val channel = NotificationChannel(channelId, channelName, importance).apply {
    description = "New message notifications"
    enableLights(true)
    lightColor = Color.BLUE
    enableVibration(true)
    vibrationPattern = longArrayOf(0, 250, 250, 250)
}

val notificationManager = getSystemService(NotificationManager::class.java)
notificationManager.createNotificationChannel(channel)`}
      />

      <h2>Posting a Notification</h2>
      <p>
        Use <code>NotificationCompat.Builder</code> to construct a notification. Set the
        channel ID, icon, title, text, and a pending intent for tap actions. Call
        <code>notify(tag, id, notification)</code> to display it. Use the same
        <code>id</code> to update the notification, or cancel with
        <code>cancel(tag, id)</code>.
      </p>

      <CodeBlock
        title="Posting a Notification"
        language="kotlin"
        code={`import androidx.core.app.NotificationCompat

val notification = NotificationCompat.Builder(this, channelId)
    .setSmallIcon(R.drawable.ic_notification)
    .setContentTitle("New Message")
    .setContentText("You have a new message from Alice")
    .setPriority(NotificationCompat.PRIORITY_HIGH)
    .setCategory(NotificationCompat.CATEGORY_MESSAGE)
    .setContentIntent(pendingIntent)
    .setAutoCancel(true)
    .build()

val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
notificationManager.notify("msg", 1, notification)`}
      />

      <h2>Foreground Services</h2>
      <p>
        Long-running tasks must run as a <strong>foreground service</strong>. The service must
        call <code>startForeground(notificationId, notification)</code> shortly after being
        started. The notification remains visible until the service calls
        <code>stopForeground()</code> or <code>stopSelf()</code>. Examples: music playback,
        GPS tracking, and active file downloads.
      </p>

      <Callout type="warning" title="Immediate startForeground Required">
        On Android 9 (API 28), the service must call startForeground() within 5 seconds
        of being started or the system kills it. Always have a ready-to-post notification
        before invoking startForeground().
      </Callout>

      <QuizCard
        question="At which API level did NotificationChannel become mandatory?"
        options={['API 21 (Lollipop)', 'API 23 (Marshmallow)', 'API 26 (Oreo)', 'API 29 (Android 10)']}
        correctIndex={2}
        explanation="NotificationChannel was introduced in API 26 (Android 8.0 Oreo). Prior to this, notifications were posted directly without channels. NotificationCompat abstracts the difference for pre-O devices."
      />

      <ExerciseCard
        title="Create a Notification"
        description="Write a function that posts a notification with IMPORTANCE_HIGH, a large icon, and a pending intent that opens a detail Activity."
        difficulty="Beginner"
        solution={`fun postNotification(context: Context) {
    val channelId = "alerts"
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (manager.getNotificationChannel(channelId) == null) {
        manager.createNotificationChannel(
            NotificationChannel(channelId, "Alerts", NotificationManager.IMPORTANCE_HIGH)
        )
    }
    val intent = Intent(context, DetailActivity::class.java)
    val pendingIntent = PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
    val notification = NotificationCompat.Builder(context, channelId)
        .setSmallIcon(R.drawable.ic_alert)
        .setContentTitle("Alert")
        .setContentText("This is a high-priority notification")
        .setContentIntent(pendingIntent)
        .setAutoCancel(true)
        .build()
    manager.notify(1001, notification)
}`}
      />

      <h2>Summary</h2>
      <p>
        NotificationManager with NotificationChannel is the modern way to deliver alerts. Use
        NotificationCompat for cross-version support, run foreground services with a persistent
        notification, and respect user-configurable channel settings.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/nfc-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: NFC Manager
        </Link>
        <Link to="/part4/package-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Package Manager →
        </Link>
      </div>
    </div>
  )
}
