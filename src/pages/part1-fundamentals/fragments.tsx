import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function FragmentsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Fragments</h1>

      <p>
        A Fragment represents a reusable portion of an application's user interface or behavior
        that can be embedded within an Activity. Fragments were introduced in Android 3.0
        (Honeycomb, API 11) to support more dynamic and flexible UI designs on large screens.
      </p>

      <h2>Definition</h2>

      <p>
        A Fragment is a modular section of an Activity that has its own lifecycle, receives
        its own input events, and can be added or removed while the Activity is running. It
        must always be embedded in an Activity and cannot exist independently. Fragments are
        subclassed from <code>androidx.fragment.app.Fragment</code>.
      </p>

      <h2>Purpose</h2>

      <p>
        Fragments enable building reusable UI components that can be combined across different
        activities. They support responsive layouts that adapt to different screen sizes,
        enable master-detail flows, and facilitate modular navigation. By decomposing an
        Activity into multiple Fragments, you can mix and match UI components across
        different screen configurations.
      </p>

      <h2>Fragment Lifecycle</h2>

      <p>
        Fragments have their own lifecycle that is closely tied to the host Activity lifecycle.
        The fragment lifecycle includes additional callbacks like <code>onAttach()</code>,
        <code>onCreateView()</code>, <code>onViewCreated()</code>, and <code>onDestroyView()</code>
        that manage the fragment's view hierarchy independently from the fragment object itself.
      </p>

      <Diagram
        title="Fragment Lifecycle"
        chart={`tateDiagram-v2
    [*] --> onAttach
    onAttach --> onCreate
    onCreate --> onCreateView
    onCreateView --> onViewCreated
    onViewCreated --> onStart
    onStart --> onResume
    
    onResume --> onPause
    onPause --> onStop
    onStop --> onDestroyView
    onDestroyView --> onDestroy
    onDestroy --> onDetach
    onDetach --> [*]
    
    onPause --> onResume
    onStop --> onResume
    onCreateView --> onCreate`}
      />

      <h2>Key Lifecycle Methods</h2>

      <ul>
        <li><strong>onAttach()</strong> &mdash; Called when fragment is associated with its host activity</li>
        <li><strong>onCreate()</strong> &mdash; Called to do initial creation of the fragment</li>
        <li><strong>onCreateView()</strong> &mdash; Called to create the view hierarchy</li>
        <li><strong>onViewCreated()</strong> &mdash; Called after onCreateView() when the view is created</li>
        <li><strong>onStart()</strong> &mdash; Called when fragment becomes visible</li>
        <li><strong>onResume()</strong> &mdash; Called when fragment becomes interactive</li>
        <li><strong>onPause()</strong> &mdash; Called when fragment is no longer interactive</li>
        <li><strong>onStop()</strong> &mdash; Called when fragment is no longer visible</li>
        <li><strong>onDestroyView()</strong> &mdash; Called when the view hierarchy is being removed</li>
        <li><strong>onDestroy()</strong> &mdash; Called when fragment is no longer in use</li>
        <li><strong>onDetach()</strong> &mdash; Called when fragment is disassociated from activity</li>
      </ul>

      <h2>Fragment-Activity Relationship</h2>

      <Diagram
        title="Fragment Lifecycle Relative to Host Activity"
        chart={`equenceDiagram
    participant Activity
    participant Fragment
    
    Activity->>Fragment: onCreate
    Fragment->>Fragment: onAttach
    Fragment->>Fragment: onCreate
    Fragment->>Fragment: onCreateView
    Fragment->>Fragment: onViewCreated
    Activity->>Fragment: onStart
    Activity->>Fragment: onResume
    
    Note over Fragment: Fragment running
    
    Activity->>Fragment: onPause
    Activity->>Fragment: onStop
    Activity->>Fragment: onDestroyView
    Activity->>Fragment: onDestroy
    Activity->>Fragment: onDetach`}
      />

      <h2>Fragment Usage Patterns</h2>

      <h3>Static Fragments (Declared in XML)</h3>

      <CodeBlock
        title="Fragment Declared in Layout XML"
        language="xml"
        code={`lt;?xml version="1.0" encoding="utf-8"?&gt;
&lt;LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"&gt;

    &lt;fragment
        android:id="@+id/header_fragment"
        android:name="com.example.app.HeaderFragment"
        android:layout_width="match_parent"
        android:layout_height="wrap_content" /&gt;

    &lt;fragment
        android:id="@+id/content_fragment"
        android:name="com.example.app.ContentFragment"
        android:layout_width="match_parent"
        android:layout_height="match_parent" /&gt;
&lt;/LinearLayout&gt;`}
      />

      <h3>Dynamic Fragments (Added Programmatically)</h3>

      <CodeBlock
        title="Dynamic Fragment Transaction"
        language="kotlin"
        code={`mport androidx.fragment.app.Fragment
import androidx.fragment.app.FragmentManager
import androidx.fragment.app.commit

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Dynamically add a fragment
        val fragmentManager = supportFragmentManager
        val fragment = DetailFragment.newInstance("item_id", 42)

        fragmentManager.commit {
            setReorderingAllowed(true)
            add(R.id.fragment_container, fragment)
            addToBackStack(null)
        }
    }

    override fun onBackPressed() {
        val fragmentManager = supportFragmentManager
        if (fragmentManager.backStackEntryCount > 0) {
            fragmentManager.popBackStack()
        } else {
            super.onBackPressed()
        }
    }
}`}
      />

      <h2>Kotlin Example: Fragment with Arguments</h2>

      <CodeBlock
        title="Fragment with Bundle Arguments"
        language="kotlin"
        code={`mport android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.fragment.app.Fragment

class DetailFragment : Fragment() {
    companion object {
        private const val ARG_ITEM_ID = "item_id"
        private const val ARG_TITLE = "title"

        fun newInstance(itemId: Int, title: String): DetailFragment {
            return DetailFragment().apply {
                arguments = Bundle().apply {
                    putInt(ARG_ITEM_ID, itemId)
                    putString(ARG_TITLE, title)
                }
            }
        }
    }

    private var itemId: Int = 0
    private var title: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        arguments?.let {
            itemId = it.getInt(ARG_ITEM_ID, 0)
            title = it.getString(ARG_TITLE)
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View? {
        return inflater.inflate(R.layout.fragment_detail, container, false)
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        val textView = view.findViewById<TextView>(R.id.detail_text)
        textView.text = "Item ID: \$itemId, Title: \$title"
    }

    override fun onStart() {
        super.onStart()
        // Fragment becoming visible
    }

    override fun onResume() {
        super.onResume()
        // Fragment becoming interactive
    }

    override fun onPause() {
        super.onPause()
        // Commit unsaved changes
    }

    override fun onDestroyView() {
        super.onDestroyView()
        // Clean up view-related resources
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`mport android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.fragment.app.Fragment;

public class DetailFragment extends Fragment {
    private static final String ARG_ITEM_ID = "item_id";
    private static final String ARG_TITLE = "title";

    private int itemId;
    private String title;

    public static DetailFragment newInstance(int itemId, String title) {
        DetailFragment fragment = new DetailFragment();
        Bundle args = new Bundle();
        args.putInt(ARG_ITEM_ID, itemId);
        args.putString(ARG_TITLE, title);
        fragment.setArguments(args);
        return fragment;
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getArguments() != null) {
            itemId = getArguments().getInt(ARG_ITEM_ID, 0);
            title = getArguments().getString(ARG_TITLE);
        }
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container,
                             Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_detail, container, false);
    }

    @Override
    public void onViewCreated(View view, Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        TextView textView = view.findViewById(R.id.detail_text);
        textView.setText("Item ID: " + itemId + ", Title: " + title);
    }
}`}
      />

      <h2>Fragment Communication</h2>

      <p>
        Fragments should communicate with their host Activity through interfaces. The fragment
        defines an interface that the activity implements, enabling loose coupling between
        the fragment and the activity.
      </p>

      <CodeBlock
        title="Fragment to Activity Communication"
        language="kotlin"
        code={`nterface OnItemSelectedListener {
    fun onItemSelected(itemId: Int)
}

