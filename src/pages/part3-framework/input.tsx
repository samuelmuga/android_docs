import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function InputSystemPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Input System</h1>

      <h2>Definition</h2>
      <p>
        The Android input system is the pipeline that converts raw hardware signals (touchscreen,
        keyboard, stylus, gamepad) into <code>MotionEvent</code> and <code>KeyEvent</code> objects
        delivered to application windows. Events originate in the kernel input subsystem
        (<code>/dev/input/event*</code>), are read by the system <code>InputReader</code> thread,
        classified and batched by <code>InputDispatcher</code>, and pushed to the target app&rsquo;s
        UI thread via a socket pair. The app then runs
        <code>ViewRootImpl.deliverInputEvent</code>, which routes the event through the view hierarchy
        for dispatch and gesture interpretation.
      </p>

      <Diagram
        title="Input Event Pipeline"
        chart={`flowchart TD
    H[Touch hardware] --> K[/dev/input/event*]
    K --> IR[InputReader thread\nparse + classify]
    IR --> ID[InputDispatcher\nfind target window + batch]
    ID -->|socket| VRI[ViewRootImpl.deliverInputEvent]
    VRI --> DT[View.dispatchTouchEvent]
    DT --> G[GestureDetector / OnTouchListener]
    G --> HE[View.onTouchEvent]`}
      />

      <h2>Touch Events</h2>
      <p>
        A touch interaction is delivered as a stream of <code>MotionEvent</code>s sharing a
        <code>pointerId</code>. The action code in the first 8 bits
        (<code>getActionMasked()</code>) distinguishes <code>ACTION_DOWN</code> (first finger
        touches), <code>ACTION_POINTER_DOWN</code> (additional finger), <code>ACTION_MOVE</code>,
        <code>ACTION_POINTER_UP</code>, and <code>ACTION_UP</code>/<code>ACTION_CANCEL</code>. For
        multi-touch, <code>getPointerCount()</code> and <code>getX(index)/getY(index)</code> expose
        per-pointer coordinates; <code>ACTION_CANCEL</code> tells a view to abandon an in-progress
        gesture because the system is taking over (e.g. scrolling the parent). Coordinates are in the
        receiving view&rsquo;s local space after transformation; <code>getRawX/Y</code> gives screen
        coordinates.
      </p>

      <CodeBlock
        title="Handling multi-touch in onTouchEvent"
        kotlin={`override fun onTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
        MotionEvent.ACTION_DOWN -> {
            activePointerId = event.getPointerId(0)
            lastX = event.x
        }
        MotionEvent.ACTION_MOVE -> {
            val idx = event.findPointerIndex(activePointerId)
            val x = event.getX(idx)
            translateBy(x - lastX)
            lastX = x
        }
        MotionEvent.ACTION_POINTER_DOWN -> {
            // second finger: start pinch baseline
            pinchStart = distanceBetweenPointers(event)
        }
        MotionEvent.ACTION_CANCEL -> cancelInteraction()
        MotionEvent.ACTION_UP -> endInteraction()
    }
    return true // we consumed the stream
}`}
        java={`@Override
public boolean onTouchEvent(MotionEvent event) {
    switch (event.getActionMasked()) {
        case MotionEvent.ACTION_DOWN:
            activePointerId = event.getPointerId(0);
            lastX = event.getX();
            break;
        case MotionEvent.ACTION_MOVE:
            int idx = event.findPointerIndex(activePointerId);
            float x = event.getX(idx);
            translateBy(x - lastX);
            lastX = x;
            break;
        case MotionEvent.ACTION_POINTER_DOWN:
            pinchStart = distanceBetweenPointers(event);
            break;
        case MotionEvent.ACTION_CANCEL:
            cancelInteraction();
            break;
        case MotionEvent.ACTION_UP:
            endInteraction();
            break;
    }
    return true; // we consumed the stream
}`}
      />

      <h2>Event Dispatch Order</h2>
      <p>
        A <code>MotionEvent</code> is delivered top-down: <code>Activity.dispatchTouchEvent</code>
        &rarr; <code>Window.superDispatchTouchEvent</code> &rarr;
        <code>DecorView.dispatchTouchEvent</code> &rarr; the view tree. At each
        <code>ViewGroup</code>, <code>dispatchTouchEvent</code> first offers the event to any
        <code>OnTouchListener</code>, then calls <code>onInterceptTouchEvent</code>; if the group
        intercepts, the currently tracked child receives <code>ACTION_CANCEL</code> and the group
        handles the rest. Leaf views run <code>OnTouchListener</code> then
        <code>onTouchEvent</code>. Returning <code>true</code> from any stage marks the event consumed
        and stops propagation; returning <code>false</code> lets it fall through to parents and
        ultimately to <code>Activity.onTouchEvent</code>.
      </p>

      <Diagram
        title="Touch Dispatch Flow"
        chart={`flowchart TD
    A[Activity.dispatchTouchEvent] --> W[Window / DecorView]
    W --> VG[ViewGroup.dispatchTouchEvent]
    VG --> OT[OnTouchListener?]
    OT -->|consumed| STOP[stop propagation]
    OT --> IC{onInterceptTouchEvent?}
    IC -->|yes| SELF[ViewGroup.onTouchEvent + CANCEL child]
    IC -->|no| CH[child.dispatchTouchEvent]
    CH --> LEAF[View.onTouchEvent]
    LEAF -->|false| PARENT[Activity.onTouchEvent]`}
      />

      <h2>Key Events</h2>
      <p>
        <code>KeyEvent</code> represents a physical or virtual key press with an action
        (<code>ACTION_DOWN</code>/<code>ACTION_UP</code>), a key code
        (<code>KeyEvent.KEYCODE_*</code>), a meta-state (shift/ctrl/alt flags), and a repeat count
        for held keys. Dispatch follows the same top-down path as touch but terminates at the focused
        view&rsquo;s <code>onKeyDown</code>/<code>onKeyUp</code> (or
        <code>onKeyPreIme</code> for keys that should be intercepted before the IME sees them).
        <code>dispatchKeyEvent</code> on <code>Activity</code> runs first, allowing global shortcuts
        such as media keys or back handling. A view receives key events only when it currently holds
        focus (<code>isFocused()</code> and focusable in touch mode as needed).
      </p>

      <CodeBlock
        title="Intercepting keys before the IME"
        kotlin={`override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    if (event.keyCode == KeyEvent.KEYCODE_VOLUME_DOWN
        && event.action == KeyEvent.ACTION_DOWN) {
        onVolumeStep(-1)
        return true
    }
    return super.dispatchKeyEvent(event)
}

// onKeyPreIme lets you capture the back key inside an EditText
// before the soft keyboard consumes it
override fun onKeyPreIme(keyCode: Int, event: KeyEvent): Boolean {
    if (keyCode == KeyEvent.KEYCODE_BACK
        && event.action == KeyEvent.ACTION_UP) {
        clearSearch()
        return true
    }
    return super.onKeyPreIme(keyCode, event)
}`}
        java={`@Override
public boolean dispatchKeyEvent(KeyEvent event) {
    if (event.getKeyCode() == KeyEvent.KEYCODE_VOLUME_DOWN
        && event.getAction() == KeyEvent.ACTION_DOWN) {
        onVolumeStep(-1);
        return true;
    }
    return super.dispatchKeyEvent(event);
}

// onKeyPreIme captures back before the soft keyboard
@Override
public boolean onKeyPreIme(int keyCode, KeyEvent event) {
    if (keyCode == KeyEvent.KEYCODE_BACK
        && event.getAction() == KeyEvent.ACTION_UP) {
        clearSearch();
        return true;
    }
    return super.onKeyPreIme(keyCode, event);
}`}
      />

      <h2>Gesture Detection</h2>
      <p>
        Manual pointer math is error-prone, so Android ships <code>GestureDetector</code> (tap,
        long-press, scroll, fling, double-tap via <code>OnGestureListener</code> /
        <code>OnDoubleTapListener</code>) and <code>ScaleGestureDetector</code> (pinch zoom). Both are
        fed raw <code>MotionEvent</code>s from <code>onTouchEvent</code>; they accumulate state across
        the event stream and invoke callbacks when a pattern is recognized. A fling is derived from
        velocity computed by <code>VelocityTracker</code>; <code>ScaleGestureDetector</code> reports a
        focal point and <code>scaleFactor</code> each move. Using these classes keeps your code
        consistent with the system&rsquo;s recognition thresholds.
      </p>

      <Callout type="note" title="Always forward the full stream">
        <code>GestureDetector</code> and <code>ScaleGestureDetector</code> must receive
        <em>every</em> <code>MotionEvent</code> in the gesture, including the initial
        <code>ACTION_DOWN</code>. Returning <code>false</code> from <code>onDown</code> or swallowing
        <code>ACTION_DOWN</code> before the detector sees it disables subsequent recognition. Pair
        them with <code>VelocityTracker</code> via <code>addMovement(event)</code> for custom fling
        handling.
      </Callout>

      <CodeBlock
        title="GestureDetector and ScaleGestureDetector"
        kotlin={`private val scaleDetector = ScaleGestureDetector(context,
    object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
        override fun onScale(detector: ScaleGestureDetector): Boolean {
            scaleFactor *= detector.scaleFactor
            scaleFactor = scaleFactor.coerceIn(0.5f, 3f)
            invalidate()
            return true
        }
    })

private val gestureDetector = GestureDetector(context,
    object : GestureDetector.SimpleOnGestureListener() {
        override fun onFling(
            e1: MotionEvent?, e2: MotionEvent, vx: Float, vy: Float
        ): Boolean {
            if (abs(vx) > 1000) pageScroll(vx < 0)
            return true
        }
        override fun onDoubleTap(e: MotionEvent): Boolean {
            resetZoom(); return true
        }
    })

override fun onTouchEvent(event: MotionEvent): Boolean {
    scaleDetector.onTouchEvent(event)
    gestureDetector.onTouchEvent(event)
    return true
}`}
        java={`private final ScaleGestureDetector scaleDetector =
    new ScaleGestureDetector(context, new ScaleGestureDetector.SimpleOnScaleGestureListener() {
        @Override
        public boolean onScale(ScaleGestureDetector detector) {
            scaleFactor *= detector.getScaleFactor();
            scaleFactor = Math.max(0.5f, Math.min(scaleFactor, 3f));
            invalidate();
            return true;
        }
    });

private final GestureDetector gestureDetector =
    new GestureDetector(context, new GestureDetector.SimpleOnGestureListener() {
        @Override
        public boolean onFling(MotionEvent e1, MotionEvent e2, float vx, float vy) {
            if (Math.abs(vx) > 1000) pageScroll(vx < 0);
            return true;
        }
        @Override
        public boolean onDoubleTap(MotionEvent e) {
            resetZoom(); return true;
        }
    });

@Override
public boolean onTouchEvent(MotionEvent event) {
    scaleDetector.onTouchEvent(event);
    gestureDetector.onTouchEvent(event);
    return true;
}`}
      />

      <h2>Input Method Manager</h2>
      <p>
        The soft keyboard is an <code>InputMethodService</code> controlled through
        <code>InputMethodManager</code> (IMM). When an <code>EditText</code> gains focus, the IMM
        shows the keyboard after negotiating with the current <code>InputConnection</code> (the
        <code>EditText</code>&rsquo;s bridge that receives committed text and key events from the IME).
        <code>windowSoftInputMode</code> in the manifest controls how the window reacts:
        <code>adjustResize</code> shrinks the app&rsquo;s decor to make room,
        <code>adjustPan</code> translates the window without resizing, and
        <code>stateHidden/stateVisible</code> control initial visibility. Calls such as
        <code>imm.showSoftInput(view, 0)</code> and <code>imm.hideSoftInputFromWindow</code> drive
        visibility explicitly; the IME always talks to the focused view through its
        <code>InputConnection</code>.
      </p>

      <CodeBlock
        title="Managing the soft keyboard"
        kotlin={`val imm = getSystemService(InputMethodManager::class.java)

// Show keyboard for a focused field
imm.showSoftInput(editText, InputMethodManager.SHOW_IMPLICIT)

// Hide keyboard when a view loses focus
fun hideKeyboard() {
    val token = editText.windowToken
    imm.hideSoftInputFromWindow(token, 0)
}

// Custom InputConnection to filter committed text
class PinInputConnection(target: View, editorInfo: EditorInfo, ic: InputConnection)
    : InputConnectionWrapper(ic, true) {
    override fun commitText(text: CharSequence?, newCursorPos: Int): Boolean {
        if (text?.any { !it.isDigit() } == true) return false
        return super.commitText(text, newCursorPos)
    }
}`}
        java={`InputMethodManager imm =
    (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);

// Show keyboard for a focused field
imm.showSoftInput(editText, InputMethodManager.SHOW_IMPLICIT);

// Hide keyboard when a view loses focus
void hideKeyboard() {
    imm.hideSoftInputFromWindow(editText.getWindowToken(), 0);
}

// Custom InputConnection to filter committed text
class PinInputConnection extends InputConnectionWrapper {
    PinInputConnection(View target, EditorInfo info, InputConnection ic) {
        super(ic, true);
    }
    @Override
    public boolean commitText(CharSequence text, int newCursorPos) {
        if (text != null && text.chars().any(Character::isLetter)) return false;
        return super.commitText(text, newCursorPos);
    }
}`}
      />

      <QuizCard
        question="What does ACTION_CANCEL signal to a View?"
        options={[
          'The user lifted the last finger',
          'The system is taking over the gesture (e.g. parent scroll) and the view should abort its in-progress interaction',
          'A new pointer was added',
          'The event was dropped due to low memory',
        ]}
        correctIndex={1}
        explanation="ACTION_CANCEL is dispatched when the parent intercepts the stream or the framework reclaims the gesture. The receiving view must treat it like an abort: finalize or discard its interaction without treating it as a normal UP."
      />

      <QuizCard
        question="Why must a View be focused to receive KeyEvents?"
        options={[
          'KeyEvents are only sent to the DecorView',
          'The input dispatcher routes key events to the currently focused view; an unfocused view has no focus chain entry to receive them',
          'KeyEvents require an InputConnection',
          'Only EditText can receive keys',
        ]}
        correctIndex={1}
        explanation="The focused view is the terminal target of key dispatch. Without focus, the event falls through to its parents and ultimately Activity.onKeyDown/onKeyUp."
      />

      <ExerciseCard
        title="Build a Pan/Zoom Custom View"
        description="Implement a custom View that supports one-finger pan and two-finger pinch-zoom using ScaleGestureDetector and a VelocityTracker-augmented GestureDetector. Handle ACTION_CANCEL correctly, clamp the scale factor, and invalidate() only when the transform actually changes. Verify behavior with a touchscreen or emulator multi-touch."
        difficulty="Advanced"
        solution={`class PanZoomView @JvmOverloads constructor(
    context: Context, attrs: AttributeSet? = null
) : View(context, attrs) {

    private var scale = 1f
    private var tx = 0f
    private var ty = 0f
    private val scaleDetector = ScaleGestureDetector(context,
        object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
            override fun onScale(d: ScaleGestureDetector): Boolean {
                val next = (scale * d.scaleFactor).coerceIn(0.5f, 4f)
                if (next != scale) { scale = next; invalidate(); return true }
                return false
            }
        })
    private val tracker = VelocityTracker.obtain()

    override fun onTouchEvent(e: MotionEvent): Boolean {
        tracker.addMovement(e)
        scaleDetector.onTouchEvent(e)
        when (e.actionMasked) {
            MotionEvent.ACTION_MOVE -> {
                if (!scaleDetector.isInProgress && e.pointerCount == 1) {
                    tx += e.getX() - prevX; ty += e.getY() - prevY
                    invalidate()
                }
                prevX = e.getX(); prevY = e.getY()
            }
            MotionEvent.ACTION_CANCEL -> tracker.clear()
            MotionEvent.ACTION_UP -> { tracker.computeCurrentVelocity(1000); tracker.clear() }
        }
        return true
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        Input flows from the kernel through <code>InputReader</code> and <code>InputDispatcher</code>
        into <code>ViewRootImpl</code>, then down the view tree as <code>MotionEvent</code>/
        <code>KeyEvent</code>. Touch dispatch honors <code>onInterceptTouchEvent</code> and
        <code>ACTION_CANCEL</code>; key events reach only the focused view. <code>GestureDetector</code>,
        <code>ScaleGestureDetector</code>, and <code>VelocityTracker</code> standardize recognition,
        while <code>InputMethodManager</code> plus <code>InputConnection</code> mediate the soft
        keyboard. Returning <code>true</code> from a dispatch stage marks the event consumed.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/animation" className="text-primary hover:text-primary-dark text-sm font-medium">
          &larr; Previous: Animation
        </Link>
        <Link to="/part3/window" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Window &rarr;
        </Link>
      </div>
    </div>
  )
}
