import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function WifiManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Wi-Fi Manager</h1>

      <h2>Definition</h2>
      <p>
        WifiManager is the system service that provides management of Wi-Fi connectivity. It
        enables apps to scan for access points, enable or disable Wi-Fi, request network
        suggestions, and query the current network configuration. Apps obtain it from
        Context.getSystemService(Context.WIFI_SERVICE).
      </p>

      <h2>Purpose</h2>
      <p>
        While ConnectivityManager is the preferred API for network requests and binding, WifiManager
        remains the authoritative interface for Wi-Fi-specific operations: enabling/disabling the
        adapter, initiating scans, retrieving scan results, and managing legacy callback
        configurations. It also exposes device-to-device hotspot support via WifiP2pManager.
      </p>

      <Diagram
        title="Wi-Fi Connection Flow"
        chart={`lowchart TD
    APP[Application] --> WM[WifiManager]
    WM --> WFC[Wi-Fi Framework]
    WFC --> WSM[wpa_supplicant]
    WSM --> DRV[Driver / Firmware]
    DRV --> HW[Radio]

    APP --> SCAN[requestScan]
    WM --> SCAN
    SCAN --> SR[Scan Results]
    SR --> APP

    APP --> SUG[Suggestion API]
    WM --> SUG
    SUG --> NMS[Network Suggestion Store]

    style WM fill:#8b5cf6
    style WSM fill:#06b6d4
    style SR fill:#10b981`}
      />

      <h2>Enabling Wi-Fi and Scanning</h2>
      <p>
        WifiManager.isWifiEnabled reports the current adapter state. Apps with CHANGE_WIFI_STATE
        can toggle it via setWifiEnabled(). Scans are throttled by the system: foreground apps
        may issue scans on demand, while background apps receive bounded scan opportunities via
        the batching window. Results arrive as a list of ScanResult objects containing SSID,
        BSSID, capability flags, and frequency.
      </p>

      <CodeBlock
        title="Wi-Fi Scan and State"
        language="kotlin"
        code={`lass WifiScanner(private val context: Context) {
    private lateinit var wifiManager: WifiManager
    private val scanResults = mutableListOf<ScanResult>()

    fun init() {
        wifiManager = context.getSystemService(Context.WIFI_SERVICE) as WifiManager
    }

    fun isWifiEnabled(): Boolean = wifiManager.isWifiEnabled

    fun enableWifi(enable: Boolean) {
        val permission = if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q)
            Manifest.permission.CHANGE_WIFI_STATE
        else null

        if (enable) {
            wifiManager.isWifiEnabled = true
        }
    }

    fun startScan(): List<ScanResult> {
        val success = wifiManager.startScan()
        if (!success) {
            Log.w("WiFi", "Scan request throttled or failed")
        }
        scanResults.clear()
        scanResults.addAll(wifiManager.scanResults)
        return scanResults
    }

    fun getBestNetwork(): ScanResult? {
        return scanResults.maxByOrNull { it.level }
    }
}`}
      />

      <h2>Suggestion API</h2>
      <p>
        Starting in Android Q, apps cannot programmatically create WifiConfiguration objects for
        enterprise or personal networks. Instead, they use the Suggestion API to surface
        NetworkSuggestion objects to the system. The OS matches suggestions against scanned
        networks and presents them to the user. Once accepted, the suggestion becomes a
        passpoint or normal network the OS connects to. This model preserves user control over
        Wi-Fi association.
      </p>

      <h2>Enterprise and Passpoint</h2>
      <p>
        WifiConfiguration supports EAP methods including PEAP, TLS, and TTLS for enterprise
        networks. Although WifiNetworkSuggestion cannot programmatically add enterprise
        configurations, the Recommendation API can modify existing trusted networks. Passpoint
        (Hotspot 2.0) credentials are managed via NetworkSuggestion with passpoint configs,
        allowing carriers to provision trusted networks out-of-band without user interaction.
      </p>

      <h2>Network Scoring and Link Properties</h2>
      <p>
        The framework computes a network score based on signal strength, frequency band,
        and historical user selection. WifiInfo.getLinkSpeed() and getRssi() provide instant
        diagnostics. For debugging, WifiManager.getConnectionInfo() returns BSSID, SSID,
        IP address, and MAC. Apps may call WifiManager.addNetworkSuggestions() in bulk to
        provide ranked options for the system scorer.
      </p>

      <Callout type="warning" title="Runtime Permissions">
        NEARBY_WIFI_DEVICES is required on Android 13+ for scanning and suggestion APIs.
        ACCESS_FINE_LOCATION is required for apps that retrieve results from BSSIDs or SSIDs.
        Declare these permissions in the manifest and request them at runtime before invoking
        startScan() or getScanResults().
      </Callout>

      <CodeBlock
        title="Wi-Fi Suggestion Registration"
        language="kotlin"
        code={`al suggestion = NetworkSuggestion.Builder()
    .setSsid("OfficeWiFi")
    .setWpa2Passphrase("securepassword")
    .build()

val suggestions = listOf(suggestion)
try {
    val status = wifiManager.addNetworkSuggestions(suggestions)
    Log.d("WiFi", "Suggestion status: \$status")
} catch (e: SecurityException) {
    Log.e("WiFi", "Missing nearby permission", e)
}`}
      />

      <QuizCard
        question="Which API is used to suggest Wi-Fi networks to the OS starting with Android Q?"
        options={[
          'addNetwork() on WifiConfiguration',
          'NetworkSuggestion',
          'NetworkRequest',
          'WifiInfo'
        ]}
        correctIndex={1}
        explanation="NetworkSuggestion is the proper mechanism on Android Q and above. WifiConfiguration.addNetwork() is deprecated for most apps. NetworkRequest is used with ConnectivityManager, and WifiInfo is read-only."
      />

      <ExerciseCard
        title="Network Tier Ranker"
        description="Scan for available networks, sort them by RSSI and frequency band (5 GHz preferred), and display a ranked list in a RecyclerView. Include SSID, security type, and signal strength percentage."
        difficulty="Intermediate"
        solution={`lass NetworkRanker(private val results: List<ScanResult>) {
    fun rankedList(): List<RankedNetwork> {
        return results.map { r ->
            val freq = r.frequency
            val bandBonus = if (freq >= 5000) 20 else 0
            val signal = WifiManager.calculateSignalLevel(r.level, 5) + bandBonus
            RankedNetwork(r.SSID, r.BSSID, signal, r.capabilities)
        }.sortedByDescending { it.score }
    }
}

data class RankedNetwork(
    val ssid: String,
    val bssid: String,
    val score: Int,
    val caps: String
)`}
      />

      <h2>Summary</h2>
      <p>
        WifiManager remains the cornerstone of Wi-Fi-specific interactions. Use it for adapter
        control, scans, and legacy network configurations, but delegate general transport decisions
        to ConnectivityManager and NetworkRequest. Prefer Suggestion API over direct network
        manipulation to align with modern user-consent models.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/wallpaper-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Wallpaper Manager
        </Link>
        <Link to="/part4/window-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Window Manager →
        </Link>
      </div>
    </div>
  )
}
