import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function FlowPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Kotlin Flow</h1>

      <h2>Definition</h2>
      <p>
        Flow is a cold, asynchronous stream of values built on top of coroutines. A Flow emits a
        sequence of elements of type <code>T</code> sequentially, suspending the producer while a
        consumer is not ready to receive, and suspending the consumer while the producer has not yet
        emitted. Unlike a <code>suspend</code> function, which returns a single value, a Flow returns
        multiple values over time.
      </p>

      <h2>Cold Streams</h2>
      <p>
        A Flow is <em>cold</em>: the block of code inside the <code>flow { }</code> builder does not
        execute until a terminal operator (such as <code>collect</code>) is applied. Each collector
        that starts a collection triggers an independent execution of the producer. Consequently, two
        collectors of the same Flow receive two separate streams of emissions, and any side effects
        inside the builder run once per collector.
      </p>

      <Diagram
        title="Cold Flow Execution Model"
        chart={`lowchart LR
    A[flow builder] -->|defines| B[emission logic]
    C[collector 1] -->|triggers| B
    D[collector 2] -->|triggers| B
    B -->|separate execution| C
    B -->|separate execution| D`}
      />

      <CodeBlock
        title="Cold Flow — separate execution per collector"
        language="kotlin"
        code={`mport kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun simple(): Flow<Int> = flow {
    println("Flow started")
    for (i in 1..3) {
        delay(100)
        emit(i)
    }
}

fun main() = runBlocking {
    simple().collect { value -> println("Collector A: \$value") }
    simple().collect { value -> println("Collector B: \$value") }
}`}
      />

      <Callout type="warning" title="Cold semantics">
        Because a cold Flow re-runs its builder for every collector, expensive work (network calls,
        database queries) is executed once per collector unless you convert it to a hot stream with
        <code> stateIn</code> or <code>shareIn</code>.
      </Callout>

      <h2>Hot Streams</h2>
      <p>
        A hot stream produces values independently of whether a collector is present. StateFlow and
        SharedFlow are hot: they hold or multicast emissions to active collectors. A hot stream begun
        before a collector subscribes will not replay emissions that occurred in the absence of a
        collector, except where the stream is backed by a replay cache (SharedFlow) or retains a
        current value (StateFlow).
      </p>

      <Diagram
        title="Hot vs Cold"
        chart={`lowchart TD
    C[Cold Flow] --> C1[Execution starts on collect]
    C --> C2[New run per collector]
    H[Hot Stream] --> H1[Runs independently of collectors]
    H --> H2[StateFlow keeps current value]
    H --> H3[SharedFlow multicasts to subscribers]`}
      />

      <h2>Operators</h2>
      <p>
        Flow exposes intermediate operators that transform the stream without triggering collection,
        and terminal operators that start collection. Intermediate operators such as
        <code> map</code>, <code>filter</code>, <code>transform</code>, and <code>flatMapConcat</code>{' '}
        are applied lazily. Terminal operators include <code>collect</code>, <code>toList</code>,
        <code>first</code>, <code>reduce</code>, and <code>launchIn</code>.
      </p>

      <CodeBlock
        title="Intermediate and terminal operators"
        kotlin={`mport kotlinx.coroutines.flow.*

val numbers = flowOf(1, 2, 3, 4, 5)

suspend fun demo() {
    numbers
        .filter { it % 2 == 0 }
        .map { it * it }
        .collect { println("value = \$it") }   // 4, 16
}

fun demoLaunch(scope: CoroutineScope) {
    numbers
        .onEach { println(it) }
        .catch { e -> println("error: \$e") }
        .onCompletion { println("done") }
        .launchIn(scope)
}`}
        java={`mport kotlinx.coroutines.flow.*;

Flow<Integer> numbers = FlowKt.flowOf(1, 2, 3, 4, 5);

// Java consumers use the generated FlowKt helpers or collect with a FlowCollector
Flow<Integer> even = FlowKt.filter(numbers, it -> it % 2 == 0);
Flow<Integer> squared = FlowKt.map(even, it -> it * it);
// Terminal: collect via FlowKt.collect(squared, collector)`}
      />

      <CodeBlock
        title="flatMapConcat vs flatMapMerge"
        language="kotlin"
        code={`mport kotlinx.coroutines.flow.*

fun requests(): Flow<Int> = flowOf(1, 2, 3)

fun responses(req: Int): Flow<String> = flow {
    emit("start \$req"); delay(50); emit("end \$req")
}

val sequential = requests().flatMapConcat { responses(it) }   // preserves order
val concurrent = requests().flatMapMerge(concurrency = 4) { responses(it) }`}
      />

      <h2>StateFlow</h2>
      <p>
        StateFlow is a hot, conflated, replaying stream that always holds a current value and emits
        it immediately to new collectors. It is a specialized SharedFlow with a replay cache of 1 and
        a buffer of 0. Updates are conflated: if the collector is slower than the producer, only the
        most recent value is retained. StateFlow requires an initial value and exposes it through the
        <code> value</code> property. It is the idiomatic holder of observable UI state in a
        unidirectional architecture.
      </p>

      <CodeBlock
        title="StateFlow for UI state"
        kotlin={`mport kotlinx.coroutines.flow.*
import kotlinx.coroutines.*

class CounterViewModel {
    private val _count = MutableStateFlow(0)
    val count: StateFlow<Int> = _count.asStateFlow()

    fun increment() { _count.value += 1 }
}

fun main() = runBlocking {
    val vm = CounterViewModel()
    val job = launch { vm.count.collect { println("count = \$it") } }
    vm.increment(); vm.increment()
    delay(10); job.cancel()
}`}
        java={`mport kotlinx.coroutines.flow.*;

public class CounterViewModel {
    private final MutableStateFlow<Integer> _count = new MutableStateFlow<>(0);
    public final StateFlow<Integer> count = _count.asStateFlow();

    public void increment() { _count.setValue(_count.getValue() + 1); }
}`}
      />

      <h2>SharedFlow</h2>
      <p>
        SharedFlow is a hot stream that multicasts emissions to all currently subscribed collectors
        without a required initial value. Its behavior is configured through
        <code> replay</code> (number of recent values replayed to new subscribers),
        <code> extraBufferCapacity</code>, and <code>onBufferOverflow</code> (SUSPEND, DROP_OLDEST, or
        DROP_CURRENT). Unlike StateFlow, SharedFlow does not expose a <code>value</code> property and
        does not conflate by default.
      </p>

      <CodeBlock
        title="SharedFlow with replay and buffering"
        language="kotlin"
        code={`mport kotlinx.coroutines.flow.*
import kotlinx.coroutines.*

fun main() = runBlocking {
    val events = MutableSharedFlow<String>(
        replay = 2,
        extraBufferCapacity = 4,
        onBufferOverflow = BufferOverflow.DROP_OLDEST
    )

    events.emit("a")
    events.emit("b")
    events.emit("c")

    launch { events.collect { println("subscriber: \$it") } }
    delay(10)
}`}
      />

      <h2>Converting cold to hot</h2>
      <p>
        The <code>stateIn</code> and <code>shareIn</code> operators convert a cold Flow into a
        StateFlow or SharedFlow scoped to a <code>CoroutineScope</code>. <code>stateIn</code>{' '}
        requires a <code>started</code> policy: <code>SharingStarted.Eagerly</code> starts
        immediately, <code>Lazily</code> starts on first collector and stops when the last leaves,
        and <code>WhileSubscribed</code> stops after the last subscriber leaves within a configurable
        stop timeout.
      </p>

      <CodeBlock
        title="stateIn and shareIn"
        language="kotlin"
        code={`mport kotlinx.coroutines.flow.*
import kotlinx.coroutines.*

fun userFlow(scope: CoroutineScope): StateFlow<User> =
    observeUser().stateIn(
        scope = scope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = User.EMPTY
    )

fun eventFlow(scope: CoroutineScope): SharedFlow<Event> =
    rawEvents().shareIn(
        scope = scope,
        started = SharingStarted.Lazily,
        replay = 1
    )`}
      />

      <QuizCard
        question="What is the defining behavioral property of a cold Flow?"
        options={[
          'It emits values even when no collector is subscribed',
          'Its builder runs only when a terminal operator begins collection, once per collector',
          'It always retains the most recent value for new collectors',
          'It broadcasts a single emission to all active collectors simultaneously',
        ]}
        correctIndex={1}
        explanation="A cold Flow executes its producer lazily and separately for every collector. Hot streams such as StateFlow and SharedFlow run independently of collectors and multicast."
      />

      <QuizCard
        question="Which statement about StateFlow is correct?"
        options={[
          'It requires no initial value and replays the last 16 emissions',
          'It conflates updates and always emits its current value to new subscribers',
          'It is a cold stream that re-runs for each collector',
          'It drops the newest value when the buffer overflows',
        ]}
        correctIndex={1}
        explanation="StateFlow is a hot, conflated stream backed by a SharedFlow with replay = 1 and buffer = 0. It requires an initial value and immediately emits it to new collectors."
      />

      <ExerciseCard
        title="Build a throttled event bus"
        description="Implement a MutableSharedFlow<Unit> that represents a button-click event bus. Configure it so a slow collector never crashes on backpressure: use DROP_OLDEST with extraBufferCapacity = 8. Then write a collector that counts clicks and prints the total every second using a ticker."
        difficulty="Intermediate"
        solution="Create the SharedFlow with MutableSharedFlow(replay = 0, extraBufferCapacity = 8, onBufferOverflow = BufferOverflow.DROP_OLDEST). Inside a scope, launch a collector that increments an atomic counter on each emission. Separately, launch a periodic coroutine (delay(1000)) that reads the counter and prints it. Emit rapidly with a tight loop to demonstrate that overflow drops the oldest queued clicks rather than suspending the producer."
      />

      <Link to="/" className="text-primary hover:text-primary-dark">← Back to Home</Link>
    </div>
  )
}
