import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function BroadcastReceiversPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Broadcast Receivers</h1>

      <p>
        A BroadcastReceiver is an Android component that responds to system-wide broadcast
        announcements. It acts as a gateway for external events injected into the running
        application. Receivers can be registered statically in the manifest or dynamically
        at runtime, each with different lifecycle implications.
      </p>

      <h2>Definition</h2>

      <p>
        A BroadcastReceiver is an application component that listens for broadcast Intents
        sent by the system or other applications. It is subclassed from
        <code> android.content.BroadcastReceiver</code> and implements the
        <code> onReceive(Context, Intent)</code> callback method. The receiver processes the
        Intent in <code>onReceive()</code>, performing the requested action.
      </p>

      <h2>Broadcast Types</h2>

      <h3>System Broadcasts</h3>
      <p>
        System broadcasts are sent by the Android system to announce system events such as
        boot completion, charging state changes, and connectivity changes. These broadcasts
        are implicit broadcasts with system-defined actions.
      </p>

      <h3>Custom Broadcasts</h3>
      <p>
        Applications can send custom broadcasts using <code>sendBroadcast()</code> or
        <code>sendOrderedBroadcast()</code>. These broadcasts are received by other
        applications that have registered matching intent filters.
      </p>

      <h2>Registration Methods</h2>

      <h3>Static Registration (Manifest)</h3>
      <p>
        Receivers declared in the manifest are always active, even when the application is
        not running. The system delivers broadcasts to these receivers automatically. Static
        receivers are restricted for most implicit broadcasts on Android 8.0 (API 26) and
        above due to background execution limits.
      </p>

      <h3>Dynamic Registration (Runtime)</h3>
      <p>
        Receivers registered at runtime using <code>registerReceiver()</code> are active only
        while the registering component (Activity, Service, or Application) is running. They
        must be unregistered using <code>unregisterReceiver()</code> to prevent memory leaks.
      </p>

      <h2>Implicit vs Explicit Broadcasts</h2>

      <Diagram
        title="Broadcast Receiver Registration and Delivery"
        chart={`lowchart LR
    A[System / App] -->|sendBroadcast| B[Intent with Action]
    B --> C{Receiver Type}
    
    C -->|Static| D[Manifest Declared]
    C -->|Dynamic| E[Runtime Registered]
    
    D --> F{Android Version}
    F -->|API &lt; 26| G[All Broadcasts Delivered]
    F -->|API &gt;= 26| H[Only Explicit / Whitelisted]
    
    E --> I{Component State}
    I -->|Running| J[Broadcast Delivered]
    I -->|Not Running| K[Not Delivered]
    
    L[LocalBroadcastManager] --> M[App Internal Only]
    M --> N[No IPC Overhead]
    
    style B fill:#06b6d4
    style D fill:#f59e0b
    style E fill:#8b5cf6
    style L fill:#10b981`}
      />

      <h2>Ordered Broadcasts</h2>

      <p>
        Ordered broadcasts are delivered to one receiver at a time, in order of priority.
        Each receiver can process the Intent and optionally abort the broadcast to prevent
        propagation to subsequent receivers. The final receiver can set a result value that
        is available to all receivers.
      </p>

      <Diagram
        title="Ordered Broadcast Flow"
        chart={`equenceDiagram
    participant Sender
    participant R1[Receiver Priority 1]
    participant R2[Receiver Priority 2]
    participant R3[Receiver Priority 3]
    
    Sender->>R1: sendOrderedBroadcast
    R1->>R1: onReceive()
    R1->>R1: setResult()
    R1->>R2: continue propagation
    
    R2->>R2: onReceive()
    R2->>R2: getResult()
    R2->>R2: abortBroadcast()
    
    Note over R3: Broadcast aborted, not delivered`}
      />

      <h2>Sticky Broadcasts</h2>

      <p>
        Sticky broadcasts remain in the system after they are sent. When a receiver is
        registered for a sticky broadcast, the system immediately delivers the most recent
        sticky Intent without waiting for the next broadcast. The <code>sendStickyBroadcast()</code>
        method is deprecated in API 21 due to security concerns.
      </p>

      <h2>Kotlin Example: Dynamic BroadcastReceiver</h2>

      <CodeBlock
        title="Dynamic BroadcastReceiver Registration"
        language="kotlin"
        code={`mport android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.BatteryManager
import android.util.Log

class MainActivity : AppCompatActivity() {
    private val connectivityReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            val connectivityManager =
                context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val network = connectivityManager.activeNetwork
            val capabilities = connectivityManager.getNetworkCapabilities(network)

            val isConnected = capabilities?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            Log.d("Connectivity", "Network connected: \$isConnected")
        }
    }

    private val batteryReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
            val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
            val batteryPct = (level / scale.toFloat()) * 100
            Log.d("Battery", "Battery level: \$batteryPct%")
        }
    }

    override fun onStart() {
        super.onStart()
        registerReceiver(connectivityReceiver, IntentFilter(ConnectivityManager.CONNECTIVITY_ACTION))
        registerReceiver(batteryReceiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
    }

    override fun onStop() {
        super.onStop()
        unregisterReceiver(connectivityReceiver)
        unregisterReceiver(batteryReceiver)
    }
}`}
      />

      <h2>Kotlin Example: Static BroadcastReceiver</h2>

      <CodeBlock
        title="Static BroadcastReceiver Declaration"
        language="xml"
        code={`lt;receiver
    android:name=".BootCompletedReceiver"
    android:exported="false"&gt;
    &lt;intent-filter&gt;
        &lt;action android:name="android.intent.action.BOOT_COMPLETED" /&gt;
    &lt;/intent-filter&gt;
&lt;/receiver&gt;`}
      />

      <CodeBlock
        title="BootCompletedReceiver Implementation"
        language="kotlin"
        code={`mport android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class BootCompletedReceiver : BroadcastReceiver() {
    companion object {
        const val TAG = "BootCompletedReceiver"
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            Log.d(TAG, "Device boot completed")
            // Schedule alarms or start services after boot
            val serviceIntent = Intent(context, SyncService::class.java)
            context.startForegroundService(serviceIntent)
        }
    }
}`}
      />

      <h2>Kotlin Example: Ordered Broadcast</h2>

      <CodeBlock
        title="Sending Ordered Broadcast"
        language="kotlin"
        code={`mport android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.ResultReceiver
import android.util.Log

class SenderActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val resultReceiver = object : ResultReceiver(Handler(mainLooper)) {
            override fun onReceiveResult(resultCode: Int, resultData: Bundle?) {
                val result = resultData?.getString("result")
                Log.d("OrderedBroadcast", "Final result: \$result")
            }
        }

        val orderedIntent = Intent("com.example.app.ACTION_ORDERED_BROADCAST")
        orderedIntent.putExtra("input", "hello")

        sendOrderedBroadcast(
            orderedIntent,
            null,
            object : BroadcastReceiver() {
                override fun onReceive(context: Context, intent: Intent) {
                    val input = intent.getStringExtra("input")
                    Log.d("OrderedBroadcast", "Processing: \$input")
                    // Modify the result
                    val result = Bundle().apply { putString("result", "processed_\$input") }
                    setResultExtras(result)
                }
            },
            resultReceiver,
            Activity.RESULT_OK,
            "processed",
            null
        )
    }
}`}
      />

      <h2>Java Equivalent: BroadcastReceiver</h2>

      <CodeBlock
        language="java"
        java={`import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

public class AirplaneModeReceiver extends BroadcastReceiver {
    private static final String TAG = "AirplaneModeReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent.getAction() != null && intent.getAction().equals(Intent.ACTION_AIRPLANE_MODE_CHANGED)) {
            boolean isAirplaneMode = intent.getBooleanExtra("state", false);
            Log.d(TAG, "Airplane mode changed: " + isAirplaneMode);
        }
    }
}

// Registration in Activity
public class MainActivity extends AppCompatActivity {
    private AirplaneModeReceiver airplaneModeReceiver;

    @Override
    protected void onStart() {
        super.onStart();
        airplaneModeReceiver = new AirplaneModeReceiver();
        IntentFilter filter = new IntentFilter(Intent.ACTION_AIRPLANE_MODE_CHANGED);
        registerReceiver(airplaneModeReceiver, filter);
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (airplaneModeReceiver != null) {
            unregisterReceiver(airplaneModeReceiver);
        }
    }
}`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Always unregister dynamically registered receivers in the corresponding lifecycle method</li>
        <li>Use LocalBroadcastManager for in-app broadcasts to avoid IPC overhead</li>
        <li>Keep <code>onReceive()</code> execution under 10 seconds; delegate to services for longer work</li>
        <li>Use explicit intents for custom broadcasts to prevent interception</li>
        <li>Declare <code>android:exported</code> explicitly for receivers with intent filters</li>
        <li>Use <code>goAsync()</code> when <code>onReceive()</code> needs to perform async work</li>
        <li>Avoid sticky broadcasts due to security and privacy concerns</li>
      </ul>

      <Callout type="tip" title="LocalBroadcastManager">
        Use <code>LocalBroadcastManager</code> for intra-application broadcasts. It is more
        efficient than global broadcasts, does not require IPC, and avoids security concerns
        with other applications receiving or sending your broadcasts.
      </Callout>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Not unregistering dynamic receivers causing memory leaks</li>
        <li>Performing long-running operations directly in <code>onReceive()</code> causing ANR</li>
        <li>Relying on implicit broadcasts for critical functionality on Android 8.0+</li>
        <li>Using deprecated sticky broadcast APIs</li>
        <li>Assuming broadcast order is guaranteed across different applications</li>
        <li>Not handling null Intent in <code>onReceive()</code></li>
      </ul>

      <Callout type="warning" title="Android 8.0 Background Limits">
        Android 8.0 (API 26) restricts manifest-declared receivers from receiving most
        implicit broadcasts. Use dynamic registration with <code>registerReceiver()</code>
        instead, or listen only while the app is in the foreground.
      </Callout>

      <QuizCard
        question="What is the maximum execution time for onReceive() before an ANR occurs?"
        options={['5 seconds', '10 seconds', '20 seconds', '30 seconds']}
        correctIndex={1}
        explanation="The onReceive() method must execute within 10 seconds. If longer processing is needed, call goAsync() to return a PendingResult and complete processing asynchronously in a worker thread."
      />

      <QuizCard
        question="Which method is used to abort the propagation of an ordered broadcast?"
        options={['cancelBroadcast()', 'abortBroadcast()', 'stopBroadcast()', 'endBroadcast()']}
        correctIndex={1}
        explanation="abortBroadcast() is called within onReceive() to prevent the ordered broadcast from being delivered to subsequent receivers. After abortBroadcast(), only receivers with equal or higher priority will receive the broadcast."
      />

      <QuizCard
        question="Why were sticky broadcasts deprecated in API 21?"
        options={[
          'They consume too much memory',
          'They pose security and privacy risks',
          'They are slower than regular broadcasts',
          'They are incompatible with Android 8.0'
        ]}
        correctIndex={1}
        explanation="Sticky broadcasts were deprecated because they pose security and privacy risks. The most recent sticky broadcast is available to any application that registers for it, potentially exposing sensitive data. Apps should use more secure mechanisms like ContentProvider or direct API calls."
      />

      <ExerciseCard
        title="Connectivity Monitor"
        description="Implement a BroadcastReceiver that monitors network connectivity changes. When the network becomes available, trigger a data sync. When the network becomes unavailable, show a notification to the user."
        difficulty="Intermediate"
        solution={`lass ConnectivityReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == ConnectivityManager.CONNECTIVITY_ACTION) {
            val connectivityManager =
                context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val network = connectivityManager.activeNetwork
            val capabilities = connectivityManager.getNetworkCapabilities(network)

            if (capabilities?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true) {
                // Network available - trigger sync
                context.startForegroundService(Intent(context, SyncService::class.java))
            } else {
                // Network unavailable - show notification
                showNoConnectionNotification(context)
            }
        }
    }

    private fun showNoConnectionNotification(context: Context) {
        // Build and display notification
    }
}`}
      />

      <ExerciseCard
        title="Custom Ordered Broadcast"
        description="Implement a custom ordered broadcast system where multiple receivers process a message in priority order. Each receiver should be able to modify the message or abort propagation. The final result should be delivered back to the sender."
        difficulty="Advanced"
        solution={`/ Sender
val intent = Intent("com.example.app.ACTION_PROCESS")
intent.putExtra("data", "initial_value")

sendOrderedBroadcast(
    intent,
    "com.example.app.PERMISSION_PROCESS",
    resultReceiver,
    null,
    Activity.RESULT_OK,
    null,
    null
)

// Receiver 1 (High Priority)
&lt;receiver android:name=".Processor1" android:priority="100"&gt;
    &lt;intent-filter&gt;
        &lt;action android:name="com.example.app.ACTION_PROCESS" /&gt;
    &lt;/intent-filter&gt;
&lt;/receiver&gt;

// In Processor1.onReceive()
val data = intent.getStringExtra("data")?.uppercase()
val result = Bundle().apply { putString("processed", data) }
setResultExtras(result)
abortBroadcast()`}
      />

      <h2>Summary</h2>

      <p>
        BroadcastReceivers respond to system-wide broadcast announcements. They can be
        registered statically in the manifest or dynamically at runtime. Ordered broadcasts
        provide controlled propagation with priority-based delivery, while local broadcasts
        offer efficient intra-application communication. Understanding broadcast types and
        registration methods is essential for building responsive Android applications.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/services" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Services
        </Link>
        <Link to="/part1/content-providers" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Content Providers →
        </Link>
      </div>
    </div>
  )
}
