import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function InstrumentedTestingPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Instrumented Testing</h1>

      <p>
        Instrumented tests are unit tests that run on an Android device or emulator and have
        access to the Android framework APIs. Defined in the <code>androidTest</code> source
        set, they bridge the gap between local JVM tests and full integration tests, verifying
        code paths that depend on platform behavior, system services, and Context objects.
      </p>

      <h2>Definition</h2>

      <p>
        Instrumented tests execute on a physical device or emulator using the Android Test
        Orchestrator and the AndroidX Test libraries. They are annotated with
        <code>@RunWith(AndroidJUnit4::class)</code> and can instantiate <code>Application</code>
        or <code>Context</code> via <code>ApplicationProvider</code>. Because they run inside a
        real process, they can interact with <code>ContentResolver</code>, databases, sensors,
        and other framework internals unavailable to JVM-only tests.
      </p>

      <h2>AndroidX Test</h2>

      <p>
        AndroidX Test is the core testing library set for instrumented and local tests. It
        provides rules, runners, and core assertions that integrate with JUnit 4 or JUnit 5.
        Key artifacts include:
      </p>

      <ul>
        <li><code>androidx.test:core</code> — <code>ApplicationProvider</code>, <code>InstrumentationRegistry</code></li>
        <li><code>androidx.test:rules</code> — <code>ActivityScenarioRule</code>, <code>GrantPermissionRule</code></li>
        <li><code>androidx.test:runner</code> — <code>AndroidJUnitRunner</code>, <code>AndroidJUnit4</code></li>
        <li><code>androidx.test:monitor</code> — Idling resource registries</li>
        <li><code>androidx.test.espresso:espresso-core</code> — View interaction assertions (separate from instrumented unit tests)</li>
      </ul>

      <h2>ActivityScenario</h2>

      <p>
        <code>ActivityScenario</code> is the recommended API for launching and controlling
        activities during tests. It handles the full activity lifecycle, survives configuration
        changes, and provides a clean way to get the Activity result or verify its state.
        Unlike deprecated APIs such as <code>ActivityTestRule</code>, <code>ActivityScenario</code>
        does not recreate the activity before every test method, reducing flaky startups.
      </p>

      <Diagram
        title="ActivityScenario Lifecycle Control"
        chart={`stateDiagram-v2
    [*] --> LAUNCH
    LAUNCH --> CREATED
    CREATED --> STARTED
    STARTED --> RESUMED
    RESUMED --> DESTROYED
    DESTROYED --> [*]

    TEST -->|launch| LAUNCH
    TEST -->|moveToState STARTED| STARTED
    TEST -->|recreate| CREATED
    TEST -->|result| RESULT
    TEST -->|close| DESTROYED`}
      />

      <CodeBlock
        title="ActivityScenario Usage"
        language="kotlin"
        code={`import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.example.app.MainActivity
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class MainActivityTest {
    @Test
    fun activity_launches_andDisplaysWelcome() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            scenario.onActivity { activity ->
                val textView = activity.findViewById<TextView>(R.id.welcome_text)
                assert(textView.text == "Welcome")
            }
        }
    }

    @Test
    fun activity_preservesState_acrossRecreate() {
        ActivityScenario.launch(MainActivity::class.java).use { scenario ->
            scenario.onActivity { it.viewModel.counter = 5 }
            scenario.recreate()
            scenario.onActivity { activity ->
                assert(activity.viewModel.counter == 5)
            }
        }
    }
}`}
      />

      <h2>ApplicationProvider</h2>

      <p>
        <code>ApplicationProvider.getApplicationContext()</code> returns the running application
        Context from within an instrumented test. It is useful for accessing system services,
        shared preferences, and file storage without launching an Activity.
      </p>

      <CodeBlock
        title="Using ApplicationProvider"
        language="kotlin"
        code={`import androidx.test.core.app.ApplicationProvider
import android.content.Context
import android.content.SharedPreferences
import org.junit.Assert.assertEquals
import org.junit.Test

class SharedPreferencesTest {
    private val context: Context = ApplicationProvider.getApplicationContext()

    @Test
    fun preferences_persistValue() {
        val prefs: SharedPreferences = context.getSharedPreferences("test", Context.MODE_PRIVATE)
        prefs.edit().putString("username", "android_dev").commit()

        assertEquals("android_dev", prefs.getString("username", null))
    }
}`}
      />

      <h2>Test Orchestration</h2>

      <p>
        Test orchestration controls how test cases execute on a device. By default, tests run
        in a single instrumentation process. With the Android Test Orchestrator, each test runs
        in its own Instrumentation instance. This isolates tests from shared state, prevents
        crashes in one test from aborting the suite, and ensures that <code>Application</code>
        lifecycle methods are called between tests.
      </p>

      <Diagram
        title="Test Orchestrator Execution Model"
        chart={`flowchart LR
    Test1[Test Case 1] -->|1. own process| INS1[Instrumentation Instance]
    Test2[Test Case 2] -->|2. own process| INS2[Instrumentation Instance]
    Test3[Test Case 3] -->|3. own process| INS3[Instrumentation Instance]

    INS1 -->|3a. terminate| FIN1[Cleanup]
    INS2 -->|3b. terminate| FIN2[Cleanup]
    INS3 -->|3c. terminate| FIN3[Cleanup]

    style INS1 fill:#06b6d4
    style INS2 fill:#8b5cf6
    style INS3 fill:#10b981`}
      />

      <CodeBlock
        title="AndroidJUnitRunner with Orchestrator"
        language="xml"
        code={`&lt;!-- android/app/build.gradle --&gt;
        &lt;android&gt;
            &lt;testInstrumentationRunner&gt;
                androidx.test.orchestrator.AndroidTestOrchestrator
            &lt;/testInstrumentationRunner&gt;
        &lt;/android&gt;

        &lt;dependencies&gt;
            androidTestImplementation "androidx.test:runner:1.5.2"
            androidTestUtil "androidx.test:orchestrator:1.4.2"
        &lt;/dependencies&gt;`}
      />

      <h2>Permissions and Isolation</h2>

      <p>
        Instrumented tests can request runtime permissions via
        <code>GrantPermissionRule</code>. This is essential for cameras, storage, and location
        tests. Each test runs in isolation when using the orchestrator, preventing database
        leaks, singleton pollution, or broadcast receivers from persisting between tests.
      </p>

      <CodeBlock
        title="GrantPermissionRule"
        language="kotlin"
        code={`import androidx.test.rule.GrantPermissionRule
import org.junit.Rule

class CameraPermissionTest {
    @get:Rule
    val permissionRule: GrantPermissionRule = GrantPermissionRule.grant(
        android.Manifest.permission.CAMERA,
        android.Manifest.permission.RECORD_AUDIO
    )

    @Test
    fun cameraOpens_withPermissionsGranted() {
        // Permissions are granted before this test runs
        onView(withId(R.id.open_camera)).perform(click())
        onView(withId(R.id.camera_preview)).check(matches(isDisplayed()))
    }
}`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Use <code>ActivityScenario</code> instead of deprecated <code>ActivityTestRule</code></li>
        <li>Enable the Android Test Orchestrator for reliable gradle cache hits and test isolation</li>
        <li>Use <code>ApplicationProvider</code> for Context-heavy tests that do not need UI</li>
        <li>Keep inside the <code>androidTest</code> source set appropriately — framework-dependent tests only</li>
        <li>Pair instrumented unit tests with local unit tests: shared verification, device-only execution</li>
        <li>Avoid network and disk I/O in instrumented unit tests; mock them or use fakes</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Putting JVM-only code in <code>androidTest</code>, unnecessarily slowing CI</li>
        <li>Using <code>ActivityTestRule</code> for new codebases instead of <code>ActivityScenario</code></li>
        <li>Sharing <code>SharedPreferences</code> or database instances across tests without cleanup</li>
        <li>Forgetting to add <code>android:testInstrumentationRunner</code> in the module build.gradle</li>
        <li>Running instrumented tests on a debug build variant that lacks release optimizations</li>
        <li>Not using <code>GrantPermissionRule</code> for tests requiring runtime permissions</li>
      </ul>

      <QuizCard
        question="Which rule replaces ActivityTestRule for launching activities in modern tests?"
        options={['ActivityScenarioRule', 'LaunchActivityRule', 'ActivityScenario', 'ActivityTestRule']}
        correctIndex={2}
        explanation="ActivityScenario is the modern API for launching and controlling activities. ActivityScenarioRule is a convenience wrapper around ActivityScenario for use with JUnit Rules."
      />

      <QuizCard
        question="What does the Android Test Orchestrator do?"
        options={['Runs all tests in parallel', 'Runs each test in its own Instrumentation instance', 'Optimizes Gradle build caching only', 'Automatically enables Espresso']}
        correctIndex={1}
        explanation="The Android Test Orchestrator runs each test in its own Instrumentation instance, isolating shared state and preventing crashes in one test from aborting the rest."
      />

      <QuizCard
        question="Which class provides the application Context inside an instrumented test?"
        options={['ActivityScenario', 'ApplicationProvider', 'InstrumentationRegistry', 'GrantPermissionRule']}
        correctIndex={1}
        explanation="ApplicationProvider.getApplicationContext() returns the running Application Context from an instrumented test, allowing access to system services and storage without an Activity."
      />

      <ExerciseCard
        title="Database Instrumented Test"
        description="Write an instrumented unit test that uses ApplicationProvider and a Room database to insert a todo item, query it, and assert the row count is one."
        difficulty="Intermediate"
        solution={`@RunWith(AndroidJUnit4::class)
class TodoDatabaseTest {
    private lateinit var db: TodoDatabase

    @Before
    fun createDb() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        db = Room.inMemoryDatabaseBuilder(context, TodoDatabase::class.java)
            .allowMainThreadQueries()
            .build()
    }

    @After
    fun closeDb() { db.close() }

    @Test
    fun insertAndQuery_returnsOneRow() {
        db.todoDao().insert(TodoItem(id = 1, title = "Test"))
        val count = db.todoDao().getAll().size
        assertEquals(1, count)
    }
}`}
      />

      <ExerciseCard
        title="Orchestrator Configuration"
        description="Configure the default Gradle build to use the Android Test Orchestrator. Verify that a crashing test does not prevent subsequent tests from running."
        difficulty="Advanced"
        solution={`// build.gradle (app module)
android {
    defaultConfig {
        testInstrumentationRunner "androidx.test.orchestrator.AndroidTestOrchestrator"
    }
    testOptions {
        execution 'ANDROIDX_TEST_ORCHESTRATOR'
    }
}

dependencies {
    androidTestUtil "androidx.test:orchestrator:1.4.2"
    androidTestImplementation "androidx.test:runner:1.5.2"
}`}
      />

      <h2>Summary</h2>

      <p>
        Instrumented testing provides a bridge between fast JVM unit tests and full device
        integration. <code>ActivityScenario</code> controls Activity lifecycles reliably,
        <code>ApplicationProvider</code> supplies framework Contexts without UI, and the
        Android Test Orchestrator ensures process isolation for each test. These tools enable
        validation of code paths that depend on Android framework behavior, system services,
        and device-specific resources.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part12/unit-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Unit Testing
        </Link>
        <Link to="/part12/ui-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: UI Testing →
        </Link>
      </div>
    </div>
  )
}