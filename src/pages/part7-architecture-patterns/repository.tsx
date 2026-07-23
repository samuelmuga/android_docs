import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function RepositoryPatternPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Repository Pattern</h1>

      <h2>Overview</h2>
      <p>
        The <strong>Repository Pattern</strong> sits between the domain layer and the data
        sources. It abstracts data retrieval and persistence mechanisms, exposing a clean API
        to ViewModels and use cases. Each repository is responsible for a single data domain
        (for example, <code>UserRepository</code>, <code>NoteRepository</code>).
      </p>

      <h2>Single Source of Truth</h2>
      <p>
        A <strong>single source of truth (SSOT)</strong> ensures that the app reads from
        exactly one authoritative data source. In practice, this is usually a local database
        (Room). Remote data (network, API) pushes updates into the local database through the
        repository, which then emits the updated data to the UI.
      </p>

      <Diagram
        title="Repository Pattern Data Flow"
        chart={`lowchart LR
    subgraph Presentation [Presentation Layer]
        VM[ViewModel]
        UI[UI / Compose]
        VM --> UI
    end
    subgraph Domain [Domain Layer]
        UC[Use Case]
        UC --> REPO[Repository Interface]
    end
    subgraph Data [Data Layer]
        LOCAL[Room Database - Single Source of Truth]
        REMOTE[Retrofit API]
        CACHE[In-Memory / Disk Cache]
        LOCAL --> CACHE
        REMOTE -->|sync via| WORKER[WorkManager]
        WORKER -->|upsert| LOCAL
    end
    REPO --> LOCAL
    REPO -.->|remote only data| REMOTE
    LOCAL -.-> REPO`}
      />

      <h2>Offline-First Design</h2>
      <p>
        An <strong>offline-first</strong> app always serves data from the local cache. The
        repository exposes reactive streams (<code>Flow&lt;T&gt;</code>) from Room, which the
        UI collects. Background sync workers fetch fresh data and write it to the local
        database. Room's built-in reactivity ensures the UI updates automatically without
        explicit refresh logic.
      </p>

      <p>
        The repository does not load from the network first and fall back to the database.
        Instead, the database is the authoritative source for the UI. Network requests are
        fire-and-forget updates that eventually make the cache current.
      </p>

      <h2>Room as a Cache</h2>
      <p>
        <strong>Room</strong> acts as both the local database and the SSOT cache. Define a DAO
        interface and annotate methods with <code>@Query</code>, <code>@Insert</code>, and
        <code>@Delete</code>. Use <code>Flow&lt;List&gt;</code> return types so Room emits a
        new list every time the underlying table changes.
      </p>

      <CodeBlock
        title="Repository with Room"
        language="kotlin"
        code={`lass NoteRepository @Inject constructor(
    private val noteDao: NoteDao,
    private val remoteDataSource: NoteRemoteDataSource,
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO
) {
    val allNotes: Flow<List<Note>> = noteDao.observeAll()

    suspend fun refreshNotes() = withContext(ioDispatcher) {
        try {
            val remote = remoteDataSource.fetchNotes()
            noteDao.upsertAll(remote)
        } catch (e: IOException) {
            Log.w("NoteRepository", "Network refresh failed: \${e.message}")
        }
    }

    suspend fun getNoteById(id: String): Note? =
        noteDao.getNoteById(id) ?: remoteDataSource.fetchNote(id).also {
            if (it != null) noteDao.upsert(it)
        }
}`}
      />

      <CodeBlock
        title="Room DAO"
        language="kotlin"
        code={`Dao
interface NoteDao {
    @Query("SELECT * FROM notes ORDER BY updatedAt DESC")
    fun observeAll(): Flow<List<Note>>

    @Query("SELECT * FROM notes WHERE id = :id")
    suspend fun getNoteById(id: String): Note?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAll(notes: List<Note>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(note: Note)
}`}
      />

      <h2>Data Aggregation</h2>
      <p>
        Repositories can aggregate data from multiple sources. For example, a weather
        repository combines cached hourly forecasts from Room with remote current conditions.
        The aggregation logic belongs in the repository, not the ViewModel or DAO, to keep
        the UI layer simple.
      </p>

      <Callout type="note" title="Repository Scope">
        A repository is a scoped API, not a data holder. It defines what operations are
        available but holds no in-memory state. State lives in Room or in the ViewModel via
        StateFlow. This makes repositories testable and lifecycle-independent.
      </Callout>

      <QuizCard
        question="In an offline-first architecture, what is the role of the local database?"
        options={['A secondary backup when the network is slow', 'The single source of truth that the UI reads from', 'A write-only cache for network responses', 'A staging area for untrusted data']}
        correctIndex={1}
        explanation="In offline-first, the local database (Room) is the single source of truth. The UI observes it directly, and the network layer syncs data into it in the background."
      />

      <ExerciseCard
        title="Implement a Repository"
        description="Create a NoteRepository with an observeAll() Flow and a suspend refreshNotes() function that fetches from a retrofit service and upserts into Room."
        difficulty="Intermediate"
        solution={`lass NoteRepository @Inject constructor(
    private val noteDao: NoteDao,
    private val remoteDataSource: NoteRemoteDataSource
) {
    val allNotes: Flow<List<Note>> = noteDao.observeAll()

    suspend fun refreshNotes() {
        try {
            val remote = remoteDataSource.fetchNotes()
            noteDao.upsertAll(remote)
        } catch (e: IOException) {
            Log.e("NoteRepository", "Sync failed", e)
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        The Repository Pattern decouples data sources from the rest of the app. A Room-backed
        local database serves as the single source of truth, while the network layer
        synchronizes data in the background to support an offline-first experience.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part7/clean-architecture" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Clean Architecture
        </Link>
        <Link to="/part7/di" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Dependency Injection →
        </Link>
      </div>
    </div>
  )
}
