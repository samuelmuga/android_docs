import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AccessibilityManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>AccessibilityManager</h1>

      <h2>Definition</h2>
      <p>
        AccessibilityManager is a system service that provides accessibility features
        to assist users with disabilities. It manages AccessibilityServices, handles
        accessibility events, and coordinates interaction between apps and assistive
        technologies such as screen readers, switch devices, and magnification tools.
      </p>

      <h2>Purpose</h2>
      <p>
        The manager enables developers to make their apps accessible by triggering
        accessibility events, requesting feature checks, and announcing dynamic content.
        It serves as the bridge between application UI and accessibility services running
        on the device.
      </p>

      <h2>Key Concepts</h2>

      <h3>Accessibility Events</h3>
      <p>
        Events notify accessibility services of UI state changes. Common event types include
        <code>TYPE_VIEW_CLICKED</code>, <code>TYPE_VIEW_FOCUSED</code>, <code>TYPE_VIEW_TEXT_CHANGED</code>,
        and <code>TYPE_WINDOW_STATE_CHANGED</code>. Sending events ensures screen readers
        announce important changes to users.
      </p>

      <h3>AccessibilityNodeInfo</h3>
      <p>
        AccessibilityNodeInfo represents a single UI node in the accessibility hierarchy.
        Services use it to traverse the view tree, read content descriptions, and perform
        actions on behalf of users. Apps should populate meaningful content descriptions
        to enable effective traversal.
      </p>

      <h3>Magnification</h3>
      <p>
        The magnification gesture allows users to zoom anywhere on the screen. Apps should
        ensure their custom views support magnification by implementing appropriate
        accessibility actions and handling pointer coordinates correctly.
      </p>

      <h2>Accessibility Event Flow</h2>

      <Diagram
        title="Accessibility Event Delivery"
        chart={`flowchart LR
    A[User Interaction] --> B[ViewState Changes]
    B --> C[View sends AccessibilityEvent]
    C --> D[AccessibilityManager]
    D --> E[AccessibilityService]
    E --> F[Service reads AccessibilityNodeInfo]
    F --> G[Service performs action / speaks feedback]
    
    style D fill:#06b6d4
    style E fill:#f59e0b
    style F fill:#8b5cf6`}
      />

      <h2>Kotlin Example: Sending Events</h2>

      <CodeBlock
        title="AccessibilityEvent Helper"
        language="kotlin"
        code={`import android.view.View
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityManager

fun View.announceForAccessibilityCompat(message: String) {
    val accessibilityManager =
        context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager

    if (accessibilityManager?.isEnabled == true && accessibilityManager.isTouchExplorationEnabled) {
        announceForAccessibility(message)
    }
}

fun sendClickEvent(view: View) {
    val event = AccessibilityEvent.obtain(AccessibilityEvent.TYPE_VIEW_CLICKED)
    event.source = view
    view.parent.requestSendAccessibilityEvent(view, event)
    event.recycle()
}`}
      />

      <h2>Kotlin Example: Checking Accessibility State</h2>

      <CodeBlock
        title="Checking Accessibility Status"
        language="kotlin"
        code={`import android.content.Context
import android.view.accessibility.AccessibilityManager

class AccessibilityUtils(private val context: Context) {
    private val accessibilityManager =
        context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager

    fun isScreenReaderEnabled(): Boolean {
        return accessibilityManager.isEnabled &&
               accessibilityManager.isTouchExplorationEnabled
    }

    fun getRecommendedTimeoutMillis(uiTimeout: Int, contentTimeout: Int): Int {
        return if (isScreenReaderEnabled()) contentTimeout else uiTimeout
    }

    fun announce(message: String) {
        if (isScreenReaderEnabled()) {
            val event = AccessibilityEvent.obtain(AccessibilityEvent.TYPE_ANNOUNCEMENT)
            event.text.add(message)
            accessibilityManager.sendAccessibilityEvent(event)
            event.recycle()
        }
    }
}`}
      />

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`import android.content.Context;
import android.view.View;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityManager;

public class AccessibilityUtils {
    private final AccessibilityManager accessibilityManager;

    public AccessibilityUtils(Context context) {
        this.accessibilityManager =
            (AccessibilityManager) context.getSystemService(Context.ACCESSIBILITY_SERVICE);
    }

    public boolean isScreenReaderEnabled() {
        return accessibilityManager.isEnabled() &&
               accessibilityManager.isTouchExplorationEnabled();
    }

    public void announce(View view, String message) {
        if (isScreenReaderEnabled()) {
            AccessibilityEvent event = AccessibilityEvent.obtain(
                AccessibilityEvent.TYPE_ANNOUNCEMENT);
            event.getText().add(message);
            accessibilityManager.sendAccessibilityEvent(event);
            event.recycle();
        }
    }
}`}
      />

      <Callout type="tip" title="Use Content Descriptions">
        Always provide <code>android:contentDescription</code> for ImageButtons, ImageViews,
        and custom icons. For ViewGroups that act as containers, use
        <code>android:screenReaderFocusable="true"</code> and handle
        <code>TYPE_VIEW_ACCESSIBILITY_FOCUSED</code> events.
      </Callout>

      <QuizCard
        question="Which method checks whether a screen reader or touch exploration is currently enabled?"
        options={['isTouchExplorationEnabled()', 'isAccessibilityEnabled()', 'isEnabled()', 'isServiceEnabled()']}
        correctIndex={0}
        explanation="isTouchExplorationEnabled() returns true when a touch exploration service like a screen reader is active. isEnabled() returns true when any accessibility service is enabled. Both are needed to determine if the user relies on a screen reader."
      />

      <ExerciseCard
        title="Accessibility Announcer"
        description="Create a utility class that wraps notifyItemChanged or similar dynamic updates and announces them to screen readers. Include a debounce mechanism so rapid updates are merged into a single announcement."
        difficulty="Intermediate"
        solution={`class AnnouncementManager(private val context: Context) {
    private val handler = Handler(Looper.getMainLooper())
    private var pendingAnnouncement: CharSequence? = null
    private val accessibilityManager =
        context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager

    fun announce(message: CharSequence) {
        if (!accessibilityManager.isEnabled ||
            !accessibilityManager.isTouchExplorationEnabled) {
            return
        }

        pendingAnnouncement = message
        handler.removeCallbacksAndMessages(null)
        handler.postDelayed({
            pendingAnnouncement?.let {
                val event = AccessibilityEvent.obtain(AccessibilityEvent.TYPE_ANNOUNCEMENT)
                event.text.add(it)
                accessibilityManager.sendAccessibilityEvent(event)
                event.recycle()
                pendingAnnouncement = null
            }
        }, 500)
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        AccessibilityManager coordinates assistive technology interactions. Use
        AccessibilityEvent to notify services of UI changes, check
        <code>isTouchExplorationEnabled()</code> before performing accessibility-specific
        actions, and announce dynamic content for users who rely on spoken feedback.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/telecom-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: TelecomManager
        </Link>
        <Link to="/part4/biometric-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: BiometricManager →
        </Link>
      </div>
    </div>
  )
}
