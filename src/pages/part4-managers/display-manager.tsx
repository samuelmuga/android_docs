import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DisplayManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Display Manager</h1>

      <h2>Overview</h2>
      <p>
        <strong>DisplayManager</strong> provides access to physical and virtual display
        information. It enumerates connected displays, reports their metrics (including
        refresh rate, HDR support, and cutouts), and notifies apps when displays are added or
        removed. Use it to adapt your UI when external monitors or foldables change the
        available screen real estate.
      </p>

      <h2>Display Object</h2>
      <p>
        A <strong>Display</strong> object represents a physical or virtual screen. Call
        <code>getDisplay(displayId)</code> or the legacy
        <code>WindowManager.getDefaultDisplay()</code> to retrieve references. Use
        <code>getMetrics()</code> for resolution, density, and orientation information.
      </p>

      <Diagram
        title="Display System Architecture"
        chart={`raph TD
    DM[DisplayManager] --> D1[Display - Primary]
    DM --> D2[Display - Secondary/External]
    DM --> D3[Display - Virtual/Overlay]
    D1 --> M1[DisplayMetrics: Resolution, Density, RefreshRate]
    D2 --> M2[DisplayMetrics]
    D3 --> M3[Virtual DisplayMetrics]
    DL[DisplayListener] -->|NOTIFY| APP[App Session]
    DL -->|onDisplayAdded| A1[Add Display]
    DL -->|onDisplayRemoved| A2[Remove Display]
    DL -->|onDisplayChanged| A3[Change Display]`}
      />

      <h2>Getting Display Information</h2>
      <p>
        Call <code>getDisplays()</code> to retrieve all connected displays. Use
        <code>getDisplay(displayId)</code> for a specific one. Call
        <code>getRefreshRate()</code> to adapt animation frame rates and
        <code>getHdrCapabilities()</code> to determine HDR support.
      </p>

      <CodeBlock
        title="Display Information"
        language="kotlin"
        code={`al dm = getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
val displays = dm.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)

displays.forEach { display ->
    val currentMode = display.mode
    val refreshRate = display.refreshRate
    val hdr = display.hdrCapabilities
    val cutout = display.cutout

    Log.d("Display", "Id=\${display.displayId} rate=\${refreshRate}Hz")
    Log.d("Display", "Resolution=\${currentMode.physicalWidth}x\${currentMode.physicalHeight}")
    Log.d("Display", "HDR supported=\${hdr != null}")
    Log.d("Display", "Cutout=\${cutout?.safeInsetTop ?: 0}px")
}`}
      />

      <h2>Refresh Rate and HDR</h2>
      <p>
        Refresh rate control allows the system to adjust the frame rate dynamically. Use
<code>Display.getRefreshRate()</code> to detect the current rate. Variable refresh rate
(VRR) devices switch between rates to balance smoothness and power. <code>getHdrCapabilities()</code>
        returns supported HDR versions (<code>HdrType.DOLBY_VISION</code>,
        <code>HdrType.HLG</code>, <code>HdrType.HDR10</code>).
      </p>

      <h2>Display Cutouts</h2>
      <p>
        A <strong>display cutout</strong> (notch or camera island) is reported via
        <code>Display.getCutout()</code>. Use <code>WindowInsets</code> to get safe inset
        values. Control whether content extends into the cutout area with
        <code>layoutInDisplayCutoutMode()</code> on the window.
      </p>

      <Callout type="note" title="Refresh Rate and Battery">
        Higher refresh rates increase GPU load and power consumption. The system may
        throttle the refresh rate when in power save mode or when thermal limits are
        reached. Design your animations to look acceptable at 60fps and optionally
        enhance at higher rates.
      </Callout>

      <QuizCard
        question="Which DisplayManager-related Display method reports the current refresh rate in Hz?"
        options={['getMetrics().densityDpi', 'getRefreshRate()', 'getHdrCapabilities().desiredMaxLuminance', 'getMode().physicalHeight']}
        correctIndex={1}
        explanation="getRefreshRate() returns the current refresh rate of the display in Hz. The other methods report density, HDR luminance, and physical size respectively."
      />

      <ExerciseCard
        title="Display Change Listener"
        description="Register a DisplayManager.DisplayListener that logs to Logcat when displays are added or removed, showing each display's ID and refresh rate."
        difficulty="Intermediate"
        solution={`al dm = getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
val listener = object : DisplayManager.DisplayListener() {
    override fun onDisplayAdded(displayId: Int) {
        val display = dm.getDisplay(displayId)
        Log.d("Display", "Added id=\$displayId rate=\${display?.refreshRate}Hz")
    }
    override fun onDisplayRemoved(displayId: Int) {
        Log.d("Display", "Removed id=\$displayId")
    }
    override fun onDisplayChanged(displayId: Int) {}
}
dm.registerDisplayListener(listener, Handler(Looper.getMainLooper()))`}
      />

      <h2>Summary</h2>
      <p>
        DisplayManager is the authoritative source for display enumeration and metrics. Use it
        to adapt to external monitors, foldables, and variable refresh rates. Always query
        display capabilities at runtime to support the diversity of Android device screens.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/device-policy-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Device Policy Manager
        </Link>
        <Link to="/part4/download-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Download Manager →
        </Link>
      </div>
    </div>
  )
}



