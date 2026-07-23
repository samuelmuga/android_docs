import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import {ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DIPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Dependency Injection</h1>

      <h2>Definition</h2>
      <p>
        Dependency Injection (DI) is a technique in which an object receives its dependencies from
        an external source rather than constructing them itself. Inversion of Control (IoC) shifts
        the responsibility of dependency creation out of the class, allowing the class to focus on
        its dedicated behavior while an injector or container resolves and supplies its
        collaborators.
      </p>

      <h2>Purpose</h2>
      <p>
        DI decouples the definition of a dependency from its instantiation. This reduction in
        coupling makes code testable because dependencies can be replaced with fakes or mocks. It
        also promotes reuse and configurability: a class does not hardcode which implementation it
        uses, and different environments can supply different bindings without modifying the class.
      </p>

      <Diagram
        title="DI Object Graph"
        chart={`flowchart TD
    ROOT[Composition Root] --> A[Activity]
    ROOT --> B[ViewModel]
    ROOT --> C[Repository]

    A -->|=injects| B
    B -->|=injects| C

    subgraph Container
        ROOT
        BIND[Bindings / Modules]
    end

    BIND -.-> C

    style ROOT fill:#8b5cf6
    style Container fill:#06b6d4`}
      />

      <h2>Constructor Injection</h2>
      <p>
        Constructor injection is the most common and recommended DI pattern. Dependencies are
        declared as constructor parameters. This makes dependencies explicit, immutable, and
        verified at compile time. A class that receives its dependencies through its constructor can
        never be instantiated in an invalid state.
      </p>

      <CodeBlock
        title="Constructor Injection"
        language="kotlin"
        code={`class UserRepository @Inject constructor(
    private val api: UserApi,
    private val cache: UserCache
) {
    suspend fun getUser(id: String): User {
        val cached = cache.get(id)
        return cached ?: api.fetch(id).also { cache.put(it) }
    }
}

// Dependencies are explicit and immutable.`}
      />

      <h2>Hilt for Android</h2>
      <p>
        Hilt is Google's DI framework for Android, built on top of Dagger. It generates code at
        compile time to construct and inject dependencies, providing fast startup and full
        compile-time validation. Hilt configures the component hierarchy for Android classes and
        handles their lifecycles automatically.
      </p>

      <CodeBlock
        title="Hilt Setup"
        language="kotlin"
        code={`// Application class
@HiltAndroidApp
class MyApp : Application()

// Activity
@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    @Inject lateinit var viewModelFactory: MyViewModelProvider
}`}
      />

      <h2>@Inject and @Module</h2>
      <p>
        <code>@Inject</code> annotates both the constructor where dependencies are provided and
        the field or parameter where dependencies are consumed. <code>@Module</code> classes
        contain binding definitions that tell Hilt how to provide types that cannot be constructor-
        injected, such as interfaces or third-party classes.
      </p>

      <CodeBlock
        title="Hilt Module"
        language="kotlin"
        code={`@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {

    @Provides
    @Singleton
    fun provideRetrofit(): Retrofit {
        return Retrofit.Builder()
            .baseUrl("https://api.example.com")
            .addConverterFactory(MoshiConverterFactory.create())
            .build()
    }

    @Provides
    fun provideUserApi(retrofit: Retrofit): UserApi {
        return retrofit.create(UserApi::class.java)
    }
}`}
      />

      <h2>ViewModel Injection</h2>
      <p>
        Hilt injects ViewModels through the <code>@HiltViewModel</code> and <code>@Inject</code>
        constructor annotations. The <code>hiltViewModel()</code> function can then be used in
        Compose to obtain a ViewModel scoped to the current navigation destination or activity.
        This eliminates the need for manual ViewModelProvider.Factory implementations.
      </p>

      <CodeBlock
        title="HiltViewModel in Compose"
        language="kotlin"
        code={`@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val getUserProfile: GetUserProfile,
    private val savedStateHandle: SavedStateHandle
) : ViewModel() {
    val uiState: StateFlow<ProfileUiState> = ...
}

@Composable
fun ProfileScreen(viewModel: ProfileViewModel = hiltViewModel()) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    ProfileContent(state)
}`}
      />

      <Callout type="important" title="Dependency Direction">
        In multi-module Android projects, the domain module defines interfaces but cannot depend
        on Hilt annotations. Hilt annotations are limited to the data and presentation modules.
        This keeps domain pure while still allowing compile-time injection in outer modules.
      </Callout>

      <QuizCard
        question="Why is constructor injection preferred over field injection in Android?"
        options={[
          'It allows mutable lateinit properties',
          'Dependencies are explicit and verified at compile time',
          'It requires less boilerplate code',
          'It makes testing impossible'
        ]}
        correctIndex={1}
        explanation="Constructor injection makes dependencies explicit, enforces immutability, and allows the compiler to verify that all dependencies are available when the object is created. Field injection with lateinit var hides dependencies and defers failure to runtime."
      />

      <ExerciseCard
        title="Convert to Hilt"
        description="Take a Repository class that manually instantiates its dependencies in the constructor. Annotate the class and its constructor with Hilt annotations. Add a NetworkModule that provides Retrofit and an Api interface. Inject the Repository into a Repository-backed ViewModel."
        difficulty="Intermediate"
        solution={`@HiltViewModel
class UserViewModel @Inject constructor(
    private val repository: UserRepository
) : ViewModel() {
    val state: StateFlow<UserUiState> = ...
}

@Module
@InstallIn(SingletonComponent::class)
abstract class UserModule {
    @Binds
    abstract fun bindRepository(
        impl: UserRepositoryImpl
    ): UserRepository
}`}
      />

      <h2>Summary</h2>
      <p>
        Dependency Injection in Android is the practice of providing dependencies from external
        bindings rather than constructing them inline. Constructor injection makes dependencies
        explicit and immutable. Hilt automates the injection graph for Android components including
        Activities, Fragments, and ViewModels. The composition root defines module bindings, and
        interfaces declared in inner layers are satisfied at the boundary.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part7/clean-architecture" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Clean Architecture
        </Link>
        <Link to="/part7/mvi" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: MVI →
        </Link>
      </div>
    </div>
  )
}
