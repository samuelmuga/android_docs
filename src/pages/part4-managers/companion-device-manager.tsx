import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function CompanionDeviceManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Companion Device Manager</h1>

      <h2>Overview</h2>
      <p>
        <strong>CompanionDeviceManager</strong> (CDM) provides a streamlined association flow
        between a primary Android device and a companion device, such as a smartwatch, fitness
        band, or car head unit. It handles the Bluetooth or BLE discovery, user consent, and
        persistent device association without requiring the app to manage raw
        <code>BluetoothDevice</code> callbacks.
      </p>

      <h2>CompanionDeviceProfile</h2>
      <p>
        A <strong>CompanionDeviceProfile</strong> declares the capabilities and intent filters
        that define what your app expects from a companion device. When the user pairs via CDM,
        the system shows only devices that match the registered profile.
      </p>

      <Diagram
        title="Companion Device Association Flow"
        chart={`equenceDiagram
    participant App
    participant CDM as CompanionDeviceManager
    participant System as System UI
    participant BLE as BLE/Bluetooth

    App->>CDM requestAssociation(profile)
    CDM->>System Show companion picker
    System->>BLE Scan for matching devices
    BLE-->>System Device found
    System-->>User Show pairing prompt
    User->>>System Confirm pairing
    System->>>CDM Associate device
    CDM-->>App onAssociated callback
    CDM-->>App Association ID returned`}
      />

      <h2>Initiating Association</h2>
      <p>
        Launch the association flow by calling <code>requestAssociation()</code> with a
        <code>CompanionDeviceProfile</code> and a callback executor. The system launches a
        picker activity. The result is delivered asynchronously.
      </p>

      <CodeBlock
        title="Requesting Companion Association"
        language="kotlin"
        code={`al profile = CompanionDeviceProfile.Builder()
    .setDeviceProfile(CompanionDeviceProfile.DEVICE_PROFILE_WATCH)
    .addCommonDeviceIdFilter(DeviceNameIdFilter("MyWatch"))
    .addDeviceProfile(CompanionDeviceProfile.DEVICE_PROFILE_WATCH)
    .build()

val cdm = getSystemService(CompanionDeviceManager::class.java)
cdm.associate(
    profile,
    object : CompanionDeviceManager.Callback() {
        override fun onAssociationPending(intentSender: IntentSender) {
            startIntentSenderForResult(intentSender, REQUEST_CODE, null, 0, 0, 0)
        }

        override fun onAssociationCreated(associationId: String) {
            // Association is active, store the ID
            val device = cdm.getAssociatedDevices(CompanionDeviceManager.ASSOCIATION_TYPE_NEARBY)
            Log.d("CDM", "Associated: \$device")
        }

        override fun onFailure(error: String) {
            Log.e("CDM", "Association failed: \$error")
        }
    },
    Handler(Looper.getMainLooper())
)`}
      />

      <h2>Managing Associations</h2>
      <p>
        Use <code>getAssociatedDevices()</code> to retrieve currently associated devices by
        association type. Use <code>disassociate()</code> to remove an association when the
        companion is no longer needed. CDM associations persist across device reboots.
      </p>

      <h2>Companion Device Discovery</h2>
      <p>
        Discovery is handled entirely by the system. The app supplies a filter — device name,
        MAC address prefix, or profile type — and the OS manages BLE advertisement scanning
        and Bluetooth classic inquiry. The <code>DevicePickActivity</code> presents results to
        the user.
      </p>

      <Callout type="note" title="Bluetooth vs CDM">
        CompanionDeviceManager is distinct from the lower-level Bluetooth API. CDM handles
        discovery, consent, and persistence. Use the raw Bluetooth API only if CDM does not
        expose the transport mode your companion device requires.
      </Callout>

      <QuizCard
        question="What is the primary advantage of CompanionDeviceManager over raw Bluetooth management?"
        options={['Lower power consumption during scan', 'System-handled discovery, consent, and persistence', 'Faster data transfer rates', 'Support for all Bluetooth profiles']}
        correctIndex={1}
        explanation="CompanionDeviceManager abstracts away scanning, user consent, and association persistence. The raw Bluetooth API requires manual management of these concerns and is only needed for transports CDM does not support."
      />

      <ExerciseCard
        title="Register a Watch Profile"
        description="Declare a CompanionDeviceProfile for a smartwatch using CompanionDeviceManager. Handle the pending intent in onActivityResult and log the association ID when the user confirms."
        difficulty="Intermediate"
        solution={`verride fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
    super.onActivityResult(requestCode, resultCode, data)
    if (requestCode == REQUEST_CODE && resultCode == Activity.RESULT_OK) {
        val device = data?.getParcelableExtra<Device>(CompanionDeviceManager.EXTRA_DEVICE)
        Log.d("CDM", "Associated watch: \${'\$'}{device?.name}")
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        CompanionDeviceManager simplifies the process of pairing with nearby devices, providing
        a consistent UI for user consent and persisting associations across app sessions. It is
        the recommended entry point for watch and nearby-device integration.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/clipboard-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Clipboard Manager
        </Link>
        <Link to="/part4/connectivity-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Connectivity Manager →
        </Link>
      </div>
    </div>
  )
}
