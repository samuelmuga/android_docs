import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ApiReferencePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>API Reference</h1>

      <h2>Definition</h2>
      <p>
        This appendix provides a concise reference for the core Android APIs and libraries
        covered in this handbook. Each entry summarizes the primary classes, methods, and
        design intent. Use this page as a quick lookup during interviews or design reviews.
      </p>

      <h2>Activities</h2>
      <p>
        Activities are the entry point for user interaction. Key classes include
        <code>AppCompatActivity</code>, <code>Intent</code>, and the lifecycle callbacks
        <code>onCreate</code>, <code>onStart</code>, <code>onResume</code>, <code>onPause</code>,
        <code>onStop</code>, and <code>onDestroy</code>. Use <code>onSaveInstanceState</code>
        for transient UI state and <code>ViewModel</code> for data that survives configuration
        changes.
      </p>

      <h2>Services</h2>
      <p>
        Services perform long-running operations in the background. <code>IntentService</code>
        handles asynchronous requests on a worker thread. <code>ForegroundService</code>
        displays a persistent notification for user-visible tasks. <code>BoundService</code>
        allows clients to bind and communicate via <code>Binder</code> or Messenger.
        <code>WorkManager</code> replaces raw services for deferrable, guaranteed background work.
      </p>

      <h2>Broadcast Receivers</h2>
      <p>
        Broadcast receivers listen for system or app-wide events. <code>manifest-declared</code>
        receivers act on implicit broadcasts even when the app is closed. <code>context-registered</code>
        receivers receive broadcasts only while the app is running. Common broadcasts include
        <code>CONNECTIVITY_CHANGE</code>, <code>BOOT_COMPLETED</code>, and <code>PACKAGE_ADDED</code>.
        From Android 8.0, most implicit broadcasts cannot be received by manifest-declared receivers.
      </p>

      <h2>ContentProviders</h2>
      <p>
        ContentProviders share structured data between applications. The system uses them for
        contacts, media, and calendar. Custom providers expose data via
        <code>ContentResolver</code> and enforce permissions through
        <code>android:exported</code> and <code>android:readPermission</code> attributes.
        Key methods include <code>query</code>, <code>insert</code>, <code>update</code>,
        <code>delete</code>, and <code>getType</code>. URI matching with
        <code>UriMatcher</code> routes requests to table-specific logic.
      </p>

      <h2>Room</h2>
      <p>
        Room provides an abstraction layer over SQLite. Annotate entities with <code>@Entity</code>,
        define data access with <code>@Dao</code> interfaces, and hold the database instance
        with <code>@Database</code>. Return <code>Flow</code> from DAO queries for reactive UI
        updates. Use <code>@Transaction</code> for multi-step operations and
        <code>@Fts4</code> for full-text search. Migration versions and migrations must be
        declared in the <code>RoomDatabase.Builder</code>.
      </p>

      <CodeBlock
        title="Room Database and DAO"
        language="kotlin"
        code={`@Dao
interface NoteDao {
    @Query("SELECT * FROM notes ORDER BY timestamp DESC")
    fun observeAll(): Flow<List<NoteEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(note: NoteEntity)

    @Query("DELETE FROM notes WHERE noteId = :id")
    suspend fun deleteById(id: Long)
}

@Database(entities = [NoteEntity::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun noteDao(): NoteDao
}`}
      />

      <h2>Retrofit</h2>
      <p>
        Retrofit is a type-safe HTTP client for Android and Kotlin. Define endpoints with
        annotations: <code>@GET</code>, <code>@POST</code>, <code>@Path</code>, and
        <code>@Body</code>. Configure converters with <code>addConverterFactory</code> for
        JSON serialization (Moshi or Gson). Use <code>OkHttpClient</code> interceptors for
        logging, authentication, and caching. Return <code>Call</code>, <code>suspend</code>
        functions, or <code>Flow</code> depending on the concurrency model.
      </p>

      <CodeBlock
        title="Retrofit Service Definition"
        language="kotlin"
        code={`interface ShopApiService {
    @GET("products")
    suspend fun getProducts(
        @Query("category") category: String?,
        @Query("page") page: Int,
        @Query("limit") limit: Int
    ): List<ProductDto>

    @GET("products/{id}")
    suspend fun getProduct(@Path("id") id: String): ProductDto
}

object RetrofitClient {
    val instance: ShopApiService by lazy {
        Retrofit.Builder()
            .baseUrl("https://api.shop.example/v1/")
            .addConverterFactory(GsonConverterFactory.create())
            .client(OkHttpClient.Builder().build())
            .build()
            .create(ShopApiService::class.java)
    }
}`}
      />

      <h2>Coroutines</h2>
      <p>
        Kotlin Coroutines provide structured concurrency for asynchronous work. Launch
        coroutines in <code>viewModelScope</code> or <code>lifecycleScope</code> to ensure
        cancellation with the lifecycle. Use <code>suspend</code> functions for sequential
        async operations and <code>Flow</code> for streaming multiple values over time. Shift
        blocking work to <code>Dispatchers.IO</code> and UI work to <code>Dispatchers.Main</code>.
        Avoid <code>launch</code> inside <code>repeatOnLifecycle</code> without proper scope
        handling.
      </p>

      <CodeBlock
        title="Coroutines in ViewModel"
        language="kotlin"
        code={`class NoteViewModel(private val repository: NoteRepository) : ViewModel() {
    private val _notes = MutableStateFlow<List<Note>>(emptyList())
    val notes: StateFlow<List<Note>> = _notes.asStateFlow()

    fun loadNotes() = viewModelScope.launch {
        _notes.value = repository.getNotes()
    }

    fun saveNote(note: Note) = viewModelScope.launch(Dispatchers.IO) {
        repository.save(note)
    }
}`}
      />

      <h2>Compose</h2>
      <p>
        Jetpack Compose is a declarative UI toolkit. State is held in <code>ViewModel</code>
        and hoisted to composables as parameters. Use <code>remember</code> for local state
        and <code>rememberSaveable</code> for state that survives configuration changes.
        Collect flows with <code>collectAsStateWithLifecycle</code> to avoid leaks and
        unnecessary recompositions. Apply <code>Modifier</code> chains for styling and touch
        handling. Prefer <code>MaterialTheme</code> for consistent design tokens.
      </p>

      <CodeBlock
        title="Compose State Hoisting"
        language="kotlin"
        code={`@Composable
fun NoteListScreen(
    notes: List<Note>,
    onNoteClick: (Note) -> Unit,
    onNoteDelete: (Note) -> Unit
) {
    LazyColumn {
        items(notes, key = { it.id }) { note ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 4.dp)
                    .clickable { onNoteClick(note) }
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(text = note.title, style = MaterialTheme.typography.titleLarge)
                    Text(text = note.body, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}`}
      />

      <Callout type="note" title="API Surface Area">
        This reference covers the APIs most relevant to daily Android development. Platform
        APIs such as <code>LocationManager</code>, <code>SensorManager</code>, and
        <code>BluetoothAdapter</code> follow the same principles but are omitted for brevity.
        Consult the official developer documentation for deprecated APIs and compatibility
        notes.
      </Callout>

      <QuizCard
        question="Which Room DAO return type provides reactive updates to the UI?"
        options={['List', 'Flow', 'LiveData only', 'Call']}
        correctIndex={1}
        explanation="Room supports returning Flow from DAO queries to emit new results automatically when the database changes. LiveData is also supported, but Flow integrates more naturally with Kotlin Coroutines."
      />

      <QuizCard
        question="What is the correct scope to launch coroutines from a ViewModel?"
        options={['GlobalScope', 'viewModelScope', 'lifecycleScope', 'CoroutineScope()']}
        correctIndex={1}
        explanation="viewModelScope is tied to the ViewModel lifecycle and is automatically canceled when the ViewModel is cleared. GlobalScope and unsuspended CoroutineScope leak and survive indefinitely."
      />

      <ExerciseCard
        title="Retrofit Error Handling"
        description="Add error handling to a Retrofit service using a custom <code>CallAdapter</code> or <code>Result</code> wrapper. Map HTTP 401 to an <code>Unauthorized</code> exception and HTTP 500 to <code>ServerError</code>."
        difficulty="Intermediate"
        solution={`sealed class ApiResult<out T> {
    data class Success<T>(val data: T) : ApiResult<T>()
    data class Error(val exception: Throwable) : ApiResult<Nothing>()
}

suspend fun <T> ApiCall<T>.asApiResult(): ApiResult<T> = try {
    val response = awaitResponse()
    if (response.isSuccessful) ApiResult.Success(response.body()!!)
    else ApiResult.Error(HttpException(response))
} catch (e: Exception) {
    ApiResult.Error(e)
}`}
      />

      <ExerciseCard
        title="Room Full-Text Search"
        description="Create a Room FTS4 virtual table for notes and write a DAO query that ranks results by relevance using the BM25 ranking algorithm."
        difficulty="Advanced"
        solution={`@Fts4(contentEntity = NoteEntity::class)
@Entity(tableName = "notes_fts")
data class NoteFts(@PrimaryKey val noteId: Long, val title: String, val body: String)

@Dao
interface NoteFtsDao {
    @Query("SELECT * FROM notes_fts WHERE notes_fts MATCH :query ORDER BY bm25(notes_fts)")
    fun search(query: String): Flow<List<NoteFts>>
}`}
      />

      <h2>Summary</h2>
      <p>
        This reference summarizes the most important Android APIs covered in the handbook:
        Activities, Services, Broadcast Receivers, ContentProviders, Room, Retrofit, Coroutines,
        and Compose. Each API has a specific role in the Android platform, and understanding
        their interactions is essential for building production-grade applications.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/interview" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Interview Prep
        </Link>
        <Link to="/" className="text-primary hover:text-primary-dark text-sm font-medium">
          Back to Home
        </Link>
      </div>
    </div>
  )
}
