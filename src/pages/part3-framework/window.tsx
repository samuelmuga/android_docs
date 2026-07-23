import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function WindowSystemPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Window System</h1>

      <h2>Definition</h2>
      <p>
        A <code>Window</code> (abstract class in <code>android.view</code>) is a rectangular area for
        drawing and receiving input, backed by a <code>Surface</code> and managed by the system
        <code>WindowManager</code> (<code>WindowManagerGlobal</code> + the
        <code>com.android.server.wm</code> system service). An <code>Activity</code> does not draw
        directly to the screen; it obtains a <code>Window</code> (a <code>PhoneWindow</code> on
        phones) from which it inflates a view hierarchy into the window&rsquo;s
        <code>DecorView</code>. The WindowManager assigns the window a Z-order (type/layer), size, and
        position, and composites it with all other windows via <code>SurfaceFlinger</code>.
      </p>

      <Diagram
        title="Window to SurfaceFlinger"
        chart={`lowchart TD
    A[Activity] --> B[PhoneWindow]
    B --> C[DecorView + content]
    B --> D[WindowManager.LayoutParams]
    D --> E[WindowManagerGlobal.addView]
    E --> F[ViewRootImpl\nSession to WMS]
    F --> G[Surface allocated]
    G --> H[SurfaceFlinger composites by Z-order]
    H --> I[Display]`}
      />

      <h2>The Window Class and PhoneWindow</h2>
      <p>
        The base <code>Window</code> class defines the policy for view attachment, background, title,
        and input. The concrete <code>PhoneWindow</code> implements it for handheld devices: it owns
        the <code>DecorView</code> (a <code>FrameLayout</code> subclass that is the root of the
        activity&rsquo;s view tree), installs the window&rsquo;s background drawable, manages the action
        bar / <code>AppCompat</code> delegate, and exposes <code>setContentView</code>, which inflates
        the caller&rsquo;s layout into <code>DecorView</code>&rsquo;s
        <code>android.R.id.content</code> frame. Each <code>Window</code> is bound to exactly one
        <code>ViewRootImpl</code>, which is the actual object that talks to the WindowManager service.
      </p>

      <h2>WindowManager and addView</h2>
      <p>
        <code>WindowManager</code> is the app-side interface to the window system. Calling
        <code>addView(view, params)</code> registers a new window whose appearance is controlled by a
        <code>WindowManager.LayoutParams</code> (often abbreviated <code>WM.LayoutParams</code>). The
        params carry <code>type</code> (application, toast, system alert, etc.), <code>flags</code>,
        <code>softInputMode</code>, <code>gravity</code>, pixel <code>x/y</code>, and
        <code>width/height</code>. <code>WindowManagerGlobal</code> forwards the request to the system
        server through an <code>IWindowSession</code> binder; the server validates the type against
        permissions, computes layout, and returns a <code>Surface</code> token. <code>updateViewLayout</code>
        and <code>removeView</code> mutate or destroy the window. A common use is drawing an overlay
        view on top of all app content via <code>TYPE_APPLICATION_OVERLAY</code>.
      </p>

      <CodeBlock
        title="Adding a system overlay window"
        kotlin={`al params = WindowManager.LayoutParams(
    WindowManager.LayoutParams.WRAP_CONTENT,
    WindowManager.LayoutParams.WRAP_CONTENT,
    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
        or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
    PixelFormat.TRANSLUCENT
).apply {
    gravity = Gravity.TOP or Gravity.START
    x = 0; y = 100
}

val wm = getSystemService(WindowManager::class.java)
val overlay = LayoutInflater.from(this).inflate(R.layout.overlay_chip, null)
wm.addView(overlay, params)

// Later:
// wm.updateViewLayout(overlay, params)  // move/resize
// wm.removeView(overlay)                // tear down`}
        java={`indowManager.LayoutParams params = new WindowManager.LayoutParams(
    WindowManager.LayoutParams.WRAP_CONTENT,
    WindowManager.LayoutParams.WRAP_CONTENT,
    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
        | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
    PixelFormat.TRANSLUCENT);
params.gravity = Gravity.TOP | Gravity.START;
params.x = 0; params.y = 100;

WindowManager wm = (WindowManager) getSystemService(WINDOW_SERVICE);
View overlay = LayoutInflater.from(this).inflate(R.layout.overlay_chip, null);
wm.addView(overlay, params);

// Later:
// wm.updateViewLayout(overlay, params);
// wm.removeView(overlay);`}
      />

      <h2>The DecorView</h2>
      <p>
        The <code>DecorView</code> is the top node of an activity&rsquo;s hierarchy. Its structure is
        determined by the window&rsquo;s feature flags set before <code>setContentView</code> (e.g.
        <code>requestFeature(FEATURE_NO_TITLE)</code>, <code>FEATURE_ACTION_BAR</code>). A typical
        DecorView contains a background <code>DecorContentParent</code>, an action-bar container, and
        the <code>content</code> <code>FrameLayout</code> (id <code>android.R.id.content</code>) into
        which the activity&rsquo;s layout is placed. Events enter the app at
        <code>DecorView.dispatchTouchEvent</code>, and <code>ViewRootImpl</code> performs the measure,
        layout, and draw traversals rooted at it.
      </p>

      <Diagram
        title="DecorView Structure"
        chart={`raph TD
    D[DecorView FrameLayout] --> BG[Background drawable]
    D --> AB[ActionBarContainer]
    D --> CF[ContentFrameLayout id=content]
    CF --> U[User layout from setContentView]
    AB --> TB[Toolbar / Title]
    U --> V1[ViewGroup]
    V1 --> V2[Leaf View]`}
      />

      <h2>Window Attributes</h2>
      <p>
        <code>WindowManager.LayoutParams</code> exposes the knobs that control a window&rsquo;s
        relationship to the screen and other windows. Key fields: <code>type</code> sets the layer
        class (application windows sit below system windows like the status bar);
        <code>flags</code> toggles behavior such as <code>FLAG_FULLSCREEN</code>,
        <code>FLAG_KEEP_SCREEN_ON</code>, <code>FLAG_DIM_BEHIND</code> (with
        <code>dimAmount</code>), and <code>FLAG_NOT_TOUCHABLE</code>; <code>softInputMode</code>
        mirrors the manifest <code>windowSoftInputMode</code>; <code>alpha</code> and
        <code>format</code> control transparency; <code>screenOrientation</code> locks rotation.
        Changes to these after attachment require <code>WindowManager.updateViewLayout</code> so the
        server re-lays-out the window.
      </p>

      <CodeBlock
        title="Toggling window flags at runtime"
        kotlin={`/ Enter immersive fullscreen
window.addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN)
window.decorView.systemUiVisibility =
    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
    or View.SYSTEM_UI_FLAG_FULLSCREEN

// Dim everything behind a dialog-style window
window.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
window.attributes = window.attributes.apply { dimAmount = 0.6f }

// Keep screen on during playback
window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)`}
        java={`/ Enter immersive fullscreen
window.addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
window.getDecorView().setSystemUiVisibility(
    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
    | View.SYSTEM_UI_FLAG_FULLSCREEN);

// Dim everything behind a dialog-style window
WindowManager.LayoutParams a = window.getAttributes();
a.flags |= WindowManager.LayoutParams.FLAG_DIM_BEHIND;
a.dimAmount = 0.6f;
window.setAttributes(a);

// Keep screen on during playback
window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);`}
      />

      <Callout type="warning" title="TYPE_APPLICATION_OVERLAY permission">
        Drawing above other apps via <code>TYPE_APPLICATION_OVERLAY</code> requires the
        <code>android.permission.SYSTEM_ALERT_WINDOW</code> permission, which on API 23+ must be
        granted by the user through the system settings screen (<code>Settings.ACTION_MANAGE_OVERLAY_PERMISSION</code>).
        Without it, <code>addView</code> throws a <code>BadTokenException</code> at runtime. Lower
        window types such as <code>TYPE_APPLICATION</code> are available only to the owning activity
        and need no special permission.
      </Callout>

      <h2>Display Metrics</h2>
      <p>
        Screen geometry is described by <code>DisplayMetrics</code>, retrievable via
        <code>Resources.getDisplayMetrics()</code> or <code>WindowManager.getDefaultDisplay().getMetrics()</code>.
        The critical fields are <code>density</code> (logical density in dp-per-px, e.g. 2.0 on
        xhdpi), <code>densityDpi</code> (the bucket such as 320), <code>widthPixels</code> /
        <code>heightPixels</code> (current drawable size, excluding or including system bars depending
        on API), and <code>scaledDensity</code> (density adjusted by the user font-size setting).
        Window layout uses <code>dp</code> and is scaled by <code>density</code> at render time; a
        <code>LayoutParams</code> width of <code>MATCH_PARENT</code> resolves against the window&rsquo;s
        measured size, not the raw pixel count.
      </p>

      <CodeBlock
        title="Reading display metrics"
        kotlin={`al dm = resources.displayMetrics
val dpToPx = TypedValue.applyDimension(
    TypedValue.COMPLEX_UNIT_DIP, 16f, dm).toInt()

val isWide = dm.widthPixels / dm.density >= 600 // 600dp threshold

// API 30+: use WindowMetrics for the actual window bounds
val metrics = if (Build.VERSION.SDK_INT >= 30) {
    windowManager.currentWindowMetrics.bounds
} else {
    Rect(0, 0, dm.widthPixels, dm.heightPixels)
}`}
        java={`isplayMetrics dm = resources.getDisplayMetrics();
int dpToPx = (int) TypedValue.applyDimension(
    TypedValue.COMPLEX_UNIT_DIP, 16f, dm);

boolean isWide = (dm.widthPixels / dm.density) >= 600;

// API 30+: use WindowMetrics for the actual window bounds
Rect bounds;
if (Build.VERSION.SDK_INT >= 30) {
    bounds = windowManager.getCurrentWindowMetrics().getBounds();
} else {
    bounds = new Rect(0, 0, dm.widthPixels, dm.heightPixels);
}`}
      />

      <h2>Multiple Windows and Z-Order</h2>
      <p>
        The system server maintains a global Z-ordered list of all windows. Application windows
        (<code>TYPE_APPLICATION</code>) are ordered among themselves by their creation/insertion
        order and by <code>TYPE_APPLICATION_STARTING</code> during launch. System windows
        (<code>TYPE_STATUS_BAR</code>, <code>TYPE_NAVIGATION_BAR</code>,
        <code>TYPE_APPLICATION_OVERLAY</code>) sit at fixed layers above or below. When two windows
        overlap, <code>SurfaceFlinger</code> composites them in Z-order with per-layer alpha and
        dimming. Freeform/multi-window mode simply gives an activity&rsquo;s window a bounded
        <code>WindowManager.LayoutParams</code> rectangle rather than the full screen.
      </p>

      <Diagram
        title="Z-Order Stack"
        chart={`lowchart BT
    S1[STATUS_BAR - top layer] --> N[NAVIGATION_BAR]
    N --> O[TYPE_APPLICATION_OVERLAY]
    O --> A1[Activity Window A]
    A1 --> A2[Activity Window B]
    A2 --> D[DESKTOP / wallpaper - bottom]`}
      />

      <QuizCard
        question="What is the DecorView's role in the window system?"
        options={[
          'It is the system status bar',
          'It is the root FrameLayout of an activity\'s view hierarchy, hosting the action bar and the android.R.id.content frame where setContentView is inflated',
          'It is the SurfaceFlinger compositor',
          'It is the WindowManager service',
        ]}
        correctIndex={1}
        explanation="DecorView is the top node of the activity tree owned by PhoneWindow. It contains the background, action bar, and the content frame into which the app's layout is placed; input and traversals are rooted there."
      />

      <QuizCard
        question="Why does adding a TYPE_APPLICATION_OVERLAY view require SYSTEM_ALERT_WINDOW?"
        options={[
          'Because overlays are always fullscreen',
          'Because that window type draws above other apps and is a security/privacy-sensitive capability gated behind a user-granted permission',
          'Because it needs root access',
          'Because WindowManager requires it for any addView call',
        ]}
        correctIndex={1}
        explanation="TYPE_APPLICATION_OVERLAY places your window above other applications, so Android gates it behind SYSTEM_ALERT_WINDOW, which the user must enable in settings on API 23+. Without it addView throws BadTokenException."
      />

      <ExerciseCard
        title="Build a Draggable Floating Bubble"
        description="Create a service or activity that adds a small circular View via WindowManager using TYPE_APPLICATION_OVERLAY with FLAG_NOT_FOCUSABLE. Implement onTouch drag that updates params.x/params.y and calls updateViewLayout on each move. Handle ACTION_OUTSIDE to dismiss, and request SYSTEM_ALERT_WINDOW before adding the view."
        difficulty="Advanced"
        solution={`/ In an Activity, check/request permission first
if (!Settings.canDrawOverlays(this)) {
    startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        Uri.parse("package:\$packageName")))
    return
}

val params = WindowManager.LayoutParams(
    120, 120,
    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
    PixelFormat.TRANSLUCENT
).apply { gravity = Gravity.TOP or Gravity.START; x = 0; y = 200 }

val bubble = LayoutInflater.from(this).inflate(R.layout.bubble, null)
bubble.setOnTouchListener { v, e ->
    when (e.action) {
        MotionEvent.ACTION_MOVE -> {
            params.x = (e.rawX - 60).toInt()
            params.y = (e.rawY - 60).toInt()
            wm.updateViewLayout(bubble, params)
        }
    }
    true
}
wm.addView(bubble, params)`}
      />

      <h2>Summary</h2>
      <p>
        A <code>Window</code> is the unit of on-screen area managed by <code>WindowManager</code> and
        composited by <code>SurfaceFlinger</code>. An activity&rsquo;s <code>PhoneWindow</code> owns a
        <code>DecorView</code> root into which <code>setContentView</code> inflates; a single
        <code>ViewRootImpl</code> drives its traversals and talks to the system server through an
        <code>IWindowSession</code>. <code>WindowManager.LayoutParams</code> (type, flags,
        softInputMode, gravity, size) governs layering and behavior, while
        <code>DisplayMetrics</code> defines the density-scaled coordinate space. Multi-window is
        simply bounded window rectangles within the global Z-order.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/input" className="text-primary hover:text-primary-dark text-sm font-medium">
          &larr; Previous: Input
        </Link>
        <Link to="/" className="text-primary hover:text-primary-dark text-sm font-medium">
          Back to Home &rarr;
        </Link>
      </div>
    </div>
  )
}
