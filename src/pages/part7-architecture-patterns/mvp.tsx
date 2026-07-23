import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import {ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function MVPPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Model-View-Presenter (MVP)</h1>

      <h2>Definition</h2>
      <p>
        Model-View-Presenter separates an application into three roles: the Model contains data
        and business logic, the View displays the UI, and the Presenter mediates between them. The
        Presenter owns the presentation logic and decides what the View renders. The View is
        passive: it detects user input and forwards it to the Presenter, which updates the Model
        and refreshes the View.
      </p>

      <h2>Purpose</h2>
      <p>
        MVP was introduced to improve testability and separation of concerns in Android
        applications. By removing presentation logic from Activities and Fragments, the Presenter
        can be unit-tested on the JVM without Android instrumentation. The View reduces to an
        interface, making the UI layer thin and swappable.
      </p>

      <Diagram
        title="MVP Component Relationships"
        chart={`flowchart LR
    MODEL[Model Layer] -->|data / results| PRESENTER[Presenter]
    VIEW[View Interface] -->|user actions| PRESENTER
    PRESENTER -->|render commands| VIEW
    PRESENTER -->|updates| MODEL

    subgraph Android
        VIEW
    end

    subgraph Pure Kotlin
        MODEL
        PRESENTER
    end

    style MODEL fill:#8b5cf6
    style PRESENTER fill:#06b6d4
    style VIEW fill:#f59e0b`}
      />

      <h2>Presenter-View Contract</h2>
      <p>
        The View is defined as an interface, not an implementation. The Presenter holds a
        reference to this interface and calls its methods to render data. The Activity or Fragment
        implements the interface. Because the Presenter depends only on the interface, it never
        references Android framework classes. This inversion allows the Presenter to be tested
        independently.
      </p>

      <CodeBlock
        title="View Contract and Presenter"
        language="kotlin"
        code={`interface UserView {
    fun showLoading()
    fun hideLoading()
    fun renderUser(user: User)
    fun showError(message: String)
}

class UserPresenter(
    private val view: UserView,
    private val getUser: GetUser
) {
    fun loadUser(id: String) {
        view.showLoading()
        viewScope.launch {
            runCatching { getUser(id) }
                .onSuccess { view.renderUser(it) }
                .onFailure { view.showError(it.message ?: "Unknown error") }
            view.hideLoading()
        }
    }
}`}
      />

      <h2>Passive View</h2>
      <p>
        The passive View has zero presentation logic. It renders exactly what the Presenter
        instructs and forwards every user event to the Presenter. The View never contains
        conditionals that alter business behavior. It is effectively a template engine. Because
        the View is thin, it rarely needs unit tests; it is verified through automated UI tests
        instead.
      </p>

      <Callout type="warning" title="Active View Anti-Pattern">
        If the View decides whether to show a loading spinner or fetches data directly, the
        MVP boundary has been violated. Active Views require instrumentation tests and make the
        Presenter difficult to test. Keep the View passive; move every decision to the Presenter.
      </Callout>

      <h2>Presenter Lifecycle</h2>
      <p>
        The Presenter must manage its reference to the View in response to Activity lifecycle
        events. When the Activity is created, the Presenter receives the View reference. When the
        Activity is destroyed, the Presenter must clear its reference to avoid leaking the View
        and to prevent late callbacks from crashing a destroyed UI. Pattern variants include
        attaching and detaching the presenterView through onResume/onPause or onCreate/onDestroy.
      </p>

      <Diagram
        title="Presenter Lifecycle"
        chart={`stateDiagram-v2
    [*] --> Created: onCreate()
    Created --> Attached: setView(view)
    Attached --> Detached: onDestroy()
    Detached --> [*]

    Created --> Logging: viewScope active
    Logging --> Rendered: showLoading / render
    Rendered --> Detached`}
      />

      <CodeBlock
        title="Activity Implementing the View"
        language="kotlin"
        code={`class UserActivity : AppCompatActivity(), UserView {

    private val presenter = UserPresenter(
        view = this,
        getUser = UserRepository.getUser // Interface
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_user)
        presenter.loadUser(intent.getStringExtra("USER_ID") ?: "")
    }

    override fun showLoading() = progressBar.show()
    override fun hideLoading() = progressBar.hide()

    override fun renderUser(user: User) {
        nameTextView.text = user.name
        emailTextView.text = user.email
    }

    override fun showError(message: String) {
        Snackbar.make(rootView, message, Snackbar.LENGTH_LONG).show()
    }
}`}
      />

      <h2>Android-Specific Considerations</h2>
      <ul>
        <li>
          <strong>Configuration changes</strong> &mdash; Presenters survive configuration changes
          if held by a Fragment's ViewModel or if manually retained. Otherwise, the Presenter is
          recreated with a fresh View.
        </li>
        <li>
          <strong>Coroutines scope</strong> &mdash; Use a Presenter-scoped coroutine scope tied to
          the View lifecycle. Cancel in onDestroy() to prevent leaks.
        </li>
        <li>
          <strong>Argument passing</strong> &mdash; The View passes raw data (IDs, flags) to the
          Presenter. The Presenter transforms raw data into Render models.
        </li>
      </ul>

      <Callout type="note" title="MVP in Modern Android">
        MVP was widely adopted before Android Architecture Components arrived. Today, ViewModel
        and LiveData have largely replaced the Presenter-View contract. However, MVP remains
        valuable for understanding the evolution of Android architecture and for codebases
        constrained to pre-Architecture Components stacks.
      </Callout>

      <QuizCard
        question="In MVP, which layer owns the presentation logic?"
        options={[
          'The View',
          'The Model',
          'The Presenter',
          'The Activity lifecycle'
        ]}
        correctIndex={2}
        explanation="The Presenter owns presentation logic. It decides what data to request from the Model and what rendering commands to issue to the View. The View is passive and delegates all decisions to the Presenter."
      />

      <ExerciseCard
        title="Implement a Login MVP"
        description="Define LoginView with showLoading(), showSuccess(), and showError(). Implement LoginPresenter that validates input, calls a LoginUseCase, and delegates rendering to the View. Implement the LoginView interface in a LoginActivity."
        difficulty="Intermediate"
        solution={`sealed interface LoginResult {
    object Success : LoginResult
    data class Error(val message: String) : LoginResult
}

class LoginPresenter(
    private val view: LoginView,
    private val login: LoginUser
) {
    fun onLoginClicked(email: String, password: String) {
        if (email.isBlank() || password.isBlank()) {
            view.showError("Fields cannot be empty.")
            return
        }
        view.showLoading()
        viewScope.launch {
            login(email, password)
                .fold(
                    onSuccess = { view.showSuccess() },
                    onFailure = { view.showError(it.message ?: "Login failed") }
            )
            view.hideLoading()
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        MVP inverts control of presentation logic into a Presenter that talks to a passive View
        interface. The separation makes the Presenter testable in isolation and reduces the
        Activity to a thin rendering layer. Presenter lifecycle management ensures that Views are
        not leaked and that callbacks are not dispatched after destruction.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part7/mvvm" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: MVVM
        </Link>
        <Link to="/part7/mvi" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: MVI →
        </Link>
      </div>
    </div>
  )
}
