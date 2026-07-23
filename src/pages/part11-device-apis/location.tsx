import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function LocationPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Location</h1>

      <h2>Definition</h2>
      <p>
        The Fused Location Provider (FLP) is part of Google Play Services'
        (<code>com.google.android.gms.location</code>). It intelligently combines GPS, Wi-Fi,
        cellular, and sensor inputs to produce a single best location estimate while minimizing power.
        On AOSP devices without Play Services, the framework <code>LocationManager</code> is the
        fallback. FLP is the recommended API for most apps.
      </p>

      <h2>FusedLocationProviderClient</h2>
      <p>
        Obtain <code>FusedLocationProviderClient</code> via
        <code>LocationServices.getFusedLocationProviderClient(context)</code>. Use
        <code>getLastLocation()</code> for the most recent known fix (may be null if none cached) and
        <code>requestLocationUpdates(request, callback, looper)</code> for a continuous stream.
        <code>removeLocationUpdates(callback)</code> stops delivery. Callbacks run on the supplied
        <code>Looper</code> (pass <code>Looper.getMainLooper()</code> for the main thread).
      </p>

      <CodeBlock
        title="Requesting location updates"
        language="kotlin"
        kotlin={`val client = LocationServices.getFusedLocationProviderClient(context)

val request = LocationRequest.Builder(Priority.PRIORITY_BALANCED_POWER_ACCURACY, 5000L)
    .setMinUpdateIntervalMillis(2000L)
    .setWaitForAccurateLocation(false)
    .build()

val callback = object : LocationCallback() {
    override fun onLocationResult(result: LocationResult) {
        val loc = result.lastLocation ?: return
        render(loc.latitude, loc.longitude)
    }
}

client.requestLocationUpdates(request, callback, Looper.getMainLooper())

// later
client.removeLocationUpdates(callback)`}
        java={`FusedLocationProviderClient client =
    LocationServices.getFusedLocationProviderClient(context);
LocationRequest req = new LocationRequest.Builder(
    Priority.PRIORITY_BALANCED_POWER_ACCURACY, 5000).build();
client.requestLocationUpdates(req, callback, Looper.getMainLooper());`}
      />

      <Diagram
        title="Fused provider data fusion"
        chart={`flowchart TD
    A[GPS] --> F[FLP]
    B[Wi-Fi] --> F
    C[Cellular] --> F
    D[Accelerometer] --> F
    F --> G[Best estimate]
    G --> H[LocationResult]`}
      />

      <h2>LocationRequest and Accuracy</h2>
      <p>
        <code>LocationRequest.Builder</code> sets the desired interval, fastest interval, and
        priority. Priorities: <code>PRIORITY_HIGH_ACCURACY</code> (uses GPS, ~meters),
        <code>PRIORITY_BALANCED_POWER_ACCURACY</code> (block/network level, ~100 m),
        <code>PRIORITY_LOW_POWER</code> (city level), and
        <code>PRIORITY_PASSIVE</code> (only receives fixes from other apps). The system may deliver
        less frequently than requested to save battery; the interval is a hint, not a contract.
      </p>

      <CodeBlock
        title="High-accuracy request"
        language="kotlin"
        kotlin={`val req = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 1000L)
    .setMinUpdateIntervalMillis(500L)
    .setMaxUpdateDelayMillis(0L)
    .build()

// One-shot last known
client.lastLocation.addOnSuccessListener { loc ->
    loc?.let { render(it) }
}`}
        java={`LocationRequest req = new LocationRequest.Builder(
    Priority.PRIORITY_HIGH_ACCURACY, 1000).build();
client.getLastLocation().addOnSuccessListener(l -> { if (l != null) render(l); });`}
      />

      <h2>Permissions</h2>
      <p>
        Runtime permissions gate location. <code>ACCESS_COARSE_LOCATION</code> allows
        network/block-level estimates; <code>ACCESS_FINE_LOCATION</code> adds GPS precision.
        On Android 10+ (API 29), <code>ACCESS_BACKGROUND_LOCATION</code> is required for updates
        while the app is in the background, and it must be requested separately and is heavily
        restricted. On Android 12+, the system can downgrade precise to approximate if the user
        chooses; check <code>Location.getAccuracy() == ACCURACY_COARSE</code>.
      </p>

      <CodeBlock
        title="Permission check"
        language="kotlin"
        kotlin={`val fine = ContextCompat.checkSelfPermission(
    context, Manifest.permission.ACCESS_FINE_LOCATION) ==
    PackageManager.PERMISSION_GRANTED
val coarse = ContextCompat.checkSelfPermission(
    context, Manifest.permission.ACCESS_COARSE_LOCATION) ==
    PackageManager.PERMISSION_GRANTED

if (fine || coarse) client.requestLocationUpdates(request, callback, looper)
else requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION), 1)`}
        java={`int c = ContextCompat.checkSelfPermission(context,
    Manifest.permission.ACCESS_FINE_LOCATION);
if (c == PackageManager.PERMISSION_GRANTED) { /* start */ }`}
      />

      <h2>Location Settings</h2>
      <p>
        The device's system settings may disable location or restrict it below what your request
        needs. Use <code>SettingsClient.checkLocationSettings(LocationSettingsRequest)</code> to
        verify; if <code>LocationSettingsStates</code> is unsatisfied, prompt the user with the
        resolution <code>ResolvableApiException.startResolutionForResult</code> to enable the
        required mode. This avoids silent failures when GPS is off.
      </p>

      <CodeBlock
        title="Checking and resolving settings"
        language="kotlin"
        kotlin={`val settingsReq = LocationSettingsRequest.Builder()
    .addLocationRequest(request)
    .setAlwaysShow(true)
    .build()

LocationServices.getSettingsClient(context)
    .checkLocationSettings(settingsReq)
    .addOnSuccessListener { /* ready */ }
    .addOnFailureListener { e ->
        if (e is ResolvableApiException) e.startResolutionForResult(this, 2)
    }`}
        java={`LocationServices.getSettingsClient(context)
    .checkLocationSettings(settingsReq)
    .addOnFailureListener(e -> { /* resolve */ });`}
      />

      <Diagram
        title="Permission and settings gating"
        chart={`flowchart TD
    A[Request updates] --> B{Runtime permission?}
    B -->|no| C[Request permission]
    B -->|yes| D{Settings satisfied?}
    D -->|no| E[Resolve settings]
    D -->|yes| F[onLocationResult stream]
    E --> F`}
      />

      <Callout type="warning" title="Background location is restricted">
        On API 29+ you must declare ACCESS_BACKGROUND_LOCATION and request it separately from
        foreground permissions. Google Play limits background location use to core functionality.
        For foreground-only tracking, ACCESS_FINE_LOCATION during a foreground service suffices.
      </Callout>

      <QuizCard
        question="Which priority uses GPS for the most precise fix?"
        options={['PRIORITY_LOW_POWER', 'PRIORITY_BALANCED_POWER_ACCURACY', 'PRIORITY_HIGH_ACCURACY', 'PRIORITY_PASSIVE']}
        correctIndex={2}
        explanation="PRIORITY_HIGH_ACCURACY engages GPS for meter-level precision at higher power cost. BALANCED uses Wi-Fi/cell (~100 m); LOW_POWER is city-level; PASSIVE only receives other apps' fixes."
      />

      <QuizCard
        question="On Android 10+, which permission is needed for location updates while the app is in the background?"
        options={['ACCESS_FINE_LOCATION', 'ACCESS_BACKGROUND_LOCATION', 'ACCESS_COARSE_LOCATION', 'INTERNET']}
        correctIndex={1}
        explanation="API 29 introduced ACCESS_BACKGROUND_LOCATION, which must be requested separately and is needed when receiving location while not in the foreground. It is heavily restricted by the platform and Play Store."
      />

      <ExerciseCard
        title="Settings-aware tracker"
        description="Implement a function that checks ACCESS_FINE_LOCATION, then verifies location settings via SettingsClient, resolves any failure, and only then starts requestLocationUpdates with a balanced request. Stop updates on stop()."
        difficulty="Intermediate"
        solution={`fun start(context: Context) {
    if (!hasFine(context)) requestPermissions(...)
    val req = LocationRequest.Builder(Priority.PRIORITY_BALANCED_POWER_ACCURACY, 5000).build()
    val sreq = LocationSettingsRequest.Builder().addLocationRequest(req).build()
    LocationServices.getSettingsClient(context).checkLocationSettings(sreq)
        .addOnSuccessListener { client.requestLocationUpdates(req, cb, Looper.getMainLooper()) }
        .addOnFailureListener { if (it is ResolvableApiException) it.startResolutionForResult(...) }
}`}
      />

      <h2>Summary</h2>
      <p>
        The Fused Location Provider fuses multiple signals into a power-efficient estimate. Build a
        <code>LocationRequest</code> with an accuracy priority, gate on runtime permissions and
        system settings, and manage update lifecycle with request/remove calls. Background use needs
        the separate background permission.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part11/camera" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Camera
        </Link>
        <Link to="/part11/bluetooth" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Bluetooth →
        </Link>
      </div>
    </div>
  )
}
