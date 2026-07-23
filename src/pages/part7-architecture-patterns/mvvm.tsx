import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function MVVMPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>MVVM</h1>

      <h2>Definition</h2>
      <p>
        Model-View-ViewModel (MVVM) is an architectural pattern that separates the UI
        (View) from business logic and state (ViewModel). The Model represents data and
        business rules, the View observes the ViewModel, and the ViewModel exposes state
        that the View renders. This separation enables testable, maintainable code.
      </p>

      <Diagram
        title="MVVM Architecture"
        chart={`flowchart TD
    V[View / UI Layer] -->|observes| VM[ViewModel]
    VM -->|uses| M[Model / Repository]
    M -->|reads/writes| D[Data Sources]
    
    V -->|user actions| VM
    VM -->|state updates| V
    M -->|data| VM`}
      />

      <h2>ViewModel</h2>
      <p>
        <code>ViewModel</code> stores and manages UI-related data in a lifecycle-conscious
        way. It survives configuration changes and survives as long as the scope is alive.
        Use <code>viewModelScope</code> for coroutines.
      </p>

      <CodeBlock
        title="ViewModel"
        language="kotlin"
        code={`class WeatherViewModel @Inject constructor(
    private val repository: WeatherRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow&lt;UiState&gt;(UiState.Loading)
    val uiState: StateFlow&lt;UiState&gt; = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            _uiState.value = try {
                UiState.Success(repository.getWeather())
            } catch (e: Exception) {
                UiState.Error(e.message ?: "Unknown")
            }
        }
    }
}`}
      />

      <h2>StateFlow and LiveData</h2>
      <p>
        <code>StateFlow</code> holds a state value and emits the current state to new
        collectors. <code>LiveData</code> is lifecycle-aware. In modern Compose apps,
        prefer <code>StateFlow</code> for ViewModel state because it works seamlessly
        with <code>collectAsStateWithLifecycle</code>.
      </p>

      <CodeBlock
        title="StateFlow in ViewModel"
        language="kotlin"
        code={`class UserViewModel @Inject constructor(
    private val repository: UserRepository
) : ViewModel() {
    private val _users = MutableStateFlow&lt;List&lt;User&gt;&gt;(emptyList())
    val users: StateFlow&lt;List&lt;User&gt;&gt; = _users.asStateFlow()

    fun loadUsers() {
        viewModelScope.launch {
            repository.getUsers().collect { _users.value = it }
        }
    }
}`}
      />

      <h2>Data Binding</h2>
      <p>
        In MVVM, data binding connects the View to the ViewModel. In XML, use
        two-way data binding. In Compose, use state hoisting and derived state to achieve
        the same effect without XML binding expressions.
      </p>

      <CodeBlock
        title="Compose Data Binding"
        language="kotlin"
        code={`@Composable
fun LoginScreen(viewModel: LoginViewModel = viewModel()) {
    val state by viewModel.loginState.collectAsStateWithLifecycle()

    Column {
        OutlinedTextField(
            value = state.username,
            onValueChange = { viewModel.onUsernameChanged(it) }
        )
        Button(
            onClick = viewModel::onLoginClicked,
            enabled = state.isValid
        ) {
            Text("Login")
        }
        if (state.error != null) {
            Text(text = state.error, color = Color.Red)
        }
    }
}`}
      />

      <h2>Separation of Concerns</h2>
      <p>
        MVVM enforces strict separation: View has no knowledge of data sources,
        ViewModel has no knowledge of View classes, and Model handles data operations
        and business logic. This makes each layer independently testable.
      </p>

      <Diagram
        title="Separation of Concerns"
        chart={`flowchart LR
    subgraph View Layer
        V1[Activity]
        V2[Composable]
        V3[Fragment]
    end
    subgraph ViewModel Layer
        VM1[WeatherViewModel]
        VM2[UserViewModel]
    end
    subgraph Model Layer
        M1[Repository]
        M2[UseCase]
        M3[DataSource]
    end
    
    V1 --> VM1
    V2 --> VM1
    VM1 --> M1
    M1 --> M2
    M2 --> M3`}
      />

      <Callout type="tip" title="ViewModel Scope">
        Always launch coroutines in <code>viewModelScope</code>. This ensures
        coroutines are cancelled when the ViewModel is cleared, preventing leaks.
        Do not use <code>lifecycleScope</code> inside a ViewModel.
      </Callout>

      <QuizCard
        question="In MVVM, what is the primary role of the ViewModel?"
        options={[
          'To render UI components directly',
          'To hold and manage UI-related state and business logic',
          'To define XML layouts',
          'To replace the Repository layer'
        ]}
        correctIndex={1}
        explanation="The ViewModel holds and manages UI-related state. It survives configuration changes and exposes data that the View observes."
      />

      <QuizCard
        question="Why is StateFlow preferred over LiveData in modern MVVM with Compose?"
        options={[
          'StateFlow is faster',
          'StateFlow works seamlessly with collectAsStateWithLifecycle()',
          'LiveData does not support coroutines',
          'StateFlow does not require lifecycle observers'
        ]}
        correctIndex={1}
        explanation="StateFlow integrates naturally with Compose via collectAsStateWithLifecycle. It is lifecycle-agnostic but can be collected safely with the appropriate collector."
      />

      <ExerciseCard
        title="Todo MVVM"
        description="Implement a Todo feature using MVVM. Create a TodoViewModel with StateFlow for the list and selected item. The ViewModel should expose methods to add, toggle, and delete todos."
        difficulty="Intermediate"
        solution={`class TodoViewModel @Inject constructor(
    private val repository: TodoRepository
) : ViewModel() {

    private val _todos = MutableStateFlow&lt;List&lt;Todo&gt;&gt;(emptyList())
    val todos: StateFlow&lt;List&lt;Todo&gt;&gt; = _todos.asStateFlow()

    init {
        viewModelScope.launch {
            repository.observeTodos().collect { _todos.value = it }
        }
    }

    fun addTodo(title: String) {
        viewModelScope.launch {
            repository.insert(Todo(title = title))
        }
    }

    fun toggleTodo(todo: Todo) {
        viewModelScope.launch {
            repository.update(todo.copy(completed = !todo.completed))
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        MVVM separates UI (View) from state and logic (ViewModel) and data (Model). Use
        ViewModel to survive configuration changes, StateFlow for observable state, and
        Compose state hoisting to bind ViewModels to UI without data binding libraries.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part6/testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Testing
        </Link>
        <Link to="/part7/mvp" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: MVP →
        </Link>
      </div>
    </div>
  )
}