class ListFragment : Fragment() {
    private var listener: OnItemSelectedListener? = null

    override fun onAttach(context: Context) {
        super.onAttach(context)
        listener = try {
            context as OnItemSelectedListener
        } catch (e: ClassCastException) {
            throw ClassCastException("\$context must implement OnItemSelectedListener")
        }
    }

    private fun onListItemClick(itemId: Int) {
        listener?.onItemSelected(itemId)
    }

    override fun onDetach() {
        super.onDetach()
        listener = null
    }
}

class MainActivity : AppCompatActivity(), OnItemSelectedListener {
    override fun onItemSelected(itemId: Int) {
        val detailFragment = DetailFragment.newInstance(itemId, "Item \$itemId")
        supportFragmentManager.commit {
            replace(R.id.fragment_container, detailFragment)
            addToBackStack(null)
        }
    }
}`}
      />

      <h2>Best Practices</h2>

      <ul>
        <li>Use the <code>newInstance()</code> pattern with Bundle arguments for fragment creation</li>
        <li>Always check for null arguments in <code>onCreate()</code></li>
        <li>Use interfaces for fragment-to-activity communication to maintain loose coupling</li>
        <li>Use <code>viewLifecycleOwner</code> for LiveData observation to avoid leaks</li>
        <li>Use <code>setFragmentResult()</code> API for fragment-to-fragment communication</li>
        <li>Avoid memory leaks by clearing references in <code>onDestroyView()</code></li>
        <li>Use <code>FragmentFactory</code> for dependency injection in fragments</li>
        <li>Prefer FragmentContainerView over the <code>&lt;fragment&gt;</code> tag for dynamic fragments</li>
      </ul>

      <Callout type="tip" title="Fragment Factory">
        Use <code>FragmentFactory</code> to inject dependencies into fragments through their
        constructors. Set it on the FragmentManager before super.onCreate() to ensure all
        fragments use your custom factory.
      </Callout>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Holding references to Activity in Fragment fields without clearing them</li>
        <li>Using activity context instead of requireContext() or requireActivity()</li>
        <li>Not handling configuration changes properly with retained fragments</li>
        <li>Using <code>getFragmentManager()</code> instead of <code>getParentFragmentManager()</code> in nested fragments</li>
        <li>Forgetting that <code>onCreateView()</code> can return null in some configurations</li>
        <li>Leaking the activity context by storing it in a static field</li>
      </ul>

      <Callout type="warning" title="Nested Fragments">
        When using child fragments, always use <code>childFragmentManager</code> or
        <code>getParentFragmentManager()</code> instead of <code>requireActivity().supportFragmentManager</code>.
        Using the wrong fragment manager causes crashes during configuration changes.
      </Callout>

      <QuizCard
        question="Which lifecycle method is called when the Fragment's view hierarchy is being removed?"
        options={['onDestroy()', 'onDestroyView()', 'onDetach()', 'onStop()']}
        correctIndex={1}
        explanation="onDestroyView() is called when the view hierarchy associated with the fragment is being removed. This is distinct from onDestroy(), which is called when the fragment itself is being destroyed. The view can be recreated (e.g., during configuration changes) while the fragment instance persists."
      />

      <QuizCard
        question="What is the correct way for a Fragment to communicate with its host Activity?"
        options={[
          'Directly access Activity methods through requireActivity()',
          'Define an interface that the Activity implements',
          'Use a singleton pattern',
          'Pass the Activity reference through a static field'
        ]}
        correctIndex={1}
        explanation="The recommended approach is to define a callback interface that the host Activity implements. This maintains loose coupling between the Fragment and Activity, making the Fragment reusable across different Activities."
      />

      <QuizCard
        question="When should you use viewLifecycleOwner instead of this for LiveData observation?"
        options={[
          'Never, always use this',
          'Only in onResume()',
          'Always, to avoid memory leaks after onDestroyView()',
          'Only in onCreateView()'
        ]}
        correctIndex={2}
        explanation="You should always use viewLifecycleOwner (which is the Fragment's ViewLifecycleOwner) for observing LiveData that affects the UI. This ensures observations are cleared when the view is destroyed (onDestroyView()), preventing memory leaks and crashes when the view is recreated."
      />

      <ExerciseCard
        title="Master-Detail Flow with Fragments"
        description="Implement a master-detail flow using Fragments for both phone (single-pane) and tablet (dual-pane) layouts. Use fragment arguments for item selection, and implement proper back stack navigation."
        difficulty="Intermediate"
        solution={`lass MasterFragment : Fragment() {
    interface OnItemSelectedListener {
        fun onItemSelected(itemId: Int)
    }

    private var listener: OnItemSelectedListener? = null

    override fun onAttach(context: Context) {
        super.onAttach(context)
        listener = context as OnItemSelectedListener
    }

    private fun onItemClicked(itemId: Int) {
        if (resources.getBoolean(R.bool.isTablet)) {
            // Dual-pane: update detail fragment
            listener?.onItemSelected(itemId)
        } else {
            // Single-pane: replace fragment
            parentFragmentManager.commit {
                replace(R.id.fragment_container, DetailFragment.newInstance(itemId))
                addToBackStack(null)
            }
        }
    }

    override fun onDetach() {
        super.onDetach()
        listener = null
    }
}`}
      />

      <ExerciseCard
        title="Fragment Result API"
        description="Implement fragment-to-fragment communication using the Fragment Result API. Create a parent fragment that hosts two child fragments. When a selection is made in the first child, the second child should update its UI."
        difficulty="Intermediate"
        solution={`/ In parent fragment or activity
supportFragmentManager.setFragmentResultListener(
    "requestKey",
    viewLifecycleOwner
) { key, bundle ->
    val result = bundle.getString("bundleKey")
    // Update UI with result
}

// In sender fragment
val result = Bundle().apply {
    putString("bundleKey", "selected_value")
}
parentFragmentManager.setFragmentResult("requestKey", result)`}
      />

      <h2>Summary</h2>

      <p>
        Fragments provide a flexible mechanism for composing reusable UI components within
        Activities. They have their own lifecycle that is integrated with the host Activity
        lifecycle. Proper fragment communication, lifecycle management, and view handling are
        essential for building responsive and maintainable Android applications.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/components" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Application Components
        </Link>
        <Link to="/part1/services" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Services →
        </Link>
      </div>
    </div>
  )
}
