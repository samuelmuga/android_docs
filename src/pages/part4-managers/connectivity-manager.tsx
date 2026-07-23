import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ConnectivityManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Connectivity Manager</h1>

      <h2>Overview</h2>
      <p>
        <strong>ConnectivityManager</strong> reports the state of network connectivity and
        monitors for changes. It provides access to <strong>Network</strong> objects, each
        representing a specific network path (Wi-Fi, cellular, VPN, or not metered). It has
        replaced the deprecated <code>ConnectivityManager.NetworkInfo</code> in modern Android
        development.
      </p>

      <h2>NetworkCapabilities</h2>
      <p>
        A <strong>NetworkCapabilities</strong> object describes a network transport. It
        encodes whether the network supports internet, has no cost (not metered), is validated
        (has working internet), and supports specific transports (TRANSPORT_WIFI, TRANSPORT_CELLULAR,
        TRANSPORT_VPN, TRANSPORT_ETHERNET).
      </p>

      <Diagram
        title="Network Capabilities Layer"
        chart={`raph TD
    CM[ConnectivityManager] --> NC[NetworkCapabilities]
    CM --> N[Network]
    N --> NC
    NC -->|TRANSPORT_WIFI| WIFI[Wi-Fi]
    NC -->|TRANSPORT_CELLULAR| CELL[Cellular]
    NC -->|TRANSPORT_VPN| VPN[VPN Tunnel]
    NC -->|NET_CAPABILITY_INTERNET| WEB[Internet Access]
    NC -->|NET_CAPABILITY_NOT_METERED| FREE[Unmetered]`}
      />

      <h2>Active Network</h2>
      <p>
        The <strong>active network</strong> is the network the system considers best for
        general-purpose internet. Use <code>getActiveNetwork()</code> to obtain it and
        <code>getNetworkCapabilities()</code> to inspect its attributes. Verify
        <code>NET_CAPABILITY_INTERNET</code> and <code>NET_CAPABILITY_VALIDATED</code> before
        assuming connectivity.
      </p>

      <CodeBlock
        title="Check Active Network"
        language="kotlin"
        code={`al cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
val activeNetwork = cm.activeNetwork ?: return
val caps = cm.getNetworkCapabilities(activeNetwork) ?: return

if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
    caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) {
    val transport = when {
        caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> "Wi-Fi"
        caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> "Cellular"
        caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN) -> "VPN"
        else -> "Unknown"
    }
    Log.d("Network", "Active transport: \$transport")
}`}
      />

      <h2>NetworkCallback</h2>
      <p>
        Register a <strong>NetworkCallback</strong> to receive real-time updates on network
        changes. Use <code>registerNetworkCallback()</code> with a <code>NetworkRequest</code>
        to filter for specific transport types. The callback delivers onAvailable, onLost,
        and onCapabilitiesChanged events.
      </p>

      <CodeBlock
        title="NetworkCallback Registration"
        language="kotlin"
        code={`al request = NetworkRequest.Builder()
    .addTransportType(NetworkCapabilities.TRANSPORT_WIFI)
    .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    .build()

val callback = object : ConnectivityManager.NetworkCallback() {
    override fun onAvailable(network: Network) {
        Log.d("Network", "Wi-Fi available")
    }

    override fun onLost(network: Network) {
        Log.d("Network", "Network lost")
    }

    override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) {
        if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) {
            Log.d("Network", "Network now has validated internet")
        }
    }
}

cm.registerNetworkCallback(request, callback)

// Unregister when done eg. in onStop()
// cm.unregisterNetworkCallback(callback)`}
      />

      <h2>VPN Considerations</h2>
      <p>
        VPN apps create a virtual network with <code>TRANSPORT_VPN</code>. When a VPN is
        active, all traffic routes through it by default. Apps can request a non-VPN route
        using <code>bindProcessToNetwork()</code> for specific use cases, but this is rarely
        recommended for general use. Use <code>hasTransport(VPN)</code> to detect VPN state.
      </p>

      <Callout type="important" title="Network Transports Are Not Mutually Exclusive">
        A single Network can satisfy multiple TRANSPORT types when VPN or proxy layers are
        active. Always check <code>hasTransport()</code> for each transport you care about,
        not just the first match.
      </Callout>

      <QuizCard
        question="Which NetworkCapabilities property indicates that the network has verified internet connectivity?"
        options={['NET_CAPABILITY_INTERNET', 'NET_CAPABILITY_NOT_ROAMING', 'NET_CAPABILITY_VALIDATED', 'NET_CAPABILITY_NOT_METERED']}
        correctIndex={2}
        explanation="NET_CAPABILITY_VALIDATED means the system has confirmed that this network can reach internet servers. NET_CAPABILITY_INTERNET alone only indicates the network declares it can carry internet traffic."
      />

      <ExerciseCard
        title="Network Logger"
        description="Register a NetworkCallback that logs all network transitions (onAvailable/onLost) with the transport type. Unregister it in onStop() to avoid leaks."
        difficulty="Beginner"
        solution={`verride fun onStart() {
    super.onStart()
    cm.registerNetworkCallback(request, networkCallback)
}

override fun onStop() {
    cm.unregisterNetworkCallback(networkCallback)
    super.onStop()
}`}
      />

      <h2>Summary</h2>
      <p>
        ConnectivityManager provides the authoritative view of network state. Use
        NetworkCapabilities to inspect transport and internet capability. Register
        NetworkCallback for real-time updates instead of polling, and always unregister
        callbacks to prevent memory leaks.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/companion-device-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Companion Device Manager
        </Link>
        <Link to="/part4/device-policy-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Device Policy Manager →
        </Link>
      </div>
    </div>
  )
}
