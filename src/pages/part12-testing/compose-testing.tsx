import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ComposeTestingPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Compose Testing</h1>

      <p>
        Compose testing validates the behavior, semantics, and rendering of Jetpack Compose UI
        using a dedicated testing API built on top of the AndroidX Test framework. Because
        Compose draws UI programmatically rather than using View-based widgets, testing relies
        on semantic trees and node matchers instead of View IDs.
      </p>

      <h2>Definition</h2>

      <p>
        Compose testing provides APIs to locate composables by semantic properties, perform
        user actions such as clicks and scrolls, assert states, and capture pixel-perfect
        screenshots. The core of the API is <code>SemanticsNode</code>: a node in the semantic
        tree representing a composable and its properties. Tests interact with these nodes
        through the <code>onNode</code> and <code>onAllNodes</code> matchers.
      </p>

      <h2>Testing Rules</h2>

      <p>
        Two primary test rules anchor Compose tests:
      </p>

      <ul>
        <li><strong>createComposeRule()</strong> — a standard <code>TestRule</code> for unit-testing composables on the JVM without an Android device.</li>
        <li><strong>createAndroidComposeRule()</strong> — an <code>ActivityTestRule</code> that launches an Activity and runs Compose tests inside the actual Android framework.</li>
      </ul>

      <Diagram
        title="Compose Test Rule Hierarchy"
        chart={`lowchart LR
    DEV[Developer] -->|writes| TC[Test Class]
    TC -->|uses| CCR[createComposeRule]
    TC -->|uses| CAR[createAndroidComposeRule]
    CCR -->|launches| CC[Compose Content]
    CAR -->|launches| ACT[Android Activity]
    ACT -->|setsContent| CC
    CC -->|builds| ST[Semantic Tree]
    ST -->|matched by| ON[onNode / onAllNodes]
    ON -->|asserts| EX[Expectations]

    style CCR fill:#06b6d4
    style CAR fill:#8b5cf6
    style ST fill:#f59e0b`}
      />

      <h2>createComposeRule</h2>

      <p>
        <code>createComposeRule()</code> creates a test environment where composables are
        rendered into an empty <code>SetContent</code> block. This rule is ideal for testing
        pure composables, ViewModel interactions, and state transitions without needing an
        instrumented device. It runs on the JVM and is fast.
      </p>

      <CodeBlock
        title="createComposeRule Example"
        language="kotlin"
        code={`mport androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.example.app.ui.LoginScreen
import org.junit.Rule
import org.junit.Test

class LoginScreenTest {
    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun loginButton_isDisplayed() {
        composeTestRule.setContent {
            LoginScreen(onLoginClicked = {})
        }

        composeTestRule.onNodeWithText("Sign In")
            .assertIsDisplayed()
    }

    @Test
    fun clickingLogin_callsCallback() {
        var clicked = false
        composeTestRule.setContent {
            LoginScreen(onLoginClicked = { clicked = true })
        }

        composeTestRule.onNodeWithText("Sign In")
            .performClick()

        assert(clicked)
    }
}`}
      />

      <h2>createAndroidComposeRule</h2>

      <p>
        <code>createAndroidComposeRule()</code> launches an Activity defined by the test,
        allowing you to test Compose content within a real Android environment. This is
        necessary when the composable depends on system services, themes, or navigation
        components provided by an Activity.
      </p>

      <CodeBlock
        title="createAndroidComposeRule Example"
        language="kotlin"
        code={`mport androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import com.example.app.MainActivity
import org.junit.Rule
import org.junit.Test

class MainActivityTest {
    @get:Rule
    val composeRule = createAndroidComposeRule(MainActivity::class.java)

    @Test
    fun fab_isDisplayed_andClickable() {
        composeRule.onNodeWithContentDescription("Add item")
            .assertIsDisplayed()
            .performClick()
    }
}`}
      />

      <h2>Semantics</h2>

      <p>
        The semantics tree is the backbone of Compose testing. Each composable can expose
        properties via the <code>Modifier.semantics</code> block. Built-in properties such as
        <code>contentDescription</code>, <code>text</code>, <code>stateDescription</code>,
        and <code>progress</code> are automatically exposed by standard Material components.
        Tests interact with these properties using matchers.
      </p>

      <CodeBlock
        title="Testing Semantics and Accessibility"
        language="kotlin"
        code={`mport androidx.compose.foundation.layout.Column
        import androidx.compose.material3.Button
        import androidx.compose.material3.Text
        import androidx.compose.ui.res.stringResource
        import androidx.compose.ui.semantics.contentDescription
        import androidx.compose.ui.semantics.semantics
        import androidx.compose.ui.test.junit4.createComposeRule
        import androidx.compose.ui.test.onNodeWithContentDescription
        import androidx.compose.ui.test.performClick
        import com.example.app.R
        import org.junit.Rule
        import org.junit.Test

        class AccessibilityTest {
            @get:Rule
            val composeRule = createComposeRule()

            @Test
            fun trashButton_hasCorrectContentDescription() {
                composeRule.setContent {
                    Column {
                        Button(onClick = {}) {
                            Text(stringResource(R.string.delete))
                        }
                    }
                }

                composeRule.onNodeWithContentDescription("Delete")
                    .assertIsDisplayed()
                    .performClick()
            }
        }`}
      />

      <h2>Testing Composables</h2>

      <p>
        Testing composables means verifying their output given a set of state inputs. Because
        Compose is unidirectional, a composable is a pure function of state. Tests should cover:
      </p>

      <ul>
        <li>Initial rendering given default state</li>
        <li>State transitions and the resulting recomposition</li>
        <li>User interactions that mutate state</li>
        <li>Accessibility properties exposed to TalkBack</li>
        <li>Error and loading states for async data</li>
      </ul>

      <CodeBlock
        title="Testing a Counter Composable"
        language="kotlin"
        code={`mport androidx.compose.runtime.mutableStateOf
        import androidx.compose.runtime.remember
        import androidx.compose.ui.test.assertIsDisplayed
        import androidx.compose.ui.test.onNodeWithText
        import androidx.compose.ui.test.performClick
        import androidx.compose.ui.test.junit4.createComposeRule
        import org.junit.Rule
        import org.junit.Test

        class CounterTest {
            @get:Rule
            val composeRule = createComposeRule()

            @Test
            fun counter_increments_whenButtonClicked() {
                composeRule.setContent {
                    val count = remember { mutableStateOf(0) }
                    androidx.compose.material3.Button(onClick = { count.value++ }) {
                        androidx.compose.material3.Text("Count: \${count.value}")
                    }
                }

                composeRule.onNodeWithText("Count: 0")
                    .assertIsDisplayed()

                composeRule.onNodeWithText("Increment")
                    .performClick()

                composeRule.onNodeWithText("Count: 1")
                    .assertIsDisplayed()
            }
        }`}
      />

      <h2>Screenshot Testing</h2>

      <p>
        Screenshot testing captures pixel snapshots of composables and compares them against
        golden images. The <code>createScreenshotRule()</code> API records or verifies frames.
        This is useful for preventing visual regressions across theme changes, refactors, and
        component library updates.
      </p>

      <CodeBlock
        title="Screenshot Testing with Paparazzi"
        language="kotlin"
        code={`mport app.cash.paparazzi.Paparazzi
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import com.example.app.ui.CardComponent
import com.example.app.ui.LocalThemeProvider
import org.junit.Rule
        import org.junit.Test

        class CardScreenshotTest {
            @get:Rule
            val paparazzi = Paparazzi()

            @Test
            fun card_lightTheme() {
                paparazzi.snapshot {
                    CompositionLocalProvider(LocalThemeProvider provides true) {
                        CardComponent(title = "Hello", body = "World")
                    }
                }
            }
        }`}
      />

      <Callout type="note" title="Testing Philosophy">
        Compose encourages testing closer to the user experience. Focus on what the user sees
        and does rather than internal implementation details. Prefer semantics-based matchers
        like <code>onNodeWithText</code> and <code>onNodeWithContentDescription</code> over
        testing composable hierarchies directly.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Use <code>createComposeRule()</code> for fast unit tests without an Activity</li>
        <li>Use <code>createAndroidComposeRule()</code> when system services or navigation are required</li>
        <li>Ensure composables expose accessibility properties via <code>Modifier.semantics</code></li>
        <li>Test state transitions explicitly using <code>waitForIdle()</code> or <code>runOnIdle {}</code></li>
        <li>Use <code>onAllNodes</code> when multiple matching nodes exist</li>
        <li>Pair screenshot tests with CI to catch visual regressions</li>
        <li>Do not rely on test tag matchers for accessibility; content descriptions serve both purposes</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Testing internal composable tree structure instead of user-facing semantics</li>
        <li>Forgetting that Compose runs on the UI thread; long assertions without awaiting idle cause flakiness</li>
        <li>Using <code>onRoot()</code> to interact with non-interactive containers</li>
        <li>Not providing a <code>SetContent</code> block in <code>createComposeRule()</code></li>
        <li>Ignoring unmerged semantics — nested clickable composables may require <code>useUnmergedTree()</code></li>
      </ul>

      <QuizCard
        question="Which matcher finds a composable by its accessibility label?"
        options={['onNodeWithTag', 'onNodeWithText', 'onNodeWithContentDescription', 'onRoot']}
        correctIndex={2}
        explanation="onNodeWithContentDescription() matches a node by the contentDescription semantics property, which is used by accessibility services like TalkBack."
      />

      <QuizCard
        question="What is the purpose of the semantics tree in Compose?"
        options={['To track UI state changes', 'To expose accessibility and testing properties', 'To manage animations', 'To handle back navigation']}
        correctIndex={1}
        explanation="The semantics tree exposes accessibility and testing properties for each composable, enabling both assistive technologies and automated tests to interact with the UI."
      />

      <ExerciseCard
        title="Test a Login Form"
        description="Write a Compose test for a LoginScreen composable that has two text fields (username, password) and a login button. Verify that clicking the login button with empty fields shows an error message."
        difficulty="Intermediate"
        solution={`Test
fun loginButton_showsError_whenFieldsEmpty() {
    composeRule.setContent { LoginScreen(onLogin = {}) }
    composeRule.onNodeWithText("Username").performTextInput("")
    composeRule.onNodeWithText("Password").performTextInput("")
    composeRule.onNodeWithText("Login").performClick()
    composeRule.onNodeWithText("Fields cannot be empty")
        .assertIsDisplayed()
}`}
      />

      <ExerciseCard
        title="Screenshot Regression Test"
        description="Configure a screenshot test for a custom Button composable in both light and dark themes. Capture golden images and add assertions that the button text is visible."
        difficulty="Advanced"
        solution={`Test
fun button_lightTheme_screenshot() {
    paparazzi.snapshot(lightTheme = true) {
        CustomButton(text = "Submit", onClick = {})
    }
}

@Test
fun button_darkTheme_screenshot() {
    paparazzi.snapshot(lightTheme = false) {
        CustomButton(text = "Submit", onClick = {})
    }
}`}
      />

      <h2>Summary</h2>

      <p>
        Compose testing relies on the semantic tree and node matchers to validate UI
        independently of the underlying View system. <code>createComposeRule()</code> runs tests
        on the JVM, while <code>createAndroidComposeRule()</code> tests inside an Activity.
        Semantics expose accessibility and testing properties, enabling screenshot testing,
        TalkBack validation, and automated assertions. This approach aligns tests with the
        user experience rather than internal composable hierarchy.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part12/ui-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: UI Testing
        </Link>
        <Link to="/part13/app-bundles" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: App Bundles →
        </Link>
      </div>
    </div>
  )
}
