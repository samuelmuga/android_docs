import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function SubscriptionManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>SubscriptionManager</h1>

      <h2>Definition</h2>
      <p>
        SubscriptionManager is the telephony system service that provides access to SIM subscription
        information, including carrier names, subscription IDs, SIM states, and phone number details.
        It is obtained via <code>context.getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE)</code>.
      </p>

      <h2>Purpose</h2>
      <p>
        Multi-SIM devices expose more than one subscription. SubscriptionManager lets your app
        discover which SIM slots are active, retrieve carrier attributes, and determine whether
        the app holds carrier privileges needed to read protected fields such as the phone number.
      </p>

      <Diagram
        title="SubscriptionManager Data Flow"
        chart={`lowchart TD
    SIM[SIM Card] --> RIL[Radio Interface Layer]
    RIL --> TS[Telephony Service]
    TS --> SM[SubscriptionManager]
    
    SM --> SIL[getActiveSubscriptionInfoList]
    SM --> GS[getSimState]
    SM --> CP[hasCarrierPrivileges]
    
    SIL --> SI[SubscriptionInfo]
    SI --> CN[Carrier Name]
    SI --> ICC[ICCID]
    SI --> SUB[SubscriptionId]
    
    style SM fill:#8b5cf6
    style SI fill:#06b6d4
    style CP fill:#f59e0b`}
      />

      <h2>SubscriptionInfo Fields</h2>
      <p>
        <code>SubscriptionInfo</code> is the data class returned by active subscriptions.
        Key fields include <code>carrierName</code>, <code>iccId</code>, <code>simSlotIndex</code>,
        <code>subscriptionId</code>, <code>countryIso</code>, and <code>displayName</code>.
        The <code>subscriptionId</code> uniquely identifies the subscription and is used
        across TelephonyManager methods.
      </p>

      <CodeBlock
        title="Reading SubscriptionInfo"
        language="kotlin"
        code={`al sm = getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as SubscriptionManager
val activeSubs = sm.activeSubscriptionInfoList

activeSubs?.forEach { info ->
    val carrier = info.carrierName?.toString() ?: "Unknown"
    val iccid = info.iccId ?: "N/A"
    val slot = info.simSlotIndex
    val subId = info.subscriptionId
    val iso = info.countryIso

    Log.d("SubMgr", "carrier=\$carrier slot=\$slot subId=\$subId iso=\$iso iccid=\$iccid")
}`}
      />

      <h2>getActiveSubscriptionInfoList</h2>
      <p>
        <code>getActiveSubscriptionInfoList()</code> returns every active subscription present
        on the device. Each element is a <code>SubscriptionInfo</code> containing the ICCID,
        carrier name, subscription ID, and SIM slot index. Dereference the list safely because
        it can be null on Wi-Fi-only tablets.
      </p>

      <CodeBlock
        title="Checking Subscription Count"
        language="kotlin"
        code={`al sm = getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as SubscriptionManager
val count = sm.activeSubscriptionInfoCount
val defaultSubId = sm.defaultSubscriptionId

if (count == 0) {
    Log.w("SubMgr", "No active subscriptions found")
}`}
      />

      <h2>SIM State</h2>
      <p>
        The SIM state describes the readiness of each physical slot. States include
        <code>SIM_STATE_READY</code>, <code>SIM_STATE_ABSENT</code>, <code>SIM_STATE_PIN_REQUIRED</code>,
        and <code>SIM_STATE_NETWORK_LOCKED</code>. Use the state to avoid assuming telephony
        features are available when no SIM is inserted.
      </p>

      <CodeBlock
        title="Checking SIM State"
        language="kotlin"
        code={`al telephonyManager = getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager

val simState = when (telephonyManager.simState) {
    TelephonyManager.SIM_STATE_READY -> "Ready"
    TelephonyManager.SIM_STATE_ABSENT -> "Absent"
    TelephonyManager.SIM_STATE_PIN_REQUIRED -> "PIN Required"
    TelephonyManager.SIM_STATE_NETWORK_LOCKED -> "Network Locked"
    else -> "Unknown"
}

Log.d("SubMgr", "SIM state: \$simState")`}
      />

      <h2>Carrier Privileges</h2>
      <p>
        Some fields in <code>SubscriptionInfo</code> are protected. A carrier-privileged app can
        read the phone number, service group, and other sensitive telephony fields. Call
        <code>hasCarrierPrivileges()</code> on the TelephonyManager to verify access before reading
        protected properties.
      </p>

      <CodeBlock
        title="Verifying Carrier Privileges"
        language="kotlin"
        code={`al tm = getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
val hasPrivileges = tm.hasCarrierPrivileges

if (hasPrivileges) {
    val phoneNumber = tm.line1Number
    Log.d("SubMgr", "Phone: \$phoneNumber")
} else {
    Log.w("SubMgr", "Carrier privileges required")
}`}
      />

      <Callout type="warning" title="READ_PHONE_STATE Permissions">
        Querying active subscriptions requires <code>READ_PHONE_STATE</code>. On Android 13
        and above, also declare <code>READ_PRIVILEGED_PHONE_STATE</code> or rely on the
        carrier-privileged grant to avoid runtime permission prompts for system apps.
      </Callout>

      <QuizCard
        question="Which method returns all currently active SIM subscriptions?"
        options={['getSimState', 'getActiveSubscriptionInfoList', 'getPhoneCount', 'getAllSubscriptionInfo']}
        correctIndex={1}
        explanation="getActiveSubscriptionInfoList returns the list of active SubscriptionInfo objects. It is the primary API for enumerating available SIMs."
      />

      <QuizCard
        question="Which call determines if your app has carrier-level access to protected telephony fields?"
        options={['getCarrierName', 'hasCarrierPrivileges', 'isSimReady', 'getSubscriptionId']}
        correctIndex={1}
        explanation="TelephonyManager.hasCarrierPrivileges returns true only if the app carrier-signed APK or device owner has been granted carrier privileges."
      />

      <ExerciseCard
        title="Multi-SIM Status Reporter"
        description="Write a helper that loops through every SIM slot, logs the slot index, carrier name, ICCID, and SIM state. For each slot that is READY, also detect whether the app has carrier privileges."
        difficulty="Intermediate"
        solution={`lass SubscriptionReporter(private val context: Context) {
    private val sm = context.getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as SubscriptionManager
    private val tm = context.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager

    fun report() {
        sm.activeSubscriptionInfoList?.forEach { info ->
            val slot = info.simSlotIndex
            val carrier = info.carrierName ?: "Unknown"
            val iccid = info.iccId ?: "N/A"

            val state = when (tm.simState) {
                TelephonyManager.SIM_STATE_READY -> "READY"
                TelephonyManager.SIM_STATE_ABSENT -> "ABSENT"
                else -> "OTHER"
            }

            val privileged = tm.hasCarrierPrivileges

            Log.d("SubMgr", "slot=\$slot carrier=\$carrier iccid=\$iccid state=\$state privileged=\$privileged")
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        SubscriptionManager centralizes multi-SIM awareness. Combine it with TelephonyManager for
        SIM state and carrier-privilege checks, and always guard telephony queries with the
        appropriate runtime permissions.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/storage-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Storage Manager
        </Link>
        <Link to="/part4/telecom-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Telecom Manager →
        </Link>
      </div>
    </div>
  )
}
