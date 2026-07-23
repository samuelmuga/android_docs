import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function SensorManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>SensorManager</h1>

      <h2>Definition</h2>
      <p>
        SensorManager is a system service that provides access to the device's physical sensors,
        including accelerometers, gyroscopes, magnetometers, light sensors, and step detectors.
        It is obtained from <code>context.getSystemService(Context.SENSOR_SERVICE)</code>.
      </p>

      <h2>Purpose</h2>
      <p>
        Sensors feed real-time motion and environmental data into your app. Common use cases
        include screen rotation, step counting, activity recognition, gaming, and shake detection.
        Registering a SensorEventListener enables your app to receive sampled sensor values as
        the hardware updates them.
      </p>

      <Diagram
        title="Sensor Data Flow"
        chart={`lowchart TD
    HW[Hardware Sensor] --> HAL[Sensor HAL]
    HAL --> NDK[NDK Sensor Service]
    NDK --> SM[SensorManager]
    SM --> SEL[SensorEventListener]
    
    SEL --> OS[onSensorChanged]
    SEL --> ACC[onAccuracyChanged]
    
    OS --> APP[Application Logic]
    
    style SM fill:#8b5cf6
    style SEL fill:#f59e0b
    style APP fill:#10b981`}
      />

      <h2>SensorEventListener</h2>
      <p>
        The listener receives two callbacks. <code>onSensorChanged()</code> delivers a
        <code>SensorEvent</code> containing timestamped value arrays. <code>onAccuracyChanged()</code>
        reports <code>SENSOR_STATUS_ACCURACY_LOW</code>, <code>MEDIUM</code>, or <code>HIGH</code>
        so the app can degrade gracefully when the hardware is unreliable.
      </p>

      <CodeBlock
        title="Basic Accelerometer Reader"
        language="kotlin"
        code={`al sensorManager = getSystemService(Context.SENSOR_SERVICE) as SensorManager
val accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

val listener = object : SensorEventListener {
    override fun onSensorChanged(event: SensorEvent) {
        val x = event.values[0]
        val y = event.values[1]
        val z = event.values[2]
        Log.d("Sensor", "x=\\$x y=\\$y z=\\$z")
    }

    override fun onAccuracyChanged(sensor: Sensor, accuracy: Int) {
        when (accuracy) {
            SensorManager.SENSOR_STATUS_ACCURACY_LOW ->
                Log.w("Sensor", "Low accuracy — recalibrate")
        }
    }
}

// Register with desired delay in microseconds
sensorManager.registerListener(listener, accelerometer, SensorManager.SENSOR_DELAY_GAME)`}
      />

      <h2>Sensor Delays</h2>
      <p>
        <code>registerListener()</code> accepts a sampling period in microseconds. The framework
        constants are <code>SENSOR_DELAY_FASTEST</code>, <code>SENSOR_DELAY_GAME</code>,
        <code>SENSOR_DELAY_UI</code>, and <code>SENSOR_DELAY_NORMAL</code>. Faster rates
        consume more battery and may still be throttled by the HAL.
      </p>

      <CodeBlock
        title="Sensor Delay Comparison"
        language="kotlin"
        code={`al FASTEST = SensorManager.SENSOR_DELAY_FASTEST  // ~0 ms
val UI      = SensorManager.SENSOR_DELAY_UI       // ~20 ms
val GAME    = SensorManager.SENSOR_DELAY_GAME     // ~50 ms
val NORMAL  = SensorManager.SENSOR_DELAY_NORMAL   // ~200 ms

sensorManager.registerListener(listener, accelerometer, GAME)

// Unregister when done to save battery
override fun onPause() {
    super.onPause()
    sensorManager.unregisterListener(listener)
}`}
      />

      <h2>Common Sensor TYPE Constants</h2>
      <p>
        Android exposes dozens of sensor types. <code>TYPE_ACCELEROMETER</code> measures linear
        acceleration, <code>TYPE_GYROSOPE</code> measures angular velocity, <code>TYPE_LIGHT</code>
        measures ambient lux, <code>TYPE_STEP_COUNTER</code> returns steps since reboot, and
        <code>TYPE_PROXIMITY</code> detects nearby objects.
      </p>

      <CodeBlock
        title="Querying Available Sensors"
        language="kotlin"
        code={`al sensors = sensorManager.getSensorList(Sensor.TYPE_ALL)
for (sensor in sensors) {
    Log.d("Sensor", "\${sensor.name} type=\${sensor.type} vendor=\${sensor.vendor}")
}

val stepCounter = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER)
val lightSensor = sensorManager.getDefaultSensor(Sensor.TYPE_LIGHT)`}
      />

      <Callout type="warning" title="Hardware Availability">
        Not every device includes every sensor. Always check <code>getDefaultSensor()</code> for
        null before registering. The emulator typically exposes only the accelerometer.
      </Callout>

      <QuizCard
        question="Which registerListener sampling constant is designed for games?"
        options={['SENSOR_DELAY_FASTEST', 'SENSOR_DELAY_NORMAL', 'SENSOR_DELAY_GAME', 'SENSOR_DELAY_UI']}
        correctIndex={2}
        explanation="SENSOR_DELAY_GAME targets ~50 ms and is intended for games. SENSOR_DELAY_FASTEST is only for debugging, SENSOR_DELAY_UI targets 20 ms, and SENSOR_DELAY_NORMAL targets 200 ms."
      />

      <QuizCard
        question="What does onAccuracyChanged report?"
        options={['Battery level', 'Data rate', 'Reliability level', 'Network signal strength']}
        correctIndex={2}
        explanation="SensorEventListener.onAccuracyChanged reports SENSOR_STATUS_ACCURACY_LOW, MEDIUM, or HIGH so the app can adjust algorithms or ask the user to recalibrate."
      />

      <ExerciseCard
        title="Shake Detector"
        description="Write a listener that tracks the accelerometer magnitude over three consecutive readings. If the magnitude exceeds a configurable threshold within 500 ms, trigger a 'Shake detected' log."
        difficulty="Intermediate"
        solution={`lass ShakeDetector(
    private val threshold: Float = 12.5f,
    private val windowMs: Long = 500L
) : SensorEventListener {

    private val timestamps = ArrayDeque<Long>()
    private val magnitudes = ArrayDeque<Float>()

    override fun onSensorChanged(event: SensorEvent) {
        val x = event.values[0]
        val y = event.values[1]
        val z = event.values[2]
        val magnitude = sqrt(x * x + y * y + z * z) - SensorManager.GRAVITY_EARTH

        val now = System.currentTimeMillis()
        timestamps.addLast(now)
        magnitudes.addLast(magnitude)

        while (timestamps.isNotEmpty() && now - timestamps.first() > windowMs) {
            timestamps.removeFirst()
            magnitudes.removeFirst()
        }

        if (magnitudes.size >= 3 && magnitudes.all { it > threshold }) {
            Log.d("Shake", "Shake detected!")
            timestamps.clear()
            magnitudes.clear()
        }
    }

    override fun onAccuracyChanged(sensor: Sensor, accuracy: Int) {}
}`}
      />

      <h2>Summary</h2>
      <p>
        SensorManager provides the bridge between physical hardware and application logic. Register
        listeners with an appropriate delay, always handle null sensors, and unregister in
        onPause() to preserve battery life. Consider using the newer Sensor API with Android N's
        sensor batching and direct channel features for high-frequency data.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/print-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Print Manager
        </Link>
        <Link to="/part4/shortcut-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Shortcut Manager →
        </Link>
      </div>
    </div>
  )
}
