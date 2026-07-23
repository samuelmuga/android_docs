import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DataStorePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>DataStore</h1>

      <h2>Definition</h2>
      <p>
        DataStore is a data storage solution that replaces SharedPreferences. It provides
        two implementations: Preferences DataStore for key-value pairs and Proto DataStore
        for typed objects backed by Protocol Buffers. DataStore uses Kotlin Flows for
        asynchronous reads, making it safe to use on the main thread.
      </p>

      <h2>Preferences DataStore</h2>
      <p>
        Preferences DataStore stores simple key-value pairs. Each key has a type, and
        values are read as a Flow. This is the direct replacement for SharedPreferences.
      </p>

      <CodeBlock
        title="Preferences DataStore"
        language="kotlin"
        code={`val Context.dataStore: DataStore&lt;Preferences&gt; by preferencesDataStore(
    name = "settings"
)

val EXAMPLE_KEY = stringPreferencesKey("example")

val exampleFlow: Flow&lt;String&gt; = context.dataStore.data
    .map { preferences -&gt;
        preferences[EXAMPLE_KEY] ?: "default"
    }

// Write
suspend fun saveExample(value: String) {
    context.dataStore.edit { preferences -&gt;
        preferences[EXAMPLE_KEY] = value
    }
}`}
      />

      <h2>Proto DataStore</h2>
      <p>
        Proto DataStore stores typed objects using Protocol Buffers. You define a schema
        and DataStore handles serialization, migration, and type safety.
      </p>

      <CodeBlock
        title="Proto DataStore"
        language="kotlin"
        code={`// user.proto
message UserPreferences {
  string username = 1;
  bool dark_mode = 2;
  int32 notifications_enabled = 3;
}

// Serializer
object UserPreferencesSerializer : Serializer&lt;UserPreferences&gt; {
    override val defaultValue: UserPreferences = UserPreferences.getDefaultInstance()
    override suspend fun readFrom(input: InputStream): UserPreferences =
        UserPreferences.parseFrom(input)
    override suspend fun writeTo(t: UserPreferences, output: OutputStream) =
        t.writeTo(output)
}

// DataStore
val Context.userDataStore: DataStore&lt;UserPreferences&gt; = dataStore(
    fileName = "user.pb",
    serializer = UserPreferencesSerializer
)

val usernameFlow: Flow&lt;String&gt; = context.userDataStore.data
    .map { it.username }`}
      />

      <h2>Flow-Based Reads</h2>
      <p>
        DataStore exposes data as a Flow that updates whenever the stored value changes.
        Collect this Flow in a ViewModel or Composable to react to updates.
      </p>

      <CodeBlock
        title="Collecting DataStore"
        language="kotlin"
        code={`@Composable
fun SettingsScreen(viewModel: SettingsViewModel = viewModel()) {
    val theme by viewModel.theme.collectAsStateWithLifecycle()

    Switch(
        checked = theme == Theme.DARK,
        onCheckedChange = { viewModel.setTheme(it) }
    )
}

class SettingsViewModel @Inject constructor(
    private val dataStore: DataStore&lt;Preferences&gt;
) : ViewModel() {
    val theme: Flow&lt;Theme&gt; = dataStore.data
        .map { prefs ->
            if (prefs[IS_DARK_KEY] == true) Theme.DARK else Theme.LIGHT
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = Theme.LIGHT
        )
}`}
      />

      <h2>Migration from SharedPreferences</h2>
      <p>
        Migrate existing SharedPreferences to DataStore by reading the legacy file and
        writing its values to DataStore on first access. DataStore runs migration
        synchronously before the Flow starts emitting.
      </p>

      <CodeBlock
        title="Migration"
        language="kotlin"
        code={`val Context.migratedDataStore: DataStore&lt;Preferences&gt; by preferencesDataStore(
    name = "settings",
    produceMigrations = { context -&gt;
        listOf(SharedPreferencesMigration(context, "legacy_prefs"))
    }
)

// Read from legacy and write to DataStore
suspend fun migrateLegacyPrefs(
    legacy: SharedPreferences,
    dataStore: DataStore&lt;Preferences&gt;
) {
    dataStore.edit { prefs -&gt;
        if (legacy.contains("theme")) {
            prefs[IS_DARK_KEY] = legacy.getBoolean("theme", false)
        }
        if (legacy.contains("username")) {
            prefs[USERNAME_KEY] = legacy.getString("username", "") ?: ""
        }
    }
}`}
      />

      <Diagram
        title="DataStore Architecture"
        chart={`flowchart TD
    A[App] --> B[DataStore]
    B --> C[Preferences DataStore]
    B --> D[Proto DataStore]
    C --> E[Key-Value pairs]
    D --> F[Protocol Buffers]
    E --> G[Flow&lt;Preferences&gt;]
    F --> H[Flow&lt;UserPreferences&gt;]
    G --> I[ViewModel]
    H --> I
    I --> J[Composable]
    J -->|collectAsStateWithLifecycle| K[UI Update]`}
      />

      <Callout type="warning" title="Threading">
        DataStore should be created at the top level of your Kotlin file, inlined as a
        property delegate. Do not create multiple DataStore instances for the same file.
        DataStore handles file I/O on a background dispatcher internally.
      </Callout>

      <QuizCard
        question="What is the primary advantage of DataStore over SharedPreferences?"
        options={[
          'Smaller file size',
          'Flow-based asynchronous API and coroutine safety',
          'No migration needed',
          'Works without AndroidX'
        ]}
        correctIndex={1}
        explanation="DataStore uses Kotlin Flows for reads, handles I/O off the main thread, and provides strong consistency guarantees. SharedPreferences uses synchronous APIs that can block the main thread."
      />

      <QuizCard
        question="When should you use Proto DataStore instead of Preferences DataStore?"
        options={[
          'For simple key-value pairs',
          'For typed objects with schema validation',
          'For faster performance',
          'For smaller APK size'
        ]}
        correctIndex={1}
        explanation="Proto DataStore is designed for typed data using Protocol Buffers, providing compile-time schema validation. Preferences DataStore is for simple key-value pairs."
      />

      <ExerciseCard
        title="Theme Settings"
        description="Implement a theme settings feature using Preferences DataStore. Store dark mode preference and notifications enabled as boolean keys. Provide methods to read and write these values safely."
        difficulty="Beginner"
        solution={`val Context.settingsDataStore: DataStore&lt;Preferences&gt; by preferencesDataStore(
    name = "settings"
)

val IS_DARK_KEY = booleanPreferencesKey("is_dark_mode")
val NOTIFICATIONS_KEY = booleanPreferencesKey("notifications_enabled")

class SettingsRepository(private val context: Context) {
    val isDarkMode: Flow&lt;Boolean&gt; = context.settingsDataStore.data
        .map { it[IS_DARK_KEY] ?: false }

    suspend fun setDarkMode(enabled: Boolean) {
        context.settingsDataStore.edit { it[IS_DARK_KEY] = enabled }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        DataStore replaces SharedPreferences with a modern, coroutine-safe API. Use
        Preferences DataStore for simple key-value pairs and Proto DataStore for typed
        objects. Read values as Flow and migrate existing SharedPreferences on first launch.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part9/type-converters" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Type Converters
        </Link>
        <Link to="/part9/migrations" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Migrations →
        </Link>
      </div>
    </div>
  )
}
