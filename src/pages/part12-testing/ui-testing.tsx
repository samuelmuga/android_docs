import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function UiTestingPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>UI Testing</h1>

      <p>
        Espresso is the official Android UI testing framework. It provides a fluent API to locate
        and interact with Views, observe asynchronous operations, and verify UI state on an
        instrumented environment. Espresso synchronizes test actions with the UI thread,
        eliminating the flakiness common to raw instrumentation and Thread.sleep() approaches.
      </p>

      <h2>Definition</h2>

      <p>
        Espresso tests execute on an Android device or emulator and interact with the actual
        application UI. The framework automatically synchronizes test actions with the
        application's main thread and the message queue, waiting for <code>AsyncTask</code>,
        animations, and other background work to complete before performing the next action.
      </p>

      <h2>Core Components</h2>

      <h3>onView()</h3>

      <p>
        <code>onView()</code> locates a View in the current hierarchy using a
        <code>ViewMatcher</code>. The returned <code>ViewInteraction</code> lets you call
        <code>perform()</code> or <code>check()</code>. If multiple Views match, Espresso throws
        an exception — use <code>onView(allOf(...))</code> or <code>onView(withTagValue(...))</code>
        to narrow the match.
      </p>

      <h3>ViewMatchers</h3>

      <p>
        ViewMatchers find Views. Common matchers include <code>withId(R.id.xxx)</code>,
        <code>withText("string")</code>, <code>withContentDescription("desc")</code>,
        <code>isDisplayed()</code>, <code>withHint("hint")</code>, and compound matchers such
        as <code>allOf()</code>, <code>anyOf()</code>, and <code>not()</code>.
      </p>

      <h3>ViewActions</h3>

      <p>
        ViewActions perform user interactions. Common actions include <code>click()</code>,
        <code>longClick()</code>, <code>typeText()</code>, <code>replaceText()</code>,
        <code>scrollTo()</code>, <code>swipeLeft()</code>, <code>swipeUp()</code>, and
        <code>pressBack()</code>. Complex actions can be composed with
        <code>GeneralClickAction</code> or <code>CoordinatesProvider</code>.
      </p>

      <Diagram
        title="Espresso Test Flow"
        chart={`flowchart LR
    DEV[Developer] -->|writes| EDT[Espresso Test]
    EDT -->|calls| OV[onView matcher]
    OV -->|returns| VI[ViewInteraction]
    VI -->|perform| VA[ViewAction]
    VI -->|check| VM[ViewAssertion]
    VA -->|interacts| UI[UI Thread]
    VM -->|verifies| UI
    UI -->|sync| ES[Espresso Idling]

    style OV fill:#06b6d4
    style VM fill:#10b981
    style ES fill:#f59e0b`}
      />

      <h2>Basic Espresso Test</h2>

      <CodeBlock
        title="Espresso Login Test"
        language="kotlin"
        code={`import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.rule.ActivityTestRule
import com.example.app.LoginActivity
import com.example.app.R
        import org.junit.Rule
        import org.junit.Test
        import org.junit.runner.RunWith

        @RunWith(AndroidJUnit4::class)
        class LoginActivityTest {
            @get:Rule
            val activityRule = ActivityTestRule(LoginActivity::class.java)

            @Test
            fun loginWithValidCredentials_showsHomeScreen() {
                onView(withId(R.id.username_field))
                    .perform(typeText("testuser"), closeSoftKeyboard())
                onView(withId(R.id.password_field))
                    .perform(typeText("password123"), closeSoftKeyboard())
                onView(withId(R.id.login_button))
                    .perform(click())

                onView(withId(R.id.home_screen))
                    .check(matches(isDisplayed()))

                onView(withText("Welcome"))
                    .check(matches(isDisplayed()))
            }
        }`}
      />

      <h2>onView() and perform()</h2>

      <p>
        <code>onView()</code> locates a single View, while <code>onData()</code> targets
        items in an adapter-backed view such as <code>ListView</code> or <code>Spinner</code>.
        Each <code>ViewInteraction.perform()</code> accepts a vararg of <code>ViewAction</code>
        objects, allowing chaining like <code>click()</code> then <code>swipeUp()</code>.
      </p>

      <CodeBlock
        title="ViewActions and Matchers"
        language="kotlin"
        code={`import androidx.test.espresso.Espresso.onView
        import androidx.test.espresso.ViewInteraction
        import androidx.test.espresso.action.ViewActions.*
        import androidx.test.espresso.assertion.ViewAssertions.matches
        import androidx.test.espresso.matcher.ViewMatchers.*
        import org.hamcrest.CoreMatchers.allOf

        // Compound matchers
        onView(allOf(withId(R.id.item_title), isDisplayed()))
            .perform(longClick())

        // Scrolling and typing
        onView(withId(R.id.scroll_view))
            .perform(swipeUp(), scrollTo())
        onView(withId(R.id.edit_text))
            .perform(typeText("Hello"), closeSoftKeyboard())

        // Verify visibility and text
        onView(withId(R.id.status_text))
            .check(matches(withText("Saved")))
            .check(matches(isDisplayed()))`}
      />

      <h2>IdlingResource</h2>

      <p>
        Espresso waits for the UI thread and AsyncTask to be idle before executing actions.
        When an application uses custom background threads, <code>IdlingResource</code> tells
        Espresso when those threads are idle. Implement <code>IdlingResource</code> by exposing
        an <code>isIdleNow</code> flag and a <code>onTransitionToIdle</code> callback, then
        register it with <code>Espresso.registerIdlingResources()</code>.
      </p>

      <CodeBlock
        title="Custom IdlingResource"
        language="kotlin"
        code={`import androidx.test.espresso.IdlingResource
import androidx.test.espresso.idling.CountingIdlingResource

        object EspressoIdlingResource {
            private const val RESOURCE = "GLOBAL"
            private val countingIdlingResource = CountingIdlingResource(RESOURCE)

            fun increment() {
                countingIdlingResource.increment()
            }

            fun decrement() {
                if (!countingIdlingResource.isIdleNow) {
                    countingIdlingResource.decrement()
                }
            }

            fun get(): IdlingResource = countingIdlingResource
        }

        // Usage in repository
        class UserRepository(private val api: ApiService, private val dispatcher: CoroutineDispatcher) {
            suspend fun fetchUsers(): List<User> {
                EspressoIdlingResource.increment()
                return withContext(dispatcher) {
                    try {
                        val result = api.getUsers()
                        result
                    } finally {
                        EspressoIdlingResource.decrement()
                    }
                }
            }
        }`}
      />

      <h2>Espresso Intents</h2>

      <p>
        Espresso Intents allows tests to verify or stub outgoing Intents. Use
        <code>Intents.init()</code> before the test and <code>Intents.release()</code> after.
        <code>intended(hasAction(...))</code> verifies an Intent was sent, while
        <code>intending(givenIntent())</code> stubs the response.
      </p>

      <CodeBlock
        title="Espresso Intents Verification"
        language="kotlin"
        code={`import androidx.test.espresso.intent.Intents
import androidx.test.espresso.intent.matcher.IntentMatchers
        import androidx.test.espresso.intent.rule.IntentsTestRule
        import com.example.app.DetailActivity
        import org.junit.Rule
        import org.junit.Test

        class ShareIntentTest {
            @get:Rule
            val intentsRule = IntentsTestRule(MainActivity::class.java)

            @Test
            fun shareButton_sendsCorrectIntent() {
                onView(withId(R.id.share_button)).perform(click())

                intended(
                    allOf(
                        hasAction(Intent.ACTION_SEND),
                        hasType("text/plain"),
                        hasExtra(Intent.EXTRA_TEXT, "Check this out!")
                    )
                )
            }
        }`}
      />

      <h2>RecyclerView Actions</h2>

      <p>
        Espresso does not provide built-in RecyclerView actions by default. The
        <code>espresso-contrib</code> artifact adds <code>RecyclerViewActions</code> for
        clicking items, scrolling to positions, and matching item views inside RecyclerViews.
      </p>

      <CodeBlock
        title="RecyclerView Action"
        language="kotlin"
        code={`import androidx.test.espresso.contrib.RecyclerViewActions
import androidx.test.espresso.contrib.RecyclerViewMatchers

        // Scroll to position and click
        onView(withId(R.id.recycler_view))
            .perform(
                RecyclerViewActions.scrollToPosition<RecyclerView.ViewHolder>(20)
            )
            .perform(
                RecyclerViewActions.actionOnItemAtPosition<RecyclerView.ViewHolder>(
                    20, click()
                )
            )

        // Action on a matching view
        onView(withId(R.id.recycler_view))
            .perform(
                RecyclerViewActions.actionOnItem<
                    RecyclerView.ViewHolder>(
                    hasDescendant(withText("Target Item")),
                    click()
                )
            )`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Never use <code>Thread.sleep()</code>; rely on Espresso synchronization or <code>IdlingResource</code></li>
        <li>Prefer <code>withId()</code>, <code>withText()</code>, or <code>withContentDescription()</code> as primary matchers</li>
        <li>Use <code>allOf()</code> to combine matchers when identifiers are ambiguous</li>
        <li>Register <code>IdlingResource</code> only while background work is in progress</li>
        <li>Use <code>Espresso Intents</code> to verify navigation and sharing flows without launching external apps</li>
        <li>Keep UI tests focused on user journeys, not low-level View implementation</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Using <code>onData()</code> with <code>ListView</code> when <code>RecyclerViewActions</code> is needed</li>
        <li>Forgetting to close the soft keyboard before asserting view visibility</li>
        <li>Running Espresso tests inside <code>ApplicationProvider.getApplicationContext()</code> instead of an instrumented test runner</li>
        <li>Not releasing <code>Intents</code> after a test, causing interference with subsequent tests</li>
        <li>Relying on absolute screen coordinates instead of matchers and actions</li>
        <li>Ignoring timing issues by adding arbitrary sleep calls</li>
      </ul>

      <QuizCard
        question="Which Espresso matcher finds a View with a specific text label?"
        options={['withId()', 'withContentDescription()', 'withText()', 'withTagKey()']}
        correctIndex={2}
        explanation="withText() matches a displayed view whose text equals the given string. Use withContentDescription() for accessibility labels and withId() for resource identifiers."
      />

      <QuizCard
        question="What is the primary purpose of IdlingResource?"
        options={['To display loading progress', 'To synchronize Espresso with custom background operations', 'To simulate user touch events', 'To manage memory leaks']}
        correctIndex={1}
        explanation="IdlingResource tells Espresso when custom background threads or async operations are idle, ensuring test actions are performed only when the app is in a stable state."
      />

      <QuizCard
        question="Why is Thread.sleep() discouraged in Espresso tests?"
        options={['It consumes CPU cycles', 'It does not guarantee idleness and adds unnecessary fixed delays', 'It is not supported by the Gradle plugin', 'It requires WRITE_SETTINGS permission']}
        correctIndex={1}
        explanation="Thread.sleep() pauses for a fixed duration regardless of whether the app is idle. Espresso automatically waits for the UI thread and AsyncTask to be idle, making sleep() both unnecessary and a source of unnecessary test slowdown."
      />

      <ExerciseCard
        title="Login Flow with RecyclerView"
        description="Write an Espresso test that logs in, navigates to an item list, scrolls to an item with a specific title, and verifies its description is displayed."
        difficulty="Intermediate"
        solution={`@Test
fun scrollToItem_verifiesDescription() {
    onView(withId(R.id.login_button)).perform(click())
    onView(withId(R.id.recycler_view))
        .perform(RecyclerViewActions.scrollToPosition<RecyclerView.ViewHolder>(15))
    onView(withText("Expected Title"))
        .check(matches(isDisplayed()))
}`}
      />

      <ExerciseCard
        title="Custom IdlingResource for Coroutines"
        description="Implement a CountingIdlingResource that wraps a custom executor used in a repository. Ensure Espresso waits for suspend functions and background network calls to complete during UI tests."
        difficulty="Advanced"
        solution={`class CoroutineIdlingResource {
    private val countingIdlingResource = CountingIdlingResource("COROUTINE")

    fun begin() { countingIdlingResource.increment() }
    fun end() { if (!countingIdlingResource.isIdleNow) countingIdlingResource.decrement() }
    fun register() = Espresso.registerIdlingResources(get())
    fun unregister() = Espresso.unregisterIdlingResources(get())

    @After
    fun cleanup() { unregister() }
}`}
      />

      <h2>Summary</h2>

      <p>
        Espresso provides a synchronized, fluent API for testing Android UI on instrumented
        environments. <code>onView()</code> locates Views with matchers,
        <code>ViewActions</code> simulate user input, and <code>ViewAssertions</code> verify
        expected states. <code>IdlingResource</code> bridges custom asynchronous operations
        into Espresso's synchronization loop. <code>RecyclerViewActions</code>,
        <code>Espresso Intents</code>, and <code>ActivityTestRule</code> extend coverage for
        complex lists, deep links, and activity transitions.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part12/instrumented-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Instrumented Testing
        </Link>
        <Link to="/part12/compose-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Compose Testing →
        </Link>
      </div>
    </div>
  )
}