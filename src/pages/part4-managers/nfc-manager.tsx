import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function NfcManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>NFC Manager</h1>

      <h2>Overview</h2>
      <p>
        <strong>NFC (Near Field Communication)</strong> enables short-range wireless
        communication between devices and NFC tags at distances of up to 10 cm. Android
        provides the <code>android.nfc</code> package to detect tags, read and write NDEF
        data, and initiate peer-to-peer beam transfers.
      </p>

      <h2>NFC Technologies</h2>
      <p>
        Android maps standard NFC Forum tag types to platform-specific classes:
        <strong>NFC-A</strong> (ISO 14443-3A), <strong>NFC-B</strong> (ISO 14443-3B),
        <strong>NFC-F</strong> (JIS X 6319-4, FeliCa), and <strong>NFC-V</strong> (ISO
        15693). The <code>Ndef</code> class handles NDEF-formatted data, which is the most
        common payload encoding for NFC on Android.
      </p>

      <Diagram
        title="NFC Communication Stack"
        graph={`raph TD
    APP[App] -->|1. enableForegroundDispatch| ADAPTER[NfcAdapter]
    ADAPTER -->|2. discovers| TAG[NFC Tag NfcA/B/F/V]
    TAG -->|3. getTechList| NDEF[Ndef Technology]
    NDEF -->|4. getNdefMessage| MSG[NdefMessage]
    MSG -->|5. getRecords| REC[NdefRecord]
    APP -->|Beam| PEER[Peer NFC Device]
    PEER -->|setNdefPushMessage| ADAPTER`}
      />

      <h2>Enabling Foreground Dispatch</h2>
      <p>
        <strong>Foreground dispatch</strong> ensures your activity receives NFC intents while
        it is in the foreground. Create <code>PendingIntent</code> and
        <code>IntentFilter</code> matching the NDEF_MIME action, then register them in
        <code>onResume()</code> and disable in <code>onPause()</code>.
      </p>

      <CodeBlock
        title="Foreground Dispatch"
        language="kotlin"
        code={`al adapter = NfcAdapter.getDefaultAdapter(this) ?: return
val pendingIntent = PendingIntent.getActivity(
    this, 0,
    Intent(this, javaClass).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
    PendingIntent.FLAG_MUTABLE
)

val filters = arrayOf(
    IntentFilter(NfcAdapter.ACTION_NDEF_DISCOVERED).apply {
        addDataType("*/*")
    }
)

override fun onResume() {
    super.onResume()
    adapter.enableForegroundDispatch(this, pendingIntent, filters, null)
}

override fun onPause() {
    adapter.disableForegroundDispatch(this)
    super.onPause()
}`}
      />

      <h2>NdefMessage and NdefRecord</h2>
      <p>
        <code>NdefMessage</code> contains one or more <code>NdefRecord</code> objects. Each
        record has a type, payload, and ID. Create records with
        <code>NdefRecord.createMime()</code> or <code>NdefRecord.createUri()</code>. Write
        messages to tags with <code>Ndef.writeNdefMessage()</code>.
      </p>

      <CodeBlock
        title="Reading NDEF from a Tag"
        language="kotlin"
        code={`verride fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    val action = intent.action
    if (NfcAdapter.ACTION_NDEF_DISCOVERED == action) {
        val rawMsgs = intent.getParcelableArrayExtra(NfcAdapter.EXTRA_NDEF_MESSAGES)
        rawMsgs?.forEach { raw ->
            val msg = raw as NdefMessage
            msg.records.forEach { record ->
                val payload = String(record.payload, Charsets.UTF_8)
                Log.d("NFC", "Record type: \${record.type.contentToString()}")
                Log.d("NFC", "Payload: \\$payload")
            }
        }
    }
}`}
      />

      <h2>NFC Beam (P2P)</h2>
      <p>
        <strong>NFC Beam</strong> allows two Android devices to exchange data by tapping them
        together. Register an <code>NdefMessage</code> with
        <code>setNdefPushMessage()</code>. The system transfers the message automatically when
        the devices come into range. Android 10 deprecated the legacy Beam API in favor of
        Nearby Share.
      </p>

      <Callout type="warning" title="NFC Beam Deprecation">
        Android 10 deprecated the original NFC Beam API. For peer-to-peer data transfer,
        use the Nearby Share API or Bluetooth LE. NFC Beam is still useful for writing to
        static NFC tags.
      </Callout>

      <QuizCard
        question="Which method is called during onResume() to receive NFC intents while the activity is visible?"
        options={['enableReaderMode()', 'enableForegroundDispatch()', 'setNdefPushMessage()', 'registerTagDiscoveredListener()']}
        correctIndex={1}
        explanation="enableForegroundDispatch() ensures the activity receives NFC intents in the foreground. enableReaderMode() is an alternative introduced in API 19 with more control over reader behavior."
      />

      <ExerciseCard
        title="NDEF Reader"
        description="Create an Activity that enables foreground dispatch and logs the MIME type and payload of any NDEF-discovered tag in onNewIntent()."
        difficulty="Intermediate"
        solution={`verride fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    if (NfcAdapter.ACTION_NDEF_DISCOVERED == intent.action) {
        val msgs = intent.getParcelableArrayExtra(NfcAdapter.EXTRA_NDEF_MESSAGES)
        msgs?.forEach { parcel ->
            val msg = parcel as NdefMessage
            msg.records.forEach { rec ->
                Log.d("NFC", "Type: \${rec.type}, Payload: \${String(rec.payload)}")
            }
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        NFC on Android combines hardware (NFC-A/B/F/V tag types), the Ndef data format, and
        foreground dispatch for reliable tag reading. Use enableForegroundDispatch() in
        onResume() and always pair it with disableForegroundDispatch() in onPause().
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/media-session-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Media Session Manager
        </Link>
        <Link to="/part4/notification-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Notification Manager →
        </Link>
      </div>
    </div>
  )
}
