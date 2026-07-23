import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function UnitTestingPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Unit Testing</h1>

      <p>
        Unit testing is the practice of validating individual components — classes, functions, or
        modules — in isolation from the Android framework, external libraries, and system
        services. Well-written unit tests run fast, catch regressions early, and serve as
        executable documentation for expected behavior.
      </p>

      <h2>Definition</h2>

      <p>
        A unit test targets the smallest testable part of an application: a single method, a
        repository class, or a ViewModel. Because the Android SDK is not available on the JVM
        test classpath, unit tests replace framework dependencies with test doubles. They execute
        on the local Java Virtual Machine and do not require an emulator or device.
      </p>

      <h2>Testing Frameworks</h2>

      <h3>JUnit</h3>

      <p>
        JUnit is the standard testing framework for Java and Kotlin. JUnit 4 uses
        <code>@Test</code> annotations and runners. JUnit 5 adds a modular architecture with
        <code>junit-jupiter</code>, parameterized tests, and extension models. For Android,
        most existing codebases still use JUnit 4 or the AndroidX Test integration layer.
      </p>

      <h3>MockK and Mockito</h3>

      <p>
        Mocking libraries create test doubles that replace real dependencies during tests.
        <strong>MockK</strong> is Kotlin-first, supporting relaxed mocks, slot capture, and
        spy objects with idiomatic syntax. <strong>Mockito</strong> is the long-standing Java
        mocking library, now enhanced with inline mocking and Kotlin support. Both integrate
        well with JUnit 4 and JUnit 5.
      </p>

      <h3>Robolectric</h3>

      <p>
        Robolectric provides a shadow implementation of the Android SDK, allowing tests that
        reference <code>Context</code>, <code>Resources</code>, or <code>Looper</code> to run
        on the JVM. It is useful for testing components that depend on framework classes but do
        not require a real device. Robolectric 4+ supports Android 13+ shadows and Compose.
      </p>

      <Diagram
        title="Unit Test Dependency Isolation"
        chart={`lowchart LR
    UT[Unit Test] -->|tests| SUT[System Under Test]
    SUT -->|depends on| DEP[Real Dependency]
    UT -->|replaces| DEP
    DEP -->|implemented by| MOCK[Mock / Fake / Stub]
    UT -->|verifies| EXPECT[Assertion]

    style SUT fill:#06b6d4
    style MOCK fill:#f59e0b
    style EXPECT fill:#10b981`}
      />

      <h2>Test Doubles</h2>

      <p>
        Test doubles isolate the system under test by replacing real dependencies. There are
        four primary types:
      </p>

      <ul>
        <li><strong>Dummy</strong> — passed but never used, satisfying parameter lists</li>
        <li><strong>Stub</strong> — provides canned answers to calls made during the test</li>
        <li><strong>Spy</strong> — wraps a real object, recording interactions for verification</li>
        <li><strong>Mock</strong> — pre-programmed with expectations, failing if calls deviate</li>
        <li><strong>Fake</strong> — has a working implementation but simplified for testing</li>
      </ul>

      <h2>JUnit 4 Example</h2>

      <CodeBlock
        title="Basic JUnit 4 Test"
        language="kotlin"
        code={`mport com.example.app.Calculator
import org.junit.Assert.assertEquals
import org.junit.Test

class CalculatorTest {
    private val calculator = Calculator()

    @Test
    fun addition_returnsSum() {
        assertEquals(4, calculator.add(2, 2))
    }

    @Test
    fun subtraction_returnsDifference() {
        assertEquals(0, calculator.subtract(2, 2))
    }

    @Test(expected = IllegalArgumentException::class)
    fun division_byZero_throwsException() {
        calculator.divide(10, 0)
    }
}`}
      />

      <h2>MockK Example</h2>

      <CodeBlock
        title="ViewModel Unit Test with MockK"
        language="kotlin"
        code={`mport com.example.app.UserRepository
import com.example.app.UserViewModel
import io.mockk.coEvery
import io.mockk.mockk
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.TestDispatcher
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
        import org.junit.Before
        import org.junit.Test

        @OptIn(ExperimentalCoroutinesApi::class)
        class UserViewModelTest {
            private lateinit var viewModel: UserViewModel
            private lateinit var repository: UserRepository
            private val testDispatcher: TestDispatcher = UnconfinedTestDispatcher()

            @Before
            fun setup() {
                Dispatchers.setMain(testDispatcher)
                repository = mockk()
                viewModel = UserViewModel(repository)
            }

            @After
            fun teardown() {
                Dispatchers.resetMain()
            }

            @Test
            fun loadUser_updatesUiState() = runTest {
                val user = User(id = 1, name = "Android Dev")
                coEvery { repository.getUser(1) } returns user

                viewModel.loadUser(1)

                assertEquals(
                    UiState.Success("Android Dev"),
                    viewModel.uiState.value
                )
            }

            @Test
            fun loadUser_whenError_updatesUiState() = runTest {
                coEvery { repository.getUser(1) } throws IOException("Network error")

                viewModel.loadUser(1)

                assertEquals(
                    UiState.Error("Network error"),
                    viewModel.uiState.value
                )
            }
        }`}
      />

      <h2>AndroidX Test Core</h2>

      <p>
        AndroidX Test core provides utility classes for local tests and instrumentation. For
        unit tests, <code>androidx.test:core</code> provides common assertions and context
        helpers. The <code>androidx.test.ext:junit</code> artifact adds Kotlin extensions and
        <code>ActivityScenario</code> for instrumented tests.
      </p>

      <h2>Robolectric Example</h2>

      <CodeBlock
        title="Robolectric Context Test"
        language="kotlin"
        code={`mport android.content.Context
        import androidx.test.core.app.ApplicationProvider
        import com.example.app.SharedPrefsHelper
        import org.junit.Assert.assertEquals
        import org.junit.Before
        import org.junit.Test
        import org.junit.runner.RunWith
        import org.robolectric.RobolectricTestRunner
        import org.robolectric.annotation.Config

        @RunWith(RobolectricTestRunner::class)
        @Config(sdk = [Config.OLDEST_SDK, Config.TARGET_SDK])
        class SharedPrefsHelperTest {
            private lateinit var context: Context
            private lateinit var helper: SharedPrefsHelper

            @Before
            fun setup() {
                context = ApplicationProvider.getApplicationContext()
                helper = SharedPrefsHelper(context)
            }

            @Test
            fun saveAndRead_persistsString() {
                helper.saveString("theme", "dark")
                assertEquals("dark", helper.readString("theme"))
            }
        }`}
      />

      <h2>Assertions</h2>

      <p>
        Assertions compare expected and actual values. JUnit 4 provides built-in assertions;
        JUnit 5 adds soft assertions via <code>assertAll</code>. For complex object comparison,
        libraries such as <strong>Truth</strong> (Google) or <strong>AssertK</strong> offer
        fluent, readable assertion chains.
      </p>

      <CodeBlock
        title="Truth Assertions"
        language="kotlin"
        code={`mport com.google.common.truth.Truth.assertThat
        import org.junit.Test

        class TruthExampleTest {
            @Test
            fun user_isValid() {
                val user = User("Alice", "alice@example.com")

                assertThat(user.name).isEqualTo("Alice")
                assertThat(user.email).contains("@")
                assertThat(user.email).startsWith("alice")
            }
        }`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Keep tests isolated, repeatable, and fast — avoid disk and network I/O</li>
        <li>Name tests descriptively: <code>methodName_expectedBehavior_condition</code></li>
        <li>Use parameterized tests to cover multiple input-output combinations</li>
        <li>Mock or stub framework dependencies; verify interactions, not just outcomes</li>
        <li>Run unit tests on every build using Gradle <code>check</code> task</li>
        <li>Cover edge cases: null, empty, invalid, and boundary values</li>
        <li>Avoid testing Android framework internals in unit tests — use instrumented tests or Robolectric instead</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Testing implementation details instead of public behavior</li>
        <li>Having tests depend on execution order or shared mutable state</li>
        <li>Using production code paths to create test data instead of dedicated builders</li>
        <li>Over-mocking simple data classes, leading to brittle tests</li>
        <li>Skipping coverage for error and exception paths</li>
        <li>Leaking coroutines or RxJava streams between tests due to missing dispatcher setup</li>
      </ul>

      <QuizCard
        question="Which type of test double provides pre-programmed answers and verifies call order?"
        options={['Stub', 'Spy', 'Mock', 'Fake']}
        correctIndex={2}
        explanation="A mock is pre-programmed with expectations and fails if calls deviate in order, arguments, or count. Mocks enforce strict contract verification."
      />

      <QuizCard
        question="Where do local unit tests execute?"
        options={['On a physical device', 'On an emulator', 'On the local JVM', 'On a CI server only']}
        correctIndex={2}
        explanation="Local unit tests run on the local Java Virtual Machine, not on an Android device or emulator. This makes them fast and does not require a connected device or emulator."
      />

      <QuizCard
        question="What is the primary benefit of using test doubles in unit tests?"
        options={['They make tests run faster', 'They isolate the system under test from external dependencies', 'They reduce code complexity', 'They eliminate the need for assertions']}
        correctIndex={1}
        explanation="Test doubles replace real dependencies to isolate the system under test. This ensures the test verifies only the unit's logic without interference from databases, networks, or Android framework behavior."
      />

      <ExerciseCard
        title="Test a Repository with MockK"
        description="Write a unit test for a UserRepository that depends on an ApiService. Mock the ApiService with MockK, verify that the repository calls fetchUser() with the correct ID, and assert that the returned User object is mapped correctly."
        difficulty="Beginner"
        solution={`lass UserRepositoryTest {
    @Test
    fun fetchUser_returnsMappedUser() = runTest {
        val api = mockk<ApiService>()
        coEvery { api.fetchUser(1) } returns UserDto(id = 1, name = "Alice")
        val repo = UserRepository(api)

        val result = repo.getUser(1)

        assertEquals("Alice", result.name)
        coEvery { api.fetchUser(1) }
    }
}`}
      />

      <ExerciseCard
        title="Parameterized Completion Test"
        description="Use JUnit 5 parameterized tests to verify a CurrencyFormatter.format() method for USD, EUR, and JPY. Provide test cases with expected strings and locale-specific edge cases."
        difficulty="Intermediate"
        solution={`ParameterizedTest
        @CsvSource(
            "1000.50, USD, $1,000.50",
            "1000.50, EUR, €1,000.50",
            "1000, JPY, ¥1,000"
        )
        fun format_returnsLocaleString(amount: Double, currency: String, expected: String) {
            val result = CurrencyFormatter.format(amount, currency)
            assertEquals(expected, result)
        }`}
      />

      <h2>Summary</h2>

      <p>
        Unit testing forms the foundation of a robust test suite. By running on the local JVM
        and replacing real dependencies with test doubles, unit tests are fast, deterministic,
        and reliable. JUnit provides the execution engine, MockK or Mockito handle mocking,
        Robolectric bridges the gap for framework-dependent code, and Truth or AssertK improve
        assertion readability. Together, these tools allow developers to catch regressions early
        and refactor with confidence.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part11/nfc" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: NFC
        </Link>
        <Link to="/part12/instrumented-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Instrumented Testing →
        </Link>
      </div>
    </div>
  )
}
