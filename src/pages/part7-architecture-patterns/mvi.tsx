import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function MVIPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Model-View-Intent (MVI)</h1>

      <h2>Definition</h2>
      <p>
        Model-View-Intent is an architectural pattern that enforces unidirectional data flow
        through a single event stream. Every user action is expressed as an Intent. The View
        renders state produced by the Model. State changes are represented as immutable ViewState
        transformations applied by reducers. Unlike MVC or MVP, MVI guarantees that there is
        exactly one source of truth for UI state at any given moment.
      </p>

      <h2>Purpose</h2>
      <p>
        MVI was created to solve the proliferation of mutable state in traditional MV* patterns.
        By centralizing state change logic and enforcing immutability, MVI eliminates race
        conditions, enables time-travel debugging, and makes state transitions predictable.
        Unidirectional flow means that every state change can be traced to a user intent,
        simplifying logging and testing.
      </p>

      <Diagram
        title="MVI Unidirectional Data Flow"
        chart={`flowchart LR
    USER[User Action] -->|Intents| VIEW[View / UI]
    VIEW -->|renders| STATE[ViewState]
    VIEW -->|emits| INTENT[Intent]
    INTENT -->|fed into| MODEL[Model / Reducer]
    MODEL -->|compute new| STATE
    STATE -->|update| VIEW

    style VIEW fill:#8b5cf6
    style MODEL fill:#06b6d4
    style STATE fill:#f59e0b`}
      />

      <h2>Intent</h2>
      <p>
        Intents represent user actions or external events. They are objects that describe what the
        user wants to achieve, not how to achieve it. Each Intent is a message dispatched from the
        View to the Model. Intents should be serializable and safe to replay, allowing the UI to
        be reconstructed deterministically from a history of intents.
      </p>

      <CodeBlock
        title="MVI Intents"
        language="kotlin"
        code={`sealed interface UserIntent {
    data object LoadUser : UserIntent
    data class EnterQuery(val query: String) : UserIntent
    data object RetryLastRequest : UserIntent
    data object DismissError : UserIntent
}`}
      />

      <h2>ViewState</h2>
      <p>
        ViewState is an immutable data class that represents the complete UI state at a point in
        time. It contains all flags, data objects, error states, and loading indicators required to
        render the screen. Because ViewState is immutable, the View never modifies it directly.
        The View only consumes it.
      </p>

      <CodeBlock
        title="ViewState"
        language="kotlin"
        code={`data class UserViewState(
    val isLoading: Boolean = false,
    val user: User? = null,
    val errorMessage: String? = null,
    val query: String = ""
) {
    companion object {
        val Initial = UserViewState()
    }
}`}
      />

      <h2>Model and State Reducer</h2>
      <p>
        The Model in MVI is a function that takes the previous state and an incoming intent and
        returns a new state. This is the reducer pattern borrowed from Redux. Reducers are pure
        functions: they have no side effects and always produce the same output for the same
        input. Because reducers are pure, they are trivially unit-testable.
      </p>

      <CodeBlock
        title="State Reducer"
        language="kotlin"
        code={`fun userReducer(state: UserViewState, intent: UserIntent): UserViewState {
    return when (intent) {
        is UserIntent.LoadUser -> state.copy(
            isLoading = true,
            errorMessage = null
        )
        is UserIntent.EnterQuery -> state.copy(query = intent.query)
        is UserIntent.DismissError -> state.copy(errorMessage = null)
    }
}`}
      />

      <h2>Single Event Stream</h2>
      <p>
        While ViewState represents stable, renderable state, transient one-off events such as
        navigation, snackbar messages, or permission prompts are single events. They must be
        transmitted through a separate <code>Event</code> wrapper to avoid being consumed
        repeatedly during recomposition. Without this separation, navigation events could trigger
        multiple navigation actions whenever the state is re-emitted.
      </p>

      <Callout type="warning" title="Event Wrapper">
        Never expose a <code>String</code> directly as a toast or snackbar message in ViewState.
        If the same ViewState is re-emitted on every recomposition, the snackbar will fire
        repeatedly. Wrap transient data in an <code>Event</code> wrapper that clears itself after
        consumption.
      </Callout>

      <CodeBlock
        title="Event Wrapper"
        language="kotlin"
        code={`class Event<out T>(private val content: T) {
    private var hasBeenHandled = false

    fun getContentIfNotHandled(): T? =
        if (hasBeenHandled) null
        else { hasBeenHandled = true; content }
}`}
      />

      <QuizCard
        question="In MVI, why must ViewState be immutable?"
        options={[
          'To reduce garbage collection pressure',
          'To guarantee a single source of truth and prevent race conditions',
          'Because Compose requires it',
          ' To make the API leak inside the Model'
        ]}
        correctIndex={1}
        explanation="ImmutableViewState ensures that only the Model can change state, and every change produces a new state object. This eliminates race conditions and time-dependent bugs, makes state transitions predictable, and supports time-travel debugging."
      />

      <ExerciseCard
        title="Build an MVI Counter"
        description="Implement a counter screen using MVI. Define CounterIntent (Increment, Decrement, Reset), CounterViewState, and a reducer function. Use StateFlow to expose state and collect it from a Compose UI. Ensure the View never modifies state directly."
        difficulty="Intermediate"
        solution={`sealed interface CounterIntent {
    data object Increment : CounterIntent
    data object Decrement : CounterIntent
    data object Reset : CounterIntent
}

data class CounterViewState(
    val count: Int = 0
)

fun counterReducer(state: CounterViewState, intent: CounterIntent): CounterViewState {
    return when (intent) {
        CounterIntent.Increment -> state.copy(count = state.count + 1)
        CounterIntent.Decrement -> state.copy(count = state.count - 1)
        CounterIntent.Reset -> CounterViewState()
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        MVI replaces scattered mutable state with a single, immutable ViewState stream. Intents
        describe actions, reducers determine state transitions, and the View renders the current
        state without side effects. The pattern is highly testable because reducers are pure
        functions, and because every state change is traceable to an intent.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part7/mvp" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: MVP
        </Link>
        <Link to="/part7/clean-architecture" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Clean Architecture →
        </Link>
      </div>
    </div>
  )
}
