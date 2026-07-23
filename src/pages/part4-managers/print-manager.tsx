import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function PrintManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>PrintManager</h1>

      <h2>Definition</h2>
      <p>
        PrintManager is the Android framework service that enables apps to print documents to
        installed printers or generate PDF files. It exposes <code>print()</code> and related
        APIs that wrap a <code>PrintDocumentAdapter</code>, which bridges your data model to the
        print spooler UI.
      </p>

      <h2>Purpose</h2>
      <p>
        Before Android 4.4, printing required vendor-specific SDKs. PrintManager provides a
        unified, user-approved print flow that works across vendor printers and the built-in
        PDF printer. You use it to render HTML, images, or raw PDFs into the system print
        panel and monitor progress callbacks.
      </p>

      <Diagram
        title="Print Flow"
        chart={`lowchart TD
    A[App Content] --> PM[PrintManager]
    PM --> PDA[PrintDocumentAdapter]
    PDA --> LWO[onLayout]
    PDA --> PWO[onWrite]
    
    LWO --> PA[PrintAttributes]
    PWO --> FI[File / PdfDocument]
    
    FI --> SP[System Print Spooler]
    SP --> PR[Printer or PDF]
    
    style PM fill:#8b5cf6
    style PDA fill:#f59e0b
    style SP fill:#10b981`}
      />

      <h2>PrintDocumentAdapter Lifecycle</h2>
      <p>
        The adapter has two main callbacks: <code>onLayout()</code> validates the print attributes
        and returns the number of pages, while <code>onWrite()</code> renders the pages into a
        <code>ParcelFileDescriptor</code> or a <code>PdfDocument</code> for PDF output.
      </p>

      <CodeBlock
        title="Simple PrintDocumentAdapter"
        language="kotlin"
        code={`lass MyPrintAdapter(
    private val context: Context,
    private val htmlContent: String
) : PrintDocumentAdapter() {

    override fun onLayout(
        oldAttributes: PrintAttributes?,
        newAttributes: PrintAttributes,
        cancellationSignal: CancellationSignal,
        layoutResultCallback: LayoutResultCallback,
        extras: Bundle?
    ) {
        val builder = PrintDocumentInfo.Builder("document")
            .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
            .setPageCount(PrintDocumentInfo.PAGE_COUNT_UNKNOWN)
        layoutResultCallback.onLayoutFinished(builder.build(), true)
    }

    override fun onWrite(
        pages: Array<PageRange>,
        destination: ParcelFileDescriptor,
        cancellationSignal: CancellationSignal,
        writeResultCallback: WriteResultCallback
    ) {
        // Convert htmlContent to a PDF and write into destination
        writeResultCallback.onWriteFinished(arrayOf(PageRange.ALL_PAGES))
    }
}`}
      />

      <h2>PrintAttributes</h2>
      <p>
        <code>PrintAttributes</code> describes the media size, resolution, color mode, and duplex
        settings. You typically build them from <code>PrintAttributes.Builder()</code> and pass
        them to the print job. The system compares old and new attributes to decide whether a
        relayout is required.
      </p>

      <CodeBlock
        title="Configuring Print Attributes"
        language="kotlin"
        code={`al attributes = PrintAttributes.Builder()
    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
    .setResolution(PrintAttributes.Resolution("id", Context.PRINT_SERVICE, 300, 300))
    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
    .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
    .build()`}
      />

      <h2>PrintJob and Monitoring</h2>
      <p>
        <code>PrintJob</code> represents a single print request. After calling
        <code>print()</code>, you receive a <code>PrintJob</code> instance that you use to query
        state with <code>isCompleted()</code>, <code>isFailed()</code>, and <code>isBlocked()</code>.
        Register a <code>PrintJobStateChangeListener</code> to react to state transitions.
      </p>

      <CodeBlock
        title="Printing and Monitoring a PrintJob"
        language="kotlin"
        code={`al printManager = getSystemService(Context.PRINT_SERVICE) as PrintManager
val jobName = "\${getString(R.string.app_name)} Document"

val job = printManager.print(jobName, adapter, attributes)

if (job.isFailed) {
    Log.e("Print", "Print job failed")
} else if (job.isCompleted) {
    Log.i("Print", "Print job completed")
}

job.addStateChangeListener(object : PrintJobStateChangeListener() {
    override fun onPrintJobStateChanged(jobId: Int, newState: Int) {
        when (newState) {
            PrintJobInfo.STATE_COMPLETED -> showToast("Printed")
            PrintJobInfo.STATE_FAILED -> showToast("Failed")
            PrintJobInfo.STATE_BLOCKED -> showToast("Blocked")
        }
    }
})`}
      />

      <h2>Printing to PDF</h2>
      <p>
        Because the Save as PDF printer is always installed, you do not need printer drivers
        to test printing logic. Create a <code>PdfDocument</code> and draw your content onto
        <code>Canvas</code> inside <code>onWrite()</code>, then close the document.
      </p>

      <CodeBlock
        title="Rendering a PDF Page"
        language="kotlin"
        code={`al pdfDocument = PrintedPdfDocument(context, attributes)
val pageInfo = pdfDocument.startPage(0).info
val page = pdfDocument.startPage(pageInfo)
val canvas = page.canvas
val paint = Paint().apply { color = Color.BLACK; textSize = 36f }
canvas.drawText("Hello PDF", 100f, 100f, paint)
pdfDocument.finishPage(page)
pdfDocument.writeTo(FileOutputStream(fileDescriptor.fileDescriptor))
pdfDocument.close()`}
      />

      <Callout type="warning" title="Cancellation Signal">
        The <code>CancellationSignal</code> lets the user or system cancel a long print job.
        Always check <code>cancellationSignal.isCanceled</code> during rendering to avoid wasted
        CPU cycles and broken PDFs.
      </Callout>

      <QuizCard
        question="Which interface bridges your data to the Android print spooler?"
        options={['PrintJob', 'PrintDocumentAdapter', 'PrintAttributes', 'PrintedPdfDocument']}
        correctIndex={1}
        explanation="PrintDocumentAdapter provides onLayout and onWrite callbacks that the PrintManager invokes to generate pages. PrintedPdfDocument is a PDF rendering helper, not the bridge itself."
      />

      <ExerciseCard
        title="HTML to PDF Printer"
        description="Build an adapter that takes an HTML string, converts it into images using WebView, and writes one page per image into a PDF via a PrintedPdfDocument."
        difficulty="Intermediate"
        solution={`lass HtmlPrintAdapter(
    private val context: Context,
    private val html: String
) : PrintDocumentAdapter() {

    override fun onLayout(oldAttrs: PrintAttributes?, newAttrs: PrintAttributes,
                          cancelSignal: CancellationSignal, callback: LayoutResultCallback, extras: Bundle?) {
        callback.onLayoutFinished(
            PrintDocumentInfo.Builder("report").setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(),
            true
        )
    }

    override fun onWrite(pages: Array<PageRange>, descriptor: ParcelFileDescriptor,
                         cancelSignal: CancellationSignal, callback: WriteResultCallback) {
        val document = PrintedPdfDocument(context, PrintAttributes.Builder().build())
        val pageInfo = document.startPage(0).info
        val page = document.startPage(pageInfo)
        // draw text or image onto page.canvas
        document.finishPage(page)
        document.writeTo(FileOutputStream(descriptor.fileDescriptor))
        document.close()
        callback.onWriteFinished(arrayOf(PageRange.ALL_PAGES))
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        PrintManager enables apps to render content to physical printers or PDF without vendor
        drivers. Model your output through PrintDocumentAdapter, respect cancellation signals,
        and use PdfDocument for testable PDF generation.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/power-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Power Manager
        </Link>
        <Link to="/part4/sensor-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Sensor Manager →
        </Link>
      </div>
    </div>
  )
}
