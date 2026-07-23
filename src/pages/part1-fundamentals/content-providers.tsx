import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ContentProvidersPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Content Providers</h1>

      <p>
        A ContentProvider is an application component that manages access to a structured set of
        data and mediates that access between processes. It is the standard Android mechanism for
        one application to share data with another while enforcing fine-grained permissions and
        abstracting away the underlying storage implementation.
      </p>

      <h2>Definition</h2>

      <p>
        A ContentProvider is a subclass of <code>android.content.ContentProvider</code> that
        exposes data through a uniform CRUD interface addressed by content URIs. Clients never
        talk to a provider directly; they use a <code>ContentResolver</code> obtained from a
        <code> Context</code>. The resolver dispatches calls to the provider that owns the URI's
        authority, crossing process boundaries via Binder IPC when the provider lives in another
        application. The provider translates each call into operations on its backing store,
        which is commonly a SQLite database, files, or a network resource.
      </p>

      <h2>Purpose</h2>

      <p>
        The purpose of a ContentProvider is to decouple data storage from data access and to
        provide a secure, controlled boundary for sharing data across the process isolation
        enforced by Android. It enables platform data — contacts, media, calendar — to be queried
        by any authorized application, powers features such as search suggestions and
        <code> FileProvider</code>-based file sharing, and allows an application to observe data
        changes through a <code>ContentObserver</code>.
      </p>

      <h2>Framework Package</h2>

      <ul>
        <li><code>android.content.ContentProvider</code> — base provider class</li>
        <li><code>android.content.ContentResolver</code> — client access point</li>
        <li><code>android.content.ContentValues</code> — key-value set for inserts and updates</li>
        <li><code>android.net.Uri</code> — content URI representation</li>
        <li><code>android.content.UriMatcher</code> — maps URIs to integer codes</li>
        <li><code>android.database.Cursor</code> — row set returned from queries</li>
        <li><code>androidx.core.content.FileProvider</code> — secure file sharing provider</li>
      </ul>

      <h2>Content URIs</h2>

      <p>
        A content URI identifies data in a provider. Its structure is
        <code> content://authority/path/id</code>:
      </p>

      <ul>
        <li><strong>Scheme</strong> — always <code>content://</code></li>
        <li><strong>Authority</strong> — a unique string identifying the provider, typically the application package plus <code>.provider</code></li>
        <li><strong>Path</strong> — identifies the data type or table, e.g. <code>articles</code></li>
        <li><strong>ID</strong> — an optional trailing numeric id selecting a single row</li>
      </ul>

      <Diagram
        title="ContentResolver to ContentProvider Data Flow"
        chart={`lowchart LR
    App[Client App] -->|contentResolver.query| CR[ContentResolver]
    CR -->|resolve authority| PM[System routes by authority]
    PM -->|Binder IPC| CP[ContentProvider in owner app]
    CP -->|UriMatcher| Route{Match URI}
    Route -->|table URI| Store[(SQLite / Files / Network)]
    Store --> Cursor[Cursor]
    Cursor --> CR
    CR --> App

    style CR fill:#06b6d4
    style CP fill:#10b981
    style Store fill:#8b5cf6`}
      />

      <h2>CRUD Operations</h2>

      <p>
        A ContentProvider implements four data methods plus lifecycle and type methods. Each maps
        to a client call on the ContentResolver:
      </p>

      <ul>
        <li><code>query()</code> — retrieve data, returns a <code>Cursor</code></li>
        <li><code>insert()</code> — add a row, returns the new item's URI</li>
        <li><code>update()</code> — modify existing rows, returns the count updated</li>
        <li><code>delete()</code> — remove rows, returns the count deleted</li>
        <li><code>getType()</code> — return the MIME type for a URI</li>
        <li><code>onCreate()</code> — initialize the provider, called on the main thread at app startup</li>
      </ul>

      <Diagram
        title="UriMatcher Dispatch Inside a Provider"
        chart={`lowchart TD
    In[Incoming Uri] --> M[UriMatcher.match]
    M -->|ARTICLES = 1| Dir[Operate on whole table]
    M -->|ARTICLE_ID = 2| Row[Operate on single row by id]
    M -->|no match| Err[throw IllegalArgumentException]

    Dir --> Type1[getType: vnd.android.cursor.dir]
    Row --> Type2[getType: vnd.android.cursor.item]

    style M fill:#f59e0b
    style Err fill:#ef4444`}
      />

      <h2>MIME Types</h2>

      <p>
        The <code>getType()</code> method returns the MIME type of the data referenced by a URI.
        Android defines two vendor-specific conventions for providers:
      </p>

      <ul>
        <li><code>vnd.android.cursor.dir/vnd.&lt;authority&gt;.&lt;type&gt;</code> — a URI referring to multiple rows (a directory)</li>
        <li><code>vnd.android.cursor.item/vnd.&lt;authority&gt;.&lt;type&gt;</code> — a URI referring to a single row (an item)</li>
      </ul>

      <p>
        MIME types allow the system and client applications to determine how to handle the data
        returned by a provider, and are used in Intent resolution when a component declares a
        <code> data</code> element with a MIME type.
      </p>

      <h2>Kotlin Example: Contract and UriMatcher</h2>

      <CodeBlock
        title="Provider Contract"
        language="kotlin"
        kotlin={`mport android.net.Uri

object ArticleContract {
    const val AUTHORITY = "com.example.app.provider"
    const val PATH_ARTICLES = "articles"

    val CONTENT_URI: Uri = Uri.parse("content://\$AUTHORITY/\$PATH_ARTICLES")

    const val COLUMN_ID = "_id"
    const val COLUMN_TITLE = "title"
    const val COLUMN_BODY = "body"

    const val MIME_DIR = "vnd.android.cursor.dir/vnd.\$AUTHORITY.article"
    const val MIME_ITEM = "vnd.android.cursor.item/vnd.\$AUTHORITY.article"
}`}
        java={`mport android.net.Uri;

public final class ArticleContract {
    public static final String AUTHORITY = "com.example.app.provider";
    public static final String PATH_ARTICLES = "articles";

    public static final Uri CONTENT_URI =
        Uri.parse("content://" + AUTHORITY + "/" + PATH_ARTICLES);

    public static final String COLUMN_ID = "_id";
    public static final String COLUMN_TITLE = "title";
    public static final String COLUMN_BODY = "body";

    public static final String MIME_DIR = "vnd.android.cursor.dir/vnd." + AUTHORITY + ".article";
    public static final String MIME_ITEM = "vnd.android.cursor.item/vnd." + AUTHORITY + ".article";
}`}
      />

      <h2>Kotlin Example: ContentProvider Implementation</h2>

      <CodeBlock
        title="Full ContentProvider"
        language="kotlin"
        kotlin={`mport android.content.ContentProvider
import android.content.ContentUris
import android.content.ContentValues
import android.content.UriMatcher
import android.database.Cursor
import android.net.Uri

class ArticleProvider : ContentProvider() {
    private lateinit var dbHelper: ArticleDbHelper

    private val matcher = UriMatcher(UriMatcher.NO_MATCH).apply {
        addURI(ArticleContract.AUTHORITY, ArticleContract.PATH_ARTICLES, ARTICLES)
        addURI(ArticleContract.AUTHORITY, ArticleContract.PATH_ARTICLES + "/#", ARTICLE_ID)
    }

    override fun onCreate(): Boolean {
        dbHelper = ArticleDbHelper(context!!)
        return true
    }

    override fun getType(uri: Uri): String = when (matcher.match(uri)) {
        ARTICLES -> ArticleContract.MIME_DIR
        ARTICLE_ID -> ArticleContract.MIME_ITEM
        else -> throw IllegalArgumentException("Unknown URI: \$uri")
    }

    override fun query(
        uri: Uri, projection: Array<String>?, selection: String?,
        selectionArgs: Array<String>?, sortOrder: String?
    ): Cursor {
        val db = dbHelper.readableDatabase
        val cursor = when (matcher.match(uri)) {
            ARTICLES -> db.query("articles", projection, selection, selectionArgs, null, null, sortOrder)
            ARTICLE_ID -> db.query(
                "articles", projection, "_id = ?",
                arrayOf(ContentUris.parseId(uri).toString()), null, null, null
            )
            else -> throw IllegalArgumentException("Unknown URI: \$uri")
        }
        cursor.setNotificationUri(context!!.contentResolver, uri)
        return cursor
    }

    override fun insert(uri: Uri, values: ContentValues?): Uri {
        val id = dbHelper.writableDatabase.insert("articles", null, values)
        context!!.contentResolver.notifyChange(uri, null)
        return ContentUris.withAppendedId(ArticleContract.CONTENT_URI, id)
    }

    override fun update(
        uri: Uri, values: ContentValues?, selection: String?, selectionArgs: Array<String>?
    ): Int {
        val count = dbHelper.writableDatabase.update("articles", values, selection, selectionArgs)
        context!!.contentResolver.notifyChange(uri, null)
        return count
    }

    override fun delete(uri: Uri, selection: String?, selectionArgs: Array<String>?): Int {
        val count = dbHelper.writableDatabase.delete("articles", selection, selectionArgs)
        context!!.contentResolver.notifyChange(uri, null)
        return count
    }

    companion object {
        private const val ARTICLES = 1
        private const val ARTICLE_ID = 2
    }
}`}
        java={`mport android.content.ContentProvider;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.UriMatcher;
import android.database.Cursor;
import android.net.Uri;

public class ArticleProvider extends ContentProvider {
    private static final int ARTICLES = 1;
    private static final int ARTICLE_ID = 2;
    private ArticleDbHelper dbHelper;
    private static final UriMatcher matcher = new UriMatcher(UriMatcher.NO_MATCH);
    static {
        matcher.addURI(ArticleContract.AUTHORITY, ArticleContract.PATH_ARTICLES, ARTICLES);
        matcher.addURI(ArticleContract.AUTHORITY, ArticleContract.PATH_ARTICLES + "/#", ARTICLE_ID);
    }

    @Override public boolean onCreate() { dbHelper = new ArticleDbHelper(getContext()); return true; }

    @Override public String getType(Uri uri) {
        switch (matcher.match(uri)) {
            case ARTICLES: return ArticleContract.MIME_DIR;
            case ARTICLE_ID: return ArticleContract.MIME_ITEM;
            default: throw new IllegalArgumentException("Unknown URI: " + uri);
        }
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection,
                        String[] selectionArgs, String sortOrder) {
        Cursor cursor;
        switch (matcher.match(uri)) {
            case ARTICLES:
                cursor = dbHelper.getReadableDatabase().query(
                    "articles", projection, selection, selectionArgs, null, null, sortOrder);
                break;
            case ARTICLE_ID:
                cursor = dbHelper.getReadableDatabase().query(
                    "articles", projection, "_id = ?",
                    new String[]{ String.valueOf(ContentUris.parseId(uri)) }, null, null, null);
                break;
            default: throw new IllegalArgumentException("Unknown URI: " + uri);
        }
        cursor.setNotificationUri(getContext().getContentResolver(), uri);
        return cursor;
    }

    @Override public Uri insert(Uri uri, ContentValues values) {
        long id = dbHelper.getWritableDatabase().insert("articles", null, values);
        getContext().getContentResolver().notifyChange(uri, null);
        return ContentUris.withAppendedId(ArticleContract.CONTENT_URI, id);
    }

    @Override public int update(Uri uri, ContentValues v, String s, String[] a) {
        int c = dbHelper.getWritableDatabase().update("articles", v, s, a);
        getContext().getContentResolver().notifyChange(uri, null);
        return c;
    }

    @Override public int delete(Uri uri, String s, String[] a) {
        int c = dbHelper.getWritableDatabase().delete("articles", s, a);
        getContext().getContentResolver().notifyChange(uri, null);
        return c;
    }
}`}
      />

      <h2>Kotlin Example: Client Access via ContentResolver</h2>

      <CodeBlock
        title="Querying and Inserting from a Client"
        language="kotlin"
        kotlin={`mport android.content.ContentValues

// Insert
val values = ContentValues().apply {
    put(ArticleContract.COLUMN_TITLE, "Binder IPC")
    put(ArticleContract.COLUMN_BODY, "How processes communicate...")
}
val newUri = contentResolver.insert(ArticleContract.CONTENT_URI, values)

// Query all
contentResolver.query(
    ArticleContract.CONTENT_URI,
    arrayOf(ArticleContract.COLUMN_ID, ArticleContract.COLUMN_TITLE),
    null, null, ArticleContract.COLUMN_TITLE + " ASC"
)?.use { cursor ->
    val titleIndex = cursor.getColumnIndexOrThrow(ArticleContract.COLUMN_TITLE)
    while (cursor.moveToNext()) {
        val title = cursor.getString(titleIndex)
    }
}`}
        java={`mport android.content.ContentValues;
import android.database.Cursor;

ContentValues values = new ContentValues();
values.put(ArticleContract.COLUMN_TITLE, "Binder IPC");
values.put(ArticleContract.COLUMN_BODY, "How processes communicate...");
Uri newUri = getContentResolver().insert(ArticleContract.CONTENT_URI, values);

Cursor cursor = getContentResolver().query(
    ArticleContract.CONTENT_URI,
    new String[]{ ArticleContract.COLUMN_ID, ArticleContract.COLUMN_TITLE },
    null, null, ArticleContract.COLUMN_TITLE + " ASC");
if (cursor != null) {
    try {
        int idx = cursor.getColumnIndexOrThrow(ArticleContract.COLUMN_TITLE);
        while (cursor.moveToNext()) {
            String title = cursor.getString(idx);
        }
    } finally { cursor.close(); }
}`}
      />

      <h2>Manifest Declaration and Permissions</h2>

      <CodeBlock
        title="Provider Declaration in AndroidManifest.xml"
        language="xml"
        code={`lt;provider
    android:name=".ArticleProvider"
    android:authorities="com.example.app.provider"
    android:exported="false"
    android:readPermission="com.example.app.READ_ARTICLES"
    android:writePermission="com.example.app.WRITE_ARTICLES"
    android:grantUriPermissions="true" /&gt;`}
      />

      <p>
        Access to a provider is controlled by permissions. The <code>android:exported</code>
        attribute controls whether other applications can access the provider at all.
        <code> android:readPermission</code> and <code>android:writePermission</code> require
        callers to hold declared permissions. <code>grantUriPermissions</code> together with
        Intent flags such as <code>FLAG_GRANT_READ_URI_PERMISSION</code> allows temporary,
        per-URI access without granting a global permission — the mechanism used by
        <code> FileProvider</code>.
      </p>

      <Callout type="warning" title="Always Use Parameterized Selections">
        Never build selection strings by concatenating untrusted input. Doing so exposes the
        provider to SQL injection. Always pass values through the <code>selectionArgs</code>
        array so they are bound safely by SQLite.
      </Callout>

      <Callout type="note" title="onCreate Runs on the Main Thread">
        A provider's <code>onCreate()</code> is called during application startup on the main
        thread, before <code>Application.onCreate()</code> completes in some cases. Keep it fast:
        do not open databases or perform I/O there. Initialize lazily on first access instead.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Define a contract class holding the authority, paths, columns, and MIME types</li>
        <li>Use a <code>UriMatcher</code> to route URIs to operations</li>
        <li>Call <code>notifyChange()</code> after writes and <code>setNotificationUri()</code> on cursors to support observers</li>
        <li>Always close cursors, ideally with Kotlin's <code>use</code> block</li>
        <li>Set <code>android:exported="false"</code> unless external access is intentionally required</li>
        <li>Use <code>FileProvider</code> and temporary URI permissions to share files securely</li>
        <li>Keep <code>onCreate()</code> lightweight and initialize storage lazily</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Concatenating user input into selection strings, enabling SQL injection</li>
        <li>Leaving a provider exported by default and exposing private data</li>
        <li>Forgetting to notify observers after modifying data</li>
        <li>Performing heavy initialization in <code>onCreate()</code>, slowing app startup</li>
        <li>Failing to close cursors, leaking resources</li>
        <li>Returning an incorrect or null MIME type from <code>getType()</code></li>
      </ul>

      <h2>Interview Questions</h2>

      <ul>
        <li>What is the structure of a content URI and what does each part mean?</li>
        <li>How does a client access a ContentProvider, and why not call it directly?</li>
        <li>What is the difference between the <code>dir</code> and <code>item</code> MIME types?</li>
        <li>How do temporary URI permissions differ from read/write permissions?</li>
        <li>Why must provider selections use parameterized arguments?</li>
        <li>On which thread does <code>onCreate()</code> run, and what are the implications?</li>
      </ul>

      <QuizCard
        question="In the URI content://com.example.app.provider/articles/5, what is '5'?"
        options={['The authority', 'The scheme', 'A row id selecting a single item', 'The MIME type']}
        correctIndex={2}
        explanation="The trailing number is the id segment. It selects a single row (item) within the 'articles' path. The authority is com.example.app.provider and the scheme is content://."
      />

      <QuizCard
        question="Which class do client applications use to access a ContentProvider?"
        options={['ContentProvider', 'ContentResolver', 'ContentValues', 'CursorLoader']}
        correctIndex={1}
        explanation="Clients call methods on a ContentResolver (obtained from a Context). The resolver routes the call by authority to the owning ContentProvider, crossing processes via Binder IPC when needed."
      />

      <QuizCard
        question="What MIME type prefix indicates a URI referring to multiple rows?"
        options={[
          'vnd.android.cursor.item',
          'vnd.android.cursor.dir',
          'application/octet-stream',
          'text/uri-list'
        ]}
        correctIndex={1}
        explanation="vnd.android.cursor.dir/... indicates a directory (multiple rows), while vnd.android.cursor.item/... indicates a single item (one row)."
      />

      <ExerciseCard
        title="Add a Search Path"
        description="Extend ArticleProvider with a new URI path 'articles/search/*' that filters articles by a title keyword captured from the last path segment. Add the UriMatcher entry, handle it in query(), and return the correct dir MIME type."
        difficulty="Intermediate"
        solution={`/ UriMatcher
addURI(AUTHORITY, "articles/search/*", ARTICLE_SEARCH)

// query()
ARTICLE_SEARCH -> {
    val keyword = uri.lastPathSegment
    db.query("articles", projection, "title LIKE ?",
        arrayOf("%" + keyword + "%"), null, null, sortOrder)
}

// getType()
ARTICLE_SEARCH -> ArticleContract.MIME_DIR`}
      />

      <ExerciseCard
        title="Secure File Sharing with FileProvider"
        description="Configure a FileProvider to share a generated PDF from internal storage with another app via an ACTION_VIEW Intent, granting temporary read access without a global permission."
        difficulty="Advanced"
        solution={`/ Manifest
&lt;provider
    android:name="androidx.core.content.FileProvider"
    android:authorities="com.example.app.fileprovider"
    android:exported="false"
    android:grantUriPermissions="true"&gt;
    &lt;meta-data android:name="android.support.FILE_PROVIDER_PATHS"
        android:resource="@xml/file_paths" /&gt;
&lt;/provider&gt;

// Code
val uri = FileProvider.getUriForFile(this, "com.example.app.fileprovider", pdfFile)
val intent = Intent(Intent.ACTION_VIEW).apply {
    setDataAndType(uri, "application/pdf")
    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
}
startActivity(intent)`}
      />

      <h2>Summary</h2>

      <p>
        A ContentProvider exposes structured data through a uniform CRUD interface addressed by
        content URIs of the form <code>content://authority/path/id</code>. Clients access it
        through a ContentResolver, which routes calls by authority across process boundaries. A
        provider uses a UriMatcher to dispatch operations, returns typed cursors and MIME types,
        and notifies observers of changes. Access is secured through export settings,
        read/write permissions, and temporary per-URI grants. Providers underpin platform data
        sharing, secure file sharing via FileProvider, and change observation, and must always
        use parameterized queries and lightweight initialization.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/broadcast-receivers" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Broadcast Receivers
        </Link>
        <Link to="/part1/intents" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Intents →
        </Link>
      </div>
    </div>
  )
}
