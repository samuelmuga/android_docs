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
        AlarmManager is a system service that allows applications to schedule code to be
        run at a future point in time. When an alarm fires, the system broadcasts an
        Intent to the application. Alarms persist across device reboots when configured
        with the appropriate flag.
      </p>

      <h2>Purpose</h2>
      <p>
        AlarmManager is used for time-sensitive operations that must fire even if the
        app is not running. Examples include calendar reminders, polling for data, and
        nightly maintenance tasks. It offers exact and inexact alarms, supports wake-up
        modes, and integrates with Doze mode on newer Android versions.
      </p>

      <h2>Alarm Types</h2>

      <h3>Trigger Time Constants</h3>
      <ul>
        <li><strong>RTC_WAKEUP</strong> &mdash; Wakes the device to fire at the specified absolute wall-clock time (UTC milliseconds since epoch).</li>
        <li><strong>RTC</strong> &mdash; Does not wake the device; fires at the specified wall-clock time.</li>
        <li><strong>ELAPSED_REALTIME_WAKEUP</strong> &mdash; Wakes based on time since boot, including sleep time.</li>
        <li><strong>ELAPSED_REALTIME</strong> &mdash; Based on time since boot, does not wake the device.</li>
      </ul>

      <h3>Exact vs Inexact Alarms</h3>
      <p>
        Inexact alarms allow the system to batch multiple alarms together to save battery.
        Exact alarms fire at precisely the requested time but consume more power. Starting
        with Android 12 (API 31), apps must hold <code>SCHEDULE_EXACT_ALARM</code> to use
        exact alarms unless they are OEM or carrier apps.
      </p>

      <h2>Doze Mode Impact</h2>

      <Diagram
        title="Doze Mode and Alarm Delivery"
        chart={`tateDiagram-v2
    [*] --> Active
    Active --> Idle: Device stationary + Screen off
    Idle --> LightDoze: Maintenance window opens
    LightDoze --> DeepDoze: Extended idle
    DeepDoze --> Active: User interaction
    
    note right of Idle
      - App standby applied
      - Network access deferred
      - Alarms deferred to next window
    end note
    
    note right of DeepDoze
      - CPU suspended
      - Only whitelisted alarms allowed
      - setExactAndAllowWhileIdle still deferred
    end note`}
      />

      <Callout type="warning" title="Doze Mode Restrictions">
        In Doze mode, standard alarms are deferred to the next maintenance window.
        <code>setExactAndAllowWhileIdle()</code> bypasses Doze but is throttled: a few
        alarms per hour are allowed. Repeated <code>setAlarmClock()</code> calls are
        exempt from Doze entirely, as the system treats them as user-visible alarms.
      </Callout>

      <h2>Kotlin Example: Scheduling an Alarm</h2>

      <CodeBlock
        title="Scheduling a Wake-Up Alarm"
        language="kotlin"
        code={`mport android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent

class AlarmScheduler(private val context: Context) {
    private val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    fun scheduleExactAlarm(triggerAtMillis: Long, requestCode: Int) {
        val intent = Intent(context, AlarmReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        alarmManager.setExactAndAllowWhileIdle(
            AlarmManager.RTC_WAKEUP,
            triggerAtMillis,
            pendingIntent
        )
    }

    fun cancelAlarm(requestCode: Int) {
        val intent = Intent(context, AlarmReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        alarmManager.cancel(pendingIntent)
        pendingIntent.cancel()
    }
}`}
      />

      <h2>Kotlin Example: AlarmReceiver</h2>

      <CodeBlock
        title="BroadcastReceiver for Alarm"
        language="kotlin"
        code={`mport android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Log.d("AlarmReceiver", "Alarm received at \${System.currentTimeMillis()}")

        val notificationIntent = Intent(context, AlarmNotificationService::class.java)
        context.startForegroundService(notificationIntent)
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`mport android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

public class AlarmScheduler {
    private final AlarmManager alarmManager;
    private final Context context;

    public AlarmScheduler(Context context) {
        this.context = context;
        this.alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
    }

    public void scheduleExactAlarm(long triggerAtMillis, int requestCode) {
        Intent intent = new Intent(context, AlarmReceiver.class);
        PendingIntent pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        alarmManager.setExactAndAllowWhileIdle(
            AlarmManager.RTC_WAKEUP,
            triggerAtMillis,
            pendingIntent
        );
    }
}`}
      />

      <Callout type="tip" title="Choosing Alarm Type">
        Use <code>ELAPSED_REALTIME_WAKEUP</code> for relative timers and
        <code>RTC_WAKEUP</code> for calendar times. Inexact alarms created with
        <code>setInexactRepeating()</code> are batched with other apps and are significantly
        more battery efficient for periodic background tasks.
      </Callout>

      <QuizCard
        question="Which AlarmManager method allows an exact alarm to fire during Doze mode?"
        options={['set()', 'setExact()', 'setExactAndAllowWhileIdle()', 'setAlarmClock()']}
        correctIndex={2}
        explanation="setExactAndAllowWhileIdle() fires during Doze mode but is subject to throttling. setAlarmClock() is also exempt from Doze but requires the alarm to represent an upcoming calendar event. set() and setExact() are deferred until the device exits maintenance windows."
      />

      <ExerciseCard
        title="Daily Reminder Scheduler"
        description="Implement a scheduler that sets a repeating alarm for a daily reminder at a specific hour and minute. The alarm should survive device reboots. Include logic to reschedule the alarm if the user changes the reminder time."
        difficulty="Intermediate"
        solution={`lass DailyReminderScheduler(private val context: Context) {
    private val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    fun scheduleDaily(hourOfDay: Int, minute: Int, requestCode: Int) {
        val triggerAt = getNextTriggerTime(hourOfDay, minute)
        val intent = Intent(context, ReminderReceiver::class.java)
        val pendingIntent = PendingIntent.getBroadcast(
            context, requestCode, intent, PendingIntent.FLAG_IMMUTABLE
        )

        alarmManager.setInexactRepeating(
            AlarmManager.RTC_WAKEUP,
            triggerAt,
            AlarmManager.INTERVAL_DAY,
            pendingIntent
        )
    }

    private fun getNextTriggerTime(hourOfDay: Int, minute: Int): Long {
        val calendar = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, hourOfDay)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
        }
        if (calendar.timeInMillis <= System.currentTimeMillis()) {
            calendar.add(Calendar.DAY_OF_YEAR, 1)
        }
        return calendar.timeInMillis
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        AlarmManager schedules time-based operations via broadcast Intents. Use
        <code>RTC_WAKEUP</code> for calendar times and <code>ELAPSED_REALTIME_WAKEUP</code>
        for relative timers. On Android 6.0+, Doze mode defers standard alarms; use
        <code>setExactAndAllowWhileIdle()</code> sparingly for critical alarms.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/accessibility-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: AccessibilityManager
        </Link>
        <Link to="/part4/audio-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: AudioManager →
        </Link>
      </div>
    </div>
  )
}
