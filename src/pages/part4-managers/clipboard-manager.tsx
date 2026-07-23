import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ClipboardManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Clipboard Manager</h1>

      <h2>Overview</h2>
      <p>
        The <strong>ClipboardManager</strong> system service handles copying and pasting data
        between applications. It stores data as <strong>ClipData</strong> objects that describe
        the MIME type and content. The primary (system) clipboard is shared across all apps,
        while a secondary clipboard is available on Android 13+ for sensitive data within the
        same app.
      </p>

      <h2>ClipData Structure</h2>
      <p>
        A <code>ClipData</code> item holds one or more <code>ClipData.Item</code> objects. Each
        item can hold plain text, a URI, an Intent, or a styled HTML string. The MIME type array
        on <code>ClipDescription</code> describes what the data contains and what apps can
        receive it.
      </p>

      <Diagram
        title="Clipboard Data Flow"
        chart={`lowchart LR
    SA[Source App] -->|1. setPrimaryClip| CB[ClipboardManager]
    CB -->|2. getPrimaryClip| TA[Target App]
    TA -->|3. coerceToText| UI[Paste UI]
    CB -.->|ClipData\nClipDescription\nMIME types| STORE[Primary Clip Storage]`}
      />

      <h2>Writing to the Clipboard</h2>
      <p>
        Use <code>setPrimaryClip()</code> to place data on the clipboard. Provide a
        <code>ClipData</code> object with a label and MIME type. Plain text is the simplest and
        most interoperable type.
      </p>

      <CodeBlock
        title="Writing to Clipboard"
        language="kotlin"
        code={`al clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

val label = "app_label"
val text = "Copied from MyApp"
val clip = ClipData.newPlainText(label, text)

clipboard.setPrimaryClip(clip)

// Also add HTML if rich content is needed
val htmlClip = ClipData.newHtmlText(label, text, "<b>\$text</b>")`}
      />

      <h2>Reading from the Clipboard</h2>
      <p>
        Reading the clipboard requires the same <code>ClipboardManager</code>. Always check
        <code>hasPrimaryClip()</code> before attempting to read, and inspect the MIME types via
        <code>primaryClipDescription</code> before calling
        <code>primaryClip?.getItemAt(0).coerceToText()</code>.
      </p>

      <CodeBlock
        title="Reading from Clipboard"
        language="kotlin"
        code={`al clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

if (clipboard.hasPrimaryClip() && clipboard.primaryClipDescription != null) {
    val mimeTypes = clipboard.primaryClipDescription!!.filterMimeTypes("*/*")
    if (mimeTypes.isNotEmpty()) {
        val item = clipboard.primaryClip!!.getItemAt(0)
        val text = item.coerceToText(this)
        // Use the text
    }
}`}
      />

      <h2>MIME Type Restrictions</h2>
      <p>
        The clipboard operates as a global resource. Apps should assume their data can be read
        by any other app. Sensitive data such as passwords and authentication tokens should not
        be placed on the primary clipboard. Android 13 introduces the secondary clipboard,
        accessible only within the same app via
        <code>setSecondaryClip()</code>/<code>getSecondaryClip()</code>.
      </p>

      <Callout type="warning" title="Clipboard Access Restrictions">
        On Android 13 (API 33), apps targeting lower APIs may see clipboard access behavior
        changes. Avoid reading the clipboard on app startup. Always coerce data to the expected
        type, and never rely on the clipboard always containing your app's data.
      </Callout>

      <QuizCard
        question="Which method on ClipData.Item converts clipboard data to a CharSequence regardless of its original type?"
        options={['getText()', 'coerceToText()', 'getHtmlText()', 'uriToString()']}
        correctIndex={1}
        explanation="coerceToText(Context) is the recommended way to retrieve a CharSequence from a ClipData.Item. It handles plain text, HTML, and URI data, converting each to an appropriate text representation."
      />

      <ExerciseCard
        title="Custom Paste Handler"
        description="Create a utility function checkClipboard() that returns null if no MIME text/plain data is available, or the clipboard text if it is. Add a toolbar item that calls it and pastes into an EditText."
        difficulty="Beginner"
        solution={`un checkClipboard(context: Context): CharSequence? {
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    if (!clipboard.hasPrimaryClip()) return null
    val desc = clipboard.primaryClipDescription ?: return null
    if (!desc.hasMimeType(ClipDescription.MIMETYPE_TEXT_PLAIN)) return null
    val item = clipboard.primaryClip!!.getItemAt(0)
    return item.coerceToText(context)
}`}
      />

      <h2>Summary</h2>
      <p>
        The ClipboardManager API is straightforward: wrap data in ClipData, call
        setPrimaryClip(), and read back with getPrimaryClip(). Always check MIME types
        before consuming clipboard content, and never store secrets in the primary clipboard.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/camera-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Camera Manager
        </Link>
        <Link to="/part4/companion-device-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Companion Device Manager →
        </Link>
      </div>
    </div>
  )
}
