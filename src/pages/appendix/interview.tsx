import { Link } from 'react-router-dom'
import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { Callout } from '../../components/ui/exercise-card'

interface QA {
  q: string
  options?: string[]
  answer: string
  correctIndex?: number
  code?: { language?: string; code?: string; kotlin?: string; java?: string; title?: string }
}

const QUESTIONS: QA[] = [
  {
    q: 'Describe the full Activity lifecycle and the order of callbacks from launch to destruction.',
    answer:
      'On first launch the system calls onCreate (one-time setup + setContentView), onStart (becoming visible), onResume (interactive, foreground). On partial occlusion (e.g., another activity on top but still visible) onPause runs; full occlusion adds onStop. Returning triggers onRestart, onStart, onResume. Final removal calls onDestroy. onCreate and onDestroy bracket the entire lifetime; onStart/onStop bracket visibility; onResume/onPause bracket foreground interactivity.',
    code: {
      language: 'kotlin',
      title: 'Lifecycle callbacks',
      code: `class MainActivity : AppCompatActivity() {
    override fun onCreate(s: Bundle?) { super.onCreate(s); setContentView(R.layout.main) }
    override fun onStart() { super.onStart() }
    override fun onResume() { super.onResume() }
    override fun onPause() { super.onPause() }
    override fun onStop() { super.onStop() }
    override fun onDestroy() { super.onDestroy() }
}`,
    },
  },
  {
    q: 'What is the difference between onPause and onStop?',
    options: [
      'onPause always runs before onStop; onPause is for releasing the UI focus, onStop for full invisibility',
      'They are identical and both run at the same time',
      'onStop runs before onPause',
      'onPause only runs on configuration change',
    ],
    correctIndex: 0,
    answer:
      'onPause is called whenever the activity loses foreground interactivity (even if partially visible), and is guaranteed to run fast and before the next activity resumes. onStop runs when the activity is no longer visible. Heavy or slow work belongs in onStop, not onPause, because onPause delays the incoming activity.',
  },
  {
    q: 'Explain the four Activity launch modes.',
    answer:
      'standard (default): a new instance is created on top of the stack for every launch. singleTop: if an instance already exists at the top of the target task, onNewIntent is called instead of creating a new instance; otherwise a new instance is created. singleTask: the activity becomes the root of a new task (or is brought to front with its task cleared above it); only one instance exists in the system. singleInstance: like singleTask but the task holds only that activity; all others launch in separate tasks.',
    code: {
      language: 'xml',
      title: 'Manifest launch mode',
      code: `activity
    android:name=".MainActivity"
    android:launchMode="singleTop" />`,
    },
  },
  {
    q: 'When would you use singleTop versus singleTask?',
    options: [
      'singleTop for search-result re-entry at top of stack; singleTask for a true app entry/home that must be unique',
      'They are interchangeable',
      'singleTask is faster',
      'singleTop prevents any duplicate in the task',
    ],
    correctIndex: 0,
    answer:
      'singleTop is suitable when re-launching the top activity should reuse it (e.g., a search box). singleTask is for a root/home activity that must be singular and clear the back stack above it. singleTop still allows duplicates lower in the stack; singleTask does not allow another instance anywhere.',
  },
  {
    q: 'What is the difference between a Fragment and an Activity?',
    answer:
      'An Activity is a top-level component with its own window and task entry managed by the system. A Fragment is a modular piece of UI/behavior hosted within an Activity (or another Fragment); it has a lifecycle dependent on its host and a FragmentManager. Fragments share the host Activity’s context and can be combined/reused across activities. Modern apps increasingly use Compose Navigation instead of fragments.',
    code: {
      language: 'kotlin',
      title: 'Fragment with view binding',
      code: `class ListFragment : Fragment(R.layout.fragment_list) {
    override fun onViewCreated(v: View, s: Bundle?) {
        super.onViewCreated(v, s)
    }
}`,
    },
  },
  {
    q: 'How does a Fragment differ in lifecycle from an Activity, and what is onAttach/onDetach?',
    answer:
      'A Fragment adds onAttach (bound to host Activity), onCreateView (inflate UI), onViewCreated, onDestroyView (view torn down but fragment instance may remain), and onDetach (unbound from Activity). On configuration change the fragment instance is recreated with a new view via onCreateView/onViewCreated unless retained. onDestroyView is the fragment analogue of stopping its UI; onDestroy is the analogue of Activity.onDestroy.',
  },
  {
    q: 'What are the two main Service types and their lifecycles?',
    answer:
      'Started services: launched via startService, run until stopSelf or stopService; lifecycle onCreate → onStartCommand → onDestroy. Bound services: expose an interface via onBind for clients to connect with bindService; live while at least one client is bound; destroyed after last unbind. A service can be both started and bound. Foreground services must call startForeground with a persistent notification.',
    code: {
      language: 'kotlin',
      title: 'Foreground service',
      code: `class SyncService : Service() {
    override fun onStartCommand(i: Intent?, f: Int, id: Int): Int {
        startForeground(1, notification)
        return START_STICKY
    }
    override fun onBind(i: Intent?) = null
}`,
    },
  },
  {
    q: 'What is the difference between START_STICKY and START_NOT_STICKY?',
    options: [
      'START_STICKY recreates the service after being killed with a null intent; START_NOT_STICKY does not',
      'START_NOT_STICKY restarts faster',
      'They are the same',
      'START_STICKY never restarts',
    ],
    correctIndex: 0,
    answer:
      'START_STICKY tells the system to recreate the service after it is killed while resources are available, delivering a null intent so the service can re-initialize. START_NOT_STICKY avoids restart until explicitly started again, appropriate for one-shot work that should not resume.',
  },
  {
    q: 'What restriction applies to BroadcastReceivers and implicit broadcasts since API 26?',
    answer:
      'Apps targeting API 26+ cannot statically register most implicit broadcasts in the manifest (those not exempted, such as ACTION_BOOT_COMPLETED, TIME_SET, and a few others). For non-exempt implicit broadcasts you must register a receiver dynamically via Context.registerReceiver, typically from a context-aware component, or use JobScheduler/WorkManager for deferred reactions.',
    code: {
      language: 'kotlin',
      title: 'Dynamic registration',
      code: `al receiver = object : BroadcastReceiver() {
    override fun onReceive(c: Context?, i: Intent?) {}
}
context.registerReceiver(receiver, IntentFilter(ConnectivityManager.CONNECTIVITY_ACTION))
// unregister in onPause/onDestroy to avoid leaks`,
    },
  },
  {
    q: 'Why must you unregister a dynamically registered receiver?',
    options: [
      'To avoid leaking the Activity/Context and receiving broadcasts after the component is gone',
      'It is optional',
      'To speed up boot',
      'Only needed for implicit broadcasts',
    ],
    correctIndex: 0,
    answer:
      'A dynamically registered receiver holds a reference to its registering Context. Failing to unregister (typically in onPause/onStop/onDestroy) leaks the context and continues delivering broadcasts to a dead component, causing crashes and memory leaks.',
  },
  {
    q: 'What is a ContentProvider and how is data addressed?',
    answer:
      'A ContentProvider manages structured data access across process boundaries, exposing a CRUD interface addressed by a content:// URI of the form content://<authority>/<path>/<id>. Clients use ContentResolver to query/insert/update/delete; the provider backs the data with SQLite, files, or network. getType returns a MIME type for the URI.',
    code: {
      language: 'kotlin',
      title: 'Querying a provider',
      code: `al uri = Uri.parse("content://com.example.app/notes/42")
contentResolver.query(uri, null, null, null, null)?.use { cursor ->
    while (cursor.moveToNext()) { /* read columns */ }
}`,
    },
  },
  {
    q: 'What is the difference between an explicit and an implicit Intent?',
    answer:
      'An explicit Intent names the target component (class name or ComponentName) directly, used for in-app navigation. An implicit Intent declares an action, category, and/or data without specifying a component, letting the system resolve it against registered intent filters, possibly showing a chooser when multiple apps match.',
    code: {
      language: 'kotlin',
      title: 'Explicit vs implicit',
      code: `/ Explicit
startActivity(Intent(this, DetailActivity::class.java))
// Implicit
startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com")))`,
    },
  },
  {
    q: 'How does the system resolve an implicit Intent?',
    options: [
      'PackageManager matches action, category, and data against declared intent filters',
      'It always opens the browser',
      'It guesses the component',
      'It requires a PendingIntent',
    ],
    correctIndex: 0,
    answer:
      'PackageManager evaluates each candidate component’s intent filters, matching the Intent’s action, categories, and data (scheme, host, MIME type, path). If exactly one matches, it launches; if several, the system presents a disambiguation chooser; if none, ActivityNotFoundException is thrown.',
  },
  {
    q: 'Why is the view system measured in measure/layout/draw passes, and how do you optimize a heavy layout?',
    answer:
      'Each frame the framework runs measure (determine sizes), layout (position children), and draw (render). Deep or double-weighted view hierarchies increase per-frame cost and cause jank. Optimize by flattening hierarchies (ConstraintLayout), avoiding nested weights, recycling list items (RecyclerView), and reducing overdraw via the GPU overdraw debugger.',
  },
  {
    q: 'RecyclerView vs ListView: what is the core difference?',
    options: [
      'RecyclerView recycles and rebinds ViewHolders via a LayoutManager; ListView inflated views less efficiently',
      'They are identical',
      'ListView supports grids',
      'RecyclerView requires a database',
    ],
    correctIndex: 0,
    answer:
      'RecyclerView separates concerns into LayoutManager (positioning), Adapter (binding), and RecyclerViewPool (recycling ViewHolders). It recycles item views rather than recreating them, supports arbitrary layouts, and integrates DiffUtil for minimal updates. ListView inflated/reused views with less flexibility and no built-in diffing.',
  },
  {
    q: 'How does DiffUtil improve RecyclerView performance?',
    answer:
      'DiffUtil computes the minimal set of insert/move/remove/update operations between two lists using an O(n) Myers diff, dispatching only those changes to the adapter. This avoids full rebinds and preserves item animations, reducing layout/draw work and preventing flicker.',
    code: {
      language: 'kotlin',
      title: 'AsyncListDiffer usage',
      code: `rivate val diff = AsyncListDiffer(this, object : DiffUtil.ItemCallback<Note>() {
    override fun areItemsTheSame(o: Note, n: Note) = o.id == n.id
    override fun areContentsTheSame(o: Note, n: Note) = o == n
})
fun submit(list: List<Note>) = diff.submitList(list)`,
    },
  },
  {
    q: 'What is Room and how does it relate to SQLite?',
    answer:
      'Room is a Jetpack persistence library that provides an abstraction over SQLite with compile-time SQL validation. You define @Entity (tables), @Dao (queries), and @Database. At build time Room generates implementation code; at runtime it executes standard SQLite statements and maps rows to Kotlin objects, supporting coroutine and Flow queries.',
    code: {
      language: 'kotlin',
      title: 'Room entities and DAO',
      code: `Entity(tableName = "notes")
data class Note(@PrimaryKey val id: Long, val title: String)

@Dao
interface NoteDao {
    @Query("SELECT * FROM notes WHERE id = :id")
    suspend fun get(id: Long): Note?
    @Insert suspend fun insert(n: Note)
}`,
    },
  },
  {
    q: 'How do you handle a Room database schema migration safely?',
    answer:
      'Increment the @Database version and provide a Migration(from, to) that executes ALTER statements. Room verifies the resulting schema against the generated schema at runtime (or throws IllegalState). For destructive fallback use fallbackToDestructiveMigration, but prefer explicit migrations to preserve user data. Export schemas (exportSchema = true) for validation.',
    code: {
      language: 'kotlin',
      title: 'Migration definition',
      code: `al MIGRATION_1_2 = object : Migration(1, 2) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0")
    }
}`,
    },
  },
  {
    q: 'When should you choose DataStore over SharedPreferences?',
    options: [
      'DataStore is safe from corruption, supports typed Proto data, and exposes Flow; SharedPreferences is not crash-safe',
      'SharedPreferences is faster for everything',
      'They are identical',
      'DataStore requires a network',
    ],
    correctIndex: 0,
    answer:
      'DataStore performs reads/writes transactionally on a background thread and is resilient to process death and corruption; Preferences DataStore replaces key-value SharedPreferences, while Proto DataStore adds type safety via schema. SharedPreferences apply() can be lost on process death and its parsing can crash the app on malformed XML.',
  },
  {
    q: 'How do you configure Retrofit for a type-safe REST API?',
    answer:
      'Define an interface with HTTP annotations (@GET, @POST, @Path, @Query, @Body), build a Retrofit instance with a base URL and a ConverterFactory (e.g., Moshi/ Gson), and call create(YourApi::class.java). Methods return Call<T> or suspending functions for coroutine use; OkHttp is the underlying transport.',
    code: {
      language: 'kotlin',
      title: 'Retrofit API interface',
      code: `nterface UserApi {
    @GET("users/{id}")
    suspend fun getUser(@Path("id") id: Long): User
}
val api = Retrofit.Builder()
    .baseUrl("https://api.example.com/")
    .addConverterFactory(MoshiConverterFactory.create())
    .build().create(UserApi::class.java)`,
    },
  },
  {
    q: 'What is an OkHttp Interceptor and a common use case?',
    options: [
      'A chain hook to inspect/modify requests/responses; common for auth headers and logging',
      'A way to cache the manifest',
      'A replacement for Room',
      'A Compose modifier',
    ],
    correctIndex: 0,
    answer:
      'An Interceptor sits in the OkHttp chain, able to observe, short-circuit, or rewrite requests and responses. Typical uses: adding an Authorization header, logging with HttpLoggingInterceptor, retrying with token refresh, and implementing offline cache headers.',
  },
  {
    q: 'Explain coroutines, Dispatchers, and structured concurrency.',
    answer:
      'Coroutines are lightweight suspendable computations scheduled by a CoroutineScope and a Dispatcher (Main for UI, IO for disk/network, Default for CPU). Structured concurrency ties a coroutine’s lifetime to its scope: cancelling the scope cancels all children, and failures propagate. ViewModelScope and lifecycleScope auto-cancel on destruction, preventing leaks.',
    code: {
      language: 'kotlin',
      title: 'Structured concurrency',
      code: `iewModelScope.launch {
    val user = withContext(Dispatchers.IO) { api.getUser(1) }
    _state.value = user
}`,
    },
  },
  {
    q: 'What is the difference between LiveData and StateFlow?',
    options: [
      'LiveData is lifecycle-aware and holds one value; StateFlow is coroutine-native, conflated, and replays the latest value',
      'They are identical',
      'StateFlow requires the UI thread',
      'LiveData is faster',
    ],
    correctIndex: 0,
    answer:
      'LiveData observes only active LifecycleOwners and is Android-specific. StateFlow is a Kotlin Flow that is hot, conflated, and replays its current value to new collectors; it is main-safe and integrates with collectAsState in Compose. New code generally prefers StateFlow, with repeatOnLifecycle for fragment/activity collection.',
  },
  {
    q: 'How do you collect a Flow safely from a Fragment?',
    answer:
      'Use repeatOnLifecycle(Lifecycle.State.STARTED) inside a lifecycleScope.launch so collection starts on STARTED and stops on STOP, avoiding work and leaks when the UI is not visible. In Compose, use collectAsStateWithLifecycle for the same effect.',
    code: {
      language: 'kotlin',
      title: 'repeatOnLifecycle',
      code: `ifecycleScope.launch {
    repeatOnLifecycle(Lifecycle.State.STARTED) {
        viewModel.state.collect { render(it) }
    }
}`,
    },
  },
  {
    q: 'What are the fundamentals of Jetpack Compose state and recomposition?',
    answer:
      'Composable functions describe UI as a function of state. Reading a State (mutableStateOf) or a collected Flow (collectAsState) subscribes the composable to changes; when the value changes, only affected composables recompose. State hoisting lifts state to the caller so composables stay stateless and reusable. remember caches objects across recompositions; rememberSaveable survives configuration change.',
    code: {
      language: 'kotlin',
      title: 'State and recomposition',
      code: `Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }
    Button(onClick = { count++ }) { Text("Count: \$count") }
}`,
    },
  },
  {
    q: 'What is a Modifier and why does order matter?',
    options: [
      'A chainable decorator applied left-to-right; earlier modifiers constrain later ones',
      'Modifiers are unordered',
      'Modifiers only set color',
      'Order is reversed at runtime',
    ],
    correctIndex: 0,
    answer:
      'A Modifier decorates a composable (size, padding, background, click). Because each modifier wraps the previous one, order changes semantics: padding then size differs from size then padding. The left-to-right sequence determines the resulting layout box.',
  },
  {
    q: 'Compare MVVM, MVP, and MVI.',
    answer:
      'MVP uses a passive View and a Presenter mediating via interfaces; MVVM has a ViewModel exposing observable state (LiveData/StateFlow) that the View observes, surviving configuration changes; MVI enforces unidirectional flow where the View emits Intents, a Reducer produces immutable State, and the View renders that state. MVI suits Compose’s single-state model; MVVM is the common Jetpack default.',
  },
  {
    q: 'What is Clean Architecture and the dependency rule?',
    options: [
      'Layers depend inward; outer frameworks depend on inner business rules, never the reverse',
      'All layers depend on the database',
      'UI depends on everything',
      'Dependencies are bidirectional',
    ],
    correctIndex: 0,
    answer:
      'Clean Architecture organizes code into concentric layers (entities, use cases, interface adapters, frameworks). The dependency rule requires source dependencies to point only inward; outer layers (Android, Room, Retrofit) implement inner interfaces, keeping business rules framework-independent and testable.',
  },
  {
    q: 'What causes memory leaks in Android and how do you detect them?',
    answer:
      'Leaks occur when long-lived references retain Activities/Contexts/Views after they should be garbage-collected: static fields holding a Context, non-static inner Handler/Thread, unregistered listeners/receivers, and un-cancelled global coroutine scopes. Detect with LeakCanary in debug and the Memory Profiler; fix by using application context, weak references, lifecycle-aware registration, and scoped coroutines.',
    code: {
      language: 'kotlin',
      title: 'Leak-prone vs safe',
      code: `/ Leak: static Activity reference
companion object { var activity: Activity? = null }
// Safe: use application context for long-lived needs
val ctx = context.applicationContext`,
    },
  },
  {
    q: 'How do you avoid ANRs?',
    options: [
      'Keep the main thread free by moving IO/CPU work to background threads/coroutines',
      'Do all work on the main thread',
      'Increase the heap',
      'Disable StrictMode',
    ],
    correctIndex: 0,
    answer:
      'ANRs happen when the main thread is blocked beyond input (≈5s) or broadcast (≈10s) limits. Move disk, network, and heavy computation to Dispatchers.IO/Default or WorkManager, avoid synchronous binder calls on the UI thread, and use StrictMode in debug to surface violations.',
  },
  {
    q: 'What is the difference between ProGuard and R8?',
    answer:
      'ProGuard is the legacy shrinker/obfuscator. R8 is the current AGP default, performing shrinking, optimization, and dexing in a single pipeline with better Kotlin support and smaller outputs. Both produce a mapping.txt used to deobfuscate stack traces; R8 is ProGuard-compatible for rule syntax.',
    code: {
      language: 'text',
      title: 'proguard-rules.pro',
      code: `keep class com.example.app.model.** { *; }
-keepclassmembers class * implements android.os.Parcelable {
    public static final android.os.Parcelable\$Creator *;
}`,
    },
  },
  {
    q: 'How do you reduce APK/AAB size?',
    options: [
      'Enable R8 shrinking, use AAB with Dynamic Delivery, remove unused resources, and per-ABI splits',
      'Increase minSdk',
      'Disable ProGuard',
      'Bundle all densities',
    ],
    correctIndex: 0,
    answer:
      'Enable R8 (shrink/obfuscate), publish AAB so Play ships only needed resources/ABIs, remove unused resources with resConfigs and shrinkResources, use WebP/VectorDrawable, and rely on Android App Bundle per-device optimization. Monitor with the APK Analyzer.',
  },
  {
    q: 'Describe the Gradle build and packaging pipeline.',
    answer:
      'Gradle + AGP compile Kotlin/Java to .class, convert to DEX via d8/R8 (with shrinking/obfuscation), process and compile resources (AAPT), merge manifests, then package into APK/AAB, sign it, and align. Build variants (flavor × buildType) produce different artifacts; the build cache and configuration cache speed rebuilds.',
  },
  {
    q: 'What is the 64K reference limit and how is it addressed?',
    options: [
      'A single DEX cannot exceed 65,536 references; solve with multidex or R8 shrinking',
      'It is a memory limit',
      'It applies to resources',
      'It cannot be fixed',
    ],
    correctIndex: 0,
    answer:
      'The DEX format caps method/field references per file at 65,536. Enabling multidex splits classes across multiple DEX files (required below API 21 with the support library). R8 shrinking frequently removes enough references to avoid multidex for mid-size apps on API 21+.',
  },
  {
    q: 'How does Binder enable IPC and what role does Parcel play?',
    answer:
      'Binder is a kernel-level IPC that lets a client thread invoke methods on an object in another process. The proxy serializes arguments into a Parcel (a typed buffer) and the kernel copies it to the server, which deserializes and executes, then returns results the same way. AIDL generates the proxy/stub; Parcelable defines custom types.',
    code: {
      language: 'kotlin',
      title: 'Parcelable implementation',
      code: `ata class User(val id: Long, val name: String) : Parcelable {
    constructor(p: Parcel) : this(p.readLong(), p.readString()!!)
    override fun writeToParcel(p: Parcel, f: Int) { p.writeLong(id); p.writeString(name) }
    override fun describeContents() = 0
    companion object CREATOR : Parcelable.Creator<User> {
        override fun createFromParcel(p: Parcel) = User(p)
        override fun newArray(n: Int) = arrayOfNulls<User>(n)
    }
}`,
    },
  },
  {
    q: 'What is a PendingIntent and why is FLAG_IMMUTABLE required on API 31+?',
    answer:
      'A PendingIntent is a token granting another app or the system permission to fire a preset Intent on your behalf (notifications, alarms). Since API 31 most creations require FLAG_IMMUTABLE to prevent other apps from modifying the underlying intent; FLAG_MUTABLE is only for cases needing inline reply/extras edits.',
    code: {
      language: 'kotlin',
      title: 'Immutable PendingIntent',
      code: `al pi = PendingIntent.getActivity(
    context, 0, intent,
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
)`,
    },
  },
  {
    q: 'How do runtime permissions work for dangerous permissions?',
    options: [
      'Declare in manifest and request at runtime with user consent on API 23+',
      'Only declare in manifest',
      'No declaration needed',
      'Granted automatically',
    ],
    correctIndex: 0,
    answer:
      'Dangerous permissions must be declared in the manifest and requested at runtime via ActivityResultContracts.RequestPermission; the system prompts the user and returns a grant result. Normal permissions are granted at install. Always handle the denied case and explain rationale.',
  },
  {
    q: 'What is WorkManager and when do you use it instead of AlarmManager?',
    answer:
      'WorkManager schedules guaranteed, deferrable background work under constraints (network, charging, idle), surviving process death and respecting Doze. Use it for non-precise, retryable tasks (uploads, syncs). Use AlarmManager setExactAndAllowWhileIdle only for precise, time-critical events (alarms, reminders).',
    code: {
      language: 'kotlin',
      title: 'WorkManager one-off work',
      code: `al req = OneTimeWorkRequestBuilder<SyncWorker>()
    .setConstraints(Constraints.Builder()
        .setRequiredNetworkType(NetworkType.CONNECTED).build())
    .build()
WorkManager.getInstance(context).enqueueUniqueWork("sync", ExistingWorkPolicy.REPLACE, req)`,
    },
  },
  {
    q: 'How do you persist UI state across a configuration change?',
    options: [
      'Use ViewModel (and SavedStateHandle for process death) plus onSaveInstanceState for small data',
      'Store everything in a static field',
      'Recreate manually on every rotate',
      'Use SharedPreferences for transient UI',
    ],
    correctIndex: 0,
    answer:
      'A ViewModel survives configuration changes and holds UI state in memory. For state that must survive process death, use SavedStateHandle (backed by the saved-instance bundle). onSaveInstanceState is reserved for small, serializable data; large objects do not belong there.',
  },
  {
    q: 'What is the Android sandbox and how does signing relate to it?',
    answer:
      'Each app runs under a unique Linux UID, isolating its files and IPC by default. Apps signed with the same certificate may request a shared UID or signature-level permissions, and the platform verifies update authenticity by matching the signing key. The sandbox plus signing enforce least privilege across apps.',
  },
  {
    q: 'What is ART and how does it differ from Dalvik?',
    options: [
      'ART compiles DEX to native OAT ahead-of-time for lower runtime overhead; Dalvik used JIT',
      'They are the same VM',
      'Dalvik is newer',
      'ART uses only JIT',
    ],
    correctIndex: 0,
    answer:
      'ART (API 21+) compiles DEX to native machine code (OAT) at install with profile-guided JIT fallback, reducing CPU/battery cost versus Dalvik’s pure JIT. ART also has an improved concurrent GC. Zygote still preloads the runtime for fast forks.',
  },
  {
    q: 'How do you implement real-time communication: WebSocket vs gRPC?',
    answer:
      'WebSocket provides a single full-duplex TCP channel good for push/streaming with simple message framing; OkHttp/ktor supply the client. gRPC uses HTTP/2 with Protobuf for typed, multiplexed RPCs and streaming, better for strongly-typed service contracts. Both should run on IO dispatchers with reconnection and heartbeat logic.',
  },
  {
    q: 'What is a Repository and why use one?',
    options: [
      'An abstraction mediating data sources (network, DB, cache) and exposing a single API to the UI',
      'A type of Activity',
      'A Compose composable',
      'A build plugin',
    ],
    correctIndex: 0,
    answer:
      'A Repository centralizes data access, deciding whether to serve cached, local (Room), or remote (Retrofit) data and handling errors/refresh. It decouples the UI/domain from concrete data sources, simplifies testing via fakes, and is the standard MVVM/Clean boundary.',
  },
  {
    q: 'How does the system handle an app’s startup from Zygote?',
    answer:
      'When launching an app, the system asks the Zygote process (already holding the runtime and framework) to fork a new process. The child specializes by loading the app’s DEX/OAT and invoking its Application.onCreate, then the entry Activity. Forking shares read-only framework pages, speeding startup and reducing memory.',
  },
  {
    q: 'What is the purpose of the manifest merger?',
    options: [
      'Merges manifests from modules, libraries, and build variants resolving conflicts and intent filters',
      'Compiles resources',
      'Signs the APK',
      'Generates DEX',
    ],
    correctIndex: 0,
    answer:
      'The manifest merger combines the app manifest with library and build-variant manifests, resolving attribute conflicts (via tools:node/merge rules) and aggregating components and intent filters. The merged manifest is what the system actually reads at install and runtime.',
  },
  {
    q: 'Explain main-safety and why suspend functions must be main-safe.',
    answer:
      'Main-safety means a suspend function never blocks the calling thread, so it is safe to call from the main thread. Library suspend functions (Room, Retrofit) switch to Dispatchers.IO internally, so callers on Dispatchers.Main never stall the UI. Violating this (e.g., synchronous network on Main) causes ANR/jank.',
  },
  {
    q: 'How do you test a ViewModel with coroutines?',
    options: [
      'Use Turbine for Flow assertions and a StandardTestDispatcher with runTest, injecting a test dispatcher',
      'Only test on the main thread',
      'Use sleep()',
      'No testing needed',
    ],
    correctIndex: 0,
    answer:
      'Inject a CoroutineDispatcher (or use Dispatchers.setMain with a TestDispatcher) and run tests inside runTest. Use Turbine to assert on StateFlow/Flow emissions. This makes timing deterministic without real delays.',
  },
  {
    q: 'What is the difference between apply() and commit() in SharedPreferences?',
    answer:
      'apply() writes to memory immediately and persists asynchronously to disk without returning a result; commit() writes synchronously to disk and returns a boolean success. commit() on the main thread can cause jank/ANR; apply() is preferred, though neither is crash-safe, motivating DataStore.',
  },
  {
    q: 'Describe the Navigation component and deep links.',
    answer:
      'The Navigation library manages destinations via a NavGraph and NavController, handling transitions and a back stack. Deep links are URI patterns declared on destinations (or via <nav-graph> in the manifest) so external intents open the correct screen with arguments resolved from the URI.',
  },
  {
    q: 'What is the role of Choreographer and VSYNC in rendering?',
    options: [
      'Choreographer schedules frame work aligned to VSYNC so UI completes within the frame budget, preventing jank',
      'It boots the device',
      'It manages permissions',
      'It compiles DEX',
    ],
    correctIndex: 0,
    answer:
      'The display emits a VSYNC signal at its refresh rate; Choreographer delivers frame callbacks timed to it. App UI work (input, measure/layout/draw) must finish within one frame interval (~16.7ms at 60Hz) to avoid dropped frames (jank).',
  },
  {
    q: 'How do you implement dependency injection with Hilt in Android?',
    answer:
      'Annotate the Application with @HiltAndroidApp, activities/fragments with @AndroidEntryPoint, and constructors with @Inject. Provide bindings via @Module/@Provides or @Binds, and scope to Android components (@Singleton, @ViewModelScoped). Hilt generates components wired to the lifecycle, removing manual graph construction.',
    code: {
      language: 'kotlin',
      title: 'Hilt module',
      code: `Module
@InstallIn(SingletonComponent::class)
object AppModule {
    @Provides @Singleton
    fun provideApi(): UserApi = Retrofit.Builder()
        .baseUrl(BASE).addConverterFactory(MoshiConverterFactory.create())
        .build().create(UserApi::class.java)
}`,
    },
  },
  {
    q: 'What is the difference between a bound and a started service in terms of lifecycle end?',
    options: [
      'A started service runs until stopped; a bound service ends when the last client unbinds',
      'They end together',
      'A bound service never ends',
      'A started service ends on unbind',
    ],
    correctIndex: 0,
    answer:
      'A started service persists after the caller returns and is destroyed only by stopSelf/stopService. A bound service is created on bind and destroyed once all clients unbind (onUnbind/onDestroy). A mixed service ends only when both unbound and stopped.',
  },
  {
    q: 'How does Room validate queries at compile time?',
    answer:
      'Room’s KSP/KAPT processor parses @Query SQL against the exported schema and the entities, failing the build on syntax errors or mismatched column/type references. This shifts SQL bugs from runtime to compile time and prevents typos in table/column names.',
  },
  {
    q: 'What is the difference between a Bundle and a Parcel?',
    options: [
      'Bundle is a typed key-value map (often backed by Parcel) for Intent extras; Parcel is the lower-level serialization buffer',
      'They are identical',
      'Parcel is for UI',
      'Bundle only holds Strings',
    ],
    correctIndex: 0,
    answer:
      'A Bundle is a higher-level container of keyed values (primitives, Parcelables, Bundles) used for Intent extras and saved state. A Parcel is the underlying flat buffer that serializes those values across Binder; Bundle uses Parcel internally.',
  },
]

