import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function CoroutinesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Coroutines and Concurrency</h1>

      <h2>Definition</h2>
      <p>
        A Kotlin coroutine is a suspendable computation that can pause and resume without blocking a
        thread. Coroutines are lightweight: many can run on a few threads because suspension swaps
        the continuation rather than parking the OS thread. Execution is governed by a
        <code>CoroutineScope</code>, which tracks child coroutines for structured cancellation, and
        a <code>CoroutineContext</code> that carries the <code>Dispatcher</code>,
        <code>Job</code>, and <code>CoroutineName</code>.
      </p>

      <h2>Scopes</h2>
      <p>
        A <code>CoroutineScope</code> bundles a <code>CoroutineContext</code> and a
        <code>Job</code>. Cancelling the scope cancels all launched children. Android provides
        lifecycle-aware scopes: <code>viewModelScope</code> (cancels when the ViewModel is cleared)
        and <code>lifecycleScope</code> (tied to a Lifecycle). Use <code>GlobalScope</code> sparingly;
        it lives for the process and defeats structured concurrency.
      </p>

      <CodeBlock
        title="Scopes in Android"
        language="kotlin"
        kotlin={`class MainViewModel : ViewModel() {
    fun load() {
        viewModelScope.launch(Dispatchers.IO) {
            val data = repository.fetch()
            withContext(Dispatchers.Main) { render(data) }
        }
    }
}

class MainActivity : AppCompatActivity() {
    override fun onCreate(s: Bundle?) {
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.state.collect { render(it) }
            }
        }
    }
}`}
        java={`// Java interop: use kotlinx.coroutines futures or blocking calls.
// Coroutines are Kotlin-native; Java calls suspend funcs via BuildersKt.`}
      />

      <Diagram
        title="Structured concurrency tree"
        chart={`graph TD
    A[viewModelScope] --> B[Job A]
    B --> C[Child 1]
    B --> D[Child 2]
    D --> E[Grandchild]
    A -. cancel .-> B
    B -. propagates .-> C
    B -. propagates .-> D`}
      />

      <h2>Dispatchers</h2>
      <p>
        A <code>CoroutineDispatcher</code> decides which thread a coroutine runs on.
        <code>Dispatchers.Main</code> is the Android UI thread (via the UI module); it is the default
        for <code>viewModelScope</code>/<code>lifecycleScope</code>. <code>Dispatchers.IO</code> is a
        pool sized for blocking I/O (disk, network). <code>Dispatchers.Default</code> is for CPU-bound
        work. <code>Dispatchers.Unconfined</code> resumes on whatever thread the caller used. Switch
        with <code>withContext(dispatcher)</code>; suspension does not block the underlying thread.
      </p>

      <CodeBlock
        title="Dispatcher switching"
        language="kotlin"
        kotlin={`suspend fun loadUser(id: Int): User = withContext(Dispatchers.IO) {
    api.getUser(id) // network on IO pool
} // resumes on the caller's dispatcher

lifecycleScope.launchWhenStarted {
    val user = loadUser(42) // runs on Main, suspends without blocking
    binding.name.text = user.name
}`}
        java={`// Java: runBlocking or CompletableFuture via kotlinx-coroutines-jdk8`}
      />

      <h2>Structured Concurrency</h2>
      <p>
        Structured concurrency means a coroutine's lifetime is nested within its scope. When a
        <code>launch</code>/<code>async</code> starts inside a scope, the scope waits for it to
        finish; if the scope is cancelled, all children are cancelled. <code>async</code> returns a
        <code>Deferred</code> whose <code>await()</code> suspends for the result. Exceptions in a
        child propagate to the scope; unhandled, they cancel the scope and siblings under a regular
        <code>Job</code>.
      </p>

      <CodeBlock
        title="async for parallel work"
        language="kotlin"
        kotlin={`viewModelScope.launch {
    val user = async(Dispatchers.IO) { api.getUser(42) }
    val posts = async(Dispatchers.IO) { api.getPosts(42) }
    val result = Dashboard(user.await(), posts.await())
    _state.value = result
}`}
        java={`// Parallel work in Java typically uses ExecutorService + Future.`}
      />

      <h2>SupervisorJob</h2>
      <p>
        A <code>SupervisorJob</code> changes failure propagation: a child's failure does not cancel
        its siblings, only that child. This is appropriate for independent tasks (e.g., multiple
        widgets each loading separately). <code>supervisorScope { }</code> creates such a boundary
        for a block, while <code>CoroutineScope(SupervisorJob())</code> builds a supervising scope.
        <code>viewModelScope</code> already uses a supervisor job internally for its children.
      </p>

      <CodeBlock
        title="Supervisor boundary"
        language="kotlin"
        kotlin={`supervisorScope {
    launch { loadProfile() }  // failure here
    launch { loadFeed() }     // keeps running despite sibling failure
}

// Manual supervising scope
val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
scope.launch { taskA() } // A fails, B unaffected
scope.launch { taskB() }`}
        java={`// Java: model with separate futures and per-future exception handling.`}
      />

      <Diagram
        title="Regular Job vs SupervisorJob failure"
        chart={`flowchart LR
    subgraph Regular
        R[Job] --> R1[C1]
        R --> R2[C2]
        R1 -. failure cancels .-> R
        R -. cancels .-> R2
    end
    subgraph Super
        S[SupervisorJob] --> S1[C1]
        S --> S2[C2]
        S1 -. failure .-> S
        S -. does not cancel .-> S2
    end`}
      />

      <Callout type="warning" title="Cancellation is cooperative">
        A coroutine only stops at suspension points. Tight CPU loops without a suspend call ignore
        cancellation. Check <code>isActive</code> or call <code>yield()</code> periodically, and
        never swallow <code>CancellationException</code> (rethrow it so structured cancellation works).
      </Callout>

      <QuizCard
        question="Which dispatcher runs coroutines on the Android UI thread?"
        options={['Dispatchers.IO', 'Dispatchers.Default', 'Dispatchers.Main', 'Dispatchers.Unconfined']}
        correctIndex={2}
        explanation="Dispatchers.Main is backed by the Android main/UI thread (via kotlinx-coroutines-android). viewModelScope and lifecycleScope default to it, so UI mutation is safe after a withContext switch."
      />

      <QuizCard
        question="With a SupervisorJob, what happens when one child coroutine fails?"
        options={['The whole scope is cancelled', 'Only that child is cancelled; siblings keep running', 'All siblings retry', 'The failure is ignored silently']}
        correctIndex={1}
        explanation="SupervisorJob isolates failure: a child's exception cancels only that child, not its siblings or parent. A regular Job cancels the parent and thus all siblings."
      />

      <ExerciseCard
        title="Timeout and supervised loader"
        description="Write a function that loads profile and settings in parallel with async inside a supervisorScope, applies a 3-second timeout to each using withTimeoutOrNull, and returns whatever completed. Cancel the scope when the ViewModel clears."
        difficulty="Intermediate"
        solution={`suspend fun loadDashboard(): Dashboard? = supervisorScope {
    val profile = async { withTimeoutOrNull(3000) { api.profile() } }
    val settings = async { withTimeoutOrNull(3000) { api.settings() } }
    val p = profile.await(); val s = settings.await()
    if (p == null && s == null) null else Dashboard(p, s)
}
// Called from viewModelScope.launch { ... } which cancels on clear().`}
      />

      <h2>Summary</h2>
      <p>
        Coroutines enable non-blocking concurrency through suspend functions, scopes, and
        dispatchers. Structured concurrency ties lifetimes to scopes, while SupervisorJob isolates
        failures. Correct dispatcher selection and cooperative cancellation keep Android UIs
        responsive.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part10/workmanager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: WorkManager
        </Link>
        <Link to="/part10/foreground-services" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Foreground Services →
        </Link>
      </div>
    </div>
  )
}
