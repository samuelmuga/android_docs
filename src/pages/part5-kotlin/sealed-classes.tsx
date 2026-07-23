import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function SealedClassesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Sealed Classes</h1>

      <p>
        Sealed classes in Kotlin restrict which subclasses can extend a given class. All
        subclasses must be declared in the same file as the sealed class. This makes
        sealed classes ideal for representing restricted class hierarchies where the
        developer knows all possible subtypes at compile time.
      </p>

      <h2>Definition</h2>

      <p>
        A <code>sealed</code> class is an abstract class with controlled subclassing. The
        <code>sealed</code> modifier prevents any other file from inheriting from the
        class. Subclasses can be data classes, regular classes, object singletons, or
        nested classes. Since all possible types are known, <code>when</code> expressions
        become exhaustive without requiring an <code>else</code> branch.
      </p>

      <CodeBlock
        title="Sealed Class Declaration"
        language="kotlin"
        code={`ealed class Result&lt;out T&gt; {
    data class Success&lt;out T&gt;(val data: T) : Result&lt;T&gt;()
    data class Error(val exception: Exception) : Result&lt;Nothing&gt;()
    object Loading : Result&lt;Nothing&gt;()
}`}
      />

      <h2>Exhaustive When Expressions</h2>

      <p>
        When a <code>when</code> expression covers all subtypes of a sealed class, the
        compiler knows the result is exhaustive. The <code>else</code> branch becomes
        unnecessary, and the compiler will emit an error if any subtype is missing.
      </p>

      <CodeBlock
        title="Exhaustive When"
        language="kotlin"
        code={`un &lt;T&gt; handleResult(result: Result&lt;T&gt;): String = when (result) {
    is Result.Success -&gt; "Data: \${result.data}"
    is Result.Error -&gt; "Error: \${result.exception.message}"
    Result.Loading -&gt; "Loading"
    // No else needed: all sealed subtypes covered
}

fun renderResult(result: Result&lt;UiState&gt;) {
    when (result) {
        is Result.Success -&gt; showUi(result.data)
        is Result.Error -&gt; showError(result.exception)
        Result.Loading -&gt; showProgressBar()
    }
}`}
      />

      <Diagram
        title="Sealed Class Hierarchy"
        chart={`lowchart TD
    A[Result sealed class] --> B[Success data class]
    A --> C[Error data class]
    A --> D[Loading object]
    
    B --> E[data: T]
    C --> F[exception: Exception]
    D --> G[Singleton: No data]`}
      />

      <h2>Sealed Interfaces (Kotlin 1.5+)</h2>

      <p>
        Starting with Kotlin 1.5, you can declare <code>sealed</code> interfaces. This
        allows restricted hierarchies for interfaces, enabling multiple inheritance of
        sealed constraints and cleaner API design.
      </p>

      <CodeBlock
        title="Sealed Interface"
        language="kotlin"
        code={`ealed interface UiState

data class Content(val items: List&lt;Item&gt;) : UiState
data class ErrorState(val message: String) : UiState
object Empty : UiState
object Loading : UiState

fun render(state: UiState) = when (state) {
    is Content -&gt; showItems(state.items)
    is ErrorState -&gt; showError(state.message)
    Empty -&gt; showEmptyView()
    Loading -&gt; showProgressBar()
}`}
      />

      <h2>Sealed Classes vs Enums</h2>

      <p>
        Enums represent a fixed set of constants, while sealed classes allow each
        instance to carry its own state. Enums are best for pure constants. Sealed
        classes can be parameterized, hold mutable state, and participate in inheritance.
      </p>

      <Diagram
        title="Sealed Classes vs Enums"
        chart={`lowchart LR
    A[Kotlin Type] --> B{Choose}
    
    B -->|Enum| C[Fixed Constants]
    B -->|Sealed Class| D[Fixed Hierarchy]
    
    C --> E[val COLOR_RED = 1]
    C --> F[No additional data]
    
    D --> G[data class Success data]
    D --> H[object Loading]
    D --> I[Parameterized states]
    
    I --> J[State + Data Combined]`}
      />

      <h2>Real-World Android Example: View Events</h2>

      <p>
        Sealed classes are extensively used in Android to model one-time events, screen
        states, and navigation destinations. Because every subtype is known, the compiler
        forces you to handle all cases.
      </p>

      <CodeBlock
        title="Navigation Events"
        language="kotlin"
        code={`ealed class LoginEvent {
    object NavigateToHome : LoginEvent()
    data class ShowError(val message: String) : LoginEvent()
    data class ShowValidationError(val field: String, val message: String) : LoginEvent()
}

class LoginViewModel : ViewModel() {
    private val _events = Channel&lt;LoginEvent&gt;(Channel.BUFFERED)
    val events = _events.receiveAsFlow()

    fun login(email: String, password: String) {
        viewModelScope.launch {
            when {
                email.isBlank() -&gt; _events.send(LoginEvent.ShowValidationError("email", "Required"))
                password.length &lt; 8 -&gt; _events.send(LoginEvent.ShowValidationError("password", "Too short"))
                else -&gt; {
                    try {
                        repository.login(email, password)
                        _events.send(LoginEvent.NavigateToHome)
                    } catch (e: Exception) {
                        _events.send(LoginEvent.ShowError(e.message ?: "Unknown"))
                    }
                }
            }
        }
    }
}`}
      />

      <h2>When to Use Sealed Classes</h2>

      <ul>
        <li>Modeling API responses: Success, Error, Loading</li>
        <li>Navigation destinations: argumenized screens and directions</li>
        <li>One-time UI events: Toasts, Dialogs, Navigation triggers</li>
        <li>State machines with a fixed set of states</li>
        <li>Wrapper types where behavior differs by state</li>
      </ul>

      <Callout type="tip" title="Exhaustiveness in Compose">
        In Jetpack Compose, sealed classes are often used with <code>when</code> in
        composables. Because the <code>when</code> is exhaustive, the compiler can skip
        recomposition of unaffected UI branches when used with stable types.
      </Callout>

      <h2>State Machine Pattern</h2>

      <CodeBlock
        title="State Machine with Sealed Class"
        language="kotlin"
        code={`ealed class ConnectionState {
    object Disconnected : ConnectionState()
    data class Connecting(val attempt: Int) : ConnectionState()
    object Connected : ConnectionState()
    data class Failed(val error: String) : ConnectionState()
}

class ConnectionManager {
    var state: ConnectionState = ConnectionState.Disconnected
        private set

    fun connect() {
        state = ConnectionState.Connecting(1)
    }

    fun onConnected() {
        state = ConnectionState.Connected
    }

    fun onFailure(reason: String) {
        state = ConnectionState.Failed(reason)
    }

    fun uiState(): String = when (state) {
        is ConnectionState.Disconnected -&gt; "Disconnected"
        is ConnectionState.Connecting -&gt; "Connecting (attempt \${state.attempt})"
        ConnectionState.Connected -&gt; "Connected"
        is ConnectionState.Failed -&gt; "Failed: \${state.error}"
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`/ Java equivalent using sealed-like pattern
public sealed interface Result permits Success, Error, Loading {}

public record Success&lt;T&gt;(T data) implements Result {}
public record Error(Exception exception) implements Result {}
public enum Loading implements Result { INSTANCE }`}
      />

      <QuizCard
        question="What is the main advantage of a sealed class over an open class?"
        options={[
          'Sealed classes are faster at runtime',
          'The class hierarchy is known at compile time, enabling exhaustive when expressions',
          'Sealed classes can be serialized automatically',
          'Sealed classes support multiple inheritance'
        ]}
        correctIndex={1}
        explanation="Sealed classes restrict subclassing to the same file, so the compiler knows every possible subtype. This enables exhaustive when expressions without else, catching missing cases at compile time."
      />

      <QuizCard
        question="Which Kotlin feature was introduced in Kotlin 1.5 for restricted interface hierarchies?"
        options={['Interface inheritance', 'Sealed interfaces', 'Marker interfaces', 'Functional interfaces']}
        correctIndex={1}
        explanation="Kotlin 1.5 introduced sealed interfaces, allowing the same restricted hierarchy guarantees as sealed classes but for interface types. This provides more flexibility than sealed classes because interfaces support multiple inheritance."
      />

      <ExerciseCard
        title="Payment State Machine"
        description="Design a sealed class hierarchy for a payment flow. States should include Idle, Processing, Success with a transaction ID, Failed with an error message, and Cancelled. Write exhaustive when expressions for both ViewModel state updates and UI rendering."
        difficulty="Intermediate"
        solution={`ealed class PaymentState {
    object Idle : PaymentState()
    object Processing : PaymentState()
    data class Success(val transactionId: String) : PaymentState()
    data class Failed(val error: String) : PaymentState()
    object Cancelled : PaymentState()
}

class PaymentViewModel : ViewModel() {
    var state: PaymentState = PaymentState.Idle
        private set

    fun processPayment(amount: Double) {
        viewModelScope.launch {
            state = PaymentState.Processing
            try {
                val txId = paymentGateway.charge(amount)
                state = PaymentState.Success(txId)
            } catch (e: Exception) {
                state = PaymentState.Failed(e.message ?: "Unknown error")
            }
        }
    }

    fun cancel() {
        state = PaymentState.Cancelled
    }
}`}
      />

      <h2>Summary</h2>

      <p>
        Sealed classes and interfaces provide compile-time guarantees that a class
        hierarchy is closed. They are the standard pattern for modeling states, events,
        and discriminated unions in modern Kotlin. Use them with <code>when</code> to
        write exhaustive, compiler-verified logic.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part5/extension-functions" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Extension Functions
        </Link>
        <Link to="/part6/fundamentals" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Compose Fundamentals →
        </Link>
      </div>
    </div>
  )
}
