import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function GenericsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Kotlin Generics</h1>

      <h2>Definition</h2>
      <p>
        Generics enable classes, interfaces, and functions to be parameterized by one or more type
        parameters, allowing type-safe reuse without casting. Kotlin's type system is
        invariant-by-default for generic declarations and provides explicit variance annotations
        (<code>out</code>, <code>in</code>) and type projections to express subtyping relationships
        between parameterized types.
      </p>

      <h2>Generic Classes and Functions</h2>
      <p>
        A generic class declares type parameters in angle brackets after the class name. The same
        syntax applies to functions, where the type parameter is declared before the return type.
        Type arguments are reified at the call site and erased at runtime for non-inline
        declarations.
      </p>

      <CodeBlock
        title="Generic class and function"
        kotlin={`class Box<T>(val value: T) {
    fun get(): T = value
}

fun <T> List<T>.secondOrNull(): T? =
    if (size >= 2) this[1] else null

fun main() {
    val box = Box(42)          // T inferred as Int
    val s: String = Box("x").get()
    println(listOf(1, 2, 3).secondOrNull())   // 2
}`}
        java={`class Box<T> {
    private final T value;
    Box(T value) { this.value = value; }
    T get() { return value; }
}

// Java generic methods also infer the type parameter
static <T> T secondOrNull(List<T> list) {
    return list.size() >= 2 ? list.get(1) : null;
}`}
      />

      <h2>Invariance</h2>
      <p>
        By default, <code>Box&lt;String&gt;</code> is not a subtype of <code>Box&lt;Any&gt;</code>{' '}
        even though <code>String</code> is a subtype of <code>Any</code>. This invariance prevents
        unsafe writes. The type system enforces that a generic class is a subtype of another only
        when the type arguments are identical, unless explicitly declared otherwise through variance.
      </p>

      <Diagram
        title="Invariance of Box<T>"
        chart={`classDiagram
    class Any
    class String
    String --|> Any
    class Box~T~
    class Box~String~
    class Box~Any~
    note for Box~String~ "NOT a subtype of Box~Any~"
    note for Box~Any~ "NOT a subtype of Box~String~"`}
      />

      <h2>Declaration-Site Variance</h2>
      <p>
        The <code>out</code> modifier on a type parameter makes it covariant: a
        <code> Producer&lt;out T&gt;</code> means <code>T</code> occurs only in
        <em>out</em> positions (return types), never in consuming positions. Conversely,
        <code>in</code> makes a type parameter contravariant: <code>Consumer&lt;in T&gt;</code>{' '}
        means <code>T</code> occurs only in <em>in</em> positions (parameter types). The compiler
        verifies that the annotated type parameter is used consistently in the declared position.
      </p>

      <CodeBlock
        title="Covariance with out"
        kotlin={`interface Producer<out T> {
    fun produce(): T
}

fun accept(producer: Producer<Any>) {
    val item: Any = producer.produce()
}

fun main() {
    val stringProducer: Producer<String> = object : Producer<String> {
        override fun produce(): String = "hi"
    }
    accept(stringProducer)   // OK: Producer<String> <: Producer<Any>
}`}
        java={`// Java wildcard equivalent: Producer<? extends T>
interface Producer<T> {
    T produce();
}
// Covariance in Java is expressed at use-site with Producer<? extends Any>`}
      />

      <CodeBlock
        title="Contravariance with in"
        language="kotlin"
        code={`interface Comparable<in T> {
    fun compareTo(other: T): Int
}

fun sort(comparator: Comparable<Number>) { /* ... */ }

fun main() {
    val intComp: Comparable<Int> = object : Comparable<Int> {
        override fun compareTo(other: Int) = other
    }
    sort(intComp)   // OK: Comparable<Int> <: Comparable<Number>
}`}
      />

      <h2>Type Projections (Use-Site Variance)</h2>
      <p>
        When a declaration cannot be made covariant or contravariant (because <code>T</code> appears
        in both positions), variance is applied at the use site. <code>Array&lt;out T&gt;</code> is a
        projection: the array is treated as a producer of <code>T</code>, preventing writes.
        <code>Array&lt;in T&gt;</code> projects it as a consumer of <code>T</code>, preventing reads
        of a specific subtype. This is the Kotlin counterpart of Java's bounded wildcards
        <code>? extends T</code> and <code>? super T</code>.
      </p>

      <Diagram
        title="Type projection positions"
        chart={`flowchart TD
    A["Array<out T>"] --> B[Read as T allowed]
    A --> C[Write disallowed: protects type safety]
    D["Array<in T>"] --> E[Write T allowed]
    D --> F[Read returns Any? only]`}
      />

      <CodeBlock
        title="Use-site variance (star and out projections)"
        language="kotlin"
        code={`fun copy(from: Array<out Any>, to: Array<Any>) {
    for (i in from.indices) to[i] = from[i]
}

fun fill(dest: Array<in String>, value: String) {
    dest[0] = value
}

fun printAll(items: Array<*>) {        // star projection
    for (item in items) println(item)
}`}
      />

      <h2>Star Projection</h2>
      <p>
        A star projection <code>Foo&lt;*&gt;</code> denotes an unknown type argument. For
        <code>Foo&lt;out T&gt;</code>, <code>Foo&lt;*&gt;</code> is equivalent to
        <code>Foo&lt;out Any?&gt;</code>; for <code>Foo&lt;in T&gt;</code> it is
        <code>Foo&lt;in Nothing&gt;</code>. Reads return the upper bound, writes are generally
        disallowed except for nullable <code>Any?</code> where the bound permits it.
      </p>

      <h2>Reified Type Parameters</h2>
      <p>
        Because generics are erased, a normal type parameter cannot be used in
        <code>is</code> checks or as a <code>::class</code> reference. Marking a type parameter of an
        <code>inline</code> function with <code>reified</code> instructs the compiler to substitute
        the actual type argument at each call site, making the type available at runtime. Reified
        parameters are only permitted on inline functions.
      </p>

      <CodeBlock
        title="Reified type parameters"
        kotlin={`inline fun <reified T> isInstanceOf(value: Any): Boolean =
    value is T

inline fun <reified T : Any> loadJson(json: String): T =
    decode<T>(json)   // T available as a real type at runtime

inline fun <reified T> List<*>.filterIsInstance(): List<T> =
    filterIsInstanceTo(ArrayList<T>(), T::class)

fun main() {
    println(isInstanceOf<String>("abc"))   // true
    println(isInstanceOf<Int>("abc"))      // false
}`}
        java={`// Java has no reified generics. Type tokens are passed explicitly:
// <T> T loadJson(String json, Class<T> type) { ... }
// Callers pass MyType.class to recover the erased type.`}
      />

      <Callout type="important" title="Reified requires inline">
        <code>reified</code> is only valid on <code>inline</code> functions because the compiler
        inlines the function body and substitutes the concrete type argument. You cannot mark a
        non-inline function or a class type parameter as reified.
      </Callout>

      <QuizCard
        question="Why is Box<String> not a subtype of Box<Any> in Kotlin?"
        options={[
          'Because String is final',
          'Because generic classes are invariant by default, preventing both unsafe reads and writes',
          'Because Any is abstract',
          'Because the JVM forbids generic subtyping entirely',
        ]}
        correctIndex={1}
        explanation="Kotlin generics are invariant by default. Subtyping between parameterized types requires explicit variance (out/in) or use-site projections to preserve type safety."
      />

      <QuizCard
        question="What enables a type parameter to be used in an `is` check or `::class` reference at runtime?"
        options={[
          'Declaring the class as open',
          'Marking the type parameter reified on an inline function',
          'Using a star projection',
          'Annotating with @JvmField',
        ]}
        correctIndex={1}
        explanation="Reified type parameters on inline functions are substituted with the concrete type at each call site, making the type available at runtime despite JVM erasure."
      />

      <ExerciseCard
        title="Design a covariant read-only list"
        description="Define an interface ReadOnlyList<out T> with a get(index: Int): T method and a size: Int property. Demonstrate that a ReadOnlyList<String> can be passed to a function expecting ReadOnlyList<Any>. Then attempt (and explain why it fails) to add a set method that consumes T, and show how in would change the subtyping direction."
        difficulty="Intermediate"
        solution="interface ReadOnlyList<out T> { val size: Int; operator fun get(i: Int): T }. Because T appears only in an out position, ReadOnlyList is covariant and ReadOnlyList<String> <: ReadOnlyList<Any>. Adding fun set(i: Int, value: T): Unit would place T in an in position, violating the out contract and producing a compile error. Switching to <in T> makes it contravariant, so ReadOnlyList<Any> <: ReadOnlyList<String>."
      />

      <Link to="/" className="text-primary hover:text-primary-dark">← Back to Home</Link>
    </div>
  )
}
