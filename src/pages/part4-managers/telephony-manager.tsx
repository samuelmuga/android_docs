import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function TelephonyManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>TelephonyManager</h1>

      <h2>Definition</h2>
      <p>
        TelephonyManager is a system service that provides access to information about the telephony
        services on the device, as well as operations such as listening for phone state changes,
        querying cell signal strength, and determining network type. It is obtained via
        Context.getSystemService(Context.TELEPHONY_SERVICE).
      </p>

      <h2>Purpose</h2>
      <p>
        TelephonyManager enables apps to adapt behavior based on radio conditions. For example,
        a VoIP app may switch to lossy audio codecs on EDGE networks, or an SMS app may choose
        to retry when signal strength is inadequate. The manager exposes phone state, SIM state,
        network type, and per-cell radio metrics.
      </p>

      <h2>Key APIs</h2>
      <ul>
        <li><strong>getPhoneCount()</strong> &mdash; Returns the number of active telephony voices.</li>
        <li><strong>getSimState(phoneId)</strong> &mdash; Returns SIM_STATE_READY, ABSENT, etc.</li>
        <li><strong>getSignalStrength()</strong> &mdash; Provides RSSI and timing advance via SignalStrength.</li>
        <li><strong>getNetworkType()</strong> &mdash; Returns NETWORK_TYPE_LTE, NR (5G), etc.</li>
        <li><strong>getAllCellInfo()</strong> &mdash; Returns a list of CellInfo objects for all registered cells.</li>
        <li><strong>getNetworkOperatorName()</strong> &mdash; Returns the carrier name.</li>
      </ul>

      <Diagram
        title="Telephony State Observation"
        chart={`lowchart TD
    APP[App Process] --> TM[TelephonyManager]
    TM --> RL[TelephonyRegistry]
    RL --> RM[RIL Daemon]
    RM --> MDMD[Modem / RIL Driver]
    MDMD --> HW[Radio Hardware]

    APP --> LS[PhoneStateListener]
    LS --> TM

    style TM fill:#8b5cf6
    style RL fill:#06b6d4`}
      />

      <h2>Listening for Signal Strength</h2>
      <p>
        PhoneStateListener delivers telephony state transitions and signal updates on a binder
        thread. For continuous signal metrics, an app registers a PhoneStateListener with
        TelephonyManager.listen(). Starting with Android O, background apps are limited in
        their ability to receive implicit broadcasts.
      </p>

      <CodeBlock
        title="Signal Strength Monitoring"
        language="kotlin"
        code={`lass SignalMonitor(private val context: Context) : PhoneStateListener() {
    private val handler = Handler(Looper.getMainLooper())

    override fun onSignalStrengthChanged(signalStrength: SignalStrength?) {
        super.onSignalStrengthChanged(signalStrength)
        signalStrength?.let {
            val level = it.level // 0-4 (none, poor, moderate, good, great)
            val rssi = it.gsmSignalStrength
            Log.d("Telephony", "RSSI: \$rssi, Level: \$level")
        }
    }

    override fun onServiceStateChanged(state: ServiceState?) {
        super.onServiceStateChanged(state)
        state?.networkTypeName?.let { name ->
            Log.d("Telephony", "Network type: \$name")
        }
    }

    fun start() {
        val tm = context.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
        tm.listen(this, PhoneStateListener.LISTEN_SIGNAL_STRENGTHS or PhoneStateListener.LISTEN_SERVICE_STATE)
    }

    fun stop() {
        val tm = context.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
        tm.listen(this, PhoneStateListener.LISTEN_NONE)
    }
}`}
      />

      <h2>SIM State and Phone Count</h2>
      <p>
        TelephonyManager.getSimState() returns one of SIM_STATE_ABSENT, SIM_STATE_PIN_REQUIRED,
        SIM_STATE_PUK_REQUIRED, SIM_STATE_NETWORK_LOCKED, SIM_STATE_READY, or SIM_STATE_LOADED.
        For dual-SIM devices, getPhoneCount() returns the number of telephony voices, and
        subscription ID is used to disambiguate streams. Apps can tune antenna behavior
        based on whether a SIM is ready or absent, avoiding unnecessary retransmissions.
      </p>

      <h2>Service State and Network Transitions</h2>
      <p>
        ServiceState contains voice and data registration status, roaming indicator, and network
        type. When Radio Access Technology changes from LTE to NR, ServiceState updates the
        network type name. The transition triggers bandwidth recalculation in network-stack-aware
        applications. Voice over NR (VoNR) and EPS fallback add further nuance to the
        registration model.
      </p>

      <h2>Carrier Privileges</h2>
      <p>
        READ_PHONE_STATE alone is insufficient for privileged operations such as dialing USSD codes
        or modifying carrier configs on Android 13+. TelephonyManager.getCarrierPrivilegeStatus()
        checks whether the calling app holds carrier privilege rules provisioned on the SIM. Only
        carrier-signed APKs or directory-signed apps can access these paths.
      </p>

      <Callout type="warning" title="Permission Model">
        READ_PHONE_STATE is a dangerous permission required for signal strength, network type,
        and SIM state queries on most Android versions. Starting with Android 10, apps targeting
        API 29 must also hold READ_PRIVILEGED_PHONE_STATE to access identifiers such as IMSI or
        MEID. Carrier privileges can further narrow access via TelephonyManager.getCarrierPrivilegeStatus().
      </Callout>

      <h2>RIL and Repository</h2>
      <p>
        The Radio Interface Layer (RIL) bridges the Android framework with the baseband processor.
        RIL.java handles solicited and unsolicited responses from the modem, threading them into
        TelephonyRegistry and Phone object state. Vendor-specific RIL implementations (e.g., RIL_RQC,
        RIL_HTC) may expose extended commands through the ICC interface.
      </p>

      <h2>Emergency Number Handling</h2>
      <p>
        TelephonyManager reports emergency numbers via getEmergencyNumberList(). Starting with
        Android 12, the framework exposes EmergencyNumber objects with numbering plan, service
        category, and source (SIM, modem, network). Apps should avoid hardcoding emergency
        numbers and instead rely on platform-provided lists that update via OTA or carrier
        provisioning.
      </p>

      <QuizCard
        question="Which method returns the current signal strength level (0-4) from TelephonyManager?"
        options={[
          'getNetworkType()',
          'SignalStrength.level',
          'getAllCellInfo()',
          'getPhoneCount()'
        ]}
        correctIndex={1}
        explanation="SignalStrength.level returns an integer from 0 to 4 representing signal quality. getNetworkType() returns the radio technology, getAllCellInfo() returns cell metadata, and getPhoneCount() returns the number of telephony slots."
      />

      <ExerciseCard
        title="Signal Level Banner"
        description="Implement an Activity that displays a foreground service showing the current LTE/NR signal level as a notification status icon. Update it via PhoneStateListener and ensure the service unbinds correctly on stop."
        difficulty="Intermediate"
        solution={`lass SignalService : Service() {
    private lateinit var tm: TelephonyManager
    private val listener = object : PhoneStateListener() {
        override fun onSignalStrengthChanged(ss: SignalStrength?) {
            super.onSignalStrengthChanged(ss)
            val level = ss?.level ?: 0
            updateNotification(level)
        }
    }

    override fun onCreate() {
        super.onCreate()
        tm = getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
        tm.listen(listener, LISTEN_SIGNAL_STRENGTHS)
    }

    override fun onDestroy() {
        super.onDestroy()
        tm.listen(listener, LISTEN_NONE)
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`}
      />

      <h2>Summary</h2>
      <p>
        TelephonyManager is the gateway to cellular radio metrics. Understanding signal strength,
        network transitions, and SIM state is essential for building resilient connectivity-aware
        apps. Always respect runtime permission constraints and prefer subscription-aware APIs on
        multi-SIM devices.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/telecom-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Telecom Manager
        </Link>
        <Link to="/part4/usb-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: USB Manager →
        </Link>
      </div>
    </div>
  )
}
