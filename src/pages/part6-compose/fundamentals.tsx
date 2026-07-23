import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ComposeFundamentalsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Compose Fundamentals</h1>

      <h2>Definition</h2>
      <p>
        Jetpack Compose is Android's modern toolkit for building native UI. It uses a
        declarative paradigm where UI is described in Kotlin functions annotated with
        <code>@Composable</code> rather than manipulating XML layouts imperatively.
      </p>

      <h2>Composable Functions</h2>
      <p>
        Composable functions emit UI. They can call other composables and describe a
        portion of the UI hierarchy. The framework handles rendering, lifecycle, and
        state management.
      </p>

      <CodeBlock
        title="Basic Composable"
        language="kotlin"
        code={`Composable
fun Greeting(name: String) {
    Text(text = "Hello, \\$name!")
}

@Composable
fun CounterScreen() {
    var count by remember { mutableStateOf(0) }
    Button(onClick = { count++ }) {
        Text("Count: \${count.value}")
    }
}`}
      />

      <h2>Recomposition</h2>
      <p>
        Recomposition is re-executing composable functions when their inputs change.
        Composable functions can run many times. They must be side-effect-free and
        idempotent.
      </p>

      <CodeBlock
        title="Recomposition"
        language="kotlin"
        code={`Composable
fun UserList(users: List&lt;User&gt;) {
    for (user in users) {
        UserCard(user = user)
    }
}

@Composable
fun UserCard(user: User) {
    Row {
        Text(user.name)
        Text(user.email)
    }
}`}
      />

      <Diagram
        title="Recomposition Flow"
        chart={`lowchart LR
    A[State Changes] --> B[Invalidation]
    B --> C[Recomposition]
    C --> D[Update UI]
    D --> E[Recomposition Ends]
    F[Parent Recomposes] --> G[Children with changed state only]`}
      />

      <h2>State Hoisting</h2>
      <p>
        State hoisting moves state to the nearest common ancestor. The composable becomes
        stateless, receiving values and lambdas for state changes.
      </p>

      <CodeBlock
        title="State Hoisting"
        language="kotlin"
        code={`Composable
fun Switch(
    checked: Boolean,
    onCheckedChanged: (Boolean) -&gt; Unit
) {
    Switch(
        checked = checked,
        onCheckedChange = onCheckedChanged
    )
}

@Composable
fun SettingsScreen() {
    var darkMode by remember { mutableStateOf(false) }
    Switch(
        checked = darkMode,
        onCheckedChanged = { darkMode = it }
    )
}`}
      />

      <h2>Remember and MutableStateOf</h2>
      <p>
        <code>remember</code> stores an object in composition across recompositions.
        <code>mutableStateOf</code> creates an observable holder that triggers
        recomposition when the value changes.
      </p>

      <CodeBlock
        title="Remember and State"
        language="kotlin"
        code={`Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }
    Column {
        Text("Count: \\$count")
        Button(onClick = { count++ }) {
            Text("Increment")
        }
    }
}`}
      />

      <h2>Side Effects</h2>
      <p>
        Side effects are operations outside the scope of a composable: network calls,
        analytics, or subscriptions. Compose provides effect handlers that run safely
        within the composable lifecycle.
      </p>

      <CodeBlock
        title="Side Effects"
        language="kotlin"
        code={`Composable
fun UserProfileScreen(userId: String) {
    var user by remember { mutableStateOf&lt;User?&gt;(null) }

    LaunchedEffect(userId) {
        user = userRepository.getUser(userId)
    }

    DisposableEffect(Unit) {
        val listener = locationFlow.observeForever { }
        onDispose {
            locationFlow.removeObserver(listener)
        }
    }
}`}
      />

      <Callout type="warning" title="Side Effects in Composables">
        Every composable should be idempotent: calling it twice with the same arguments
        must produce identical results. Side effects break this invariant.
      </Callout>

      <QuizCard
        question="What happens when state a composable reads changes?"
        options={[
          'The entire app restarts',
          'Compose schedules recomposition of affected composables',
          'The Activity is recreated',
          'A new composition is created from scratch'
        ]}
        correctIndex={1}
        explanation="Compose tracks state reads during composition and schedules recomposition only for composables that read the changed state."
      />

      <QuizCard
        question="What is state hoisting?"
        options={[
          'Moving state into Compose UI components',
          'Moving state to the nearest common ancestor and passing it down',
          'Saving state in SavedStateHandle',
          'Hoisting components into ViewModel'
        ]}
        correctIndex={1}
        explanation="State hoisting moves state and state-modifying callbacks to the nearest common ancestor, making composables stateless and reusable."
      />

      <ExerciseCard
        title="Lazy Column with State Hoisting"
        description="Create a LazyColumn that displays a list of items. Hoist the selected item state to the parent screen. Clicking an item should highlight it."
        difficulty="Beginner"
        solution={`Composable
fun ItemListScreen(items: List&lt;Item&gt;) {
    var selectedItem by remember { mutableStateOf&lt;Item?&gt;(null) }
    Column {
        LazyColumn {
            items(items, key = { it.id }) { item -&gt;
                ItemRow(
                    item = item,
                    isSelected = item.id == selectedItem?.id,
                    onClick = { selectedItem = item }
                )
            }
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        Compose fundamentals cover composable functions, the runtime model, recomposition,
        state hoisting, and side-effect handlers. Write composables as pure functions of
        state and hoist state out of reusable composables.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part5/sealed-classes" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Sealed Classes
        </Link>
        <Link to="/part6/state" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: State →
        </Link>
      </div>
    </div>
  )
}
