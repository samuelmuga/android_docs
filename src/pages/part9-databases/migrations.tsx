import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function MigrationsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Room Migrations</h1>

      <h2>Definition</h2>
      <p>
        A Room <code>Migration</code> defines how to transform an on-device database from one schema
        version to the next. Room stores the current version in the <code>user_version</code> field
        of the SQLite file header. When the app's <code>@Database(version = N)</code> is higher than
        the stored version, Room runs the sequence of migrations from the old version to the new one,
        then verifies the resulting schema matches the generated schema via
        <code>RoomDatabase.Builder</code>'s validation.
      </p>

      <h2>Migration Class</h2>
      <p>
        A <code>Migration(startVersion, endVersion)</code> implements <code>migrate(db:
        SupportSQLiteDatabase)</code>. Inside, you execute DDL such as <code>ALTER TABLE</code>,
        <code>CREATE TABLE</code>, and <code>CREATE INDEX</code>. The migration must produce exactly
        the schema Room expects for <code>endVersion</code>; otherwise Room throws
        <code>IllegalStateException</code> from schema validation (unless that check is disabled,
        which is unsafe for release).
      </p>

      <CodeBlock
        title="Defining sequential migrations"
        language="kotlin"
        kotlin={`al MIGRATION_1_2 = object : Migration(1, 2) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0")
    }
}

val MIGRATION_2_3 = object : Migration(2, 3) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL(
            """CREATE TABLE notes_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                body TEXT,
                pinned INTEGER NOT NULL DEFAULT 0,
                reminder_at INTEGER
            )"""
        )
        db.execSQL(
            """INSERT INTO notes_new (id, title, body, pinned)
               SELECT id, title, body, pinned FROM notes"""
        )
        db.execSQL("DROP TABLE notes")
        db.execSQL("ALTER TABLE notes_new RENAME TO notes")
    }
}

Room.databaseBuilder(ctx, AppDatabase::class.java, "app.db")
    .addMigrations(MIGRATION_1_2, MIGRATION_2_3)
    .build()`}
        java={`igration MIGRATION_1_2 = new Migration(1, 2) {
    @Override public void migrate(SupportSQLiteDatabase db) {
        db.execSQL("ALTER TABLE notes ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0");
    }
};`}
      />

      <Diagram
        title="Migration chain execution"
        chart={`lowchart LR
    A[Stored v1] -->|MIGRATION_1_2| B[v2 schema]
    B -->|MIGRATION_2_3| C[v3 schema]
    C --> D[Validate against generated v3]
    D --> E[Open ready]`}
      />

      <h2>Version Updates</h2>
      <p>
        Bump <code>version</code> on the <code>@Database</code> annotation and provide a migration for
        every gap between the previous and new version. Room applies migrations in ascending order
        until the database reaches the requested version. If no migration path exists for a required
        interval, Room raises an <code>IllegalStateException</code> at open time &mdash; unless a
        destructive fallback is configured.
      </p>

      <h2>fallbackToDestructiveMigration</h2>
      <p>
        <code>.fallbackToDestructiveMigration()</code> instructs Room to drop and recreate the
        database (losing all data) when no migration matches. It can be scoped with
        <code>.fallbackToDestructiveMigrationOnDowngrade()</code> (only on version decrease) or
        <code>.fallbackToDestructiveMigrationFrom(startVersions)</code> (only from specific old
        versions). Use destructive fallback only for debug builds or unrecoverable schema changes;
        production data loss harms users.
      </p>

      <CodeBlock
        title="Destructive fallback strategies"
        language="kotlin"
        kotlin={`oom.databaseBuilder(ctx, AppDatabase::class.java, "app.db")
    .addMigrations(MIGRATION_1_2)
    // Drop & recreate only when downgrading
    .fallbackToDestructiveMigrationOnDowngrade()
    .build()

// Or only from specific legacy versions:
Room.databaseBuilder(ctx, AppDatabase::class.java, "app.db")
    .fallbackToDestructiveMigrationFrom(1, 2)
    .build()`}
        java={`oom.databaseBuilder(ctx, AppDatabase.class, "app.db")
    .fallbackToDestructiveMigrationOnDowngrade()
    .build();`}
      />

      <h2>Schema Export and Validation</h2>
      <p>
        With <code>exportSchema = true</code> and the <code>room.schemaLocation</code> Gradle
        argument, Room writes each version's schema JSON to a directory. Room reads these at runtime
        to validate that a migration produced the exact expected schema, catching mistakes like a
        missing column or wrong type. Keep exported schemas in version control; they are the
        migration contract.
      </p>

      <CodeBlock
        title="Gradle schema export"
        language="kotlin"
        kotlin={`/ build.gradle.kts
android {
    defaultConfig {
        kotlinOptions {
            freeCompilerArgs += listOf(
                "room.schemaLocation=\$projectDir/schemas"
            )
        }
    }
}
// @Database(entities = [...], version = 3, exportSchema = true)`}
        java={`/ build.gradle
defaultConfig {
    javaCompileOptions {
        annotationProcessorOptions {
            arguments += ["room.schemaLocation": "\$projectDir/schemas"]
        }
    }
}`}
      />

      <Diagram
        title="Validation failure path"
        chart={`tateDiagram-v2
    [*] --> Open
    Open --> FindMigration
    FindMigration --> Apply: path exists
    FindMigration --> Destructive: fallback set
    FindMigration --> Error: no path, no fallback
    Apply --> Validate
    Validate --> Ready: schema matches
    Validate --> Error: mismatch
    Error --> [*]`}
      />

      <Callout type="warning" title="DEFAULT values are not applied on ALTER TABLE for existing rows">
        <code>ALTER TABLE ... ADD COLUMN ... DEFAULT 0</code> sets the default for new rows, but
        Room's schema expectation and existing row values must be consistent. For non-null columns
        added to a populated table, supply a default or backfill existing rows in the same
        migration. Testing migrations on a copy of real data is essential.
      </Callout>

      <QuizCard
        question="What happens at runtime if the stored DB version is lower than @Database version but no migration path exists and no fallback is set?"
        options={['Room silently creates a new DB', 'Room throws IllegalStateException on open', 'Room uses the old schema', 'Room downgrades automatically']}
        correctIndex={1}
        explanation="Without a matching Migration and without a destructive fallback, Room cannot reconcile versions and throws IllegalStateException when the database is opened, preventing a corrupted schema."
      />

      <QuizCard
        question="Which Gradle option lets Room validate a migration against the exact expected schema?"
        options={['minifyEnabled', 'exportSchema + room.schemaLocation', 'useProguardRules', 'kapt.includeCompileClasspath']}
        correctIndex={1}
        explanation="Setting exportSchema = true and room.schemaLocation writes per-version schema JSON that Room uses at runtime to validate that migrate() produced the expected schema."
      />

      <ExerciseCard
        title="Add a column with backfill"
        description="Write a migration from version 3 to 4 that adds a non-null 'archived INTEGER NOT NULL DEFAULT 0' column to notes, and backfills existing rows to archived = 0 (or any rule you choose) so validation passes on a populated database."
        difficulty="Intermediate"
        solution={`al MIGRATION_3_4 = object : Migration(3, 4) {
    override fun migrate(db: SupportSQLiteDatabase) {
        db.execSQL("ALTER TABLE notes ADD COLUMN archived INTEGER NOT NULL DEFAULT 0")
        db.execSQL("UPDATE notes SET archived = 0 WHERE archived IS NULL")
    }
}
// Register with addMigrations(MIGRATION_3_4) and bump @Database version to 4.`}
      />

      <h2>Summary</h2>
      <p>
        Room migrations transform a database from one version to the next via
        <code>Migration.migrate()</code>, validated against exported schemas. Provide a path for
        every version gap; restrict destructive fallback to downgrades or debug. Test migrations on
        real data to avoid validation failures and data loss.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part9/type-converters" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Type Converters
        </Link>
        <Link to="/part10/workmanager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: WorkManager →
        </Link>
      </div>
    </div>
  )
}
