import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DslsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Kotlin DSLs</h1>

      <p>
        A Domain-Specific Language (DSL) is a limited, specialized language designed for a
        specific problem domain. Kotlin's type-safe builders, extension functions, and
        trailing lambdas make it uniquely suited for creating internal DSLs that feel
        natural and compile-time safe.
      </p>

      <h2>Definition</h2>

      <p>
        A Kotlin DSL is a set of functions, properties, and conventions built within Kotlin
        itself that allow you to express a specific domain in a concise, readable way.
        Unlike external DSLs, Kotlin DSLs share the same type system and runtime, providing
        full IDE support including autocompletion, refactoring, and compile-time safety.
      </p>

      <h2>Builder Pattern with Trailing Lambdas</h2>

      <p>
        The builder pattern uses an object to incrementally construct another object. In
        Kotlin, trailing lambdas allow you to pass the configuration block outside the
        parentheses, resulting in clean, declarative syntax. The <code>apply</code>,
        <code>also</code>, <code>let</code>, <code>run</code>, and
        <code>takeIf</code> scope functions are commonly used to implement builder-like logic.
      </p>

      <CodeBlock
        title="Scope Functions and Builders"
        language="kotlin"
        code={`al intent = Intent(this, DetailActivity::class.java).apply {
    putExtra("item_id", 42)
    putExtra("user_name", "Android")
    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
}

val notification = Notification.Builder(channelId).run {
    setContentTitle("Update")
    setContentText("New version available")
    setSmallIcon(R.drawable.ic_notification)
    build()
}

val user = User().also {
    it.id = generateId()
    it.name = "Android User"
    it.role = Role.USER
}

val name: String? = "Kotlin"
val length = name?.let { it.length } ?: 0  // Returns 5

val theme = Theme.SYSTEM.takeIf { isSystemThemeAvailable() } ?: Theme.LIGHT`}
      />

      <h2>Type-Safe Builders</h2>

      <p>
        Type-safe builders use a combination of functions with receiver types, extension
        functions, and infix notation. They allow you to construct nested object graphs
        using a declarative syntax. The compiler validates every element, catching errors
        at compile time rather than runtime.
      </p>

      <CodeBlock
        title="Type-Safe HTML Builder"
        language="kotlin"
        code={`lass Tag(val name: String) {
    private val children = mutableListOf&lt;Tag&gt;()
    private val attributes = mutableMapOf&lt;String, String&gt;()

    fun toString(indent: String = ""): String {
        val attrStr = if (attributes.isEmpty()) "" else
            attributes.entries.joinToString(" ") { "\${it.key}=\"\${it.value}\"" }
        return if (children.isEmpty()) {
            "&lt;\\$indent\\$name \\$attrStr/&gt;"
        } else {
            val childrenStr = children.joinToString("\n") { it.toString(indent + "  ") }
            "&lt;\\$indent\\$name \\$attrStr&gt;\n\\$childrenStr\n\\$indent&lt;/\\$name&gt;"
        }
    }

    fun addChild(tag: Tag) = children.add(tag)
}

fun html(init: Tag.() -&gt; Unit): Tag {
    return Tag("html").apply(init)
}

fun Tag.head(init: Tag.() -&gt; Unit) {
    addChild(Tag("head").apply(init))
}

fun Tag.body(init: Tag.() -&gt; Unit) {
    addChild(Tag("body").apply(init))
}

fun Tag.div(classes: String? = null, init: Tag.() -&gt; Unit) {
    val div = Tag("div").apply {
        if (classes != null) attributes["class"] = classes
        init()
    }
    addChild(div)
}

fun Tag.h1(text: String) {
    addChild(Tag("h1").apply { attributes["data-text"] = text })
}

// Usage
val document = html {
    head {
        div("title") {  }
    }
    body {
        div("container") {
            h1("Hello DSL")
        }
    }
}`}
      />

      <h2>Kotlin Scope Functions</h2>

      <p>
        Kotlin provides several scope functions that execute a block of code within the
        context of an object. They differ in how they reference the object and what they
        return.
      </p>

      <Diagram
        title="Scope Functions Comparison"
        chart={`lowchart LR
    A[Object] --> B{Scope Function}
    
    B -->|let| C[it / returns lambda result]
    B -->|run| D[this / returns lambda result]
    B -->|with| E[this / no receiver]
    B -->|also| F[it / returns original object]
    B -->|apply| G[this / returns original object]
    
    C --> H[Nullable null-safe chains]
    D --> I[Executing lambdas on non-null objects]
    E --> J[Grouping function calls on an object]
    F --> K[Side effects on objects]
    G --> L[Object configuration]`}
      />

      <h2>Infix Notation</h2>

      <p>
        You can call single-parameter functions using infix notation, making your DSL read
        like natural language. Mark a function with the <code>infix</code> keyword.
      </p>

      <CodeBlock
        title="Inix DSL Example"
        language="kotlin"
        code={`nfix fun StringStyled.named(name: String) {
    this.name = name
}

infix fun StringStyled.withColor(color: Color) {
    this.color = color
}

val styled = StringStyled("text") named "primary" with Color.BLUE`}
      />

      <h2>Gradle-Style DSLs</h2>

      <p>
        Gradle and many Android libraries use Kotlin DSLs to replace XML with type-safe,
        programmatic configuration. These DSLs leverage functions with receivers and
        trailing lambdas to create fluent interfaces.
      </p>

      <CodeBlock
        title="Build Configuration DSL"
        language="kotlin"
        code={`/ build.gradle.kts equivalent
android {
    namespace = "com.example.weather"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.example.weather"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
        create("staging") {
            initWith(getByName("debug"))
            matchingFallbacks.add("debug")
        }
    }
}`}
      />

      <h2>Anko and KAndroid Patterns</h2>

      <p>
        Libraries like Anko and KAndroid demonstrate how DSLs can replace verbonese
        Android APIs with concise, readable alternatives. Although Anko is deprecated, its
        patterns influenced modern libraries.
      </p>

      <CodeBlock
        title="DSL for Android UI"
        language="kotlin"
        code={`/ Hypothetical UI DSL
verticalLayout {
    val name = editText {
        hint = "Enter name"
        inputType = InputType.TYPE_CLASS_TEXT
    }
    val password = editText {
        hint = "Password"
        inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
    }
    button("Login") {
        setOnClickListener {
            val username = name.text.toString()
            val pass = password.text.toString()
            login(username, pass)
        }
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`/ Java equivalent: verbose builder pattern
User user = User.builder()
    .setId(generateId())
    .setName("Android User")
    .setRole(Role.USER)
    .build();

// Notification
Notification notification = new Notification.Builder(channelId)
    .setContentTitle("Update")
    .setContentText("New version available")
    .setSmallIcon(R.drawable.ic_notification)
    .build();`}
      />

      <Callout type="note" title="DSLs in Modern Android">
        Jetpack Compose itself is a DSL. Composable functions use a type-safe builder DSL
        built on the Kotlin compiler plugin. Understanding DSLs is essential for
        understanding Compose's declarative syntax.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Keep DSLs small and focused on a single domain</li>
        <li>Use descriptive function names that read like sentences</li>
        <li>Prefer trailing lambdas for configuration blocks</li>
        <li>Leverage type inference and receiver types for concise syntax</li>
        <li>Avoid returning <code>Unit</code> from functions that are conceptually builders</li>
        <li>Document expected usage patterns for consumers of the DSL</li>
      </ul>

      <QuizCard
        question="Which scope function returns the original receiver object?"
        options={['let', 'run', 'apply', 'also']}
        correctIndex={3}
        explanation="also returns the original receiver object and is often used for side effects like logging or validation. apply also returns the original receiver, but uses 'this' instead of 'it'. let and run return the lambda result."
      />

      <QuizCard
        question="What makes a Kotlin DSL 'type-safe'?"
        options={[
          'It uses XML schemas',
          'All type checks are performed at compile time by the Kotlin compiler',
          'It uses runtime reflection',
          'It requires the @DSL annotation'
        ]}
        correctIndex={1}
        explanation="A type-safe DSL leverages the Kotlin type system and compiler. Errors such as passing invalid arguments or referencing non-existent properties are caught at compile time, not runtime."
      />

      <ExerciseCard
        title="SQL Query DSL"
        description="Build a simple type-safe SQL query DSL. Provide functions for select, from, where, orderBy, and limit. The DSL should return a String representation of the SQL query."
        difficulty="Advanced"
        solution={`lass QueryBuilder(private val table: String) {
    private val columns = mutableListOf&lt;String&gt;()
    var whereClause: String? = null
    var orderColumn: String? = null
    var limitValue: Int? = null

    fun select(vararg cols: String) {
        columns.addAll(cols)
    }

    fun where(condition: String) {
        whereClause = condition
    }

    fun orderBy(column: String) {
        orderColumn = column
    }

    fun limit(value: Int) {
        limitValue = value
    }

    fun build(): String {
        val cols = if (columns.isEmpty()) "*" else columns.joinToString(", ")
        var sql = "SELECT \$cols FROM \$table"
        whereClause?.let { sql += " WHERE \$it" }
        orderColumn?.let { sql += " ORDER BY \$it" }
        limitValue?.let { sql += " LIMIT \$it" }
        return sql
    }
}

infix fun String.select(vararg cols: String) = QueryBuilder(this).apply {
    select(*cols)
}

fun String.from(table: String) = QueryBuilder(table)

// Usage
val query = "user".from("users")
    .where("active = 1")
    .orderBy("created_at")
    .limit(10)
    .build()`}
      />

      <h2>Summary</h2>

      <p>
        DSLs allow you to create expressive, type-safe languages for specific domains
        within Kotlin. Use type-safe builders, scope functions, and infix notation to
        build APIs that are both concise and safe. Android networking, database, and UI
        libraries increasingly expose DSLs to reduce boilerplate.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part5/delegation" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Delegation
        </Link>
        <Link to="/part5/extension-functions" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Extension Functions →
        </Link>
      </div>
    </div>
  )
}
