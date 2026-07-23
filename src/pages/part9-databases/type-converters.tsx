import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function TypeConvertersPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Room Type Converters</h1>

      <h2>Definition</h2>
      <p>
        SQLite stores a limited set of column affinities: NULL, INTEGER, REAL, TEXT, and BLOB.
        Room cannot persist arbitrary Kotlin/Java types directly. A <code>TypeConverter</code> is a
        method that maps a custom type to one of those supported storage types on write, and back
        on read. Converters are grouped in a class annotated <code>@TypeConverters</code> and
        registered at the Database, DAO, Entity, or field level to scope their visibility.
      </p>

      <h2>Why Converters Are Needed</h2>
      <p>
        Entities commonly hold non-primitive fields: <code>Date</code>/<code>Instant</code>,
        <code>UUID</code>, enums, <code>List&lt;String&gt;</code>, <code>LocalDate</code>, or nested
        value objects. Because SQLite has no native representation, Room requires an explicit,
        unambiguous conversion to a stored type (typically <code>Long</code> for epochs or
        <code>String</code> for JSON). Without a registered converter, the build fails with
        "Cannot figure out how to save this field".
      </p>

      <Diagram
        title="Converter bidirectional mapping"
        chart={`flowchart LR
    A[Entity: Instant] --> B[TypeConverter.toLong]
    B --> C[SQLite INTEGER column]
    C --> D[TypeConverter.fromLong]
    D --> E[Entity: Instant]`}
      />

      <h2>Defining Converters</h2>
      <p>
        A converter class contains <code>@TypeConverter</code> methods in pairs: one for
        <code>CustomType -&gt; StoredType</code> and one for <code>StoredType -&gt; CustomType</code>.
        Room picks the matching method by parameter and return types during code generation. Store
        converters at the <code>@Database</code> level to make them available to all entities and
        DAOs; narrower scope (DAO/Entity/field) restricts them. The same converter class must
        provide both directions for round-tripping.
      </p>

      <CodeBlock
        title="Date/Instant and list converters"
        language="kotlin"
        kotlin={`class Converters {
    @TypeConverter fun instantToLong(v: Instant?): Long? = v?.toEpochMilli()

    @TypeConverter fun longToInstant(v: Long?): Instant? =
        v?.let { Instant.ofEpochMilli(it) }

    @TypeConverter fun listToJson(v: List<String>): String =
        Json.encodeToString(v)

    @TypeConverter fun jsonToList(v: String): List<String> =
        Json.decodeFromString(v)
}

@Database(
    entities = [Note::class],
    version = 1,
    exportSchema = true
)
@TypeConverters(Converters::class)
abstract class AppDatabase : RoomDatabase()`}
        java={`public class Converters {
    @TypeConverter
    public Long instantToLong(Date d) { return d == null ? null : d.getTime(); }
    @TypeConverter
    public Date longToInstant(Long v) { return v == null ? null : new Date(v); }
}`}
      />

      <h2>Converters on Enums</h2>
      <p>
        Enums can be stored as their <code>name()</code> string or <code>ordinal()</code> int. The
        string form is robust to reordering; the ordinal form is compact but breaks if enum
        constants are reordered. Provide both conversion functions and store as TEXT to avoid
        silent corruption. An unknown string should map to a safe default to tolerate schema drift.
      </p>

      <CodeBlock
        title="Enum converter with safe default"
        language="kotlin"
        kotlin={`enum class Priority { LOW, MEDIUM, HIGH }

class Converters {
    @TypeConverter fun priorityToStr(p: Priority): String = p.name
    @TypeConverter fun strToPriority(s: String): Priority =
        Priority.values().firstOrNull { it.name == s } ?: Priority.LOW
}`}
        java={`public class Converters {
    @TypeConverter public String p(Priority p) { return p.name(); }
    @TypeConverter public Priority p(String s) {
        for (Priority p : Priority.values()) if (p.name().equals(s)) return p;
        return Priority.LOW;
    }
}`}
      />

      <h2>Nested Objects and @Embedded</h2>
      <p>
        For a fixed-shape nested value object, prefer <code>@Embedded</code>, which flattens the
        object's fields into the same table with a prefix. Use a <code>TypeConverter</code> when the
        nested structure is dynamic, repeated (a list), or you explicitly want a single serialized
        column. <code>@Embedded</code> avoids parsing overhead; converters avoid schema changes for
        evolving structures.
      </p>

      <CodeBlock
        title="@Embedded vs converter"
        language="kotlin"
        kotlin={`// Embedded: fields become columns (address_street, address_city)
data class Address(@ColumnInfo(name = "street") val street: String,
                   @ColumnInfo(name = "city") val city: String)

@Entity
data class User(@PrimaryKey val id: Long,
                @Embedded(prefix = "address_") val address: Address)

// Converter: whole list stored as one TEXT column
@Entity
data class Note(@PrimaryKey val id: Long,
                val tags: List<String> /* uses listToJson converter */)`}
        java={`@Entity
public class User {
    @PrimaryKey public long id;
    @Embedded(prefix = "address_") public Address address;
}`}
      />

      <Diagram
        title="Scope resolution of converters"
        chart={`flowchart TD
    A[@TypeConverters at Database] --> B[All entities & DAOs]
    C[@TypeConverters at DAO] --> D[That DAO only]
    E[@TypeConverters at Entity] --> F[That entity's fields]
    G[@TypeConverters at field] --> H[That field only]`}
      />

      <Callout type="important" title="Converter ambiguity">
        If two converters in scope map the same pair of types, Room fails the build with an
        ambiguity error. Keep converter classes small and register them at the narrowest scope that
        covers usage to prevent clashes across entities.
      </Callout>

      <QuizCard
        question="What storage types can SQLite/Room persist natively?"
        options={[
          'Only String',
          'NULL, INTEGER, REAL, TEXT, BLOB',
          'Any Kotlin object',
          'Only primitives'
        ]}
        correctIndex={1}
        explanation="SQLite columns use five affinities: NULL, INTEGER, REAL, TEXT, BLOB. Room requires a TypeConverter for any other type, mapping it to one of these."
      />

      <QuizCard
        question="Where should you register a converter to make it available to every entity and DAO?"
        options={['On a single @Query method', 'On the @Database class', 'Inside the Entity constructor', 'It is global by default']}
        correctIndex={1}
        explanation="Annotating the @Database class with @TypeConverters(Converters::class) exposes the converters to all entities and DAOs. Narrower scopes limit visibility and can cause 'cannot figure out how to save' errors."
      />

      <ExerciseCard
        title="UUID and LocalDate converters"
        description="Write a Converters class that maps java.util.UUID <-> String and java.time.LocalDate <-> String (ISO format), register it at the database level, and apply it to an Entity with a uuid primary key column and a dueDate column."
        difficulty="Intermediate"
        solution={`class Converters {
    @TypeConverter fun uuidToStr(u: UUID?): String? = u?.toString()
    @TypeConverter fun strToUuid(s: String?): UUID? = s?.let(UUID::fromString)
    @TypeConverter fun dateToStr(d: LocalDate?): String? = d?.toString()
    @TypeConverter fun strToDate(s: String?): LocalDate? = s?.let(LocalDate::parse)
}

@Entity
data class Task(
    @PrimaryKey val uuid: UUID,
    val dueDate: LocalDate
)

@Database(entities = [Task::class], version = 1)
@TypeConverters(Converters::class)
abstract class AppDb : RoomDatabase()`}
      />

      <h2>Summary</h2>
      <p>
        TypeConverters bridge SQLite's five storage affinities and arbitrary domain types. Register
        them at the appropriate scope, always provide both directions, prefer
        <code>@Embedded</code> for fixed structures, and use string storage for enums to stay
        resilient to reordering.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part9/datastore" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: DataStore
        </Link>
        <Link to="/part9/migrations" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Migrations →
        </Link>
      </div>
    </div>
  )
}
