import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function NFCPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>NFC</h1>

      <h2>Definition</h2>
      <p>
        Near Field Communication (NFC) is a short-range (≈4 cm) radio standard for contactless
        exchange. On Android, the <code>NfcAdapter</code> manages the NFC radio. When a tag or
        another device enters range, the system delivers a <code>Tag</code> object via an intent, an
        <code>enableReaderMode</code> callback, or a foreground dispatch. Android supports reading and
        writing NDEF (NFC Data Exchange Format) records, the most common interoperable payload type.
      </p>

      <h2>NfcAdapter and Intent Dispatch</h2>
      <p>
        Obtain the adapter with <code>NfcAdapter.getDefaultAdapter(context)</code> (null if the device
        lacks NFC). Declare an <code>intent-filter</code> for <code>android.nfc.action.NDEF_DISCOVERED</code>
        (optionally with a data scheme for a specific MIME type or URI) and request the
        <code>NFC</code> permission. When a matching tag is tapped, the activity launches with
        <code>intent.getParcelableExtra(NfcAdapter.EXTRA_TAG)</code>. For more control, use the
        foreground dispatch system so your running activity intercepts tags regardless of filters.
      </p>

      <CodeBlock
        title="Reading a tag from an intent"
        language="kotlin"
        kotlin={`verride fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    if (NfcAdapter.ACTION_NDEF_DISCOVERED == intent.action) {
        val tag = intent.getParcelableExtra<Tag>(NfcAdapter.EXTRA_TAG)
        val msgs = intent.getParcelableArrayExtra(NfcAdapter.EXTRA_NDEF_MESSAGES)
        msgs?.forEach { raw ->
            val msg = raw as NdefMessage
            msg.records.forEach { record ->
                val text = String(record.payload)
                Timber.d("NDEF: \$text")
            }
        }
    }
}`}
        java={`f (NfcAdapter.ACTION_NDEF_DISCOVERED.equals(intent.getAction())) {
    Tag tag = intent.getParcelableExtra(NfcAdapter.EXTRA_TAG);
    Parcelable[] msgs = intent.getParcelableArrayExtra(NfcAdapter.EXTRA_NDEF_MESSAGES);
}`}
      />

      <Diagram
        title="Tag discovery to app"
        chart={`lowchart LR
    A[Tag in range] --> B[NfcAdapter]
    B --> C{Filter match?}
    C -->|yes| D[Activity + EXTRA_TAG]
    C -->|foreground| E[enableForegroundDispatch]
    D --> F[Parse NdefMessage]`}
      />

      <h2>NDEF Records</h2>
      <p>
        An <code>NdefMessage</code> is an array of <code>NdefRecord</code> objects. Each record has a
        TNF (Type Name Format), a type, an optional id, and a payload. Common TNFs:
        <code>TNF_WELL_KNOWN</code> with type <code>RTD_TEXT</code> (plain text) or
        <code>RTD_URI</code> (a URI), <code>TNF_MIME_MEDIA</code> (e.g., <code>text/plain</code>),
        and <code>TNF_ABSOLUTE_URI</code>. The payload encoding for RTD_TEXT begins with a status
        byte (language code length) followed by the text; RTD_URI prefixes the URI with a single
        byte index into a well-known abbreviation table.
      </p>

      <CodeBlock
        title="Creating text and URI records"
        language="kotlin"
        kotlin={`/ Text record (TNF_WELL_KNOWN / RTD_TEXT)
val lang = "en".toByteArray()
val text = "Hello NFC".toByteArray()
val payload = byteArrayOf(lang.size.toByte()) + lang + text
val textRecord = NdefRecord(
    NdefRecord.TNF_WELL_KNOWN, NdefRecord.RTD_TEXT, null, payload)

// URI record
val uriRecord = NdefRecord.createUri("https://example.com")

val message = NdefMessage(arrayOf(textRecord, uriRecord))`}
        java={`defRecord uri = NdefRecord.createUri("https://example.com");
NdefMessage msg = new NdefMessage(new NdefRecord[]{ uri });`}
      />

      <h2>Writing to a Tag</h2>
      <p>
        To write, get an <code>Ndef</code> instance from <code>Ndef.get(tag)</code>. Call
        <code>connect()</code>, then <code>writeNdefMessage(message)</code>, and <code>close()</code>.
        Check <code>isWritable()</code> and available size first. Some tags are read-only or
        formatted as <code>NdefFormatable</code>; use <code>NdefFormatable.get(tag)</code> to format
        an unformatted tag before writing. All tag I/O is blocking and must run off the main thread.
      </p>

      <CodeBlock
        title="Writing an NDEF message"
        language="kotlin"
        kotlin={`ifecycleScope.launch(Dispatchers.IO) {
    val ndef = Ndef.get(tag) ?: return@launch
    try {
        ndef.connect()
        if (!ndef.isWritable) return@launch
        ndef.writeNdefMessage(message)
    } finally {
        ndef.close()
    }
}`}
        java={`def ndef = Ndef.get(tag);
ndef.connect();
ndef.writeNdefMessage(msg);
ndef.close();`}
      />

      <h2>Android Beam and Foreground Dispatch</h2>
      <p>
        <strong>Android Beam</strong> (deprecated since API 29, removed in later releases) let two
        devices exchange NDEF messages by tapping; the sender called
        <code>setNdefPushMessage()</code>. Its successor is the generic Nearby/Share framework. The
        <strong>foreground dispatch</strong> system (<code>enableForegroundDispatch</code>) gives the
        foreground activity priority for tag intents while it is resumed, using a
        <code>PendingIntent</code> and intent filters, then <code>disableForegroundDispatch</code> in
        <code>onPause</code>. Reader mode (<code>enableReaderMode</code>) is preferred for kiosk-style
        scanning as it disables peer-to-peer and sounds.
      </p>

      <Diagram
        title="Foreground dispatch lifecycle"
        chart={`tateDiagram-v2
    [*] --> onResume
    onResume --> enableForegroundDispatch
    enableForegroundDispatch --> onNewIntent: tag tapped
    onNewIntent --> onResume
    onResume --> onPause
    onPause --> disableForegroundDispatch
    disableForegroundDispatch --> [*]`}
      />

      <Callout type="warning" title="Tag I/O is blocking">
        connect()/writeNdefMessage()/readNdefMessage() block the calling thread. Performing them on
        the main thread triggers StrictMode penalties or ANRs. Wrap in Dispatchers.IO (or a thread)
        and always close the tag connection in a finally block.
      </Callout>

      <QuizCard
        question="What extra key carries the discovered Tag object in the launch intent?"
        options={['EXTRA_NDEF_MESSAGES only', 'EXTRA_TAG', 'EXTRA_ID', 'EXTRA_TECH']}
        correctIndex={1}
        explanation="The Tag object is delivered as EXTRA_TAG; EXTRA_NDEF_MESSAGES (if present) carries the parsed NdefMessage array. Both are read from the intent in onNewIntent."
      />

      <QuizCard
        question="Which TNF/RTD pair represents a plain-text NDEF record?"
        options={['TNF_MIME_MEDIA / text/plain', 'TNF_WELL_KNOWN / RTD_TEXT', 'TNF_ABSOLUTE_URI', 'TNF_EXTERNAL_TYPE']}
        correctIndex={1}
        explanation="A plain-text record uses TNF_WELL_KNOWN with type RTD_TEXT; its payload starts with a status byte holding the language-code length, followed by language bytes and the text."
      />

      <ExerciseCard
        title="Write a URL tag"
        description="On a discovered Tag, run off the main thread: get Ndef (or NdefFormatable if unformatted), connect, write an NdefMessage containing a single RTD_URI record pointing to https://android.com, then close. Handle the not-writable and format cases."
        difficulty="Intermediate"
        solution={`ifecycleScope.launch(Dispatchers.IO) {
    val msg = NdefMessage(arrayOf(NdefRecord.createUri("https://android.com")))
    var ndef = Ndef.get(tag)
    if (ndef != null) {
        ndef.connect(); if (ndef.isWritable) ndef.writeNdefMessage(msg); ndef.close()
    } else {
        val fmt = NdefFormatable.get(tag)
        fmt?.connect(); fmt?.format(msg); fmt?.close()
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        NFC on Android routes tags to apps via NfcAdapter and intent filters or foreground dispatch.
        NDEF messages carry typed records (text, URI, MIME). Writing requires connecting to the tag
        off the main thread, checking writability/format, and closing the connection. Android Beam is
        deprecated in favor of newer sharing APIs.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part11/bluetooth" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Bluetooth
        </Link>
        <Link to="/part12/unit-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Unit Testing →
        </Link>
      </div>
    </div>
  )
}
