import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ComponentsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Application Components</h1>

      <p>
        Application components are the essential building blocks of an Android application. Each
        component is a distinct entry point through which the system or a user can enter the
        application. The Android system, specifically the ActivityManagerService, instantiates
        and manages these components based on Intents and the declarations in the application's
        manifest file. There are four types of application components: Activity, Service,
        BroadcastReceiver, and ContentProvider.
      </p>

      <h2>Definition</h2>

      <p>
        An application component is a class defined in the application code that the Android
        runtime can instantiate independently. Unlike a conventional program with a single
        <code> main()</code> entry point, an Android application exposes multiple entry points.
        The system can start any declared component without the application being fully running.
        Each component has a well-defined lifecycle managed through callback methods invoked by
        the framework, and each is bound to the process and user ID assigned to the application
        at installation time.
      </p>

      <h2>Purpose</h2>

      <p>
        The component model exists to enable inter-application reuse, process isolation, and
        system-controlled lifecycle management. Because components are declared in the manifest
        and started through Intents, one application can invoke functionality in another (for
        example, capturing a photo, sharing content, or opening a URL) without a compile-time
        dependency. The system can also reclaim resources by destroying component instances or
        killing processes while preserving the ability to restart components when needed.
      </p>

      <h2>Framework Package</h2>

      <ul>
        <li><code>android.app.Activity</code> — user interface screen component</li>
        <li><code>android.app.Service</code> — background execution component</li>
        <li><code>android.content.BroadcastReceiver</code> — event response component</li>
        <li><code>android.content.ContentProvider</code> — structured data provider component</li>
        <li><code>android.content.Intent</code> — messaging object binding components together</li>
        <li><code>android.content.Context</code> — abstract interface to application environment</li>
      </ul>

      <Diagram
        title="The Four Application Components and Intent Binding"
        chart={`flowchart TB
    subgraph App[Application Process, single UID]
        A[Activity: UI Screen]
        S[Service: Background Work]
        B[BroadcastReceiver: Event Handler]
        C[ContentProvider: Data Access]
    end

    I[Intent: Messaging Object]

    I -->|startActivity| A
    I -->|startService / bindService| S
    I -->|sendBroadcast| B
    U[content:// URI] -->|resolve| C

    AMS[ActivityManagerService] -.manages.-> A
    AMS -.manages.-> S
    AMS -.manages.-> B
    AMS -.manages.-> C

    style A fill:#06b6d4
    style S fill:#8b5cf6
    style B fill:#f59e0b
    style C fill:#10b981
    style I fill:#ef4444`}
      />

      <h2>Component Type 1: Activity</h2>

      <p>
        An Activity is a single, focused screen with a user interface. It is subclassed from
        <code> android.app.Activity</code> (or a support superclass such as
        <code> AppCompatActivity</code>). Each Activity is independent of the others: a
        different application can start an Activity of your application if you allow it. The
        Activity lifecycle is driven by callbacks including <code>onCreate()</code>,
        <code> onStart()</code>, <code>onResume()</code>, <code>onPause()</code>,
        <code> onStop()</code>, and <code>onDestroy()</code>. Activities are grouped into tasks
        and arranged on a back stack.
      </p>

      <CodeBlock
        title="Activity Component"
        language="kotlin"
        kotlin={`import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        // Read data passed via the launching Intent
        val userId = intent.getStringExtra("USER_ID")
    }

    override fun onResume() {
        super.onResume()
        // Activity is in the foreground and interactive
    }

    override fun onPause() {
        super.onPause()
        // Persist unsaved changes; activity is losing foreground focus
    }
}`}
        java={`import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        String userId = getIntent().getStringExtra("USER_ID");
    }

    @Override
    protected void onResume() {
        super.onResume();
    }

    @Override
    protected void onPause() {
        super.onPause();
    }
}`}
      />

      <h2>Component Type 2: Service</h2>

      <p>
        A Service is a component that performs long-running operations without a user interface.
        It runs in the background and continues to execute even after the user switches to
        another application. Services are subclassed from <code>android.app.Service</code>. A
        started service runs indefinitely until it stops itself or is stopped; a bound service
        offers a client-server interface for components to interact with it; a foreground service
        performs work noticeable to the user and must display a persistent notification. A
        Service runs on the main thread by default and must offload blocking work to another
        thread.
      </p>

      <CodeBlock
        title="Started Service Component"
        language="kotlin"
        kotlin={`import android.app.Service
import android.content.Intent
import android.os.IBinder

class DownloadService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val url = intent?.getStringExtra("URL")
        Thread {
            // Perform blocking work off the main thread
            performDownload(url)
            stopSelf(startId)
        }.start()
        return START_NOT_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun performDownload(url: String?) { /* ... */ }
}`}
        java={`import android.app.Service;
import android.content.Intent;
import android.os.IBinder;

public class DownloadService extends Service {
    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        final String url = intent != null ? intent.getStringExtra("URL") : null;
        new Thread(() -> {
            performDownload(url);
            stopSelf(startId);
        }).start();
        return START_NOT_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    private void performDownload(String url) { /* ... */ }
}`}
      />

      <Callout type="note" title="Service Threading">
        A Service does not create its own thread and does not run in a separate process unless
        the manifest specifies <code>android:process</code>. All Service callbacks run on the
        application's main thread. Blocking that thread for more than a few seconds triggers an
        Application Not Responding (ANR) dialog.
      </Callout>

      <h2>Component Type 3: BroadcastReceiver</h2>

      <p>
        A BroadcastReceiver is a component that responds to system-wide broadcast announcements.
        It is subclassed from <code>android.content.BroadcastReceiver</code> and implements
        <code> onReceive(Context, Intent)</code>. Broadcasts are delivered as Intents. A receiver
        can be declared statically in the manifest or registered dynamically at runtime with
        <code> registerReceiver()</code>. The <code>onReceive()</code> method must complete
        within 10 seconds; longer work must be delegated to a Service or WorkManager via
        <code> goAsync()</code>.
      </p>

      <CodeBlock
        title="BroadcastReceiver Component"
        language="kotlin"
        kotlin={`import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class PowerConnectionReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            Intent.ACTION_POWER_CONNECTED -> scheduleSync(context)
            Intent.ACTION_POWER_DISCONNECTED -> cancelSync(context)
        }
    }

    private fun scheduleSync(context: Context) { /* ... */ }
    private fun cancelSync(context: Context) { /* ... */ }
}`}
        java={`import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class PowerConnectionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (Intent.ACTION_POWER_CONNECTED.equals(action)) {
            scheduleSync(context);
        } else if (Intent.ACTION_POWER_DISCONNECTED.equals(action)) {
            cancelSync(context);
        }
    }

    private void scheduleSync(Context context) { /* ... */ }
    private void cancelSync(Context context) { /* ... */ }
}`}
      />

      <h2>Component Type 4: ContentProvider</h2>

      <p>
        A ContentProvider manages access to a structured set of data. It encapsulates the data
        and provides mechanisms for defining data security. ContentProviders are the standard
        interface that connects data in one process with code running in another process. It is
        subclassed from <code>android.content.ContentProvider</code> and exposes CRUD operations
        (<code>query()</code>, <code>insert()</code>, <code>update()</code>,
        <code> delete()</code>) addressed through content URIs of the form
        <code> content://authority/path/id</code>. Clients access the provider through a
        <code> ContentResolver</code>.
      </p>

      <CodeBlock
        title="ContentProvider Component Skeleton"
        language="kotlin"
        kotlin={`import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.net.Uri

class ArticleProvider : ContentProvider() {
    override fun onCreate(): Boolean = true

    override fun query(
        uri: Uri, projection: Array<String>?, selection: String?,
        selectionArgs: Array<String>?, sortOrder: String?
    ): Cursor? = database.query(uri, projection, selection, selectionArgs, sortOrder)

    override fun insert(uri: Uri, values: ContentValues?): Uri? = database.insert(uri, values)

    override fun update(
        uri: Uri, values: ContentValues?, selection: String?, selectionArgs: Array<String>?
    ): Int = database.update(uri, values, selection, selectionArgs)

    override fun delete(uri: Uri, selection: String?, selectionArgs: Array<String>?): Int =
        database.delete(uri, selection, selectionArgs)

    override fun getType(uri: Uri): String? = "vnd.android.cursor.dir/vnd.example.articles"
}`}
        java={`import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;

public class ArticleProvider extends ContentProvider {
    @Override public boolean onCreate() { return true; }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection,
                        String[] selectionArgs, String sortOrder) {
        return database.query(uri, projection, selection, selectionArgs, sortOrder);
    }

    @Override public Uri insert(Uri uri, ContentValues values) { return database.insert(uri, values); }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) {
        return database.update(uri, values, selection, selectionArgs);
    }

    @Override
    public int delete(Uri uri, String selection, String[] selectionArgs) {
        return database.delete(uri, selection, selectionArgs);
    }

    @Override public String getType(Uri uri) { return "vnd.android.cursor.dir/vnd.example.articles"; }
}`}
      />

      <h2>The Intent Object</h2>

      <p>
        An Intent is a passive data structure that describes an operation to be performed. It is
        the messaging object used to request an action from another component. Intents bind
        components at runtime: <code>startActivity()</code> and
        <code> startActivityForResult()</code> launch Activities,
        <code> startService()</code> and <code>bindService()</code> start Services, and
        <code> sendBroadcast()</code> family methods deliver to BroadcastReceivers.
        ContentProviders are the exception — they are addressed by URI through a ContentResolver,
        not by Intent.
      </p>

      <p>An Intent carries the following fields used during component resolution:</p>

      <ul>
        <li><strong>Component name</strong> — the explicit target class (optional)</li>
        <li><strong>Action</strong> — a string naming the operation to perform</li>
        <li><strong>Data</strong> — a URI and MIME type of the data to act on</li>
        <li><strong>Category</strong> — additional information about the kind of component</li>
        <li><strong>Extras</strong> — key-value pairs of additional information</li>
        <li><strong>Flags</strong> — metadata controlling how the Intent is handled</li>
      </ul>

      <Diagram
        title="Intent Resolution Decision"
        chart={`flowchart TD
    Start[Intent created] --> Q{Component name set?}
    Q -->|Yes| Explicit[Explicit Intent]
    Q -->|No| Implicit[Implicit Intent]

    Explicit --> Direct[System starts named component directly]

    Implicit --> Match[System matches action, data, category
against declared intent-filters]
    Match --> Count{Matching components}
    Count -->|One| Launch[Start that component]
    Count -->|Multiple| Chooser[Show disambiguation chooser]
    Count -->|None| Fail[ActivityNotFoundException]

    style Explicit fill:#06b6d4
    style Implicit fill:#f59e0b
    style Fail fill:#ef4444`}
      />

      <CodeBlock
        title="Explicit and Implicit Intents"
        language="kotlin"
        kotlin={`import android.content.Intent
import android.net.Uri

// Explicit Intent: target the exact component by class
val explicit = Intent(this, DetailActivity::class.java).apply {
    putExtra("ARTICLE_ID", 42)
}
startActivity(explicit)

// Implicit Intent: describe the action; system resolves the target
val implicit = Intent(Intent.ACTION_VIEW, Uri.parse("https://developer.android.com"))
if (implicit.resolveActivity(packageManager) != null) {
    startActivity(implicit)
}`}
        java={`import android.content.Intent;
import android.net.Uri;

// Explicit Intent
Intent explicit = new Intent(this, DetailActivity.class);
explicit.putExtra("ARTICLE_ID", 42);
startActivity(explicit);

// Implicit Intent
Intent implicit = new Intent(Intent.ACTION_VIEW, Uri.parse("https://developer.android.com"));
if (implicit.resolveActivity(getPackageManager()) != null) {
    startActivity(implicit);
}`}
      />

      <Callout type="warning" title="Component Declaration Requirement">
        Every Activity, Service, and statically registered BroadcastReceiver, and every
        ContentProvider, must be declared in <code>AndroidManifest.xml</code>. A component that
        is not declared cannot be instantiated by the system and will fail at runtime. Dynamic
        BroadcastReceivers registered via <code>registerReceiver()</code> are the only exception.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Keep each component focused on a single responsibility</li>
        <li>Never perform blocking I/O on the main thread inside any component callback</li>
        <li>Declare <code>android:exported</code> explicitly for every component with an intent filter</li>
        <li>Prefer explicit Intents for internal component communication for security and clarity</li>
        <li>Validate all data received through an Intent, as it may originate from another application</li>
        <li>Use the appropriate component: Activity for UI, Service/WorkManager for background work, BroadcastReceiver for events, ContentProvider for shared data</li>
        <li>Release resources in the correct teardown callback to avoid leaks</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Storing important application state in a component instead of a persistent store</li>
        <li>Assuming a component instance survives configuration changes or process death</li>
        <li>Forgetting to declare a component in the manifest, causing runtime failure</li>
        <li>Using an implicit Intent when no application can handle it, causing an ActivityNotFoundException</li>
        <li>Performing long work in <code>onReceive()</code> or a Service main thread, triggering an ANR</li>
        <li>Exporting components unintentionally, exposing them to other applications</li>
      </ul>

      <h2>Interview Questions</h2>

      <ul>
        <li>What are the four application components and how does each get started?</li>
        <li>Why does Android use multiple entry points instead of a single <code>main()</code>?</li>
        <li>What is the difference between an explicit and an implicit Intent?</li>
        <li>Which component is not started with an Intent, and how is it accessed instead?</li>
        <li>What happens if a required component is missing from the manifest?</li>
        <li>On which thread do Service and BroadcastReceiver callbacks run by default?</li>
      </ul>

      <QuizCard
        question="Which application component does NOT get started using an Intent?"
        options={['Activity', 'Service', 'BroadcastReceiver', 'ContentProvider']}
        correctIndex={3}
        explanation="ContentProviders are accessed through a ContentResolver using a content URI, not by an Intent. The other three components are all activated with Intents (startActivity, startService/bindService, and sendBroadcast respectively)."
      />

      <QuizCard
        question="What determines whether an Intent is explicit or implicit?"
        options={[
          'Whether it contains extras',
          'Whether the target component name is specified',
          'Whether it carries a data URI',
          'Whether it is sent as a broadcast'
        ]}
        correctIndex={1}
        explanation="An explicit Intent names the exact target component (class). An implicit Intent omits the component name and instead specifies an action, data, and categories that the system matches against declared intent filters."
      />

      <QuizCard
        question="On which thread do a Service's lifecycle callbacks execute by default?"
        options={['A dedicated worker thread', 'A random thread from a pool', 'The application main thread', 'The Binder thread']}
        correctIndex={2}
        explanation="A Service does not create its own thread. All of its callbacks run on the application's main (UI) thread, so blocking operations must be moved to a background thread or coroutine to avoid ANRs."
      />

      <ExerciseCard
        title="Identify the Component"
        description="Given three requirements — (1) display a settings screen, (2) upload a file while the app is backgrounded, and (3) react to the device finishing boot — choose the correct application component for each and justify the choice."
        difficulty="Beginner"
        solution={`(1) Settings screen -> Activity, because it presents a UI and participates in the back stack.
(2) Background upload -> Foreground Service or WorkManager, because the work must continue without a UI. A foreground service with a notification is required if the work is user-initiated and time-sensitive.
(3) React to boot -> BroadcastReceiver registered statically for android.intent.action.BOOT_COMPLETED, which delegates real work to WorkManager or a foreground service.`}
      />

      <ExerciseCard
        title="Wire Components with Intents"
        description="Create two Activities. From the first, launch the second explicitly, passing a string extra. Then add a button that opens the device dialer for a phone number using an implicit Intent, guarding against the case where no dialer is available."
        difficulty="Intermediate"
        solution={`// Explicit launch
val intent = Intent(this, SecondActivity::class.java)
intent.putExtra("MESSAGE", "Hello from First")
startActivity(intent)

// Implicit dialer
val dial = Intent(Intent.ACTION_DIAL, Uri.parse("tel:+1234567890"))
if (dial.resolveActivity(packageManager) != null) {
    startActivity(dial)
} else {
    Toast.makeText(this, "No dialer available", Toast.LENGTH_SHORT).show()
}`}
      />

      <h2>Summary</h2>

      <p>
        Android applications are composed of four application components — Activity, Service,
        BroadcastReceiver, and ContentProvider — each an independent entry point with a
        framework-managed lifecycle. Activities present user interfaces, Services perform
        background work, BroadcastReceivers respond to events, and ContentProviders expose
        structured data across process boundaries. Intents are the messaging objects that bind
        the first three component types at runtime, resolved either explicitly by component name
        or implicitly by matching action, data, and category against declared intent filters.
        Every component except a dynamically registered receiver must be declared in the manifest.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/fragments" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Fragments
        </Link>
        <Link to="/part1/services" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Services →
        </Link>
      </div>
    </div>
  )
}
