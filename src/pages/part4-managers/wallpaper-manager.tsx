import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function WallpaperManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Wallpaper Manager</h1>

      <h2>Definition</h2>
      <p>
        WallpaperManager is a system service that manages the device home screen and lock screen
        wallpapers. It provides APIs for setting static images, querying wallpaper metadata, and
        binding to live wallpaper services. The service also notifies clients of wallpaper offset
        changes when scrolling between home screens.
      </p>

      <h2>Purpose</h2>
      <p>
        The wallpaper system separates the consumer (the launcher) from the producer (a
        WallpaperService). This allows third-party apps to supply animated or interactive
        wallpapers without modifying the launcher. For users, the manager centralizes wallpaper
        assignment across screens and lock contexts.
      </p>

      <Diagram
        title="Wallpaper Service Lifecycle"
        chart={`stateDiagram-v2
    [*] --> onCreate
    onCreate --> onSurfaceCreated
    onSurfaceCreated --> onVisibilityChanged
    onVisibilityChanged --> onDraw
    onDraw --> onVisibilityChanged
    onVisibilityChanged --> onSurfaceDestroyed
    onSurfaceDestroyed --> onDestroy
    onDestroy --> [*]

    onCreate --> onDestroy
    onSurfaceCreated --> onSurfaceDestroyed`}
      />

      <h2>Setting Static Wallpapers</h2>
      <p>
        The simplest path is WallpaperManager.setBitmap() for a Bitmap or
        WallpaperManager.setResource() for a drawable resource ID. On devices with multiple
        displays, setBitmap() applies to the primary display by default. To target a specific
        display, use DisplayContext and pass the display to the WallpaperManager constructor.
      </p>

      <CodeBlock
        title="Static Wallpaper Assignment"
        language="kotlin"
        code={`class WallpaperSetter(private val context: Context) {
    fun setFromDrawable(resId: Int) {
        val manager = WallpaperManager.getInstance(context)
        try {
            manager.setResource(resId)
            Log.d("Wallpaper", "Resource wallpaper set successfully")
        } catch (e: IOException) {
            Log.e("Wallpaper", "Failed to set wallpaper", e)
        }
    }

    fun setFromBitmap(bitmap: Bitmap, which: Int = WallpaperManager.FLAG_SYSTEM) {
        val manager = WallpaperManager.getInstance(context)
        manager.setBitmap(bitmap, null, null, which)
    }

    fun getWallpaperInfo(): WallpaperInfo? {
        return WallpaperManager.getInstance(context).wallpaperInfo
    }
}`}
      />

      <h2>Live Wallpapers</h2>
      <p>
        A live wallpaper is a Service bound by the system. The developer extends WallpaperService
        and implements Engine, which exposes SurfaceHolder callbacks for the wallpaper canvas.
        The Engine handles visibility, offsets, and frame rendering. For performance, live
        wallpapers must pause drawing when not visible and throttle frame rate on low-battery
        conditions.
      </p>

      <h2>Wallpaper Offsets and Multi-Screen</h2>
      <p>
        The launcher scrolls between home screens, generating offsets supplied to
        Engine.onOffsetsChanged(). Live wallpapers use these to pan content horizontally.
        The offset range is 0.0 to 1.0 per screen transition. For lock screen wallpapers,
        the offset typically remains at 0.0 because there is no HorizontalScrollView. Apps
        can also set bitmap with a desired width and height hint to control scaling.
      </p>

      <h2>Resource Management and Bitmap Decoding</h2>
      <p>
        setBitmap() scales the input automatically when the bitmap dimensions exceed
        MAX_TEXTURE_SIZE. Apps should pre-scale large bitmaps via Bitmap.createScaledBitmap()
        before passing them in. Live wallpapers must release Canvas references in onDraw()
        and avoid leaking the SurfaceHolder. Memory pressure can invalidate the surface,
        forcing onSurfaceCreated() to reallocate buffers.
      </p>

      <Callout type="note" title="Wallpaper Preview">
        WallpaperManager.getWallpaperFile() returns the saved file for the system or lock
        wallpaper. Apps can inspect the current file without reading the raw bitmap. The
        WallpaperInfo class parses the live wallpaper service metadata defined in the
        service intent-filter of the live wallpaper manifest.
      </Callout>

      <h2>Live Wallpaper Engine Details</h2>
      <p>
        Engine.onSurfaceRedrawNeeded() is called after onSurfaceChanged() when the wallpaper
        must repaint. For simple wallpapers with no animated content, rendering once in
        onSurfaceCreated() and saving the surface buffer is sufficient. However, animated
        wallpapers must implement onDesiredSizeChanged() and respect the preferred width and
        height passed by the system to allocate drawing buffers.
      </p>

      <h2>Preview and Metadata</h2>
      <p>
        The launcher preview for wallpaper selection uses the same WallpaperService hosting
        mechanism but signals intent through EXTRA_PREVIEW_METADATA in the service bind. Apps
        can provide a thumbnail drawable in the service metadata XML. This preview is displayed
        in Settings &gt; Wallpaper without launching the full live wallpaper experience. On
        multi-display devices, the preview may be cropped differently per display.
      </p>

      <Callout type="warning" title="Battery and Memory">
         Live wallpapers consume GPU and CPU while visible. The system may stop a wallpaper service
         under extreme memory pressure. Always release resources in Engine.onSurfaceDestroyed()
         and avoid allocating objects inside onDraw(). Use Choreographer.doFrame() for steady
         60 FPS rendering rather than Thread.sleep().
      </Callout>

      <QuizCard
        question="Which class must you extend to create an interactive live wallpaper?"
        options={[
          'WallpaperManager',
          'WallpaperService.Engine',
          'SurfaceView',
          'WallpaperInfo'
        ]}
        correctIndex={1}
        explanation="WallpaperService.Engine is the inner class that handles the surface, offsets, and drawing callbacks for a live wallpaper. WallpaperManager is the client-facing system service; your app never extends it directly."
      />

      <ExerciseCard
        title="Particle Live Wallpaper"
        description="Create a live wallpaper that renders a canvas with 100 drifting particles. Pause and resume particle motion based on Engine visibility, and log frame timestamps to identify dropped frames."
        difficulty="Intermediate"
        solution={`class ParticleWallpaper : WallpaperService() {
    override fun onCreateEngine(): Engine = ParticleEngine()

    inner class ParticleEngine : Engine() {
        private val particles = Array(100) { Particle() }
        private var visible = false
        private val handler = Handler(Looper.getMainLooper())
        private val frameCallback = Choreographer.FrameCallback { onFrame() }

        override fun onVisibilityChanged(visible: Boolean) {
            this.visible = visible
            if (visible) Choreographer.getInstance().postFrameCallback(frameCallback)
            else Choreographer.getInstance().removeFrameCallback(frameCallback)
        }

        override fun onSurfaceCreated(holder: SurfaceHolder) {
            // Reset particles if needed
        }

        override fun onDrawFrame() {
            val canvas = surfaceHolder.lockCanvas() ?: return
            canvas.drawColor(Color.BLACK)
            particles.forEach { it.update(); it.draw(canvas) }
            surfaceHolder.unlockCanvasAndPost(canvas)
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        WallpaperManager provides both simple static assignment and the extensible live wallpaper
        pipeline. For static images, setBitmap() and setResource() suffice. For interactive
        experiences, implement WallpaperService.Engine with careful lifecycle and rendering
        discipline.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/usb-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: USB Manager
        </Link>
        <Link to="/part4/wifi-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Wi-Fi Manager →
        </Link>
      </div>
    </div>
  )
}
