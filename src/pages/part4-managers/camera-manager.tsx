import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function CameraManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Camera Manager</h1>

      <h2>Overview</h2>
      <p>
        The Android device camera is accessed through the <strong>CameraManager</strong> system
        service. It provides enumeration of cameras on the device, basic characteristics of each,
        and control over torch/flash mode. For advanced capture, Google recommends the
        <strong> CameraX</strong> Jetpack library, while the lower-level <strong>Camera2</strong> API
        offers fine-grained control for custom camera applications.
      </p>

      <h2>CameraManager vs Camera2 vs CameraX</h2>
      <p>
        <strong>CameraManager</strong> is the entry point for camera enumeration. It is part of
        Camera2's package-level API. <strong>CameraX</strong> sits above Camera2 and provides a
        lifecycle-aware, simplified API that handles device-specific quirks automatically. Use
        CameraX for most apps; drop to Camera2 only when CameraX does not expose a required
        feature.
      </p>

      <Diagram
        title="Camera API Stack"
        chart={`graph TD
    A[App Layer] --> B[CameraX Jetpack]
    B --> C[Camera2 API]
    C --> D[HAL - Hardware Abstraction Layer]
    D --> E[Camera Sensor Hardware]
    F[CameraManager] --> C
    F -.-> G[CameraDevice Enumeration]
    F -.-> H[Torch Mode Control]`}
      />

      <h2>CameraDevice</h2>
      <p>
        A <strong>CameraDevice</strong> represents a single camera (front, back, or external).
        It is obtained by calling <code>CameraManager.openCamera()</code> with the camera ID
        obtained from <code>CameraManager.getCameraIdList()</code>. The device provides access
        to <code>CameraCaptureSession</code> for actual capture operations.
      </p>

      <h2>Opening a Camera</h2>
      <p>
        To open a camera, first enumerate available cameras via <code>CameraManager</code>,
        filter by characteristics such as lens facing direction, and request the camera. The
        callback is delivered on the main thread.
      </p>

      <CodeBlock
        title="Basic CameraManager Usage"
        language="kotlin"
        code={`val cameraManager = getSystemService(Context.CAMERA_SERVICE) as CameraManager

cameraManager.cameraIdList.forEach { cameraId ->
    val characteristics = cameraManager.getCameraCharacteristics(cameraId)
    val lensFacing = characteristics.get(CameraCharacteristics.LENS_FACING)
    if (lensFacing == CameraCharacteristics.LENS_FACING_BACK) {
        cameraManager.openCamera(cameraId, cameraStateCallback, Handler(Looper.getMainLooper()))
    }
}

private val cameraStateCallback = object : CameraDevice.StateCallback() {
    override fun onOpened(camera: CameraDevice) {
        // Camera is ready, create a capture session
        camera.createCaptureSession(outputSurfaces, sessionCallback, null)
    }

    override fun onDisconnected(camera: CameraDevice) {
        camera.close()
    }

    override fun onError(camera: CameraDevice, error: Int) {
        camera.close()
    }
}`}
      />

      <h2>Torch Mode Control</h2>
      <p>
        <strong>setTorchMode()</strong> enables or disables the flash/torch without opening a full
        capture session. It operates on a camera ID directly and is useful for flashlight-style
        features. Android 13+ adds a
        <code>POST_NOTIFICATIONS</code> permission requirement for torch usage in some contexts.
      </p>

      <CodeBlock
        title="Torch Mode"
        language="kotlin"
        code={`val cameraManager = getSystemService(Context.CAMERA_SERVICE) as CameraManager
val cameraId = cameraManager.cameraIdList.firstOrNull {
    val chars = cameraManager.getCameraCharacteristics(it)
    chars.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
} ?: return

cameraManager.setTorchMode(cameraId, true)

// Listen for torch mode changes
val torchCallback = object : CameraManager.TorchCallback() {
    override fun onTorchModeChanged(cameraId: String, enabled: Boolean) {
        // Update UI to reflect torch state
    }
}
cameraManager.registerTorchCallback(torchCallback, Handler(Looper.getMainLooper()))`}
      />

      <h2>CameraCaptureSession</h2>
      <p>
        After a <strong>CameraDevice</strong> is opened, you create a
        <code>CameraCaptureSession</code> by providing a list of <code>Surface</code> targets.
        The session is used to issue capture requests via <code>CaptureRequest</code> built from a
        <code>CameraDevice</code> template.
      </p>

      <Callout type="warning" title="Camera2 Complexity">
        Camera2 requires careful thread management. Capture sessions are stateful and must be
        closed before reopening. CameraX manages these details automatically by building on top
        of Camera2. Prefer CameraX unless you need per-frame reprocessing or RAW capture control.
      </Callout>

      <QuizCard
        question="Which method on CameraManager is used to toggle the device torch without opening a capture session?"
        options={['openCamera()', 'setTorchMode()', 'registerTorchCallback()', 'getCameraCharacteristics()']}
        correctIndex={1}
        explanation="setTorchMode(cameraId, enabled) directly controls the torch on a given camera. openCamera() opens a full CameraDevice, getCameraCharacteristics() reads sensor properties, and registerTorchCallback() listens for torch state changes."
      />

      <ExerciseCard
        title="Camera Enumerator"
        description="Write a function that uses CameraManager to return a list of camera IDs with their lens facing direction (front/back). Display the result in a RecyclerView."
        difficulty="Intermediate"
        solution={`fun getCameraList(context: Context): List<Pair<String, Int>> {
    val manager = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
    return manager.cameraIdList.map { id ->
        val chars = manager.getCameraCharacteristics(id)
        val lens = chars.get(CameraCharacteristics.LENS_FACING) ?: -1
        id to lens
    }
}

// In your adapter adapter.submitList(getCameraList(context))`}
      />

      <h2>Summary</h2>
      <p>
        CameraManager is the gateway to the device camera hardware. Use it for enumeration and
        torch control. For most app camera features, use CameraX to avoid the complexity of
        Camera2's manual session management.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/bluetooth-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Bluetooth Manager
        </Link>
        <Link to="/part4/clipboard-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Clipboard Manager →
        </Link>
      </div>
    </div>
  )
}
