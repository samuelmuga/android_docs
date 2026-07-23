import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function WindowManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Window Manager</h1>

      <h2>Definition</h2>
      <p>
        WindowManager is a system service that provides access to the windowing infrastructure of
        the Android platform. It manages the display topology, window layering, insets, and
        input dispatch. Apps interact with it through WindowManager.LayoutParams, WindowInsets,
        and DisplayMetrics.
      </p>

      <h2>Purpose</h2>
      <p>
        Every view hierarchy is attached to a Window backed by WindowManager.LayoutParams. The
        service controls window type, pixel format, flags, gravity, and bounds. System-level
        windows such as the status bar, nav bar, and IME are also governed here, ensuring a
        coherent layered model.
      </p>

      <Diagram
        title="Window Stack and Types"
        chart={`lowchart TD
    APP[Application Window<br/>TYPE_APPLICATION] --> WM[WindowManager]
    SYS[System Windows<br/>TYPE_STATUS_BAR<br/>TYPE_NAVIGATION_BAR] --> WM
    ATN[Attention Window<br/>TYPE_APPLICATION_OVERLAY] --> WM
    SPLASH[Splash Screen] --> WM
    IME[Input Method<br/>TYPE_INPUT_METHOD] --> WM

    WM --> SURF[SurfaceFlinger]
    SURF --> DSP[Display Hardware]

    style APP fill:#8b5cf6
    style ATN fill:#ef4444
    style WM fill:#06b6d4`}
      />

      <h2>LayoutParams and Window Types</h2>
      <p>
        WindowManager.LayoutParams defines the behavior of a window. The type field controls
        Z-order and permissions: TYPE_APPLICATION for app content, TYPE_APPLICATION_OVERLAY
        for system alerts, TYPE_APPLICATION_PANEL for dialogs, and TYPE_INPUT_METHOD for
        the keyboard. Each type has a corresponding Z-order range; higher types appear above
        lower types.
      </p>

      <h2>SYSTEM_ALERT_WINDOW</h2>
      <p>
        The SYSTEM_ALERT_WINDOW permission (manifest level) allows apps to draw on top of all
        other apps via TYPE_APPLICATION_OVERLAY. On Android O and above, apps must send the
        user to the system Settings.ACTION_MANAGE_OVERLAY_PERMISSION intent to request draw-
        over-other-apps access. Google Play restricts this permission to use cases such as
        accessibility or incoming-call UI.
      </p>

      <CodeBlock
        title="Overlay Window"
        language="kotlin"
        code={`lass OverlayHelper(private val context: Context) {
    fun showOverlay(info: String) {
        if (Settings.canDrawOverlays(context)) {
            val layoutParams = WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.WRAP_CONTENT,
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                else WindowManager.LayoutParams.TYPE_PHONE,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.TOP or Gravity.END
                x = 0
                y = 100
            }

            val textView = TextView(context).apply { text = info }
            val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
            wm.addView(textView, layoutParams)
        }
    }

    fun removeOverlay(view: View) {
        val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        wm.removeView(view)
    }
}`}
      />

      <h2>Display Metrics and WindowInsets</h2>
      <p>
        DisplayMetrics captures current display density, width, and height in pixels and dp.
        Apps obtain it via getResources().getDisplayMetrics() or WindowManager.getCurrentWindowMetrics().
        WindowInsets describes the portion of the window obscured by system bars, IME, display
        cutouts, and gesture bars. Apps can consume insets by calling WindowInsetsController
        or installing OnApplyWindowInsetsListener.
      </p>

      <h2>Window Z-Order and Flags</h2>
      <p>
        LayoutParams flags control interaction with the touch system and visibility outside safe
        regions. FLAG_NOT_FOCUSABLE prevents the window from receiving input focus, ideal for
        heads-up notifications. FLAG_LAYOUT_IN_SCREEN allows full-screen layout regardless of
        decor insets. FLAG_SHOW_WHEN_LOCKED and FLAG_TURN_SCREEN_ON (deprecated in favor of
        WindowInsetsController) alter lock-screen and screen-on behavior for incoming calls.
      </p>

      <h2>Display Metrics and Density</h2>
      <p>
        DisplayMetrics.densityDpi returns the current logical DPI bucket (mdpi through xxxhdpi).
        widthPixels and heightPixels are raw physical pixels; density is the scaling factor to
        convert to dp. On foldable devices, getMaximumWindowMetrics() and getCurrentWindowMetrics()
        expose different areas for folded and unfolded states. Apps should re-layout on
        WindowMetrics changes instead of caching a single display size.
      </p>

      <CodeBlock
        title="WindowMetrics Query"
        language="kotlin"
        code={`al wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
val metrics = wm.currentWindowMetrics
val bounds = metrics.bounds
val widthDp = bounds.width() / resources.displayMetrics.density
val heightDp = bounds.height() / resources.displayMetrics.density

Log.d("Window", "Current size: \${widthDp.toInt()}x\${heightDp.toInt()}dp")

val maxMetrics = wm.maximumWindowMetrics
Log.d("Window", "Max size: \${maxMetrics.bounds.width()}x\${maxMetrics.bounds.height()}px")`}
      />

      <Callout type="warning" title="Cutout and Gesture Insets">
        On devices with notches or gesture navigation, WindowInsets.Type.displayCutout() and
        WindowInsets.Type.systemGestures() contain critical safe-area information. Always respect
        these insets when positioning interactive UI elements to avoid occlusion. Content behind
        IME should handle insets rather than arbitrary padding assumptions.
      </Callout>

      <QuizCard
        question="Which LayoutParams type is required for drawing over other apps on Android O and above?"
        options={[
          'TYPE_PHONE',
          'TYPE_APPLICATION_OVERLAY',
          'TYPE_APPLICATION',
          'TYPE_SYSTEM_ALERT'
        ]}
        correctIndex={1}
        explanation="TYPE_APPLICATION_OVERLAY replaces TYPE_PHONE and TYPE_SYSTEM_ALERT for overlay windows. It is the only valid type for draw-over-other-apps on Android O and later, subject to SYSTEM_ALERT_WINDOW permission."
      />

      <ExerciseCard
        title="Dynamic Overlay"
        description="Build a floating overlay that displays the current music track when a media session is active. Tap the overlay to open the music app, and auto-dismiss it after 10 seconds of playback pause."
        difficulty="Advanced"
        solution={`lass MusicOverlay : Service() {
    private lateinit var wm: WindowManager
    private lateinit var layout: WindowManager.LayoutParams
    private var view: View? = null

    override fun onCreate() {
        super.onCreate()
        wm = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        layout = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply { gravity = Gravity.CENTER }
    }

    override fun onDestroy() {
        super.onDestroy()
        view?.let { wm.removeView(it) }
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`}
      />

      <h2>Summary</h2>
      <p>
        WindowManager governs every pixel that reaches the display. Mastery of LayoutParams types,
        flags, and WindowInsets is necessary for building system-level experiences such as chat heads,
        PIP, and custom displays. Always clean up views in onDestroy() and respect overlay
        permission constraints.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/wifi-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Wi-Fi Manager
        </Link>
        <Link to="/part5/basics" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Part 5 Basics →
        </Link>
      </div>
    </div>
  )
}