export default function InterviewQuestionsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Android Interview Questions</h1>
      <p>
        Applied questions covering the Android framework, Jetpack, networking, coroutines, Compose,
        and architecture. Each answer includes precise reasoning and, where relevant, code. Pair
        with the <Link to="/appendix/glossary">Glossary</Link> for terminology and the{' '}
        <Link to="/appendix/api-reference">API Reference</Link> for method signatures.
      </p>

      <Callout type="important" title="Approach">
        Answers emphasize mechanism and trade-offs rather than memorization. Expect follow-ups on
        edge cases (process death, Doze, configuration change, API-level behavior changes).
      </Callout>

      <Diagram
        title="Data and control flow across an interview-typical Android stack"
        chart={`flowchart LR
  UI[Composable / Activity] --> VM[ViewModel]
  VM --> REPO[Repository]
  REPO --> ROOM[(Room / SQLite)]
  REPO --> NET[Retrofit + OkHttp]
  NET --> SRV[Backend]
  VM -->|StateFlow| UI
  WM[WorkManager] -.constraints.-> NET
  subgraph Process
    UI; VM; REPO; ROOM
  end
  classDef ext fill:#0f172a,stroke:#334155,color:#fff
  class SRV ext
`}
      />

      {QUESTIONS.map((item, idx) => (
        <QuestionBlock key={idx} index={idx + 1} {...item} />
      ))}

      <h2>Knowledge Check</h2>
      <QuizCard
        question="Which component survives a configuration change and is the recommended place to hold UI state?"
        options={['ViewModel', 'Activity field', 'static variable', 'Intent extra']}
        correctIndex={0}
        explanation="ViewModel is scoped to a ViewModelStoreOwner and is retained across configuration changes, unlike Activity fields which are recreated."
      />

      <QuizCard
        question="To schedule guaranteed, deferrable background work that respects Doze and battery constraints, use:"
        options={['WorkManager', 'AlarmManager setExact', 'Thread.sleep loop', 'BroadcastReceiver']}
        correctIndex={0}
        explanation="WorkManager guarantees execution under constraints and survives process death, unlike a raw thread or exact alarm which is not deferrable."
      />

      <div className="mt-8 flex justify-between">
        <Link to="/appendix/glossary" className="text-primary hover:text-primary-dark">
          ← Glossary
        </Link>
        <Link to="/appendix/api-reference" className="text-primary hover:text-primary-dark">
          API Reference →
        </Link>
      </div>
    </div>
  )
}

function QuestionBlock({ index, q, options, answer, correctIndex, code }: { index: number } & QA) {
  return (
    <section className="not-prose my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          {index}. {q}
        </h3>
      </div>
      <div className="p-4">
        {options && correctIndex !== undefined && (
          <QuizCard question={q} options={options} correctIndex={correctIndex} />
        )}
        <div className="text-sm text-slate-700 dark:text-slate-300 mt-2">
          <p className="font-medium text-slate-900 dark:text-white mb-1">Answer</p>
          <p>{answer}</p>
        </div>
        {code && (
          <CodeBlock
            language={code.language ?? 'kotlin'}
            title={code.title}
            code={code.code}
            kotlin={code.kotlin}
            java={code.java}
          />
        )}
      </div>
    </section>
  )
}


