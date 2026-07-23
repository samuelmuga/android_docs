import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ActivitiesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Activities</h1>

      <h2>Definition</h2>
      <p>
        An Activity is a single, focused thing that the user can do. It provides the window
        in which the app draws its UI. Most apps contain multiple screens, meaning they
        contain multiple activities.
      </p>

      <h2>Purpose</h2>
      <p>
        Activities serve as the entry point for interacting with the user. They represent
        a single screen with a user interface. Activities work together to form a cohesive
        user experience, but each activity is independent of others.
      </p>

      <h2>Activity Lifecycle</h2>
      <p>
        The Activity lifecycle is managed through a series of callback methods. Understanding
        the lifecycle is critical for managing resources, state, and user experience.
      </p>

      <Diagram
        title="Activity Lifecycle"
        chart={`stateDiagram-v2
    [*] --> onCreate
    onCreate --> onStart
    onStart --> onResume
    onResume --> onPause
    onPause --> onStop
    onStop --> onDestroy
    onStop --> onRestart
    onRestart --> onStart
    onPause --> onResume
    onStop --> onResume
    onDestroy --> [*]`}
      />

      <h2>Key Lifecycle Methods</h2>
      <ul>
        <li><strong>onCreate()</strong> &mdash; Called when the activity is first created</li>
        <li><strong>onStart()</strong> &mdash; Called when the activity becomes visible</li>
        <li><strong>onResume()</strong> &mdash; Called when the activity starts interacting with the user</li>
        <li><strong>onPause()</strong> &mdash; Called when the system is about to start resuming another activity</li>
        <li><strong>onStop()</strong> &mdash; Called when the activity is no longer visible</li>
        <li><strong>onRestart()</strong> &mdash; Called after the activity has been stopped</li>
        <li><strong>onDestroy()</strong> &mdash; Called before the activity is destroyed</li>
      </ul>

      <h2>Kotlin Example</h2>
      <CodeBlock
        title="Basic Activity Implementation"
        language="kotlin"
        code={`import android.os.Bundle
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        
        val textView = findViewById<TextView>(R.id.text_view)
        textView.text = "Hello, Android!"
    }
    
    override fun onStart() {
        super.onStart()
        // Activity is becoming visible
    }
    
    override fun onResume() {
        super.onResume()
        // Activity is in the foreground
    }
    
    override fun onPause() {
        super.onPause()
        // Commit unsaved changes
    }
    
    override fun onStop() {
        super.onStop()
        // Release resources
    }
    
    override fun onDestroy() {
        super.onDestroy()
        // Final cleanup
    }
}`}
      />

      <h2>Java Equivalent</h2>
      <CodeBlock
        language="java"
        java={`import android.os.Bundle;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        TextView textView = findViewById(R.id.text_view);
        textView.setText("Hello, Android!");
    }
    
    @Override
    protected void onStart() {
        super.onStart();
        // Activity is becoming visible
    }
    
    @Override
    protected void onResume() {
        super.onResume();
        // Activity is in the foreground
    }
}`}
      />

      <h2>Starting Activities</h2>
      <p>
        Activities are started using intents. Explicit intents specify the exact component
        to start, while implicit intents declare the action to perform.
      </p>

      <CodeBlock
        title="Starting an Activity"
        language="kotlin"
        code={`// Explicit intent
val intent = Intent(this, DetailActivity::class.java)
intent.putExtra("item_id", 42)
startActivity(intent)

// Implicit intent
val shareIntent = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, "Check out this app!")
}
startActivity(Intent.createChooser(shareIntent, "Share via"))`}
      />

      <Callout type="warning" title="Configuration Changes">
        By default, configuration changes (like screen rotation) cause the activity to be
        destroyed and recreated. Use onSaveInstanceState() to preserve transient UI state,
        and ViewModel for data that should survive configuration changes.
      </Callout>

      <QuizCard
        question="Which callback method is called when the activity becomes visible to the user?"
        options={['onCreate()', 'onStart()', 'onResume()', 'onPause()']}
        correctIndex={1}
        explanation="onStart() is called when the activity becomes visible to the user. onCreate() is called first for initialization, onResume() is called when the activity starts interacting with the user, and onPause() is called when the activity is no longer in the foreground."
      />

      <ExerciseCard
        title="Lifecycle Logger"
        description="Create an Activity that logs all lifecycle callbacks to Logcat. Verify the output when rotating the device and pressing the home button."
        difficulty="Beginner"
        solution={`class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.d("Lifecycle", "onCreate called")
        setContentView(R.layout.activity_main)
    }
    
    override fun onStart() {
        super.onStart()
        Log.d("Lifecycle", "onStart called")
    }
    
    override fun onResume() {
        super.onResume()
        Log.d("Lifecycle", "onResume called")
    }
    
    override fun onPause() {
        super.onPause()
        Log.d("Lifecycle", "onPause called")
    }
    
    override fun onStop() {
        super.onStop()
        Log.d("Lifecycle", "onStop called")
    }
    
    override fun onRestart() {
        super.onRestart()
        Log.d("Lifecycle", "onRestart called")
    }
    
    override fun onDestroy() {
        super.onDestroy()
        Log.d("Lifecycle", "onDestroy called")
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        Activities are the building blocks of Android applications. Understanding the lifecycle
        is essential for managing state, preserving data, and providing a smooth user experience.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/architecture-overview" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Architecture Overview
        </Link>
        <Link to="/part1/fragments" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Fragments →
        </Link>
      </div>
    </div>
  )
}
