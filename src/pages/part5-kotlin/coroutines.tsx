import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function CoroutinesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Kotlin Coroutines</h1>

      <h2>Definition</h2>
      <p>
        Coroutines provide a way to write asynchronous code sequentially. They are
        lightweight threads managed by the Kotlin standard library rather than the
        operating system, enabling efficient concurrency with minimal memory overhead.
      </p>

      <h2>CoroutineScope and Builders</h2>
      <p>
        A <code>CoroutineScope</code> defines the lifecycle of coroutines. The
        <code>launch</code> builder starts a coroutine without returning a result,
        while <code>async</code> returns a <code>Deferred</code> result.
      </p>

      <CodeBlock
        title="Coroutine Builders"
        language="kotlin"
        code={`al job = viewModelScope.launch(Dispatchers.IO) {
    val result = apiService.fetchItems()
    withContext(Dispatchers.Main) {
        _items.value = result
    }
}

suspend fun loadUserData(): UserData = coroutineScope {
    val profile = async { apiService.getProfile() }
    val settings = async { apiService.getSettings() }
    UserData(profile.await(), settings.await())
}`}
      />

      <Diagram
        title="Coroutine Execution Model"
        chart={`lowchart LR
    A[Main Thread] -->|launch| B[Coroutine 1]
    A -->|launch| C[Coroutine 2]
    B -->|suspend| D[IO Thread Pool]
    D -->|resume| E[Main Thread]
    F[async] -->|Deferred| G[await]
    G --> H[Result]`}
      />

      <h2>Job and Deferred</h2>
      <p>
        <code>launch</code> returns a <code>Job</code> for cancellation and inspection.
        <code>async</code> returns a <code>Deferred</code>, which is a <code>Job</code>
        with a <code>.await()</code> method to retrieve the computed value.
      </p>

      <CodeBlock
        title="Job and Deferred"
        language="kotlin"
        code={`al job = launch {
    repeat(1000) { i ->
        delay(500)
        println("Job: I'm sleeping \$i")
    }
}
delay(1300)
job.cancel()
job.join()

val deferred = async {
    delay(500)
    "Result"
}
val result = deferred.await()`}
      />

      <h2>Dispatchers</h2>
      <p>
        Dispatchers determine which thread or thread pool the coroutine runs on.
        <code>Dispatchers.Main</code> is for UI operations.
        <code>Dispatchers.IO</code> optimizes for disk and network I/O.
        <code>Dispatchers.Default</code> is for CPU-intensive work.
      </p>

      <CodeBlock
        title="Dispatchers"
        language="kotlin"
        code={`iewModelScope.launch(Dispatchers.Main) {
    val data = withContext(Dispatchers.IO) {
        apiService.fetchWeather()
    }
    uiState.value = data
}`}
      />

      <h2>Suspend Functions</h2>
      <p>
        A <code>suspend</code> function can pause execution and resume later without
        blocking. Suspend functions can only be called from coroutines or other suspend
        functions.
      </p>

      <CodeBlock
        title="Suspend Functions"
        language="kotlin"
        code={`uspend fun fetchUserProfile(userId: String): UserProfile {
    return withContext(Dispatchers.IO) {
        delay(500)
        apiService.getProfile(userId)
    }
}`}
      />

      <h2>Cancellation</h2>
      <p>
        Cancellation is cooperative. A coroutine checks for cancellation at suspension
        points. To make long-running computations cancellable, check
        <code>isActive</code> or use cancellable suspending functions.
      </p>

      <CodeBlock
        title="Cancellation"
        language="kotlin"
        code={`iewModelScope.launch {
    val job = launch(Dispatchers.Default) {
        while (isActive) {
            // Do work
            delay(500)
        }
    }
    delay(1300)
    job.cancel()
}`}
      />

      <Callout type="warning" title="Structured Concurrency">
        Use structured concurrency to avoid leaking coroutines. Child coroutines are
        scoped to their parent and are automatically cancelled if the parent scope is
        cancelled.
      </Callout>

      <QuizCard
        question="Which coroutine builder returns a Deferred result?"
        options={['launch', 'async', 'runBlocking', 'withContext']}
        correctIndex={1}
        explanation="async returns a Deferred result, which is a Job with a .await() method to retrieve the computed value."
      />

      <QuizCard
        question="What is the purpose of withContext?"
        options={[
          'Launches a new coroutine',
          'Switches the context of a coroutine to another dispatcher',
          'Cancels a running coroutine',
          'Creates a SupervisorScope'
        ]}
        correctIndex={1}
        explanation="withContext switches the execution context of the coroutine to another dispatcher without creating a new coroutine."
      />

      <ExerciseCard
        title="Parallel Data Loader"
        description="Implement a function that loads user profile, settings, and preferences in parallel using coroutines. Combine the results when all three complete."
        difficulty="Intermediate"
        solution={`uspend fun loadAllData(): UserData = coroutineScope {
    val profile = async { apiService.getProfile() }
    val settings = async { apiService.getSettings() }
    val prefs = async { apiService.getPreferences() }
    UserData(profile.await(), settings.await(), prefs.await())
}`}
      />

      <h2>Summary</h2>
      <p>
        Coroutines provide structured concurrency. Use <code>launch</code> for
        side-effect operations, <code>async</code> for parallel computations, and
        <code>withContext</code> for dispatcher switching. Scope coroutines to lifecycle-aware
        components to prevent leaks.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part5/basics" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Basics
        </Link>
        <Link to="/part5/flow" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Flow →
        </Link>
      </div>
    </div>
  )
}
