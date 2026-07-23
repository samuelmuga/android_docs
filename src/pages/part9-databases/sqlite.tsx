import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function SQLitePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>SQLite and SQLiteOpenHelper</h1>

      <h2>Definition</h2>
      <p>
        SQLite is a serverless, transactional SQL database engine embedded in Android. Each database
        is a single file in the app's private data directory. <code>SQLiteOpenHelper</code> is the
        framework class that manages database creation, versioning, and the connection lifecycle.
        Room is built on top of it; direct use is appropriate for legacy code or fine-grained control.
      </p>

      <h2>SQLiteOpenHelper</h2>
      <p>
        You subclass <code>SQLiteOpenHelper</code>, passing the context, database name, an optional
        <code>CursorFactory</code>, and the schema version. <code>onCreate</code> executes the
        initial <code>CREATE TABLE</code> statements the first time the database is opened.
        <code>onUpgrade</code> runs when the stored version is lower than the requested version,
        where you apply migrations. Call <code>getReadableDatabase()</code> or
        <code>getWritableDatabase()</code> to obtain a <code>SQLiteDatabase</code>; both are
        cached and thread-safe for serialized access through the helper.
      </p>

      <CodeBlock
        title="SQLiteOpenHelper subclass"
        language="kotlin"
        kotlin={`class NotesDb(context: Context) : SQLiteOpenHelper(context, "notes.db", null, 2) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(
            """CREATE TABLE notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                body TEXT,
                created_at INTEGER NOT NULL DEFAULT 0
            )"""
        )
    }

    override fun onUpgrade(db: SQLiteDatabase, oldV: Int, newV: Int) {
        if (oldV < 2) db.execSQL("ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0")
    }
}`}
        java={`public class NotesDb extends SQLiteOpenHelper {
    public NotesDb(Context c) { super(c, "notes.db", null, 2); }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT)");
    }
    @Override public void onUpgrade(SQLiteDatabase db, int oldV, int newV) { }
}`}
      />

      <Diagram
        title="Database open lifecycle"
        chart={`stateDiagram-v2
    [*] --> Constructed
    Constructed --> getWritableDatabase
    getWritableDatabase --> onCreate: file absent
    getWritableDatabase --> onUpgrade: stored version < requested
    getWritableDatabase --> Open: version matches
    onCreate --> Open
    onUpgrade --> Open
    Open --> [*]: close()`}
      />

      <h2>Raw Queries</h2>
      <p>
        <code>db.rawQuery(sql, selectionArgs)</code> runs a SELECT and returns a <code>Cursor</code>.
        Use <code>?</code> placeholders in the SQL and pass arguments as a <code>String[]</code> to
        prevent SQL injection and avoid manual escaping. Writes use <code>db.execSQL(sql,
        bindArgs)</code> for statements without a result set, or the convenience methods
        <code>insert()</code>, <code>update()</code>, <code>delete()</code> which build the SQL from
        a table name, <code>ContentValues</code>, and a where clause.
      </p>

      <CodeBlock
        title="Insert, query, and update with ContentValues"
        language="kotlin"
        kotlin={`val db = helper.writableDatabase

// Insert
val id = db.insert(
    "notes", null,
    ContentValues().apply {
        put("title", "Groceries")
        put("body", "Milk, eggs")
        put("created_at", System.currentTimeMillis())
    }
)

// Query
db.rawQuery("SELECT * FROM notes WHERE title LIKE ?", arrayOf("%gro%")).use { c ->
    while (c.moveToNext()) {
        val title = c.getString(c.getColumnIndexOrThrow("title"))
    }
}

// Update / Delete
db.update("notes", ContentValues().apply { put("pinned", 1) },
    "id = ?", arrayOf(id.toString()))
db.delete("notes", "pinned = ?", arrayOf("0"))`}
        java={`SQLiteDatabase db = helper.getWritableDatabase();
ContentValues v = new ContentValues();
v.put("title", "Groceries");
long id = db.insert("notes", null, v);
Cursor c = db.rawQuery("SELECT * FROM notes WHERE title LIKE ?", new String[]{"%gro%"});
while (c.moveToNext()) { String t = c.getString(c.getColumnIndexOrThrow("title")); }
c.close();`}
      />

      <h2>Cursor</h2>
      <p>
        A <code>Cursor</code> is a pointer into a result set; it is initially positioned before the
        first row. Call <code>moveToFirst()</code> or iterate with <code>moveToNext()</code>, checking
        the boolean return before reading columns. Read columns by index obtained from
        <code>getColumnIndexOrThrow</code> (or <code>getColumnIndex</code> when nullable). A Cursor
        holds native resources and an active query; always close it (use <code>use { }</code>) to
        avoid leaks and "cursor window" exhaustion.
      </p>

      <CodeBlock
        title="Safe cursor iteration"
        language="kotlin"
        kotlin={`fun loadTitles(db: SQLiteDatabase): List<String> {
    val out = mutableListOf<String>()
    db.rawQuery("SELECT title FROM notes", null).use { c ->
        val idx = c.getColumnIndexOrThrow("title")
        while (c.moveToNext()) out += c.getString(idx)
    }
    return out
}`}
        java={`List<String> loadTitles(SQLiteDatabase db) {
    List<String> out = new ArrayList<>();
    try (Cursor c = db.rawQuery("SELECT title FROM notes", null)) {
        int idx = c.getColumnIndexOrThrow("title");
        while (c.moveToNext()) out.add(c.getString(idx));
    }
    return out;
}`}
      />

      <h2>Transactions</h2>
      <p>
        Wrap multiple statements in <code>beginTransaction()</code>, mark success with
        <code>setTransactionSuccessful()</code>, and close with <code>endTransaction()</code>. If
        successful is not set, the transaction rolls back on end. Nested calls use a transaction
        stack; the outermost commit persists. This is essential for atomic inserts and for bulk
        loads (wrapping 1,000 inserts in one transaction is orders of magnitude faster).
      </p>

      <CodeBlock
        title="Atomic bulk insert"
        language="kotlin"
        kotlin={`db.beginTransaction()
try {
    notes.forEach { n ->
        db.insert("notes", null, ContentValues().apply { put("title", n.title) })
    }
    db.setTransactionSuccessful()
} finally {
    db.endTransaction()
}`}
        java={`db.beginTransaction();
try {
    for (Note n : notes) db.insert("notes", null, toValues(n));
    db.setTransactionSuccessful();
} finally { db.endTransaction(); }`}
      />

      <Diagram
        title="Transaction commit semantics"
        chart={`flowchart TD
    A[beginTransaction] --> B[exec SQL]
    B --> C{setTransactionSuccessful?}
    C -->|yes| D[endTransaction commits]
    C -->|no| E[endTransaction rolls back]
    D --> F[changes persisted]
    E --> F`}
      />

      <Callout type="warning" title="Avoid I/O on the main thread">
        <code>getWritableDatabase()</code>, <code>rawQuery()</code>, and row iteration are disk and
        CPU operations. On API 11+ accessing a database on the main thread throws
        <code>StrictMode</code> violations and can trigger ANRs. Move all SQLite work to a background
        thread or coroutine (<code>Dispatchers.IO</code>).
      </Callout>

      <QuizCard
        question="What is the correct way to supply arguments to rawQuery to avoid SQL injection?"
        options={[
          'Concatenate values directly into the SQL string',
          'Use ? placeholders and pass a String[] of bind args',
          'Escape with backslashes manually',
          'Store values in a separate table'
        ]}
        correctIndex={1}
        explanation="rawQuery(sql, selectionArgs) binds ? placeholders to the provided array via SQLite's parameter binding, preventing injection and handling escaping. String concatenation is unsafe."
      />

      <QuizCard
        question="If setTransactionSuccessful() is not called before endTransaction(), what happens?"
        options={['Changes persist anyway', 'The transaction rolls back', 'The app crashes', 'A partial commit occurs']}
        correctIndex={1}
        explanation="Without setTransactionSuccessful(), endTransaction() rolls back all statements executed since beginTransaction(), guaranteeing atomicity."
      />

      <ExerciseCard
        title="Paginated loader with Cursor"
        description="Write a function that queries notes ordered by created_at DESC, returns a single page of 20 rows using LIMIT and OFFSET bind args, maps each row to a Note data class, and closes the cursor. Call it from a coroutine."
        difficulty="Intermediate"
        solution={`suspend fun page(db: SQLiteDatabase, page: Int) = withContext(Dispatchers.IO) {
    val limit = 20
    val offset = page * limit
    db.rawQuery("SELECT * FROM notes ORDER BY created_at DESC LIMIT ? OFFSET ?",
        arrayOf(limit.toString(), offset.toString())).use { c ->
        val id = c.getColumnIndexOrThrow("id")
        val title = c.getColumnIndexOrThrow("title")
        buildList {
            while (c.moveToNext()) add(Note(c.getLong(id), c.getString(title)))
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        SQLite stores relational data in a single file; SQLiteOpenHelper manages creation and
        versioning. Use parameterized raw queries and ContentValues, iterate and close Cursors
        safely, and wrap multi-statement operations in transactions. Perform all access off the main
        thread.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part9/room" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Room
        </Link>
        <Link to="/part9/datastore" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: DataStore →
        </Link>
      </div>
    </div>
  )
}
