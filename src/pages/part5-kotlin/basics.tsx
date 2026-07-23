import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function KotlinBasicsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Kotlin Basics</h1>

      <h2>Definition</h2>
      <p>
        Kotlin is a statically typed programming language that runs on the JVM and is
        fully interoperable with Java. It emphasizes conciseness, safety, and tooling.
        Google adopted Kotlin as the preferred language for Android in 2019.
      </p>

      <h2>Variables and Type Inference</h2>
      <p>
        Use <code>val</code> for read-only references and <code>var</code> for mutable
        references. The compiler infers types from initializers, eliminating much of the
        verbosity found in Java.
      </p>

      <CodeBlock
        title="Variable Declarations"
        language="kotlin"
        code={`al name: String = "Android"
var version: Int = 14
val apiLevel = 34
val isStable = true
val androidVersion = 14.0`}
      />

      <h2>Nullable Types</h2>
      <p>
        Kotlin distinguishes nullable (<code>String?</code>) from non-nullable
        (<code>String</code>) types. By default, a variable cannot hold <code>null</code>.
        Append <code>?</code> to allow null. The compiler enforces null-safety at compile
        time.
      </p>

      <CodeBlock
        title="Safe Calls and Elvis Operator"
        language="kotlin"
        code={`al nonNull: String = "hello"
val nullable: String? = null

val length = nonNull.length
val nullableLength = nullable?.length
val lengthOrDefault = nullable?.length ?: 0
val lengthOrThrow = nullable!!.length`}
      />

      <h2>Smart Casts</h2>
      <p>
        After a null check or type check, the compiler automatically casts the variable
        to the non-nullable or more specific type within the same scope.
      </p>

      <CodeBlock
        title="Smart Casts"
        language="kotlin"
        code={`un processString(value: String?) {
    if (value == null) return
    println(value.length)
}

fun processList(list: List<String?>) {
    for (item in list) {
        if (item != null) {
            println(item.length)
        }
    }
}`}
      />

      <h2>String Templates</h2>
      <p>
        Use <code>\$variable</code> for simple expressions and <code>\${expression}</code>
        for complex ones inside string literals.
      </p>

      <CodeBlock
        title="String Templates"
        language="kotlin"
        code={`al platform = "Android"
val version = 14
val message = "Welcome to \\$platform \\$version"
val expression = "Next version: \${version + 1}"`}
      />

      <h2>Control Flow Expressions</h2>
      <p>
        <code>if</code> and <code>when</code> are expressions that return values. They
        replace ternary operators and switch statements with more powerful syntax.
      </p>

      <CodeBlock
        title="If and When"
        language="kotlin"
        code={`al max = if (a > b) a else b

val feature = when (apiLevel) {
    21 -> "Material Design"
    23 -> "Runtime Permissions"
    26 -> "Background Limits"
    else -> "Legacy"
}`}
      />

      <h2>Functions</h2>
      <p>
        Functions are declared with <code>fun</code>. Parameters use
        <code>name: Type</code> notation. Functions support default arguments, named
        arguments, and can exist at the top level without a class wrapper.
      </p>

      <CodeBlock
        title="Function Examples"
        language="kotlin"
        code={`un greet(name: String): String = "Hello, \\$name!"
fun square(x: Int): Int = x * x

fun createNotification(
    title: String,
    message: String,
    priority: Int = 0,
    channelId: String = "default"
): Notification {
    return Notification.Builder()
        .setContentTitle(title)
        .setContentText(message)
        .setPriority(priority)
        .setChannelId(channelId)
        .build()
}`}
      />

      <Callout type="tip" title="Prefer val over var">
        Use <code>val</code> by default. Immutable references are easier to reason about,
        enable compiler optimizations, and prevent accidental modification.
      </Callout>

      <Diagram
        title="Kotlin Type Hierarchy"
        chart={`lowchart TD
    A[Kotlin Types] --> B[Any]
    B --> C[Number]
    B --> D[Char]
    B --> E[Boolean]
    B --> F[String]
    
    C --> G[Byte]
    C --> H[Short]
    C --> I[Int]
    C --> J[Long]
    C --> K[Float]
    C --> L[Double]
    
    M[Nullable Types] --> N[Any?]
    N --> O[Int?]
    N --> P[String?]
    N --> Q[Boolean?]`}
      />

      <QuizCard
        question="Which keyword declares a read-only variable reference in Kotlin?"
        options={['let', 'val', 'const', 'final']}
        correctIndex={1}
        explanation="val declares a read-only variable. The reference cannot be reassigned, though the object it points to may be mutable. var declares a mutable variable."
      />

      <QuizCard
        question="What does the ?. operator do?"
        options={[
          'Throws an exception if null',
          'Performs a safe call, returning null if the receiver is null',
          'Casts to a nullable type',
          'Compares two nullable objects'
        ]}
        correctIndex={1}
        explanation="The safe call operator ?. returns null if the receiver is null instead of throwing an exception."
      />

      <ExerciseCard
        title="Budget Calculator"
        description="Write a Kotlin function that calculates remaining budget after expenses. Use string templates for output and the Elvis operator to handle nullable values gracefully."
        difficulty="Beginner"
        solution={`un calculateBudget(income: Double?, expenses: Double?): String {
    val safeIncome = income ?: 0.0
    val safeExpenses = expenses ?: 0.0
    val remaining = safeIncome - safeExpenses
    return when {
        remaining > 0 -> "Surplus: \$\$remaining"
        remaining < 0 -> "Deficit: \$\${-remaining}"
        else -> "Balanced"
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        Kotlin basics cover variables with <code>val</code> and <code>var</code>,
        nullable types with <code>?</code>, smart casts, string templates, and expressive
        control flow expressions. These features reduce boilerplate and improve type safety.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/window-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: WindowManager
        </Link>
        <Link to="/part5/coroutines" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Coroutines →
        </Link>
      </div>
    </div>
  )
}
