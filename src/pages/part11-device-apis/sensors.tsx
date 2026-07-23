import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function SensorsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Sensors</h1>

      <h2>Definition</h2>
      <p>
        The Android sensor framework lets apps read data from physical sensors via the
        <code>SensorManager</code> system service. Sensors are hardware or software sources that
        produce measurements: motion (accelerometer, gyroscope), environmental (light, temperature,
        pressure, humidity), and position (magnetometer). Data is delivered to a
        <code>SensorEventListener</code> as <code>SensorEvent</code> objects on a sensor-specific
        reporting thread.
      </p>

      <h2>SensorManager and Registration</h2>
      <p>
        Obtain <code>SensorManager</code> via <code>getSystemService(SENSOR_SERVICE)</code>. Enumerate
        sensors with <code>getSensorList(Sensor.TYPE_ALL)</code> or fetch one with
        <code>getDefaultSensor(type)</code>. Register a listener with
        <code>registerListener(listener, sensor, delay)</code>. Always unregister in
        <code>onPause</code>/<code>onDestroy</code>; a registered listener keeps the sensor powered
        and drains the battery, and the system holds a reference to your listener.
      </p>

      <CodeBlock
        title="Registering an accelerometer listener"
        language="kotlin"
        kotlin={`lass MainActivity : AppCompatActivity(), SensorEventListener {
    private lateinit var sensorManager: SensorManager
    private var accelerometer: Sensor? = null

    override fun onCreate(s: Bundle?) {
        super.onCreate(s)
        sensorManager = getSystemService(SENSOR_SERVICE) as SensorManager
        accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
    }

    override fun onResume() {
        super.onResume()
        accelerometer?.let {
            sensorManager.registerListener(this, it, SensorManager.SENSOR_DELAY_UI)
        }
    }

    override fun onPause() {
        sensorManager.unregisterListener(this)
        super.onPause()
    }

    override fun onSensorChanged(event: SensorEvent) {
        val (x, y, z) = event.values
    }
    override fun onAccuracyChanged(sensor: Sensor, accuracy: Int) { }
}`}
        java={`ublic class MainActivity extends AppCompatActivity implements SensorEventListener {
    private SensorManager sm; private Sensor acc;
    protected void onResume() {
        super.onResume();
        sm.registerListener(this, acc, SensorManager.SENSOR_DELAY_UI);
    }
    protected void onPause() { sm.unregisterListener(this); super.onPause(); }
    public void onSensorChanged(SensorEvent e) { float x = e.values[0]; }
    public void onAccuracyChanged(Sensor s, int a) { }
}`}
      />

      <Diagram
        title="Sensor data path"
        chart={`lowchart LR
    A[Physical sensor] --> B[SensorManager]
    B --> C[SensorEventListener.onSensorChanged]
    C --> D[SensorEvent.values[]]
    D --> E[App logic]`}
      />

      <h2>Sensor Types</h2>
      <p>
        Motion sensors report movement: <code>TYPE_ACCELEROMETER</code> (m/s² on 3 axes including
        gravity), <code>TYPE_GYROSCOPE</code> (rad/s), <code>TYPE_LINEAR_ACCELERATION</code>
        (acceleration minus gravity). Position: <code>TYPE_MAGNETIC_FIELD</code> and
        <code>TYPE_PROXIMITY</code>. Environmental: <code>TYPE_LIGHT</code>,
        <code>TYPE_PRESSURE</code>, <code>TYPE_AMBIENT_TEMPERATURE</code>,
        <code>TYPE_RELATIVE_HUMIDITY</code>. The <code>TYPE_ROTATION_VECTOR</code> fuses
        accelerometer, gyroscope, and magnetometer to give orientation without drift.
      </p>

      <h2>Accuracy</h2>
      <p>
        <code>onAccuracyChanged</code> reports one of <code>SENSOR_STATUS_ACCURACY_LOW</code>,
        <code>_MEDIUM</code>, <code>_HIGH</code>, or <code>_UNRELIABLE</code>. Low accuracy typically
        means the sensor needs calibration (e.g., the magnetometer after magnetic interference). The
        app should ignore or prompt recalibration on <code>_UNRELIABLE</code>. Accuracy is about
        measurement confidence, distinct from the sampling rate.
      </p>

      <CodeBlock
        title="Reacting to accuracy"
        language="kotlin"
        kotlin={`verride fun onAccuracyChanged(sensor: Sensor, accuracy: Int) {
    when (accuracy) {
        SensorManager.SENSOR_STATUS_UNRELIABLE ->
            Timber.w("\${sensor.name} unreliable; request recalibration")
        SensorManager.SENSOR_STATUS_ACCURACY_HIGH ->
            Timber.d("\${sensor.name} high accuracy")
    }
}`}
        java={`ublic void onAccuracyChanged(Sensor s, int a) {
    if (a == SensorManager.SENSOR_STATUS_UNRELIABLE) { /* recalibrate */ }
}`}
      />

      <h2>Sensor Delays</h2>
      <p>
        The delay parameter sets the desired sampling period: <code>SENSOR_DELAY_FASTEST</code>
        (0 µs, as fast as possible), <code>SENSOR_DELAY_GAME</code> (~20 ms),
        <code>SENSOR_DELAY_UI</code> (~60 ms), and <code>SENSOR_DELAY_NORMAL</code> (~200 ms). These
        are hints; the actual rate depends on the sensor and hardware. Faster rates consume more
        power and CPU. Choose the slowest rate that meets the use case.
      </p>

      <Diagram
        title="Delay vs power trade-off"
        chart={`raph TD
    A[SENSOR_DELAY_FASTEST] -->|max power| B[0us]
    C[SENSOR_DELAY_GAME] -->|high| D[~20ms]
    E[SENSOR_DELAY_UI] -->|medium| F[~60ms]
    G[SENSOR_DELAY_NORMAL] -->|low| H[~200ms]`}
      />

      <Callout type="warning" title="Unregister to avoid battery drain">
        A registered SensorEventListener keeps the sensor hardware active and the reporting thread
        running, even when the Activity is in the background. Always call unregisterListener in
        onPause; failing to do so is a common source of excessive battery drain and ghost updates.
      </Callout>

      <QuizCard
        question="Which method must be called to stop receiving sensor events and save battery?"
        options={['stopListening()', 'unregisterListener()', 'disableSensor()', 'onPauseSensor()']}
        correctIndex={1}
        explanation="SensorManager.unregisterListener(listener) removes the listener, powering down the sensor. Register in onResume and unregister in onPause to avoid draining battery and receiving events in the background."
      />

      <QuizCard
        question="What does SENSOR_DELAY_NORMAL approximate?"
        options={['0 microseconds', '~20 ms', '~60 ms', '~200 ms']}
        correctIndex={3}
        explanation="SENSOR_DELAY_NORMAL targets about a 200 ms sampling period. It is the lowest-power hint; FASTEST is 0 µs (as fast as possible), GAME ~20 ms, UI ~60 ms."
      />

      <ExerciseCard
        title="Shake detector"
        description="Implement a SensorEventListener that detects a shake by comparing accelerometer magnitude to a threshold over time, ignoring samples when accuracy is UNRELIABLE. Unregister on pause."
        difficulty="Intermediate"
        solution={`verride fun onSensorChanged(e: SensorEvent) {
    if (e.sensor.type != Sensor.TYPE_ACCELEROMETER) return
    val (x, y, z) = e.values
    val mag = sqrt(x*x + y*y + z*z)
    if (mag > 14f) onShake()
}
override fun onAccuracyChanged(s: Sensor, a: Int) {
    if (a == SensorManager.SENSOR_STATUS_UNRELIABLE) return
}`}
      />

      <h2>Summary</h2>
      <p>
        The sensor framework streams measurements through SensorManager to SensorEventListener
        callbacks. Pick the slowest adequate delay, handle accuracy changes, and balance the
        reporting lifetime with registration/unregistration to manage power.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part10/alarm-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: AlarmManager
        </Link>
        <Link to="/part11/camera" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Camera →
        </Link>
      </div>
    </div>
  )
}
