import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DelegationPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Delegation</h1>

      <h2>Definition</h2>
      <p>
        Delegation is a design pattern in which an object delegates certain work to a
        helper object. Kotlin provides native language support for both class delegation
        and delegated properties, reducing boilerplate significantly compared to Java.
      </p>

      <h2>Class Delegation</h2>
      <p>
        Class delegation allows a class to delegate the implementation of an interface
        to another object using the <code>by</code> keyword.
      </p>

      <CodeBlock
        title="Class Delegation"
        language="kotlin"
        code={`nterface SoundPlayer {
    fun play()
    fun stop()
}

class AndroidMediaPlayer : SoundPlayer {
    override fun play() = println("Playing via MediaPlayer")
    override fun stop() = println("Stopping MediaPlayer")
}

class LoggingPlayer(player: SoundPlayer) : SoundPlayer by player {
    override fun play() {
        println("Logging: play() called")
        player.play()
    }
}`}
      />

      <Diagram
        title="Class Delegation"
        chart={`lassDiagram
    class SoundPlayer {
        <<interface>>
        +play()
        +stop()
    }
    class AndroidMediaPlayer {
        +play()
        +stop()
    }
    class LoggingPlayer {
        +play()
    }
    SoundPlayer &lt;|.. AndroidMediaPlayer
    LoggingPlayer --&gt; SoundPlayer : delegates to`}
      />

      <h2>Delegated Properties</h2>
      <p>
        Property getters and setters can be delegated to an object implementing
        <code>getValue</code> and <code>setValue</code> operator functions.
      </p>

      <h3>Lazy</h3>
      <CodeBlock
        title="Lazy Delegation"
        language="kotlin"
        code={`al database: AppDatabase by lazy {
    Room.databaseBuilder(context, AppDatabase::class.java, "app.db")
        .build()
}

class MainActivity : AppCompatActivity() {
    val viewModel: WeatherViewModel by lazy {
        ViewModelProvider(this)[WeatherViewModel::class.java]
    }
}`}
      />

      <h3>Observable</h3>
      <CodeBlock
        title="Observable Delegation"
        language="kotlin"
        code={`mport kotlin.properties.Delegates

class UserProfile {
    var username: String by Delegates.observable("guest") { prop, old, new -&gt;
        println("\${prop.name}: \\$old -&gt; \\$new")
        analytics.logChange("username", old, new)
    }
}`}
      />

      <h3>Vetoable</h3>
      <CodeBlock
        title="Vetoable Delegation"
        language="kotlin"
        code={`al volume: Int by Delegates.vetoable(50) { _, old, new -&gt;
    val clamped = new.coerceIn(0, 100)
    true
}

val temperature: Float by Delegates.vetoable(20.0f) { _, _, new -&gt;
    new in -40.0f..60.0f
}`}
      />

      <h3>NotNull</h3>
      <CodeBlock
        title="NotNull Delegation"
        language="kotlin"
        code={`ar savedInstanceState: Bundle? by Delegates.notNull()

override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    this.savedInstanceState = savedInstanceState
}`}
      />

      <Callout type="tip" title="Thread Safety">
        <code>lazy</code> is thread-safe by default. The initializer runs exactly once even
        when accessed from multiple threads simultaneously.
      </Callout>

      <Diagram
        title="Delegation Flow"
        chart={`lowchart LR
    A[Property Read] --> B{Delegate Type}
    B -->|lazy| C[Initialize if null]
    B -->|observable| D[Return value + notify]
    B -->|vetoable| E[Validate first]
    B -->|notNull| F[Return or throw]`}
      />

      <QuizCard
        question="Which Kotlin delegate is used for lazy initialization?"
        options={['Delegates.vetoable', 'Delegates.observable', 'lazy', 'Delegates.notNull']}
        correctIndex={2}
        explanation="lazy is the standard function that creates a lazy property initialized on first access. It is thread-safe by default."
      />

      <QuizCard
        question="What is the difference between observable and vetoable?"
        options={[
          'observable can reject values, vetoable cannot',
          'observable notifies after change, vetoable can reject before change',
          'Both have identical behavior',
          'observable is thread-safe, vetoable is not'
        ]}
        correctIndex={1}
        explanation="Delegates.observable always assigns and notifies after. Delegates.vetoable can return false to reject the assignment before it occurs."
      />

      <ExerciseCard
        title="Cached API Response"
        description="Implement a repository class that wraps a network API call with caching. Use Delegates.observable to log cache hits and misses. Use Delegates.vetoable to ensure cache entries expire after a TTL."
        difficulty="Intermediate"
        solution={`lass UserRepository(private val api: UserApi) {
    var cacheTtlMinutes: Long by Delegates.vetoable(5) { _, _, new -&gt;
        new in 0..60
    }

    fun getUser(id: String): Flow&lt;User&gt; = flow {
        val cached = cache[id]
        val now = System.currentTimeMillis()
        if (cached != null && now - cached.timestamp &lt; cacheTtlMinutes * 60_000) {
            emit(cached.user)
            return@flow
        }
        val user = api.fetchUser(id)
        cache = cache + (id to CachedUser(user, now))
        emit(user)
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        Delegation reduces boilerplate by transferring responsibility to helper objects.
        Use class delegation to implement interfaces with forwarding, and standard delegates
        like <code>lazy</code>, <code>observable</code>, <code>vetoable</code>, and
        <code>notNull</code> for property-level behavior.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part5/generics" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Generics
        </Link>
        <Link to="/part5/dsls" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: DSLs →
        </Link>
      </div>
    </div>
  )
}
