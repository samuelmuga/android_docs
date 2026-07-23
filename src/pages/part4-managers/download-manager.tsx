import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DownloadManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>DownloadManager</h1>

      <h2>Definition</h2>
      <p>
        DownloadManager is a system service that handles long-running HTTP downloads. It
        performs downloads in the background, survives process death and configuration
        changes, retries failed transfers, and delivers results through a broadcast or
        content observer once the file is available on shared storage.
      </p>

      <h2>Purpose</h2>
      <p>
        The primary purpose of DownloadManager is to offload reliable, resumable file
        retrieval from application code to the OS. It handles retries on transient
        failures, automatically displays a notification showing progress, and ensures the
        download continues even if the requesting app is killed by the system.
      </p>

      <h2>Enqueueing a Download</h2>

      <p>
        To start a download, construct a <code>Request</code> and pass it to
        <code> enqueue()</code>. The method returns a <code>long</code> download ID used
        to query or remove the request later.
      </p>

      <Diagram
        title="DownloadManager Request Lifecycle"
        chart={`lowchart LR
    A[Client App] -->|enqueue| DM[DownloadManager]
    DM -->|schedule| SVC[System Download Service]
    SVC -->|HTTP| NET[Remote Server]
    NET -->|file bytes| SVC
    SVC -->|write| STOR[(Shared Storage)]
    SVC -->|notify| NOT[Status Bar Notification]
    NOT -->|click| A
    SVC -->|broadcast| COMP[android.intent.action.DOWNLOAD_COMPLETE]
    COMP --> A
    
    style DM fill:#06b6d4
    style SVC fill:#10b981
    style COMP fill:#f59e0b`}
      />

      <h2>Kotlin Example: Enqueue and Monitor</h2>

      <CodeBlock
        title="Enqueuing a Download"
        language="kotlin"
        code={`mport android.app.DownloadManager
import android.app.DownloadManager.Request
import android.content.Context
import android.net.Uri
import android.os.Environment
import androidx.core.content.getSystemService

class DownloadHelper(private val context: Context) {
    private val dm = context.getSystemService<DownloadManager>()!!

    fun enqueue(url: String, fileName: String): Long {
        val request = Request(Uri.parse(url)).apply {
            setTitle(fileName)
            setDescription("Downloading \$fileName")
            setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
            setNotificationVisibility(Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            setAllowedNetworkTypes(Request.NETWORK_WIFI or Request.NETWORK_MOBILE)
            setAllowedOverRoaming(false)
        }
        return dm.enqueue(request)
    }

    fun queryStatus(downloadId: Long): DownloadManager.Status? {
        val cursor = dm.query(
            DownloadManager.Query().setFilterById(downloadId)
        )
        cursor.use {
            if (it.moveToFirst()) {
                val statusIdx = it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)
                return it.getInt(statusIdx).let { code ->
                    DownloadManager.Status.entries.find { s -> s.ordinal == code }
                }
            }
        }
        return null
    }

    fun remove(downloadId: Long): Int {
        return dm.remove(downloadId)
    }
}`}
      />

      <h2>Request Constants</h2>

      <ul>
        <li><code>setDestinationInExternalPublicDir()</code> — store in shared public directory</li>
        <li><code>setDestinationUri()</code> — store to app-private content URI</li>
        <li><code>setNotificationVisibility()</code> — controls notification behavior</li>
        <li><code>VISIBILITY_VISIBLE</code> — show notification during download</li>
        <li><code>VISIBILITY_VISIBLE_NOTIFY_COMPLETED</code> — show until completion, then dismiss</li>
        <li><code>VISIBILITY_HIDDEN</code> — no notification (not recommended for long downloads)</li>
        <li><code>setAllowedNetworkTypes()</code> — restrict to Wi-Fi, mobile, or both</li>
      </ul>

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`mport android.app.DownloadManager;
import android.app.DownloadManager.Request;
import android.content.Context;
import android.net.Uri;
import android.os.Environment;

public class DownloadHelper {
    private final DownloadManager dm;

    public DownloadHelper(Context context) {
        dm = (DownloadManager) context.getSystemService(Context.DOWNLOAD_SERVICE);
    }

    public long enqueue(String url, String fileName) {
        Request request = new Request(Uri.parse(url));
        request.setTitle(fileName);
        request.setDescription("Downloading " + fileName);
        request.setDestinationInExternalPublicDir(
            Environment.DIRECTORY_DOWNLOADS, fileName);
        request.setNotificationVisibility(Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        return dm.enqueue(request);
    }
}`}
      />

      <Callout type="warning" title="Scoped Storage">
        On Android 10 (API 29) and above, apps targeting targetSdkVersion 29+ cannot
        write freely to external storage. Use <code>setDestinationUri()</code> with a
        MediaStore URI, or request <code>legacyExternalStorage</code> on Android 10 only.
      </Callout>

      <h2>Querying and Removing</h2>

      <p>
        Use <code>query()</code> with a <code>DownloadManager.Query</code> to inspect
        status, bytes transferred, and local URI. Call <code>remove()</code> to cancel
        and delete an in-flight or completed download.
      </p>

      <CodeBlock
        title="Query Columns"
        language="kotlin"
        code={`al query = DownloadManager.Query().setFilterById(downloadId)
val cursor = dm.query(query)

cursor.use {
    if (it.moveToFirst()) {
        val status = it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
        val bytesSoFar = it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
        val totalBytes = it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
        val localUri = it.getString(it.getColumnIndexOrThrow(DownloadManager.COLUMN_LOCAL_URI))
    }
}`}
      />

      <h2>Permissions</h2>

      <p>
        DownloadManager uses the network stack, so the <code>INTERNET</code> permission is
        required for the download itself. Writing files to public external storage on
        Android 10 and below requires <code>WRITE_EXTERNAL_STORAGE</code>. On Android 11+
        you should use app-specific directories or the MediaStore collection APIs.
      </p>

      <CodeBlock
        title="Manifest Permissions"
        language="xml"
        code={`lt;uses-permission android:name="android.permission.INTERNET" /&gt;
&lt;uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"
    android:maxSdkVersion="28" /&gt;`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Always set a destination to avoid orphaned files in the cache partition</li>
        <li>Use <code>VISIBILITY_VISIBLE_NOTIFY_COMPLETED</code> to keep the user informed</li>
        <li>Register a broadcast receiver for <code>ACTION_DOWNLOAD_COMPLETE</code></li>
        <li>Query the download status instead of polling unnecessarily</li>
        <li>Respect the <code>setAllowedNetworkTypes()</code> setting for metered networks</li>
        <li>Remove failed or abandoned downloads permanently to reclaim storage</li>
      </ul>

      <Callout type="tip" title="Receive Completion Broadcasts">
        Register a <code>BroadcastReceiver</code> for
        <code>DownloadManager.ACTION_DOWNLOAD_COMPLETE</code> in your Activity or
        Service. The broadcast includes the download ID so you can query the final status
        and notify the user accordingly.
      </Callout>

      <QuizCard
        question="Which method initiates a download in DownloadManager?"
        options={['startDownload()', 'enqueue()', 'schedule()', 'submit()']}
        correctIndex={1}
        explanation="enqueue() takes a Request and returns a long download ID. queued downloads are handled entirely by the system service."
      />

      <ExerciseCard
        title="Image Downloader with Notification"
        description="Implement a helper that enqueues a high-resolution image download. When the download completes, open the image in an Activity."
        difficulty="Beginner"
        solution={`lass ImageDownloader(private val context: Context) {
    private val dm = context.getSystemService<DownloadManager>()!!

    fun downloadImage(url: String, fileName: String): Long {
        val request = Request(Uri.parse(url)).apply {
            setTitle("Downloading image")
            setDescription(fileName)
            setDestinationInExternalPublicDir(
                Environment.DIRECTORY_PICTURES, fileName)
            setNotificationVisibility(Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
        }
        return dm.enqueue(request)
    }
}`}
      />

      <h2>Summary</h2>

      <p>
        DownloadManager is a system service for reliable background downloads. Build a
        <code>Request</code>, enqueue it via <code>enqueue()</code>, monitor progress with
        <code>query()</code>, track completion through
        <code>ACTION_DOWNLOAD_COMPLETE</code>, and remove unwanted entries with
        <code>remove()</code>. It abstracts retries, notifications, and storage placement
        so your app remains responsive and the user stays informed.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/display-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Display Manager
        </Link>
        <Link to="/part4/keyguard-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Keyguard Manager →
        </Link>
      </div>
    </div>
  )
}
