import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function CameraPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Camera</h1>

      <h2>Definition</h2>
      <p>
        Android exposes camera hardware through two APIs. <strong>Camera2</strong> (API 21+) is the
        low-level framework (<code>android.hardware.camera2</code>) giving full control over capture
        requests, sessions, and per-frame metadata. <strong>CameraX</strong> (Jetpack) is a
        higher-level, lifecycle-aware wrapper that normalizes device differences and provides
        ready-made use cases. Both ultimately talk to the camera service via the Binder IPC.
      </p>

      <h2>CameraX Architecture</h2>
      <p>
        CameraX is organized around <em>use cases</em>: <code>Preview</code> (renders to a
        <code>Surface</code> / <code>PreviewView</code>), <code>ImageCapture</code> (take photos),
        <code>ImageAnalysis</code> (per-frame processing), and <code>VideoCapture</code>. A
        <code>CameraSelector</code> chooses the lens (front/back). You bind use cases to a
        <code>LifecycleOwner</code> via <code>ProcessCameraProvider.bindToLifecycle</code>; CameraX
        opens the camera, manages the capture session, and releases resources on lifecycle destroy.
      </p>

      <CodeBlock
        title="CameraX preview + capture + analysis"
        language="kotlin"
        kotlin={`val cameraProvider = ProcessCameraProvider.getInstance(context).get()
val preview = Preview.Builder().build().also {
    it.setSurfaceProvider(binding.previewView.surfaceProvider)
}
val selector = CameraSelector.DEFAULT_BACK_CAMERA
val capture = ImageCapture.Builder()
    .setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY)
    .build()
val analysis = ImageAnalysis.Builder()
    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
    .build().also {
        it.setAnalyzer(Executors.newSingleThreadExecutor()) { imageProxy ->
            process(imageProxy)
            imageProxy.close()
        }
    }

cameraProvider.bindToLifecycle(
    lifecycleOwner, selector, preview, capture, analysis
)

// Take a picture
capture.takePicture(
    Executors.newSingleThreadExecutor(),
    object : ImageCapture.OnImageSavedCallback {
        override fun onImageSaved(o: ImageCapture.OutputFileResults) { }
        override fun onError(e: ImageCaptureException) { }
    }
)`}
        java={`Preview preview = new Preview.Builder().build();
preview.setSurfaceProvider(previewView.getSurfaceProvider());
CameraSelector sel = CameraSelector.DEFAULT_BACK_CAMERA;
ImageCapture cap = new ImageCapture.Builder().build();
cameraProvider.bindToLifecycle(lifecycleOwner, sel, preview, cap);`}
      />

      <Diagram
        title="CameraX use-case binding"
        chart={`flowchart LR
    A[ProcessCameraProvider] --> B[CameraSelector]
    B --> C[Bind use cases]
    C --> D[Preview]
    C --> E[ImageCapture]
    C --> F[ImageAnalysis]
    D --> G[PreviewView Surface]
    E --> H[File / URI]
    F --> I[Analyzer thread]`}
      />

      <h2>Camera2: Capture Sessions</h2>
      <p>
        With Camera2 you obtain a <code>CameraDevice</code> through
        <code>CameraManager.openCamera</code>. You then create a <code>CaptureRequest</code> (e.g.,
        <code>TEMPLATE_PREVIEW</code>) and a <code>CameraCaptureSession</code> via
        <code>device.createCaptureSession(targets, callback, handler)</code>. The session's
        <code>capture()</code> / <code>setRepeatingRequest()</code> submit requests; frames are
        delivered to the <code>Surface</code> targets and metadata to the
        <code>CaptureCallback</code>. Closing the device releases the camera exclusively.
      </p>

      <CodeBlock
        title="Camera2 capture session"
        language="kotlin"
        kotlin={`cameraDevice.createCaptureSession(
    listOf(surface),
    object : CameraCaptureSession.StateCallback() {
        override fun onConfigured(session: CameraCaptureSession) {
            val request = cameraDevice.createCaptureRequest(
                CameraDevice.TEMPLATE_PREVIEW).apply { addTarget(surface) }.build()
            session.setRepeatingRequest(request, null, backgroundHandler)
        }
        override fun onConfigureFailed(session: CameraCaptureSession) { }
    }, null
)`}
        java={`cameraDevice.createCaptureSession(Arrays.asList(surface),
    new CameraCaptureSession.StateCallback() {
        @Override public void onConfigured(CameraCaptureSession s) { }
        @Override public void onConfigureFailed(CameraCaptureSession s) { }
    }, null);`}
      />

      <h2>Image Analysis</h2>
      <p>
        ImageAnalysis delivers each captured frame as an <code>ImageProxy</code> wrapping a
        <code>Image</code> (YUV_420_888 typically). The analyzer runs on a provided
        <code>Executor</code>. With <code>STRATEGY_KEEP_ONLY_LATEST</code>, if the analyzer is slow,
        intermediate frames are dropped and only the latest is retained; you must call
        <code>imageProxy.close()</code> to free the image, or the stream stalls. This is the hook for
        barcode scanning, ML inference, and filters.
      </p>

      <CodeBlock
        title="Analyzer with frame dropping"
        language="kotlin"
        kotlin={`imageAnalysis.setAnalyzer(executor) { proxy ->
    val planes = proxy.planes
    val y = planes[0].buffer
    // run inference on Y plane
    proxy.close() // REQUIRED to continue the stream
}`}
        java={`imageAnalysis.setAnalyzer(executor, imageProxy -> {
    // process
    imageProxy.close();
});`}
      />

      <h2>Permissions and Selection</h2>
      <p>
        Declare <code>CAMERA</code> (and <code>RECORD_AUDIO</code> for video with sound) in the
        manifest and request it at runtime on API 23+. <code>CameraSelector</code> filters lenses by
        facing and requirement; if the requested lens is unavailable, binding throws, so use
        <code>hasSystemFeature</code> or try/catch. External/secondary cameras are addressable via
        <code>LensFacing.EXTERNAL</code> or lens ids.
      </p>

      <Diagram
        title="Camera2 request pipeline"
        chart={`sequenceDiagram
    participant A as App
    participant M as CameraManager
    participant D as CameraDevice
    participant S as CaptureSession
    A->>M: openCamera(id)
    M-->>A: CameraDevice
    A->>D: createCaptureSession(surfaces)
    D-->>A: session configured
    A->>S: setRepeatingRequest
    S-->>A: frames + CaptureCallback`}
      />

      <Callout type="warning" title="Close the ImageProxy">
        Failing to call <code>imageProxy.close()</code> in an ImageAnalysis analyzer blocks the
        frame queue; the preview freezes because no new frames are acquired. Always close in a
        finally block, even on exceptions, to keep the stream alive.
      </Callout>

      <QuizCard
        question="Which CameraX class chooses front or back lens?"
        options={['UseCase', 'ProcessCameraProvider', 'CameraSelector', 'ImageAnalysis']}
        correctIndex={2}
        explanation="CameraSelector (e.g., CameraSelector.DEFAULT_BACK_CAMERA) selects the lens. Use cases are bound to a LifecycleOwner through ProcessCameraProvider.bindToLifecycle using that selector."
      />

      <QuizCard
        question="What happens if an ImageAnalysis analyzer never calls imageProxy.close()?"
        options={['Frames speed up', 'The capture stream stalls and preview freezes', 'Memory is freed automatically', 'An exception is thrown immediately']}
        correctIndex={1}
        explanation="ImageProxy holds a native image; without close() the frame queue cannot advance, so new frames stop arriving and the preview appears frozen."
      />

      <ExerciseCard
        title="QR scan with analysis"
        description="Bind Preview + ImageAnalysis to the back camera, set KEEP_ONLY_LATEST, and in the analyzer convert the YUV ImageProxy to a Bitmap, run a barcode detector, and close the proxy. Stop analysis after a code is found."
        difficulty="Advanced"
        solution={`val analysis = ImageAnalysis.Builder()
    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST).build()
analysis.setAnalyzer(executor) { proxy ->
    try {
        val bitmap = yuvToBitmap(proxy)
        val result = scanner.detect(bitmap)
        if (result != null) { onScanned(result); analysis.clearAnalyzer() }
    } finally { proxy.close() }
}
cameraProvider.bindToLifecycle(this, CameraSelector.DEFAULT_BACK_CAMERA, preview, analysis)`}
      />

      <h2>Summary</h2>
      <p>
        CameraX offers lifecycle-aware, device-agnostic use cases (Preview, ImageCapture,
        ImageAnalysis) while Camera2 exposes fine-grained capture sessions. Bind use cases to a
        lifecycle, request the CAMERA permission, and always close ImageProxy to keep the pipeline
        flowing.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part11/sensors" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Sensors
        </Link>
        <Link to="/part11/location" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Location →
        </Link>
      </div>
    </div>
  )
}
