import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function LocationManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>LocationManager</h1>

      <h2>Definition</h2>
      <p>
        LocationManager is a system service that provides access to the device's location
        providers. It allows applications to obtain periodic updates of the device's
        geographical location and to register intent listeners for proximity-based alerts.
      </p>

      <h2>Purpose</h2>
      <p>
        The purpose of LocationManager is to abstract the underlying location hardware
        — GPS chips, Wi-Fi positioning, and cell-tower triangulation — behind a unified
        API. Applications request updates from named providers and receive location fixes
        through a <code>LocationListener</code> or <code>LocationCallback</code>.
      </p>

      <h2>Location Providers</h2>

      <ul>
        <li><code>LocationManager.GPS_PROVIDER</code> — satellite-based, highest accuracy, outdoors only</li>
        <li><code>LocationManager.NETWORK_PROVIDER</code> — Wi-Fi and cell towers, lower accuracy, works indoors</li>
        <li><code>LocationManager.PASSIVE_PROVIDER</code> — returns locations from other apps without requesting its own fixes</li>
        <li><code>FusedLocationProviderClient</code> — the modern replacement that fuses all sources automatically (recommended)</li>
      </ul>

      <Diagram
        title="Location Provider Fusion"
        chart={`flowchart TD
    A[FusedLocationProviderClient] --> B[FusedLocationProvider]
    B -->|fuse| C[GPS Hardware]
    B -->|fuse| D[Wi-Fi Scans]
    B -->|fuse| E[Cell Tower]
    B -->|fuse| F[Sensors / Barometer]
    B -->|power optimizations| G[Battery Saver / Doze]
    G -->|throttle| C
    G -->|throttle| D
    B -->|callback| App[Client App]
    
    style A fill:#06b6d4
    style B fill:#10b981
    style G fill:#f59e0b`}
      />

      <h2>Kotlin Example: requestLocationUpdates</h2>

      <CodeBlock
        title="Requesting Location Updates"
        language="kotlin"
        code={`import android.Manifest
import android.content.Context
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Bundle
import androidx.core.content.ContextCompat

class LocationHelper(private val context: Context) {
    private lateinit var locationManager: LocationManager
    private val minTimeMs = 1000L
    private val minDistanceM = 10f

    fun startGpsUpdates(onLocation: (Location) -> Unit) {
        locationManager = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        val provider = LocationManager.GPS_PROVIDER

        if (ContextCompat.checkSelfPermission(
                context, Manifest.permission.ACCESS_FINE_LOCATION
            ) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            return
        }

        locationManager.requestLocationUpdates(
            provider,
            minTimeMs,
            minDistanceM,
            locationListener
        )
    }

    private val locationListener = object : LocationListener {
        override fun onLocationChanged(location: Location) {
            val lat = location.latitude
            val lng = location.longitude
        }
        override fun onProviderEnabled(provider: String) {}
        override fun onProviderDisabled(provider: String) {}
        override fun onStatusChanged(provider: String, status: Int, extras: Bundle) {}
    }
}`}
      />

      <h2>FusedLocationProviderClient</h2>

      <p>
        The Fused Location Provider is the recommended API. It automatically selects the
        best provider based on accuracy, power consumption, and data freshness. It is
        part of Google Play Services and is accessed via <code>LocationServices.getFusedLocationProviderClient()</code>.
      </p>

      <CodeBlock
        title="Fused Location with Callback"
        language="kotlin"
        code={`import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import androidx.core.content.ContextCompat

class FusedLocationHelper(private val activity: AppCompatActivity) {
    private val fusedClient = LocationServices.getFusedLocationProviderClient(activity)
    private val locationCallback = object : LocationCallback() {
        override fun onLocationResult(result: LocationResult) {
            result.locations.forEach { location ->
                val lat = location.latitude
                val lng = location.longitude
            }
        }
    }

    fun startUpdates() {
        val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 5000)
            .setMinUpdateIntervalMillis(2000)
            .setMinUpdateDistanceMeters(10f)
            .build()

        fusedClient.requestLocationUpdates(request, locationCallback, activity.mainLooper)
    }

    fun stopUpdates() {
        fusedClient.removeLocationUpdates(locationCallback)
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`import android.location.LocationManager;
import android.location.LocationListener;
import android.location.Location;
import android.content.Context;
import android.Manifest;
import androidx.core.content.ContextCompat;

public class LegacyLocationHelper {
    private final Context context;
    private LocationManager locationManager;

    public LegacyLocationHelper(Context context) {
        this.context = context;
    }

    public void startUpdates(LocationListener listener) {
        locationManager = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
        if (ContextCompat.checkSelfPermission(context,
                Manifest.permission.ACCESS_FINE_LOCATION)
                != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        locationManager.requestLocationUpdates(
            LocationManager.GPS_PROVIDER,
            1000,
            10,
            listener
        );
    }
}`}
      />

      <Callout type="warning" title="Foreground Location on Android 10+">
        If your app accesses location while in the background, you must declare a
        foreground service with <code>ACCESS_FINE_LOCATION</code> and present an ongoing
        notification to the user. Background location access requires special permission
        declarations and Play Store policy approval.
      </Callout>

      <h2>Permissions</h2>

      <ul>
        <li><code>ACCESS_COARSE_LOCATION</code> — network-based location, approximate (~1–3 km)</li>
        <li><code>ACCESS_FINE_LOCATION</code> — GPS and network, precise (~10–20 m)</li>
        <li><code>ACCESS_BACKGROUND_LOCATION</code> — required only for location while the app is not in the foreground</li>
      </ul>

      <CodeBlock
        title="Manifest Permissions"
        language="xml"
        code={`&lt;uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" /&gt;
&lt;uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" /&gt;
&lt;uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" /&gt;`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Prefer <code>FusedLocationProviderClient</code> over the legacy framework <code>LocationManager</code></li>
        <li>Request location only when needed and stop updates as soon as possible</li>
        <li>Use the coarsest accuracy level that satisfies your use case to save battery</li>
        <li>Handle provider disabled events gracefully and guide the user to enable it</li>
        <li>Register for <code>PASSIVE_PROVIDER</code> only when you need to observe other apps' locations</li>
        <li>Always check runtime permissions before requesting location updates</li>
      </ul>

      <QuizCard
        question="Which provider offers the highest accuracy using satellite signals?"
        options={['LocationManager.NETWORK_PROVIDER', 'LocationManager.PASSIVE_PROVIDER', 'LocationManager.GPS_PROVIDER', 'FusedLocationProviderClient']}
        correctIndex={2}
        explanation="GPS_PROVIDER uses satellite signals and provides the highest accuracy (typically under 20 meters), but requires clear sky and consumes more power."
      />

      <QuizCard
        question="Which FusedLocationProvider priority balances accuracy and power for fitness tracking?"
        options={['PRIORITY_NO_POWER', 'PRIORITY_BALANCED_POWER_ACCURACY', 'PRIORITY_HIGH_ACCURACY', 'PRIORITY_LOW_POWER']}
        correctIndex={1}
        explanation="PRIORITY_BALANCED_POWER_ACCURACY is suitable for fitness tracking. It requests city-block-level accuracy (~100-200m) using low power, avoiding the higher power draw of GPS."
      />

      <ExerciseCard
        title="Location-authorized Map"
        description="Implement a map-like Activity that requests foreground location permission, retrieves the last known location via FusedLocationProviderClient, and displays the coordinates. Handle the denied case by showing a rationale."
        difficulty="Intermediate"
        solution={`class MapActivity : AppCompatActivity() {
    private lateinit var fusedClient: FusedLocationProviderClient
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        fusedClient = LocationServices.getFusedLocationProviderClient(this)
    }
    
    fun loadLocation() {
        if (ContextCompat.checkSelfPermission(this,
                Manifest.permission.ACCESS_FINE_LOCATION) !=
                PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this,
                arrayOf(Manifest.permission.ACCESS_FINE_LOCATION), 42)
            return
        }
        fusedClient.lastLocation.addOnSuccessListener { loc ->
            val lat = loc.latitude
            val lng = loc.longitude
        }
    }
}`}
      />

      <h2>Summary</h2>

      <p>
        LocationManager and FusedLocationProviderClient reveal the device's position
        through named providers and fused callbacks. Request updates sparingly, always
        check runtime permissions, use the coarsest accuracy you need, and respect
        foreground-location requirements on Android 10+.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/keyguard-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Keyguard Manager
        </Link>
        <Link to="/part4/media-session-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Media Session Manager →
        </Link>
      </div>
    </div>
  )
}
