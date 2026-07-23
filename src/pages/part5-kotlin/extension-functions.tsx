import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ExtensionFunctionsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Extension Functions</h1>

      <p>
        Extension functions allow you to extend a class with new functionality without
        inheriting from the class or using design patterns such as Decorator. They are
        declared outside the class they extend, yet they behave as if they were methods
        of that class.
      </p>

      <h2>Extension Functions</h2>

      <p>
        An extension function is declared with the receiver type as a prefix. Inside the
        function body, <code>this</code> refers to the receiver object. Extension functions
        are resolved statically at compile time, meaning they do not actually modify the
        class.
      </p>

      <CodeBlock
        title="Extension Function Example"
        language="kotlin"
        code={`// Extension function on String
fun String.toTitleCase(): String {
    return split(" ").joinToString(" ") { word -&gt;
        word.replaceFirstChar { it.uppercase() }
    }
}

// Extension function on Context
fun Context.showToast(message: String, duration: Int = Toast.LENGTH_SHORT) {
    Toast.makeText(this, message, duration).show()
}

// Extension function on Activity for permission handling
fun Activity.requestPermissionCompat(
    permission: String,
    requestCode: Int
) {
    ActivityCompat.requestPermissions(this, arrayOf(permission), requestCode)
}

// Usage
val title = "android kotlin basics".toTitleCase()
this.showToast("Hello from extension")
requestPermissionCompat(Manifest.permission.CAMERA, 1001)`}
      />

      <h2>Generic Extension Functions</h2>

      <p>
        Extension functions can be generic, operating on any type that satisfies the
        constraint. This is especially useful for creating reusable utilities across
        different types.
      </p>

      <CodeBlock
        title="Generic Extensions"
        language="kotlin"
        code={`// Generic extension on Collection
fun &lt;T&gt; Collection&lt;T&gt;.secondOrNull(): T? {
    return if (size &gt;= 2) this.toList()[1] else null
}

// Generic extension with reified type for Fragment
inline fun &lt;reified T&gt; Fragment.findNavController(): NavController {
    return findNavController()
}

// Extension on List with constraint
fun &lt;T&gt; List&lt;T&gt;.splitAt(index: Int): Pair&lt;List&lt;T&gt;, List&lt;T&gt;&gt; {
    return Pair(subList(0, index.coerceAtMost(size)), subList(index.coerceAtMost(size), size))
}`}
      />

      <h2>Infix Notation</h2>

      <p>
        Use the <code>infix</code> keyword to call single-parameter extension functions
        without using the dot or parentheses. This is useful for arithmetic-like DSLs.
      </p>

      <CodeBlock
        title="Infix Functions"
        language="kotlin"
        code={`infix fun Int.times(s: String) = s.repeat(this)
infix fun &lt;T&gt; List&lt;T&gt;.pairWith(other: &lt;T&gt;) = this to other
infix fun String.equalsIgnoreCase(other: String) = this.equals(other, ignoreCase = true)

// Usage with infix notation
val stars = 5 times "*"
val pair = listOf("a") pairWith "b"
val same = "Kotlin" equalsIgnoreCase "kotlin"`}
      />

      <h2>Extension Properties</h2>

      <p>
        Extension properties allow you to add computed properties to a class without
        modifying its source. They behave like regular properties but do not hold backing
        fields. Only getters can be defined for val properties; both getter and setter are
        allowed for var properties if the class provides mutable backing storage (rare).
      </p>

      <CodeBlock
        title="Extension Properties"
        language="kotlin"
        code={`// Extension property on Activity
val Activity.isFinishingSafe: Boolean
    get() = isFinishing || isDestroyed

// Extension property on String
val String.isValidEmail: Boolean
    get() = Pattern.compile("[a-zA-Z0-9._%+-]+@[a-z0-9.-]+.[a-z]{2,}")
        .matcher(this).matches()

// Extension property on Fragment
val Fragment.viewModelFactory: ViewModelProvider.Factory
    get() = ViewModelProvider.NewInstanceFactory()

// Usage
if (activity !isFinishingSafe) {
    dialog.show(supportFragmentManager, "tag")
}

if ("test@example.com".isValidEmail) {
    sendWelcomeEmail()
}`}
      />

      <h2>Companion Object Extensions</h2>

      <p>
        Extension functions can also be declared on companion objects, allowing you to
        treat factory methods and singleton behavior as if they were part of the
        companion object itself.
      </p>

      <CodeBlock
        title="Companion Object Extensions"
        language="kotlin"
        code={`class User private constructor(val id: String, val name: String) {
    companion object
}

// Extension on companion object
fun User.Companion.create(id: String, name: String): User {
    return User(id, name.uppercase())
}

fun User.Companion.createAnonymous(): User {
    return User("anon", "Anonymous")
}

// Usage
val user = User.create("u_123", "android")
val guest = User.createAnonymous()`}
      />

      <Diagram
        title="Extension Mechanism"
        chart={`flowchart LR
    A[Receiver Class] --> B[Extension Function]
    B --> C[Compile-Time Resolution]
    C --> D[Static Dispatch]
    
    E[Caller] --> F[receiver.function args]
    F --> G[Transformed to functionClass args]
    G --> H[No Modification to Class]`}
      />

      <h2>Extension Functions vs Member Functions</h2>

      <p>
        When a class already defines a member function with the same signature, the
        member function always takes precedence over an extension function with the same
        name. This is known as static dispatch and can surprise developers expecting
        polymorphic behavior.
      </p>

      <CodeBlock
        title="Resolution Order"
        language="kotlin"
        code={`class Example {
    fun print() = println("Member")
}

fun Example.print() = println("Extension")

val ex = Example()
ex.print()  // Prints "Member", not "Extension"`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`// Java equivalent using utility class
public final class StringUtils {
    private StringUtils() {}

    public static String toTitleCase(String input) {
        StringBuilder result = new StringBuilder();
        boolean nextTitleCase = true;
        for (char c : input.toCharArray()) {
            if (Character.isSpaceChar(c)) {
                nextTitleCase = true;
            } else if (nextTitleCase) {
                result.append(Character.toTitleCase(c));
                nextTitleCase = false;
            } else {
                result.append(Character.toLowerCase(c));
            }
        }
        return result.toString();
    }
}

// Usage
String title = StringUtils.toTitleCase(rawString);`}
      />

      <Callout type="note" title="Extensions and Nullable Receivers">
        Extension functions can be defined on nullable receiver types. Inside the
        extension function, <code>this</code> can be null, allowing safe null handling
        naturally.
      </Callout>

      <CodeBlock
        title="Nullable Receiver Extension"
        language="kotlin"
        code={`fun String?.toSafeString(): String {
    return this ?: "default"
}

val result: String? = null
println(result.toSafeString())  // default`}
      />

      <h2>Common Mistakes</h2>

      <ul>
        <li>Expecting extension functions to be overridden polymorphically (they are statically dispatched)</li>
        <li>Defining extension functions inside classes unnecessarily; keep them top-level for discoverability</li>
        <li>Using extensions as a substitute for proper architecture when a separate class is clearer</li>
        <li>Forgetting that extension functions do not have access to private members of the receiver</li>
      </ul>

      <QuizCard
        question="Why might extension functions not be overridden in subclasses?"
        options={[
          'They are declared private',
          'They are resolved statically, not dynamically',
          'Kotlin does not support overriding',
          'They are not part of the class definition'
        ]}
        correctIndex={1}
        explanation="Extension functions are resolved statically at compile time based on the declared type, not the runtime type. A member function always wins when the same signature exists in the class hierarchy."
      />

      <QuizCard
        question="Which of the following is true about extension properties?"
        options={[
          'They can back fields in the extended class',
          'They cannot have backing fields unless the original class provides one',
          'They must always be mutable',
          'They cannot have getters'
        ]}
        correctIndex={1}
        explanation="Extension properties cannot store state because they do not add fields to the class. They can only provide computed values via getter (and setter for var in limited cases)."
      />

      <ExerciseCard
        title="View Binding Extensions"
        description="Create extension functions and properties for Android Views. Write an extension function on Activity that sets up a RecyclerView with an adapter and layout manager in one call. Write an extension property on Fragment that returns the ViewModel scoped to that fragment."
        difficulty="Intermediate"
        solution={`// Extension function on Activity
fun &lt;T&gt; Activity.setupRecyclerView(
    recyclerView: RecyclerView,
    adapter: RecyclerView.Adapter&lt;*&gt;,
    layoutManager: RecyclerView.LayoutManager? = null
) {
    recyclerView.adapter = adapter
    recyclerView.layoutManager = layoutManager ?: LinearLayoutManager(this)
    recyclerView.setHasFixedSize(true)
}

// Extension property on Fragment
inline fun &lt;reified VM : ViewModel&gt; Fragment.viewModel(): Lazy&lt;VM&gt; {
    return viewModel { ViewModelProvider(this)[VM::class.java] }
}

// Usage
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setupRecyclerView(recyclerView, ItemAdapter())
    }
}

class MainFragment : Fragment(R.layout.fragment_main) {
    private val viewModel: MainViewModel by viewModel()
}`}
      />

      <ExerciseCard
        title="Fluent String Parser"
        description="Design a DSL for parsing and transforming strings using extension functions. Include functions for trimming, replacing, validating, and converting to different data types. Use infix notation for transformations."
        difficulty="Advanced"
        solution={`infix fun String.trimTo(maxLen: Int): String =
    trim().take(maxLen)

infix fun String.replaceAll(from: Char, to: Char): String =
    replace(from, to)

infix fun String.validate(predicate: (String) -&gt; Boolean): Boolean =
    predicate(this)

fun String.toIntSafe(default: Int = 0): Int =
    toIntOrNull() ?: default

fun String.toDoubleSafe(default: Double = 0.0): Double =
    toDoubleOrNull() ?: default

// Usage
val result = "   Hello World   "
    .trimTo(5)
    .replaceAll('l', 'L')
    .validate { it == "HeLLo" }
`}
      />

      <h2>Summary</h2>

      <p>
        Extension functions and properties provide a powerful mechanism to augment existing
        types without inheritance or delegation wrappers. They are central to Android
        utility libraries, enabling cleaner APIs for Views, Context, and standard library
        types. Remember that extensions are statically dispatched and do not have access to
        private members.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part5/dsls" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: DSLs
        </Link>
        <Link to="/part5/generics" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Generics →
        </Link>
      </div>
    </div>
  )
}
