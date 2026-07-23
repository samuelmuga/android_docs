import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function BatteryManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Battery Manager</h1>

      <h2>Definition</h2>
      <p>
        BatteryManager is a system service that provides access to battery-related hardware
        information. The primary consumer interface is the ACTION_BATTERY_CHANGED sticky intent,
        which carries live battery status, level, health, temperature, and charging state. Apps
        obtain BatteryManager via Context.getSystemService(Context.BATTERY_SERVICE).
      </p>

      <h2>Purpose</h2>
      <p>
        Battery state influences scheduling, network usage, and UI decisions. Power-hungry apps
        use BatteryManager to throttle background work, defer animations, and warn users before
        critical operations. Unlike many other managers, ACTION_BATTERY_CHANGED is sticky, meaning
        receivers can query the latest status without registering a persistent listener.
      </p>

      <Diagram
        title="Battery Broadcast Pipeline"
        chart={`lowchart TD
    KERNEL[Power Supply Driver] --> FS[Power Supply Subsystem]
    FS --> BS[BatteryService]
    BS --> AB[BatteryBroadcaster]
    AB --> INT[Intent BatteryManager.ACTION_BATTERY_CHANGED]
    INT --> APP[Application]

    style BS fill:#8b5cf6
    style INT fill:#06b6d4`}
      />

      <h2>Querying Battery Attributes</h2>
      <p>
        The ACTION_BATTERY_CHANGED intent carries extras such as EXTRA_LEVEL (0-integer scale),
        EXTRA_SCALE (usually 100), EXTRA_TEMPERATURE (in tenths of a degree Celsius),
        EXTRA_VOLTAGE (millivolts), and EXTRA_HEALTH. HEALTH_COLD, HEALTH_DEAD, and
        HEALTH_OVER_VOLTAGE are unusual states that apps may need to surface to users.
        isCharging is derived from EXTRA_PLUGGED not equaling BATTERY_PLUGGED_NONE.
      </p>

      <CodeBlock
        title="Battery Status Query"
        language="kotlin"
        code={`lass BatteryMonitor(private val context: Context) {
    fun getStatus(): BatterySnapshot {
        val intent = context.registerReceiver(
            null,
            IntentFilter(Intent.ACTION_BATTERY_CHANGED)
        ) ?: return BatterySnapshot.unknown()

        val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
        val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
        val health = intent.getIntExtra(BatteryManager.EXTRA_HEALTH, BatteryManager.BATTERY_HEALTH_UNKNOWN)
        val plugged = intent.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0)
        val temperature = intent.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0
        val voltage = intent.getIntExtra(BatteryManager.EXTRA_VOLTAGE, 0)

        val percentage = if (scale > 0) (level * 100) / scale else 0
        val charging = plugged != 0

        return BatterySnapshot(percentage, charging, health, temperature, voltage)
    }
}

data class BatterySnapshot(
    val levelPercent: Int,
    val isCharging: Boolean,
    val health: Int,
    val temperatureCelsius: Double,
    val voltageMv: Int
)`}
      />

      <h2>Battery Health and Temperature</h2>
      <p>
        Temperature above 45 C triggers thermal throttling in many devices. Apps that perform
        sustained CPU work (camera preview, ML inference) should watch temperature and reduce
        load. HEALTH_OVER_HEAT, HEALTH_OVER_VOLTAGE, and HEALTH_FAILURE indicate hardware
        conditions that will degrade battery life and may cause unexpected shutdowns.
        isCharging without level increase could indicate a bad cable or a battery protection mode.
      </p>

      <h2>Battery Manager Properties</h2>
      <p>
        BatteryManager exposes battery properties via getIntProperty() and getLongProperty().
        BATTERY_PROPERTY_CAPACITY returns the current battery capacity in percentage as an
        integer. BATTERY_PROPERTY_CHARGE_COUNTER returns the remaining battery capacity in
        microampere-hours. BATTERY_PROPERTY_CURRENT_NOW returns instantaneous battery current
        in microamperes. These properties provide higher fidelity than intent extras, which
        may be broadcast at lower frequency.
      </p>

      <CodeBlock
        title="Battery Manager Properties"
        language="kotlin"
        code={`lass BatteryPropertyReader(private val context: Context) {
    private val batteryManager = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager

    fun readProperties(): Map<String, Int> {
        val capacity = batteryManager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        val chargeCounter = batteryManager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CHARGE_COUNTER)
        val currentNow = batteryManager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW)
        val energyCounter = batteryManager.getLongProperty(BatteryManager.BATTERY_PROPERTY_ENERGY_COUNTER)

        return mapOf(
            "capacity" to capacity,
            "chargeCounter" to chargeCounter,
            "currentNow" to currentNow,
            "energyCounter" to energyCounter.toInt()
        )
    }
}`}
      />

      <h2>Energy Estimation with BatteryStats</h2>
      <p>
        For historical power estimation, apps or OEM tools inspect BatteryStats via
        UsageStatsManager. The system aggregates UID-level power draw across WiFi, CPU,
        GPS, and sensor WakeLocks. Third-party analytics should not rely on BatteryStats
        directly; instead, they should use JobScheduler with setRequiresDeviceIdle() and
        setRequiresCharging() constraints to align work with low-power windows.
      </p>

      <Callout type="note" title="Sticky Intent Behavior">
        ACTION_BATTERY_CHANGED is sticky, so registerReceiver(null, filter) returns the most
        recent battery intent without binding a long-lived receiver. This is more efficient and
        avoids background execution limits on Android O and above.
      </Callout>

      <QuizCard
        question="Which extra provides the battery temperature in tenths of a degree Celsius?"
        options={[
          'EXTRA_VOLTAGE',
          'EXTRA_LEVEL',
          'EXTRA_TEMPERATURE',
          'EXTRA_SCALE'
        ]}
        correctIndex={2}
        explanation="EXTRA_TEMPERATURE reports the battery temperature in tenths of a degree Celsius (divide by 10). EXTRA_VOLTAGE is in millivolts, EXTRA_LEVEL is the raw charge level, and EXTRA_SCALE is the maximum level value."
      />

      <ExerciseCard
        title="Thermal-Aware Logger"
        description="Implement a Service that logs battery percentage, charging state, and temperature every minute. If temperature exceeds 42 C, reduce log frequency to once every five minutes. Stop logging when the screen turns off or onDestroy()."
        difficulty="Intermediate"
        solution={`lass BatteryLogger : Service() {
    private val handler = Handler(Looper.getMainLooper())
    private val monitor = BatteryMonitor(this)
    private val normalInterval = 60_000L
    private val throttleInterval = 300_000L

    private val runnable = object : Runnable {
        override fun run() {
            val snap = monitor.getStatus()
            Log.i("Battery", "Level: \${snap.levelPercent}%, Temp: \${snap.temperatureCelsius}C, Charging: \${snap.isCharging}")
            val interval = if (snap.temperatureCelsius > 42.0) throttleInterval else normalInterval
            handler.postDelayed(this, interval)
        }
    }

    override fun onCreate() {
        super.onCreate()
        runnable.run()
    }

    override fun onDestroy() {
        super.onDestroy()
        handler.removeCallbacks(runnable)
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`}
      />

      <h2>Summary</h2>
      <p>
        BatteryManager delivers telemetry that powers adaptive behavior and user transparency.
        Use ACTION_BATTERY_CHANGED for current snapshot data, and cross-reference level, health,
        and temperature before asserting device state. Combine this with JobScheduler or
        WorkManager constraints to defer non-critical work when power conditions are unfavorable.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/audio-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Audio Manager
        </Link>
        <Link to="/part4/biometric-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Biometric Manager →
        </Link>
      </div>
    </div>
  )
}
