import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function StatePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Compose State</h1>

      <h2>Definition</h2>
      <p>
        State in Jetpack Compose represents values that can change over time. Compose
        observes state objects like <code>mutableStateOf</code> and automatically
        recomposes when values change. State management centers on hoisting state high
        enough to be shared while keeping reads granular.
      </p>

      <h2>State Hoisting</h2>
      <p>
        State hoisting pushes state to the highest common ancestor. The composable
        becomes stateless, receiving values and lambdas for state changes.
      </p>

      <CodeBlock
        title="State Hoisting"
        language="kotlin"
        code={`// Stateless composable
@Composable
fun GoodTextField(value: String, onValueChange: (String) -&gt; Unit) {
    OutlinedTextField(value = value, onValueChange = onValueChange)
}

// State owner
@Composable
fun Screen() {
    var name by remember { mutableStateOf("") }
    GoodTextField(value = name, onValueChange = { name = it })
}`}
      />

      <Diagram
        title="State Hoisting"
        chart={`flowchart TD
    A[Parent Screen] -->|state + callback| B[TextInput]
    A -->|state + callback| C[ValidationLabel]
    A -->|state + callback| D[SubmitButton]
    E[Single Source of Truth] --> A
    B -->|onValueChange| A
    C -->|reads shared state| A
    D -->|reads shared state| A`}
      />

      <h2>ViewModel Integration</h2>
      <p>
        Android ViewModels store and manage UI-related data in a lifecycle-conscious way.
        Compose integrates directly with ViewModels via <code>viewModel()</code> or
        <code>hiltViewModel()</code> for dependency injection, and
        <code>collectAsStateWithLifecycle</code> for observing Flows safely.
      </p>

      <CodeBlock
        title="ViewModel with Compose"
        language="kotlin"
        code={`@Composable
fun WeatherScreen(viewModel: WeatherViewModel = hiltViewModel()) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()

    when (uiState) {
        is UiState.Loading -&gt; LoadingIndicator()
        is UiState.Success -&gt; WeatherContent(weather = uiState.data)
        is UiState.Error -&gt; ErrorMessage(uiState.error)
    }
}

class WeatherViewModel @Inject constructor(
    private val repository: WeatherRepository
) : ViewModel() {
    private val _uiState = MutableStateFlow&lt;UiState&gt;(UiState.Loading)
    val uiState: StateFlow&lt;UiState&gt; = _uiState.asStateFlow()
}`}
      />

      <h2>mutableStateOf and mutableStateListOf</h2>
      <p>
        <code>mutableStateOf</code> creates a single observable state holder. For lists,
        use <code>mutableStateListOf</code> or <code>mutableStateMapOf</code>. These are
        observable mutable collections that notify Compose when the collection structure
        changes.
      </p>

      <CodeBlock
        title="Observable Collections"
        language="kotlin"
        code={`@Composable
fun TodoList() {
    var todos by remember { mutableStateListOf&lt;Todo&gt;() }
    var newTaskText by remember { mutableStateOf("") }

    Column {
        OutlinedTextField(
            value = newTaskText,
            onValueChange = { newTaskText = it },
            label = { Text("New task") }
        )
        LazyColumn {
            items(todos, key = { it.id }) { todo -&gt;
                TodoRow(
                    todo = todo,
                    onToggle = {
                        todos[todos.indexOf(todo)] = todo.copy(completed = !todo.completed)
                    },
                    onRemove = { todos.remove(todo) }
                )
            }
        }
    }
}`}
      />

      <h2>Saveable State</h2>
      <p>
        Use <code>rememberSaveable</code> to persist state across configuration changes and
        process death. The saved state mechanism requires that the value be storable in a
        <code>Bundle</code>. Custom types require a custom <code>Saver</code>.
      </p>

      <CodeBlock
        title="rememberSaveable"
        language="kotlin"
        code={`@Composable
fun NoteEditor() {
    var title by rememberSaveable { mutableStateOf("") }
    var scrollPosition by rememberSaveable { mutableStateOf(0) }
    var selectedTab by rememberSaveable { mutableIntStateOf(0) }

    Column {
        TabRow(selectedTabIndex = selectedTab) {
            Tab(selected = selectedTab == 0, onClick = { selectedTab = 0 })
            Tab(selected = selectedTab == 1, onClick = { selectedTab = 1 })
        }
    }
}

// Custom Saver
val LocationSaver = Saver&lt;Location, Bundle&gt;(
    save = { bundle -&gt;
        bundle.putDouble("lat", it.latitude)
        bundle.putDouble("lng", it.longitude)
        bundle
    },
    restore = { bundle -&gt;
        Location(bundle.getDouble("lat"), bundle.getDouble("lng"))
    }
)`}
      />

      <h2>Derived State</h2>
      <p>
        <code>derivedStateOf</code> computes a derived value from one or more state
        sources. It only recomputes when its inputs change, acting as a cache for derived
        computations.
      </p>

      <CodeBlock
        title="Derived State"
        language="kotlin"
        code={`@Composable
fun SearchResults(query: String, items: List&lt;Item&gt;) {
    val filteredItems by remember {
        derivedStateOf {
            items.filter { it.title.contains(query, ignoreCase = true) }
        }
    }

    LazyColumn {
        items(filteredItems) { item -&gt;
            SearchResultItem(item)
        }
    }
}`}
      />

      <h2>Common Pitfalls</h2>

      <ul>
        <li>State hoisting too low, making parent composables unaware of changes</li>
        <li>Using <code>remember</code> incorrectly for data that should survive configuration changes</li>
        <li>Forgetting that <code>derivedStateOf</code> reads mutations race conditionally</li>
        <li>Collecting Flows without cancellation, causing background work after navigation</li>
      </ul>

      <Callout type="warning" title="Stability and Skipping">
        Compose skips recomposition when parameters that read state are stable and
        unchanged. Ensure your data classes use stable types to enable skipping and
        maximize performance.
      </Callout>

      <QuizCard
        question="When should you use rememberSaveable instead of remember?"
        options={[
          'For all values',
          'For values that should survive configuration changes and process death',
          'Only for string values',
          'Instead of remember when the value is expensive to compute'
        ]}
        correctIndex={1}
        explanation="rememberSaveable persists state across configuration changes and process recreation. remember keeps state only during recomposition."
      />

      <QuizCard
        question="What does mutableStateListOf provide?"
        options={[
          'A read-only list that notifies on changes',
          'An observable mutable list that triggers recomposition when modified',
          'A list that survives process death',
          'A list backed by SharedPreferences'
        ]}
        correctIndex={1}
        explanation="mutableStateListOf creates an observable mutable list. Any structural modification notifies Compose to recompose composables that read it."
      />

      <ExerciseCard
        title="Editable Todo List"
        description="Build a todo list screen with state hoisting. The parent screen holds the list, selected item, and filter state. Implement filtering (all, active, completed)."
        difficulty="Intermediate"
        solution={`@Composable
fun TodoScreen(viewModel: TodoViewModel = viewModel()) {
    val todos by viewModel.todos.collectAsStateWithLifecycle()
    var filter by rememberSaveable { mutableIntStateOf(0) }

    val filtered = remember(todos, filter) {
        when (filter) {
            1 -&gt; todos.filter { it.completed }
            2 -&gt; todos.filter { !it.completed }
            else -&gt; todos
        }
    }

    Column {
        FilterTabs(selected = filter, onFilterSelected = { filter = it })
        LazyColumn {
            items(filtered, key = { it.id }) { todo -&gt;
                TodoItem(todo = todo)
            }
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        Compose state is observable by default through <code>mutableStateOf</code> and
        related holders. Hoist state to the nearest common ancestor, use
        <code>collectAsStateWithLifecycle</code> for Flows, persist important UI state
        with <code>rememberSaveable</code>, and cache expensive derivations with
        <code>derivedStateOf</code>.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part6/fundamentals" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Fundamentals
        </Link>
        <Link to="/part6/layout" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Layout →
        </Link>
      </div>
    </div>
  )
}
