import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AlarmManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>AlarmManager</h1>

      <h2>Definition</h2>
      <p>
        <code>AlarmManager</code> is a system service that delivers intents at scheduled times, even
        when the app is not running. It wakes the device to fire a <code>PendingIntent</code> (to a
        broadcast, service, or activity). Alarms are the correct tool for exact-time events such as
        calendar reminders or medication alerts, but they are throttled by Doze to preserve battery.
      </p>

      <h2>Clock Types: RTC vs ELAPSED_REALTIME</h2>
      <p>
        Alarms use one of two clocks. <code>ELAPSED_REALTIME</code> counts milliseconds since boot
        (including sleep), accessed via <code>SystemClock.elapsedRealtime()</code>; it never fires
        when the device is powered off. <code>RTC</code> uses wall-clock time
        (<code>System.currentTimeMillis()</code>) and can fire at an absolute calendar time. Variants
        <code>_WAKEUP</code> wake the device from sleep to deliver the alarm; the non-wakeup variants
        fire only after the device next wakes.
      </p>

      <CodeBlock
        title="Scheduling alarms"
        language="kotlin"
        kotlin={`val am = context.getSystemService(AlarmManager::class.java)
val intent = Intent(context, ReminderReceiver::class.java).apply {
    action = "REMIND"
}
val pi = PendingIntent.getBroadcast(
    context, 0, intent,
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
)

// Exact at a specific wall-clock time
val trigger = System.currentTimeMillis() + 60_000
am.setExactAndAllowWhileIdle(
    AlarmManager.RTC_WAKEUP, trigger, pi
)`}
        java={`AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
Intent i = new Intent(context, ReminderReceiver.class); i.setAction("REMIND");
PendingIntent pi = PendingIntent.getBroadcast(context, 0, i,
    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,
    System.currentTimeMillis() + 60000, pi);`}
      />

      <Diagram
        title="RTC vs ELAPSED_REALTIME"
        chart={`flowchart LR
    A[AlarmManager] --> B[RTC: wall clock]
    A --> C[ELAPSED_REALTIME: since boot]
    B --> D[RTC_WAKEUP]
    B --> E[RTC]
    C --> F[ELAPSED_REALTIME_WAKEUP]
    C --> G[ELAPSED_REALTIME]`}
      />

      <h2>setExact and setWindow</h2>
      <p>
        Since Android 4.4 (API 19) all <code>set()</code> calls are inexact; the system shifts them to
        batch. For precise delivery use <code>setExact(type, triggerAtMillis, pi)</code>. On Android
        6+ Doze still defers exact alarms unless you use <code>setExactAndAllowWhileIdle</code>, which
        allows firing during Doze (with a per-app rate limit of ~1 alarm per 9 minutes for
        non-privileged apps). <code>setWindow(type, windowStart, windowLength, pi)</code> gives the
        system a window to batch the alarm within, balancing precision and battery.
      </p>

      <CodeBlock
        title="Exact vs windowed alarm"
        language="kotlin"
        kotlin={`// Exact, allowed during Doze
am.setExactAndAllowWhileIdle(
    AlarmManager.RTC_WAKEUP,
    triggerAt, pi
)

// Windowed: fire somewhere in [now, now+10min]
am.setWindow(
    AlarmManager.ELAPSED_REALTIME_WAKEUP,
    SystemClock.elapsedRealtime(),
    10 * 60 * 1000L,
    pi
)`}
        java={`am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
am.setWindow(AlarmManager.ELAPSED_REALTIME_WAKEUP,
    SystemClock.elapsedRealtime(), 600000, pi);`}
      />

      <h2>Repeating Alarms</h2>
      <p>
        <code>setRepeating(type, triggerAt, interval, pi)</code> schedules periodic delivery. On
        Android 4.4+ the interval is a minimum, not exact. On Android 12+ Google discourages
        inexact repeating alarms; use <code>setExactAndAllowWhileIdle</code> rescheduled from the
        receiver for precise repetition. <code>AlarmManager.INTERVAL_DAY</code> and
        <code>INTERVAL_HOUR</code> are convenient constants. Cancel with <code>am.cancel(pi)</code>
        using an equal <code>PendingIntent</code>.
      </p>

      <CodeBlock
        title="Daily repeating alarm"
        language="kotlin"
        kotlin={`am.setRepeating(
    AlarmManager.RTC_WAKEUP,
    triggerAt,
    AlarmManager.INTERVAL_DAY,
    pi
)

// Cancel
am.cancel(pi)`}
        java={`am.setRepeating(AlarmManager.RTC_WAKEUP, triggerAt,
    AlarmManager.INTERVAL_DAY, pi);
am.cancel(pi);`}
      />

      <h2>Doze Mode</h2>
      <p>
        When the device is stationary, screen off, and unplugged for a while, Doze defers
        network and <code>set()</code>/<code>setRepeating()</code> alarms to a periodic
        <em>maintenance window</em>. <code>setAndAllowWhileIdle</code> and
        <code>setExactAndAllowWhileIdle</code> can fire during Doze but are heavily rate-limited. For
        critical, user-facing exact alarms, declare the
        <code>SCHEDULE_EXACT_ALARM</code> permission (or use
        <code>AlarmManager.canScheduleExactAlarms()</code> + user grant on API 31+). Non-critical
        scheduling should prefer WorkManager.
      </p>

      <Diagram
        title="Doze maintenance windows"
        chart={`gantt
    title Doze schedule
    dateFormat  S
    axisFormat  %S
    section Doze
    Defer alarms : done, 0, 30
    Maintenance window : active, 30, 35
    Defer alarms : done, 35, 70
    Maintenance window : active, 70, 75`}
      />

      <Callout type="warning" title="Exact alarms require permission on API 31+">
        On Android 12+, declaring SCHEDULE_EXACT_ALARM (or USE_EXACT_ALARM for eligible apps) and
        checking canScheduleExactAlarms() is required to call setExact. Without it, setExact throws
        a SecurityException. Prefer inexact or WorkManager when precision is not user-critical.
      </Callout>

      <QuizCard
        question="Which clock does ELAPSED_REALTIME use?"
        options={['Wall-clock time', 'Time since boot including sleep', 'GPS time', 'Uptime excluding sleep']}
        correctIndex={1}
        explanation="ELAPSED_REALTIME is measured by SystemClock.elapsedRealtime(), counting milliseconds since boot including time spent asleep, so it is unaffected by user clock changes."
      />

      <QuizCard
        question="What method fires an alarm at an exact time even during Doze?"
        options={['set()', 'setRepeating()', 'setExactAndAllowWhileIdle()', 'setWindow()']}
        correctIndex={2}
        explanation="setExactAndAllowWhileIdle delivers an exact alarm during Doze (subject to a ~9-minute per-app rate limit and the SCHEDULE_EXACT_ALARM permission on API 31+). set()/setRepeating() are inexact and deferred by Doze."
      />

      <ExerciseCard
        title="Rescheduling exact reminder"
        description="Implement a BootReceiver that, on RECEIVE_BOOT_COMPLETED, reschedules a saved exact alarm using setExactAndAllowWhileIdle, and a ReminderReceiver that fires the notification and reschedules the next occurrence."
        difficulty="Advanced"
        solution={`// ReminderReceiver.onReceive:
val next = prefs.getLong("next", 0)
if (next > now) {
    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi)
}
showNotification(context, intent)

// BootReceiver.onReceive: read saved trigger and re-call setExactAndAllowWhileIdle.`}
      />

      <h2>Summary</h2>
      <p>
        AlarmManager delivers time-based intents via RTC or ELAPSED_REALTIME clocks, with
        <code>setExact</code>/<code>setExactAndAllowWhileIdle</code> for precision and
        <code>setWindow</code> for batching. Doze defers inexact alarms; exact alarms need a
        permission and respect rate limits. Use WorkManager for deferrable work.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part10/jobscheduler" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: JobScheduler
        </Link>
        <Link to="/part11/sensors" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Sensors →
        </Link>
      </div>
    </div>
  )
}
