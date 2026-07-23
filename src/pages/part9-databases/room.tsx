import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function RoomPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Room Persistence Library</h1>

      <h2>Definition</h2>
      <p>
        Room is a SQLite object-mapping abstraction layer from Android Jetpack. It validates SQL at
        compile time via an annotation processor (<code>kapt</code> or <code>ksp</code>), generates
        boilerplate implementations of data access objects, and returns observable query results as
        <code>LiveData</code>, <code>Flow</code>, or <code>PagingSource</code>. Room does not replace
        SQLite; it runs on top of the framework's <code>SQLiteOpenHelper</code>.
      </p>

      <h2>Three Primary Components</h2>
      <ul>
        <li><strong>Entity</strong> (<code>@Entity</code>) &mdash; a class whose instances map to a table row. The class name is the table; <code>@ColumnInfo</code> overrides column names; <code>@PrimaryKey</code> marks the primary key.</li>
        <li><strong>DAO</strong> (<code>@Dao</code>) &mdash; an interface (or abstract class) declaring methods annotated with <code>@Insert</code>, <code>@Update</code>, <code>@Delete</code>, and <code>@Query</code>. Room generates the implementation.</li>
        <li><strong>Database</strong> (<code>@Database</code>) &mdash; an abstract class extending <code>RoomDatabase</code>, listing entities and DAOs, and acting as the central access point. It owns the SQLite connection.</li>
      </ul>

      <CodeBlock
        title="Entity, DAO, and Database"
        language="kotlin"
        kotlin={`@Entity(tableName = "notes")
data class Note(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    @ColumnInfo(name = "title") val title: String,
    val body: String,
    @ColumnInfo(defaultValue = "0") val createdAt: Long = 0
)

@Dao
interface NoteDao {
    @Query("SELECT * FROM notes ORDER BY createdAt DESC")
    fun observeAll(): Flow<List<Note>>

    @Query("SELECT * FROM notes WHERE id = :id")
    suspend fun getById(id: Long): Note?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(note: Note): Long

    @Update suspend fun update(note: Note)
    @Delete suspend fun delete(note: Note)
}

@Database(entities = [Note::class], version = 1, exportSchema = true)
abstract class AppDatabase : RoomDatabase() {
    abstract fun noteDao(): NoteDao

    companion object {
        fun build(ctx: Context) = Room.databaseBuilder(
            ctx, AppDatabase::class.java, "app.db"
        ).build()
    }
}`}
        java={`@Entity(tableName = "notes")
public class Note {
    @PrimaryKey(autoGenerate = true)
    public long id;
    @ColumnInfo(name = "title")
    public String title;
    public String body;
    @ColumnInfo(defaultValue = "0")
    public long createdAt;
}

@Dao
public interface NoteDao {
    @Query("SELECT * FROM notes ORDER BY createdAt DESC")
    Flowable<List<Note>> observeAll();
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    long insert(Note note);
}`}
      />

      <Diagram
        title="Room component relationships"
        chart={`classDiagram
    AppDatabase <|-- NoteDao
    AppDatabase <|-- SQLiteOpenHelper
    NoteDao ..> Note : maps
    class AppDatabase {
        +noteDao() NoteDao
    }
    class NoteDao {
        +observeAll() Flow~List~Note~~
        +insert(Note) Long
    }
    class Note {
        +Long id
        +String title
        +String body
    }`}
      />

      <h2>Queries and Compile-Time Validation</h2>
      <p>
        <code>@Query</code> SQL is parsed against the schema at compile time. A malformed query or a
        column that does not exist fails the build rather than throwing at runtime. Return types
        drive the generated cursor mapping: return a <code>List&lt;Note&gt;</code> for suspend or
        <code>Flow&lt;List&lt;Note&gt;&gt;</code> / <code>LiveData&lt;List&lt;Note&gt;&gt;</code> for
        observable queries. Room re-emits when any table in the query's observed set changes.
      </p>

      <CodeBlock
        title="Parameterized and relational queries"
        language="kotlin"
        kotlin={`@Dao
interface NoteDao {
    @Query("SELECT * FROM notes WHERE title LIKE :pattern LIMIT :limit")
    suspend fun search(pattern: String, limit: Int): List<Note>

    @Query("""
        SELECT n.*, a.name AS authorName
        FROM notes n JOIN authors a ON n.authorId = a.id
        WHERE n.id = :id
    """)
    suspend fun noteWithAuthor(id: Long): NoteWithAuthor

    @Query("DELETE FROM notes WHERE createdAt < :cutoff")
    suspend fun pruneOld(cutoff: Long): Int
}`}
        java={`@Query("SELECT * FROM notes WHERE title LIKE :pattern LIMIT :limit")
List<Note> search(String pattern, int limit);`}
      />

      <h2>LiveData and Flow</h2>
      <p>
        Room supports observable return types so the UI reacts to data changes without manual
        refresh. <code>LiveData</code> emits on the main thread and is lifecycle-aware; in a
        coroutine app prefer <code>Flow</code>, which Room collects on a background thread and emits
        to the collector's context. Both types make Room re-run the query when underlying rows
        change (via an invalidation tracker), then dispatch the new result.
      </p>

      <CodeBlock
        title="Collecting a Flow query in a ViewModel"
        language="kotlin"
        kotlin={`class NoteViewModel(private val dao: NoteDao) : ViewModel() {
    val notes: StateFlow<List<Note>> = dao.observeAll()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun add(title: String, body: String) = viewModelScope.launch {
        dao.insert(Note(title = title, body = body, createdAt = System.currentTimeMillis()))
    }
}`}
        java={`public class NoteViewModel extends ViewModel {
    private final NoteDao dao;
    public NoteViewModel(NoteDao dao) { this.dao = dao; }
    public LiveData<List<Note>> notes() {
        return dao.observeAllLive();
    }
}`}
      />

      <h2>Transactions</h2>
      <p>
        Methods annotated <code>@Transaction</code> run inside a single SQLite transaction, ensuring
        atomicity. This is required when a method reads then writes, or performs multiple writes
        that must succeed or fail together. Suspend functions marked <code>@Transaction</code> open a
        deferred transaction and Room reuses the same connection for nested DAO calls within it.
      </p>

      <CodeBlock
        title="Atomic multi-write transaction"
        language="kotlin"
        kotlin={`@Dao
abstract class NoteDao {
    @Insert suspend abstract fun insert(n: Note): Long

    @Transaction
    suspend fun insertWithTag(note: Note, tag: Tag) {
        val id = insert(note)
        insertTag(TagEntity(noteId = id, label = tag.label))
    }

    @Insert abstract suspend fun insertTag(t: TagEntity)
}`}
        java={`@Transaction
public void insertWithTag(Note note, Tag tag) {
    long id = insert(note);
    insertTag(new TagEntity(id, tag.label));
}`}
      />

      <Diagram
        title="Query invalidation flow"
        chart={`flowchart LR
    A[UI collects Flow] --> B[Room runs SELECT]
    B --> C[InvalidationTracker subscribes]
    C --> D[DAO writes/updates row]
    D --> E[Table marked dirty]
    E --> F[Room re-runs SELECT]
    F --> A`}
      />

      <Callout type="warning" title="Never call suspend DAO on the main thread">
        Suspend DAO functions switch to the I/O executor (a shared thread pool) automatically, but
        they must be called from a coroutine. Non-suspend <code>LiveData</code>/<code>Flow</code>
        queries are safe to observe on the main thread because Room dispatches the query itself;
        however, calling a blocking <code>List</code> return method on the UI thread throws
        <code>IllegalStateException</code> on Room's main-thread check.
      </Callout>

      <QuizCard
        question="What does Room do with @Query SQL at compile time?"
        options={[
          'Caches it for runtime execution only',
          'Validates it against the schema and fails the build on errors',
          'Converts it to a ContentValues object',
          'Sends it to the server for validation'
        ]}
        correctIndex={1}
        explanation="Room's annotation processor parses @Query SQL against the declared schema during compilation, so invalid SQL or missing columns cause a build failure instead of a runtime crash."
      />

      <QuizCard
        question="Which annotation guarantees multiple DAO operations execute atomically?"
        options={['@Query', '@Transaction', '@Embedded', '@Relation']}
        correctIndex={1}
        explanation="@Transaction wraps the method body in a single SQLite transaction. It is required when a method performs several writes or a read-then-write that must be atomic."
      />

      <ExerciseCard
        title="One-to-many with @Relation"
        description="Model a User (id, name) and a Note (id, ownerId, title). Write a DAO query that returns a UserWithNotes POJO containing the user and a List<Note> for that user, using @Relation. Then collect it as a Flow in a ViewModel."
        difficulty="Intermediate"
        solution={`data class UserWithNotes(
    @Embedded val user: User,
    @Relation(parentColumn = "id", entityColumn = "ownerId")
    val notes: List<Note>
)

@Transaction @Query("SELECT * FROM users WHERE id = :id")
fun userWithNotes(id: Long): Flow<UserWithNotes>

// ViewModel
val user = dao.userWithNotes(uid).stateIn(scope, SharingStarted.WhileSubscribed(5000), null)`}
      />

      <h2>Summary</h2>
      <p>
        Room provides compile-time-checked SQL, Entity/DAO/Database abstractions, and observable
        query results via Flow or LiveData. Transactions guarantee atomicity, and the invalidation
        tracker keeps the UI in sync with the underlying SQLite tables.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part8/grpc" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: gRPC
        </Link>
        <Link to="/part9/sqlite" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: SQLite →
        </Link>
      </div>
    </div>
  )
}
