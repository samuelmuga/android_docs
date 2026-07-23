import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function IntentsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Intents</h1>

      <p>
        An Intent is a messaging object used to request an action from another app component.
        It is the fundamental mechanism by which components communicate within and across
        application boundaries. The Android system resolves intents either explicitly or
        implicitly, enabling loose coupling between senders and receivers.
      </p>

      <h2>Definition</h2>

      <p>
        An Intent is an abstract description of an operation to be performed. It is subclassed
        from <code>android.content.Intent</code> and carries an action, data, category, extras,
        and an optional component name. Explicit intents specify the exact target component by
        class name. Implicit intents declare the desired action and data, leaving the system to
        resolve a matching component based on its declared intent filters.
      </p>

      <h2>Purpose</h2>

      <p>
        Intents enable the Android runtime to bind components at runtime rather than at compile
        time. This allows one application to invoke functionality in another without a hard
        dependency. Intents also allow the system to launch the appropriate component in response
        to external stimuli such as notifications, hardware events, and user gestures.
      </p>

      <h2>Intent Fields</h2>

      <ul>
        <li><strong>Component name</strong> — the exact class to target (present only in explicit intents)</li>
        <li><strong>Action</strong> — a string naming the operation (e.g., <code>ACTION_VIEW</code>, <code>ACTION_SEND</code>)</li>
        <li><strong>Data</strong> — a <code>Uri</code> describing the data to act on (e.g., <code>content://</code>, <code>https://</code>)</li>
        <li><strong>Category</strong> — additional information about the kind of component (e.g., <code>CATEGORY_BROWSABLE</code>)</li>
        <li><strong>Extras</strong> — <code>Bundle</code> key-value pairs carrying additional parameters</li>
        <li><strong>Flags</strong> — metadata controlling how the intent is handled by the activity task stack</li>
      </ul>

      <h2>Explicit Intents</h2>

      <p>
        An explicit intent names the exact target component by its fully qualified class name or
        by a component reference such as <code>Intent(this, DetailActivity::class.java)</code>.
        The system delivers the intent directly without querying intent filters. Explicit intents
        are used to start components within the same application or to invoke a known external
        component. They are also the preferred way to bind internal components because they
        eliminate the risk of inadvertently launching a malicious third-party component.
      </p>

      <Diagram
        title="Explicit Intent Resolution"
        chart={`flowchart TD
    A[Explicit Intent] --> B{Target Component}
    B --> C[Activity started directly]
    B --> D[Service started directly]
    B --> E[Broadcast delivered directly]
    C --> F[No intent filter query]
    D --> F
    E --> F
    F --> G[Single, predictable target]

    style A fill:#06b6d4
    style G fill:#10b981`}
      />

      <h2>Implicit Intents</h2>

      <p>
        An implicit intent omits the component name. Instead, it declares an action, optionally
        a data URI and MIME type, and one or more categories. The system resolves the intent by
        comparing each intent filter declaration in every installed application. A match requires
        that all aspects of the filter — action, data, and at least one category — agree with
        the intent. If zero or multiple components match, the system throws an
        <code> ActivityNotFoundException</code> or presents a disambiguation chooser to the user.
      </p>

      <Diagram
        title="Implicit Intent Resolution"
        chart={`flowchart TD
    A[Implicit Intent] --> B{No component name}
    B --> C[System queries all intent filters]
    C --> D{Match results}
    D -->|One match| E[Launch that component]
    D -->|Multiple matches| F[Show chooser dialog]
    D -->|No matches| G[ActivityNotFoundException]

    style A fill:#f59e0b
    style E fill:#10b981
    style F fill:#ef4444
    style G fill:#ef4444`}
      />

      <h2>Intent Resolution Process</h2>

      <p>
        When the system receives an implicit intent, it queries every package for components
        whose intent filters match. Each filter defines the accepted action, data type, and
        categories. The <code>PackageManager</code> performs the resolution, returning either a
        concrete <code>ComponentName</code> or a list of candidates. The calling code should
        always call <code>resolveActivity()</code> before invoking <code>startActivity()</code> to
        probe the available candidates safely.
      </p>

      <h2>Intent Filters</h2>

      <p>
        An intent filter is an XML declaration within a component's manifest entry that
        describes the intents the component is prepared to handle. Filters declare accepted
        actions, data schemes/MIME types, and categories. A component can have multiple filters.
        The most common use is for activities that need to respond to system conventions such
        as viewing URIs, sending data, or handling web links.
      </p>

      <CodeBlock
        title="Intent Filter Declarations in AndroidManifest.xml"
        language="xml"
        code={`&lt;activity android:name=".ViewArticleActivity"&gt;
    &lt;intent-filter&gt;
        &lt;action android:name="android.intent.action.VIEW" /&gt;
        &lt;data android:scheme="https" android:host="developer.android.com" /&gt;
        &lt;category android:name="android.intent.category.DEFAULT" /&gt;
        &lt;category android:name="android.intent.category.BROWSABLE" /&gt;
    &lt;/intent-filter&gt;
&lt;/activity&gt;`}
      />

      <h2>Pending Intents</h2>

      <p>
        A <code>PendingIntent</code> is a token that wraps an intent and grants the recipient the
        right to execute it with the same permissions and identity as the original creator. It
        is used when an external actor — notification actions, alarms, widget click handlers —
        must later invoke an intent on behalf of the originating application. The system persists
        the <code>PendingIntent</code> even if the host process is killed. Flags such as
        <code>FLAG_UPDATE_CURRENT</code> and <code>FLAG_CANCEL_CURRENT</code> control how extras
        are merged when a matching token already exists.
      </p>

      <Diagram
        title="PendingIntent Usage Pattern"
        chart={`sequenceDiagram
    participant App
    participant System
    participant Recipient

    App->>System: PendingIntent.getActivity(context, requestCode, intent, flags)
    System-->>App: PendingIntent token
    App->>System: Embed token (Notification, Alarm, Widget)
    
    System->>Recipient: Deliver token at event time
    Recipient->>System: send(context, pendingIntent)
    System->>App: Replay original intent with same permissions

    Note over App,System: App may be killed; PendingIntent survives`}
      />

      <h2>Broadcast Intents</h2>

      <p>
        Broadcast intents are sent via <code>sendBroadcast()</code> or
        <code>sendOrderedBroadcast()</code>. They are registered by BroadcastReceiver components
        and can be received either while the app is running (dynamic registration) or at any
        time (static manifest registration). Starting with Android 8.0 (API 26), most implicit
        broadcasts cannot be received by manifest-declared receivers. Custom broadcast intents
        should use an explicit component name or a custom action string with a defined permission
        to prevent unauthorized interception.
      </p>

      <Callout type="warning" title="Implicit Broadcast Limitations">
        Android 8.0 (API 26) and above restrict manifest-declared <code>BroadcastReceiver</code>
        components from receiving most implicit broadcasts. Use dynamic registration with
        <code>registerReceiver()</code> while the app is in the foreground, or send explicit
        broadcasts targeting a named component.
      </Callout>

      <h2>Kotlin Example: Starting Activities with Intents</h2>

      <CodeBlock
        title="Explicit and Implicit Intents"
        language="kotlin"
        code={`import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Explicit intent — launch a known internal activity
        val detailIntent = Intent(this, DetailActivity::class.java).apply {
            putExtra("articleId", 42)
            putExtra("source", "explicit")
        }
        startActivity(detailIntent)

        // Implicit intent — ask the system to view a web page
        val webIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://developer.android.com"))
        if (webIntent.resolveActivity(packageManager) != null) {
            startActivity(webIntent)
        } else {
            Toast.makeText(this, "No browser available", Toast.LENGTH_SHORT).show()
        }

        // Implicit intent with chooser
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, "Check out the Android Developer docs")
        }
        startActivity(Intent.createChooser(shareIntent, "Share via"))
    }
}`}
      />

      <h2>Java Equivalent: Starting Activities</h2>

      <CodeBlock
        language="java"
        java={`import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Intent detailIntent = new Intent(this, DetailActivity.class);
        detailIntent.putExtra("articleId", 42);
        detailIntent.putExtra("source", "explicit");
        startActivity(detailIntent);

        Intent webIntent = new Intent(Intent.ACTION_VIEW,
                Uri.parse("https://developer.android.com"));
        if (webIntent.resolveActivity(getPackageManager()) != null) {
            startActivity(webIntent);
        } else {
            Toast.makeText(this, "No browser available", Toast.LENGTH_SHORT).show();
        }
    }
}`}
      />

      <h2>Kotlin Example: PendingIntent and Broadcast</h2>

      <CodeBlock
        title="Sending a Custom Broadcast"
        language="kotlin"
        code={`import android.app.PendingIntent
import android.app.TaskStackBuilder
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == "com.example.ACTION_SNOOZE") {
            Log.d("AlarmReceiver", "Snooze requested")
            val snoozeIntent = Intent(context, AlarmReceiver::class.java).apply {
                action = "com.example.ACTION_SNOOZE"
            }
            context.sendBroadcast(snoozeIntent)
        }
    }
}

// Building a PendingIntent that replays an intent into a receiver
val snoozePendingIntent = PendingIntent.getBroadcast(
    context,
    0,
    Intent("com.example.ACTION_SNOOZE"),
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
)`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Prefer explicit intents for internal communication to prevent inadvertent interception</li>
        <li>Always call <code>resolveActivity()</code> before <code>startActivity()</code> when using implicit intents</li>
        <li>Use <code>Intent.createChooser()</code> to force a chooser and prevent the system from auto-selecting a default app</li>
        <li>Declare <code>android:exported</code> explicitly for every component with an intent filter</li>
        <li>Include only the extras the target component needs; nullable extras should be handled defensively</li>
        <li>Use <code>PendingIntent.FLAG_IMMUTABLE</code> or <code>FLAG_MUTABLE</code> explicitly on API 31+</li>
        <li>Send custom broadcasts with explicit component names or protected permissions to prevent spoofing</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Calling <code>startActivity()</code> with an implicit intent that no app can handle</li>
        <li>Assuming the system will prompt the user to select an app when only one matches</li>
        <li>Omitting <code>CATEGORY_DEFAULT</code> in intent filters, causing implicit intents to fail to match</li>
        <li>Using <code>PendingIntent.getActivity()</code> with mutable flags when immutability is required</li>
        <li>Storing sensitive data directly in intent extras without encryption</li>
        <li>Relying on implicit broadcast delivery for critical functionality on Android 8.0+</li>
      </ul>

      <Callout type="tip" title="Intent Flags and Task Stack">
        When launching an Activity from outside your task, use
        <code>FLAG_ACTIVITY_NEW_TASK</code> combined with <code>TaskStackBuilder</code> to construct
        a synthetic back stack. This ensures the up and back buttons navigate predictably within
        the target task.
      </Callout>

      <h2>Interview Questions</h2>

      <ul>
        <li>What is the difference between an explicit and an implicit intent?</li>
        <li>How does the system resolve an implicit intent when multiple activities match?</li>
        <li>What is a PendingIntent and why must it be immutable or mutable explicitly on API 31+?</li>
        <li>Why must <code>CATEGORY_DEFAULT</code> be added to an activity's intent filter?</li>
        <li>What happens if you call <code>startActivity()</code> with an intent that no app can handle?</li>
        <li>How does Android 8.0 affect broadcast intents, and how do you work around it?</li>
      </ul>

      <QuizCard
        question="What distinguishes an explicit intent from an implicit intent?"
        options={[
          'An explicit intent can only target activities in the same app',
          'An explicit intent names the exact target component by class',
          'An implicit intent always requires a chooser dialog',
          'An implicit intent cannot carry extras'
        ]}
        correctIndex={1}
        explanation="An explicit intent specifies the exact target component by class name via setComponent() or by passing the class directly to the Intent constructor. An implicit intent omits the component name and relies on the system to resolve a matching target based on action, data, and categories."
      />

      <QuizCard
        question="When should you wrap an intent with Intent.createChooser()?"
        options={[
          'Only for explicit intents',
          'When you want the system to force the user to choose the target app',
          'When sending a broadcast',
          'When the intent has no data URI'
        ]}
        correctIndex={1}
        explanation="Intent.createChooser() wraps the original intent and forces the system to display a disambiguation dialog, even if a default app is set. This prevents the system from silently resolving to a single target that the user may not have intended."
      />

      <QuizCard
        question="What must you include in an activity&apos;s intent filter for implicit intents to match?"
        options={['CATEGORY_HOME', 'CATEGORY_DEFAULT', 'CATEGORY_APP_CALCULATOR', 'No category required']}
        correctIndex={1}
        explanation="CATEGORY_DEFAULT is required in an activity intent filter for implicit intents to match. startActivity() automatically adds this category to every implicit intent, so without it the filter will never resolve."
      />

      <ExerciseCard
        title="Handle a Web Link Intent"
        description="Create an Activity that declares an intent filter for ACTION_VIEW with a specific host (e.g., developer.android.com). From another Activity, fire an implicit intent pointing to that host and verify the correct app is launched. Then call resolveActivity() and handle the case where no app matches."
        difficulty="Beginner"
        solution={`// Manifest filter
&lt;activity android:name=".ArticleActivity"&gt;
    &lt;intent-filter&gt;
        &lt;action android:name="android.intent.action.VIEW" /&gt;
        &lt;data android:scheme="https" android:host="developer.android.com" /&gt;
        &lt;category android:name="android.intent.category.DEFAULT" /&gt;
        &lt;category android:name="android.intent.category.BROWSABLE" /&gt;
    &lt;/intent-filter&gt;
&lt;/activity&gt;

// Firing code
val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://developer.android.com/guide"))
val chooser = Intent.createChooser(intent, "Open with")
if (intent.resolveActivity(packageManager) != null) {
    startActivity(chooser)
}`}
      />

      <ExerciseCard
        title="Build a Notification with PendingIntent"
        description="Create a notification with two action buttons: Snooze and Mark Read. Each button should fire a distinct PendingIntent targeting a BroadcastReceiver. Verify both actions are delivered when the notification is expanded."
        difficulty="Intermediate"
        solution={`val snooze = PendingIntent.getBroadcast(
    context, 0,
    Intent(context, AlarmReceiver::class.java).apply { action = "SNOOZE" },
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
)

val markRead = PendingIntent.getBroadcast(
    context, 1,
    Intent(context, AlarmReceiver::class.java).apply { action = "MARK_READ" },
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
)

NotificationCompat.Builder(context, CHANNEL)
    .addAction(R.drawable.ic_snooze, "Snooze", snooze)
    .addAction(R.drawable.ic_done, "Mark Read", markRead)
    .build()`}
      />

      <h2>Summary</h2>

      <p>
        Intents are the messaging objects that bind Android components at runtime. Explicit
        intents target a known component directly, while implicit intents rely on intent filter
        resolution. PendingIntents grant delayed, deferred execution authority to external actors.
        Broadcast intents deliver messages to registered receivers, subject to background
        execution limits on newer platform versions. Correct use of intent fields, flags, and
        filters is essential for secure and predictable inter-component communication.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/content-providers" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Content Providers
        </Link>
        <Link to="/part1/manifest" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Application Manifest →
        </Link>
      </div>
    </div>
  )
}
