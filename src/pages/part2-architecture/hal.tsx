import { Link } from 'react-router-dom'
import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'

export default function HardwareAbstractionLayerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Hardware Abstraction Layer (HAL)</h1>

      <h2>Definition</h2>
      <p>
        The Hardware Abstraction Layer (HAL) is a set of standard interfaces that expose
        device hardware capabilities to the higher-level Android framework. The HAL defines
        a contract that hardware vendors implement, allowing the Android platform to remain
        agnostic about lower-level driver implementations. Each HAL is a shared object
        (<code>.so</code>) or a native service that loads at runtime and translates
        framework requests into operations understood by the kernel driver for a specific
        piece of hardware.
      </p>

      <p>
        The HAL exists between the Android framework services (running in system processes)
        and the Linux kernel drivers. Framework services never talk to kernel drivers
        directly; they call into the HAL, which in turn issues <code>ioctl</code>,
        <code>read</code>, and <code>write</code> system calls against device nodes in
        <code>/dev</code>. This separation lets Google update the framework and the Android
        Open Source Project (AOSP) independently of proprietary vendor code.
      </p>

      <h2>Position in the Android Stack</h2>
      <Diagram
        title="HAL Position Between Framework and Kernel"
        chart={`graph TD
    A[Framework Services<br/>CameraService, AudioFlinger, SensorService] --> B[HAL Interface<br/>AIDL / HIDL definitions]
    B --> C[Vendor HAL Implementation<br/>.so or binderized service]
    C --> D[Kernel Driver<br/>/dev/video0, /dev/snd, /dev/iio]
    D --> E[Hardware<br/>Camera, Codec, Sensors]

    style A fill:#3b82f6
    style B fill:#8b5cf6
    style C fill:#f59e0b
    style D fill:#10b981`}
      />

      <h2>HIDL and AIDL HALs</h2>
      <p>
        Android originally used loadable module HALs that were <code>dlopen()</code>-ed
        directly into the framework process. Starting with Android 8.0 (Project Treble),
        HALs were separated into their own processes and defined using the HAL Interface
        Definition Language (HIDL). HIDL enabled binderized HALs that run in vendor
        processes, isolating vendor code from the framework so that a system update does not
        require re-compiling vendor implementations.
      </p>
      <p>
        Starting with Android 11, the platform began migrating HIDL interfaces to Stable
        AIDL. AIDL HALs use the same Binder machinery as the rest of the framework, use
        versioned <code>.aidl</code> files, and are addressed through the
        <code>hwservicemanager</code> (for HIDL) or the regular <code>servicemanager</code>
        with the <code>/dev/binder</code> and vendor <code>/dev/vndbinder</code> domains.
      </p>

      <Diagram
        title="Treble: Framework and Vendor Partition Separation"
        chart={`graph LR
    subgraph SystemPartition[system partition]
      FS[Framework Services]
    end
    subgraph VendorPartition[vendor partition]
      HAL[Binderized HAL Service]
      DRV[Vendor Kernel Modules]
    end
    FS -- Binder / vndbinder --> HAL
    HAL -- syscalls --> DRV

    style FS fill:#3b82f6
    style HAL fill:#f59e0b
    style DRV fill:#10b981`}
      />

      <Callout type="note" title="Project Treble">
        Treble established a formal Vendor Interface (VINTF) enforced by the vendor test
        suite (VTS). The <code>compatibility_matrix.xml</code> and
        <code>manifest.xml</code> files declare which HAL interfaces and versions the
        framework requires and the vendor provides. A mismatch prevents the device from
        booting, which guarantees the framework and vendor image are compatible.
      </Callout>

      <h2>Camera HAL</h2>
      <p>
        The Camera HAL implements the <code>ICameraProvider</code> and
        <code>ICameraDevice</code> interfaces consumed by <code>CameraService</code>. The
        current model is Camera HAL3, which is built around a request-driven pipeline. The
        framework submits a <code>capture_request</code> containing a set of output buffers
        and metadata (exposure, focus, ISO), and the HAL returns a
        <code>capture_result</code> with filled buffers and result metadata. Each request
        maps to exactly one result, allowing per-frame control required for burst capture
        and computational photography.
      </p>

      <CodeBlock
        title="Camera HAL3 request pipeline (C++ pseudo-implementation)"
        language="cpp"
        showLineNumbers={true}
        code={`// Vendor implements process_capture_request in the camera HAL device
int CameraDeviceSession::processCaptureRequest(
        const camera3_capture_request_t* request) {
    // 1. Validate the request's output buffers and settings metadata
    if (request->num_output_buffers == 0) return -EINVAL;

    // 2. Program the ISP with metadata: exposure, gain, focus distance
    programISP(request->settings);

    // 3. Queue the output buffers to the imaging pipeline
    for (uint32_t i = 0; i < request->num_output_buffers; i++) {
        const camera3_stream_buffer_t& b = request->output_buffers[i];
        queueBufferToPipeline(b.stream, b.buffer);
    }

    // 4. When the frame is done, notify the framework and return the result
    //    via process_capture_result callback with matching frame_number
    return 0;
}`}
      />

      <h2>Audio HAL</h2>
      <p>
        The Audio HAL implements <code>IDevicesFactory</code>, <code>IDevice</code>,
        <code>IStreamOut</code>, and <code>IStreamIn</code>. It is loaded by
        <code>AudioFlinger</code> (playback and mixing) and <code>AudioPolicyManager</code>
        (routing decisions). The HAL exposes output and input streams; AudioFlinger writes
        PCM data into an output stream, and the HAL forwards it to the audio DSP through the
        ALSA (Advanced Linux Sound Architecture) kernel driver or a proprietary path. Latency
        classes such as low-latency, deep-buffer, and MMAP/AAudio are negotiated through
        stream flags at open time.
      </p>

      <CodeBlock
        title="Audio HAL output stream write path (C pseudo-implementation)"
        language="c"
        showLineNumbers={true}
        code={`// AudioFlinger calls out->write() to push a buffer of PCM frames
static ssize_t out_write(struct audio_stream_out* stream,
                         const void* buffer, size_t bytes) {
    struct stream_out* out = (struct stream_out*)stream;

    // Ensure the underlying ALSA PCM handle is open
    if (out->pcm == NULL) {
        out->pcm = pcm_open(out->card, out->device,
                            PCM_OUT, &out->config);
    }

    // Write frames to the kernel driver; blocks until buffer space frees
    int ret = pcm_write(out->pcm, buffer, bytes);
    if (ret != 0) return -EIO;

    return bytes; // number of bytes consumed
}`}
      />

      <h2>Sensors HAL</h2>
      <p>
        The Sensors HAL implements <code>ISensors</code> and is loaded by
        <code>SensorService</code>. It enumerates the sensors present on the device
        (accelerometer, gyroscope, magnetometer, proximity, and fused virtual sensors) and
        streams sensor events. Physical sensors are exposed by the kernel through the
        Industrial I/O (IIO) subsystem or an input device node; the HAL polls or reads these
        and packs samples into <code>sensors_event_t</code> structures. Modern devices route
        sensors through a low-power sensor hub, and the HAL supports batching, where events
        are accumulated in a hardware FIFO and delivered in groups to let the application
        processor stay asleep.
      </p>

      <CodeBlock
        title="Sensors HAL event delivery (C pseudo-implementation)"
        language="c"
        showLineNumbers={true}
        code={`// SensorService calls poll() to drain queued sensor samples
static int sensors_poll(struct sensors_poll_device_t* dev,
                        sensors_event_t* data, int count) {
    int n = 0;
    while (n < count) {
        struct iio_sample raw;
        if (read_iio_fifo(&raw) < 0) break; // no more queued samples

        data[n].sensor    = raw.handle;
        data[n].type      = SENSOR_TYPE_ACCELEROMETER;
        data[n].timestamp = raw.hw_timestamp_ns; // hub monotonic clock
        data[n].acceleration.x = raw.x * SCALE;
        data[n].acceleration.y = raw.y * SCALE;
        data[n].acceleration.z = raw.z * SCALE;
        n++;
    }
    return n; // number of events written
}`}
      />

      <h2>Vendor Interfaces (VINTF)</h2>
      <p>
        The Vendor Interface is the boundary between the AOSP framework and the
        vendor-specific implementation. It is defined by:
      </p>
      <ul>
        <li>
          <strong>HAL interfaces</strong> — the stable HIDL/AIDL definitions the framework
          calls.
        </li>
        <li>
          <strong>VNDK (Vendor Native Development Kit)</strong> — a curated set of native
          libraries the vendor may link against, keeping vendor code from depending on
          framework-internal libraries.
        </li>
        <li>
          <strong>SELinux policy</strong> — separated into <code>system</code> and
          <code>vendor</code> policy so each partition ships its own labeling rules.
        </li>
        <li>
          <strong>Manifest and compatibility matrix</strong> — XML documents describing
          provided and required interface versions.
        </li>
      </ul>

      <CodeBlock
        title="Stable AIDL HAL interface definition"
        language="java"
        showLineNumbers={true}
        code={`// hardware/interfaces/vibrator/aidl/android/hardware/vibrator/IVibrator.aidl
package android.hardware.vibrator;

@VintfStability
interface IVibrator {
    int getCapabilities();
    void off();
    void on(in int timeoutMs, in IVibratorCallback callback);
    int perform(in int effect, in byte strength,
                in IVibratorCallback callback);
}`}
      />

      <Callout type="warning" title="VNDK and library isolation">
        Vendor processes must not <code>dlopen()</code> framework-only libraries. The
        linker namespace configuration in <code>/system/etc/ld.config.txt</code> enforces
        this by giving vendor processes access only to VNDK and vendor libraries. Violating
        the boundary causes the loader to fail resolving symbols at process start.
      </Callout>

      <QuizCard
        question="Why did Project Treble move HALs into separate processes using HIDL/AIDL?"
        options={[
          'To reduce APK size for applications',
          'To decouple vendor implementations from the framework so system updates do not require rebuilding vendor code',
          'To eliminate the Linux kernel from the stack',
          'To allow apps to call hardware drivers directly'
        ]}
        correctIndex={1}
        explanation="Treble established a stable Vendor Interface. Binderized HALs run in vendor processes, so the framework and system partition can be updated without recompiling proprietary vendor implementations."
      />

      <QuizCard
        question="In Camera HAL3, what is the relationship between capture requests and capture results?"
        options={[
          'One request produces many results over time',
          'Results are produced independently of requests',
          'Each capture request maps to exactly one capture result with a matching frame number',
          'Requests are optional and only used for video'
        ]}
        correctIndex={2}
        explanation="Camera HAL3 is request-driven: the framework submits one capture_request and the HAL returns one capture_result with the same frame_number, enabling per-frame control."
      />

      <ExerciseCard
        title="Trace a sensor read from app to hardware"
        difficulty="Intermediate"
        description="Describe the full path a single accelerometer sample takes from the physical sensor to an Android app's SensorEventListener. Name each layer (kernel subsystem, HAL interface, framework service, and framework API) and the data structure used at the HAL boundary."
        solution="Hardware sensor -> kernel IIO subsystem (or sensor hub) exposes samples via a device node -> Sensors HAL reads the FIFO and packs samples into sensors_event_t structs (poll/callback) -> SensorService receives events over the ISensors interface, applies calibration and rate limiting -> delivers via SensorManager to the app's SensorEventListener.onSensorChanged(SensorEvent). The HAL boundary data structure is sensors_event_t."
      />

      <h2>Summary</h2>
      <p>
        The HAL provides stable, versioned interfaces that let the Android framework use
        device hardware without knowing driver-specific details. Camera, audio, and sensors
        each define request/stream/event models tailored to their domain. Project Treble
        and the Vendor Interface formalized the boundary so that framework and vendor code
        evolve independently while remaining verifiably compatible.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/binder-ipc" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Binder IPC
        </Link>
        <Link to="/part2/native-libraries" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Native Libraries →
        </Link>
      </div>
    </div>
  )
}
