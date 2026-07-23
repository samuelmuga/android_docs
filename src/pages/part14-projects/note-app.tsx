import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function NoteAppPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Note Taking Application Project</h1>

      <h2>Definition</h2>
      <p>
        A note taking app is a foundational project for understanding CRUD operations, local
        persistence, list rendering, and search. This project uses Room as the local database,
        Jetpack Compose for the UI, and optional cloud backup for synchronization across
        devices.
      </p>

      <h2>Purpose</h2>
      <p>
        Note-taking apps teach the fundamentals of local-first architecture. They require
        efficient database queries, reactive UI updates, search filtering, and reliable
        persistence. This project also introduces optional backup and restore flows, making it
        a stepping stone toward more complex offline-capable applications.
      </p>

      <Diagram
        title="Note App Architecture"
        chart={`lowchart TD
    UI[Compose UI] -->|observes| VM[NoteViewModel]
    VM -->|executes| UC[NoteUseCases]
    UC -->|calls| REPO[NoteRepository]
    REPO -->|local| ROOM[Room Database]
    REPO -->|cloud| BACKUP[Cloud Backup / Drive]
    ROOM -->|Entity| NTE[NoteEntity]
    ROOM -->|Query| DAO[NoteDao]
    BACKUP -->|sync| SYNC[Sync Adapter]
    UI -->|search| SF[SearchFilter]
    SF -->|Flow| VM

    style UI fill:#06b6d4
    style VM fill:#f59e0b
    style ROOM fill:#10b981
    style BACKUP fill:#8b5cf6`}
      />

      <h2>Data Model</h2>
      <p>
        The <code>Note</code> entity contains an ID, title, body, timestamp, and tags. The
        primary key is auto-generated. Room entities are converted to domain models through
        mappers. The <code>NoteDao</code> exposes reactive queries via <code>Flow</code> so
        the UI updates automatically when the database changes.
      </p>

      <CodeBlock
        title="Note Entity and DAO"
        language="kotlin"
        code={`mport androidx.room.Entity
import androidx.room.PrimaryKey
import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Delete
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "notes")
data class NoteEntity(
    @PrimaryKey(autoGenerate = true) val noteId: Long = 0,
    val title: String,
    val body: String,
    val timestamp: Long,
    val tags: List<String> = emptyList()
)

@Dao
interface NoteDao {
    @Query("SELECT * FROM notes ORDER BY timestamp DESC")
    fun observeAll(): Flow<List<NoteEntity>>

    @Query("SELECT * FROM notes WHERE title LIKE :query OR body LIKE :query ORDER BY timestamp DESC")
    fun search(query: String): Flow<List<NoteEntity>>

    @Insert
    suspend fun insert(note: NoteEntity): Long

    @Update
    suspend fun update(note: NoteEntity)

    @Delete
    suspend fun delete(note: NoteEntity)

    @Query("DELETE FROM notes WHERE noteId = :id")
    suspend fun deleteById(id: Long)
}`}
      />

      <h2>CRUD Operations</h2>
      <p>
        The repository implements create, read, update, and delete operations. Each operation
        is exposed as a <code>suspend</code> function for one-shot mutations and as a
        <code>Flow</code> for reactive observation. The ViewModel collects the
        <code>Flow</code> with lifecycle awareness to avoid leaks.
      </p>

      <CodeBlock
        title="Repository and ViewModel"
        language="kotlin"
        code={`lass NoteRepository(private val dao: NoteDao) {
    val allNotes: Flow<List<Note>> =
        dao.observeAll().map { entities -> entities.map { it.toNote() } }

    suspend fun create(title: String, body: String, tags: List<String>) {
        val note = NoteEntity(title = title, body = body, timestamp = System.currentTimeMillis(), tags = tags)
        dao.insert(note)
    }

    suspend fun update(note: Note) {
        dao.update(note.toEntity())
    }

    suspend fun remove(noteId: Long) {
        dao.deleteById(noteId)
    }
}

class NoteViewModel(private val repository: NoteRepository) : ViewModel() {
    val notes: StateFlow<List<Note>> = repository.allNotes
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun saveNote(note: Note) = viewModelScope.launch {
        if (note.id == 0L) repository.create(note.title, note.body, note.tags)
        else repository.update(note)
    }

    fun deleteNote(note: Note) = viewModelScope.launch {
        repository.remove(note.id)
    }
}`}
      />

      <h2>Compose List Rendering</h2>
      <p>
        The Compose list uses <code>LazyColumn</code> to render notes. Each note card shows the
        title, a preview of the body, and formatted tags. A swipe-to-delete action removes
        notes with a confirmation. For legacy RecyclerView codebases, a <code>ListAdapter</code>
        with <code>DiffUtil.ItemCallback</code> provides efficient updates.
      </p>

      <CodeBlock
        title="Compose Note List"
        language="kotlin"
        code={`Composable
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
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(text = note.body.take(100), style = MaterialTheme.typography.bodyMedium, maxLines = 2)
                    Spacer(modifier = Modifier.height(8.dp))
                    Row {
                        note.tags.take(3).forEach { tag ->
                            AssistChip(onClick = {}, label = { Text(tag) }, modifier = Modifier.padding(end = 4.dp))
                        }
                    }
                }
            }
        }
    }
}`}
      />

      <h2>Search and Sorting</h2>
      <p>
        Search uses a Room full-text search (FTS) virtual table or a simple SQL
        <code>LIKE</code> query. Sorting allows users to order notes by title, creation date,
        or last modified date. The ViewModel maintains a <code>MutableStateFlow</code> for
        the current query and sort order, debouncing search input to avoid excessive database
        queries.
      </p>

      <CodeBlock
        title="Search and Sort Logic"
        language="kotlin"
        code={`lass NoteViewModel(private val repository: NoteRepository) : ViewModel() {
    private val _query = MutableStateFlow("")
    val query: StateFlow<String> = _query.asStateFlow()

    val filteredNotes: StateFlow<List<Note>> = combine(_query, _sortOrder) { q, order ->
        repository.search(q = q, sortOrder = order)
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun onQueryChange(newQuery: String) {
        _query.value = newQuery
    }
}`}
      />

      <Callout type="warning" title="Main Thread Database Access">
        Room does not allow database operations on the main thread by default. All queries
        and mutations must run on background threads using suspend functions, RxJava, or
        Flow. Violating this rule throws an <code>IllegalStateException</code>.
      </Callout>

      <QuizCard
        question="Why should Room database operations run off the main thread?"
        options={['They require the network', 'Database I/O is slow and will block the main thread, causing ANR', 'Room does not support main thread access by default', 'It improves Garbage Collection']}
        correctIndex={1}
        explanation="Database I/O involves disk reads and writes that take time. Running these on the main thread blocks renders and user interaction, leading to an Application Not Responding error."
      />

      <QuizCard
        question="Which Flow operator converts a Firestore callback listener into a cold stream in the chat example?"
        options={['flow { }', 'callbackFlow { }', 'channelFlow { }', 'StateFlow']}
        correctIndex={1}
        explanation="callbackFlow bridges callback-based APIs into Kotlin Coroutines Flow. It is used to wrap Firestore snapshot listeners so they can be collected as a cold stream."
      />

      <ExerciseCard
        title="Add Note Sorting and Filtering"
        description="Extend the Note app to support sorting by title, date, and tags. Add a dropdown in the UI that updates the ViewModel sort order and re-collects the query result from Room."
        difficulty="Intermediate"
        solution={`num class SortOrder { TITLE_ASC, TITLE_DESC, DATE_DESC, DATE_ASC }

@Query("SELECT * FROM notes ORDER BY \${'\$'}sortOrder")
fun observeAll(sortOrder: SortOrder): Flow<List<NoteEntity>>

// ViewModel
val sortOrder = MutableStateFlow(SortOrder.DATE_DESC)
val notes: StateFlow<List<Note>> = combine(allNotes, sortOrder) { notes, order ->
    when (order) {
        SortOrder.TITLE_ASC -> notes.sortedBy { it.title }
        SortOrder.DATE_DESC -> notes.sortedByDescending { it.timestamp }
        // ...
    }
}.stateIn(...)`}
      />

      <ExerciseCard
        title="Cloud Backup Sync"
        description="Implement a cloud backup that uploads notes as JSON to Google Drive. Handle conflicts by comparing timestamps and merging when the difference is under five minutes. Encrypt the JSON before upload using Android Keystore."
        difficulty="Advanced"
        solution={`lass DriveBackupDataSource(
    private val driveService: DriveService
) {
    suspend fun uploadNotes(notes: List<Note>) {
        val file = MetadataChangeSet.Builder()
            .setTitle("notes_backup.json")
            .setMimeType("application/plain")
            .build()

        val ciphertext = encrypt(notes.toJson())
        driveService.files().create(file, ciphertext.byteInputStream(), null)
            .setFields("id")
            .execute()
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        A note-taking app is an ideal project for mastering Room, Compose lists, search, and
        offline sync. Room provides reactive <code>Flow</code>-based queries, Compose renders
        lists efficiently with <code>LazyColumn</code>, and optional cloud backup extends the
        local-first model to multi-device scenarios. Proper architecture keeps database logic
        out of the UI and ensures the app remains responsive under load.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part14/weather-app" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Weather App
        </Link>
        <Link to="/part14/chat-app" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Chat Application →
        </Link>
      </div>
    </div>
  )
}
