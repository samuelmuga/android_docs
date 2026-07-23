import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function TestingPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Compose Testing</h1>

      <h2>Definition</h2>
      <p>
        Jetpack Compose provides a testing framework that lets you interact with and
        assert UI behavior without launching the app. Tests run on a host JVM or on
        device, using semantics to locate and interact with composables.
      </p>

      <h2>ComposeTestRule</h2>
      <p>
        <code>ComposeTestRule</code> provides a test harness for Compose. Use
        <code>createComposeRule</code> to create a rule that manages composition and
        provides APIs for finding nodes and performing actions.
      </p>

      <CodeBlock
        title="ComposeTestRule Setup"
        language="kotlin"
        code={`class ComposeTests {
    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun greeting_displaysCorrectText() {
        composeTestRule.setContent {
            MyAppTheme {
                Greeting("Android")
            }
        }

        composeTestRule.onNodeWithText("Hello, Android!")
            .assertIsDisplayed()
    }
}`}
      />

      <Diagram
        title="Compose Test Architecture"
        chart={`flowchart TD
    A[Test Code] --> B[ComposeTestRule]
    B --> C[setContent]
    C --> D[Composition]
    D --> E[Semantics Tree]
    E --> F[onNodeWithText]
    F --> G[performClick]
    G --> H[assertIsDisplayed]
    H --> I[Pass / Fail]`}
      />

      <h2>Finding Nodes</h2>
      <p>
        Compose tests locate UI elements using semantics. Use matchers like
        <code>onNodeWithText</code>, <code>onNodeWithContentDescription</code>, and
        <code>onNodeWithTag</code> to find elements.
      </p>

      <CodeBlock
        title="Finding Nodes"
        language="kotlin"
        code={`composeTestRule.onNodeWithText("Submit").assertExists()
composeTestRule.onNodeWithContentDescription("Close").performClick()
composeTestRule.onNodeWithTag("item_1").assertIsDisplayed()
composeTestRule.onAllNodesWithText("Error").assertCountEquals(0)`}
      />

      <h2>Performing Actions</h2>
      <p>
        Once a node is found, use actions like <code>performClick</code>,
        <code>performTextInput</code>, and <code>performScrollTo</code> to simulate
        user interactions.
      </p>

      <CodeBlock
        title="User Actions"
        language="kotlin"
        code={`composeTestRule.onNodeWithText("Username")
    .performTextInput("testuser")

composeTestRule.onNodeWithText("Password")
    .performTextInput("password123")

composeTestRule.onNodeWithText("Login")
    .performClick()

composeTestRule.onNodeWithText("Welcome, testuser!")
    .assertIsDisplayed()`}
      />

      <h2>Semantics</h2>
      <p>
        Semantics is the bridge between Compose UI and accessibility services, testing
        frameworks, and other tools. Each composable can expose semantic properties that
        describe its purpose and state.
      </p>

      <CodeBlock
        title="Semantics Properties"
        language="kotlin"
        code={`@Composable
fun LoginButton(
    onClick: () -&gt; Unit,
    modifier: Modifier = Modifier
) {
    Button(
        onClick = onClick,
        modifier = modifier.semantics {
            contentDescription = "Login button"
            stateDescription = if (isEnabled) "Enabled" else "Disabled"
        }
    ) {
        Text("Login")
    }
}

// In tests
composeTestRule.onNode(
    hasContentDescription("Login button")
).performClick()`}
      />

      <h2>Testing Lists and Lazy Components</h2>
      <p>
        For lazy composables like <code>LazyColumn</code>, use
        <code>onAllNodesWithText</code> to match multiple items or scroll to specific
        items before asserting.
      </p>

      <CodeBlock
        title="Testing LazyColumn"
        language="kotlin"
        code={`@Test
fun todoList_displaysItems() {
    composeTestRule.setContent {
        TodoList(items = sampleTodos)
    }

    composeTestRule.onAllNodesWithText("Buy groceries")
        .assertCountEquals(1)

    composeTestRule.onNodeWithText("Walk the dog")
        .performScrollTo()
        .assertIsDisplayed()
}`}
      />

      <h2>Assertions</h2>
      <p>
        Common assertions include <code>assertIsDisplayed</code>, <code>assertDoesNotExist</code>,
        <code>assertIsEnabled</code>, and <code>assertHasClickAction</code>.
      </p>

      <CodeBlock
        title="Assertions"
        language="kotlin"
        code={`composeTestRule.onNodeWithText("Submit")
    .assertIsDisplayed()
    .assertIsEnabled()
    .assertHasClickAction()

composeTestRule.onNodeWithText("Loading")
    .assertIsDisplayed()

composeTestRule.onNodeWithText("Error")
    .assertDoesNotExist()`}
      />

      <Callout type="warning" title="Testing Async State">
        Use <code>composeTestRule.waitUntil</code> when testing asynchronous state
        changes. It blocks until a condition is met or the timeout expires.
      </Callout>

      <QuizCard
        question="Which API do you use to find a composable by text in tests?"
        options={[
          'onNodeWithTag',
          'onNodeWithText',
          'onNodeWithId',
          'onNodeWithContentDescription'
        ]}
        correctIndex={1}
        explanation="onNodeWithText finds a composable node matching the given text. Use onNodeWithTag for test tags, onNodeWithContentDescription for accessibility descriptions."
      />

      <QuizCard
        question="What does semantics provide in Compose?"
        options={[
          'A way to style composables',
          'A bridge between UI and testing/accessibility tools',
          'A layout measurement system',
          'A state management solution'
        ]}
        correctIndex={1}
        explanation="Semantics exposes composable properties to accessibility services, testing frameworks, and other tools. It describes what the UI does rather than how it looks."
      />

      <ExerciseCard
        title="Login Screen Test"
        description="Write a test for a login screen. Verify that entering invalid credentials shows an error message and that valid credentials navigate to the home screen. Use createComposeRule and onNodeWithText."
        difficulty="Intermediate"
        solution={`@Test
fun login_withValidCredentials_navigatesToHome() {
    composeTestRule.setContent { LoginScreen(onLoginSuccess = { }) }

    composeTestRule.onNodeWithText("Email").performTextInput("user@test.com")
    composeTestRule.onNodeWithText("Password").performTextInput("password")
    composeTestRule.onNodeWithText("Login").performClick()

    composeTestRule.onNodeWithText("Welcome").assertIsDisplayed()
}

@Test
fun login_withInvalidCredentials_showsError() {
    composeTestRule.setContent { LoginScreen(onLoginSuccess = { }) }

    composeTestRule.onNodeWithText("Email").performTextInput("wrong@test.com")
    composeTestRule.onNodeWithText("Password").performTextInput("wrong")
    composeTestRule.onNodeWithText("Login").performClick()

    composeTestRule.onNodeWithText("Invalid credentials").assertIsDisplayed()
}`}
      />

      <h2>Summary</h2>
      <p>
        Compose testing uses semantics to locate and interact with UI. Use
        <code>createComposeRule</code> to set up tests, matchers like
        <code>onNodeWithText</code> to find elements, and assertions to verify behavior.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part6/performance" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Performance
        </Link>
        <Link to="/part7/mvvm" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: MVVM →
        </Link>
      </div>
    </div>
  )
}
