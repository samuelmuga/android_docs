import { Link } from 'react-router-dom'
import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'

export default function NativeLibrariesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Native Libraries</h1>

      <h2>Definition</h2>
      <p>
        Native libraries are the C and C++ shared objects (<code>.so</code> files) that
        implement the low-level functionality the Android framework and applications depend
        on. They sit above the Hardware Abstraction Layer and the kernel, and below the
        managed (Java/Kotlin) framework. Many framework APIs are thin managed wrappers that
        ultimately call into these native libraries through the Java Native Interface (JNI).
        The libraries are stored in <code>/system/lib</code>, <code>/system/lib64</code>,
        <code>/apex/*/lib*</code>, and vendor partitions, and are loaded on demand by the
        dynamic linker.
      </p>

      <h2>Position in the Stack</h2>
      <Diagram
        title="Native Libraries Between Framework and Kernel"
        chart={`graph TD
    A[Managed Framework<br/>android.jar APIs] --> B[JNI Layer<br/>libandroid_runtime.so]
    B --> C[Native Libraries<br/>libc, libm, liblog, OpenGL ES, Vulkan, SQLite]
    C --> D[HAL / Kernel Syscalls]

    style A fill:#3b82f6
    style B fill:#8b5cf6
    style C fill:#f59e0b
    style D fill:#10b981`}
      />

      <h2>Bionic: libc and libm</h2>
      <p>
        Android does not use glibc. It ships <strong>Bionic</strong>, a BSD-derived C
        library optimized for small size, fast startup, and per-process forking from Zygote.
        <code>libc.so</code> provides the standard C library functions, the POSIX threading
        implementation (pthreads is built directly into libc rather than a separate
        <code>libpthread</code>), memory allocation (jemalloc historically, Scudo on modern
        releases), and the wrappers around Linux system calls. <code>libm.so</code> provides
        the math library (<code>sin</code>, <code>cos</code>, <code>pow</code>, IEEE-754
        floating-point helpers).
      </p>
      <p>
        Bionic also contains the dynamic linker (<code>linker</code> /
        <code>linker64</code>), which resolves shared library dependencies, applies
        relocations, and enforces linker namespaces that isolate app, system, and vendor
        libraries from each other.
      </p>

      <CodeBlock
        title="Calling Bionic libc directly from native code"
        language="c"
        showLineNumbers={true}
        code={`#include <unistd.h>
#include <fcntl.h>
#include <string.h>

// A minimal native routine that uses Bionic libc syscall wrappers
void write_marker() {
    // open(), write(), close() are thin wrappers over Linux syscalls
    int fd = open("/data/local/tmp/marker", O_WRONLY | O_CREAT, 0600);
    if (fd < 0) return;
    const char* msg = "native write via bionic libc\\n";
    write(fd, msg, strlen(msg));
    close(fd);
}`}
      />

      <h2>liblog</h2>
      <p>
        <code>liblog.so</code> is the native logging library. All logging on Android,
        including <code>android.util.Log</code> from the managed framework, ultimately calls
        into liblog, which writes structured records into the kernel logger driver or the
        userspace <code>logd</code> daemon. Log records carry a priority, a tag, a buffer ID
        (main, system, radio, events, crash), and the process/thread IDs.
      </p>

      <CodeBlock
        title="Emitting a log record from native code via liblog"
        language="c"
        showLineNumbers={true}
        code={`#include <android/log.h>

#define LOG_TAG "NativeSample"

void log_examples(int value) {
    __android_log_print(ANDROID_LOG_INFO,  LOG_TAG,
                        "computed value = %d", value);
    __android_log_print(ANDROID_LOG_ERROR, LOG_TAG,
                        "unexpected state: %d", value);
}`}
      />

      <h2>libandroid_runtime</h2>
      <p>
        <code>libandroid_runtime.so</code> is the bridge between the managed framework and
        the native world. It registers the JNI methods that back thousands of framework
        classes (Graphics, Parcel, Binder, Bitmap, and more), and it starts the Android
        Runtime (ART) inside each process. When Zygote initializes, it calls
        <code>AndroidRuntime::start()</code> in this library, which creates the ART VM,
        registers native methods, and invokes the main entry point (
        <code>ZygoteInit.main</code>). Almost every framework feature that touches native
        code routes through JNI methods registered by libandroid_runtime.
      </p>

      <Diagram
        title="JNI Bridge Through libandroid_runtime"
        chart={`sequenceDiagram
    participant App as Managed Framework (Java)
    participant JNI as libandroid_runtime.so
    participant Native as Native Library (e.g. libgui)
    App->>JNI: call native method (declared 'native')
    JNI->>Native: invoke registered C++ function
    Native->>Native: perform work (IPC, GPU, I/O)
    Native-->>JNI: return native result
    JNI-->>App: marshal result to Java object`}
      />

      <h2>OpenGL ES and Vulkan</h2>
      <p>
        Android's graphics stack exposes two native GPU APIs. <strong>OpenGL ES</strong>
        (<code>libGLESv1_CM.so</code>, <code>libGLESv2.so</code>, <code>libGLESv3</code> via
        the v2 library, and <code>libEGL.so</code>) is the legacy immediate-mode-derived API;
        EGL manages the connection between the GL context and the windowing system.
        <strong>Vulkan</strong> (<code>libvulkan.so</code>) is the modern low-overhead,
        explicit API that gives the application direct control over command buffers,
        synchronization, and memory. Both sit on top of the vendor GPU driver loaded through
        the graphics HAL. The framework's hardware-accelerated UI renderer (HWUI) uses OpenGL
        ES or Vulkan depending on device configuration.
      </p>

      <CodeBlock
        title="Initializing an EGL context for OpenGL ES rendering"
        language="c"
        showLineNumbers={true}
        code={`#include <EGL/egl.h>
#include <GLES3/gl3.h>

EGLContext init_gles(EGLNativeWindowType window) {
    EGLDisplay dpy = eglGetDisplay(EGL_DEFAULT_DISPLAY);
    eglInitialize(dpy, NULL, NULL);

    const EGLint attribs[] = {
        EGL_RENDERABLE_TYPE, EGL_OPENGL_ES3_BIT,
        EGL_SURFACE_TYPE,    EGL_WINDOW_BIT,
        EGL_BLUE_SIZE, 8, EGL_GREEN_SIZE, 8, EGL_RED_SIZE, 8,
        EGL_NONE
    };
    EGLConfig config; EGLint num;
    eglChooseConfig(dpy, attribs, &config, 1, &num);

    EGLSurface surface = eglCreateWindowSurface(dpy, config, window, NULL);
    const EGLint ctxAttribs[] = { EGL_CONTEXT_CLIENT_VERSION, 3, EGL_NONE };
    EGLContext ctx = eglCreateContext(dpy, config, EGL_NO_CONTEXT, ctxAttribs);

    eglMakeCurrent(dpy, surface, surface, ctx);
    return ctx;
}`}
      />

      <Callout type="note" title="Choosing OpenGL ES or Vulkan">
        OpenGL ES manages state and synchronization implicitly, which is simpler but limits
        multithreaded submission. Vulkan requires the application to build command buffers
        and manage synchronization explicitly, reducing driver overhead and enabling better
        CPU parallelism. New high-performance renderers and game engines generally target
        Vulkan; older or simpler apps use OpenGL ES.
      </Callout>

      <h2>SQLite</h2>
      <p>
        <code>libsqlite.so</code> is the embedded relational database engine included in the
        platform. The managed <code>android.database.sqlite</code> package (
        <code>SQLiteDatabase</code>, <code>SQLiteStatement</code>) and the Room persistence
        library are thin layers over this native library through JNI. SQLite stores each
        database as a single file, typically under an app's private
        <code>/data/data/&lt;package&gt;/databases</code> directory, and implements
        transactions with a write-ahead log (WAL) or rollback journal.
      </p>

      <CodeBlock
        title="Framework SQLite API backed by libsqlite.so"
        kotlin={`val db = SQLiteDatabase.openOrCreateDatabase(dbFile, null)
db.execSQL("CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, body TEXT)")

db.beginTransaction()
try {
    val stmt = db.compileStatement("INSERT INTO notes(body) VALUES(?)")
    stmt.bindString(1, "written through JNI to native libsqlite")
    stmt.executeInsert()
    db.setTransactionSuccessful()
} finally {
    db.endTransaction()
}`}
        java={`SQLiteDatabase db = SQLiteDatabase.openOrCreateDatabase(dbFile, null);
db.execSQL("CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, body TEXT)");

db.beginTransaction();
try {
    SQLiteStatement stmt = db.compileStatement("INSERT INTO notes(body) VALUES(?)");
    stmt.bindString(1, "written through JNI to native libsqlite");
    stmt.executeInsert();
    db.setTransactionSuccessful();
} finally {
    db.endTransaction();
}`}
      />

      <h2>WebKit</h2>
      <p>
        Early Android versions embedded the WebKit engine directly. Modern Android replaces
        it with the Chromium-based WebView, delivered as an updatable APEX/APK module (the
        "Android System WebView"). The managed <code>android.webkit.WebView</code> class is a
        view that hosts the Chromium rendering engine natively, running layout, JavaScript
        (V8), and compositing in a separate sandboxed renderer process. Because it is a
        module, the engine is updated through the Play Store independently of the OS.
      </p>

      <CodeBlock
        title="Hosting the native rendering engine with WebView"
        kotlin={`val webView = WebView(context).apply {
    settings.javaScriptEnabled = true          // enables the V8 engine
    settings.domStorageEnabled = true
    webViewClient = WebViewClient()            // keep navigation in-process
}
webView.loadUrl("https://developer.android.com")`}
        java={`WebView webView = new WebView(context);
webView.getSettings().setJavaScriptEnabled(true);   // enables the V8 engine
webView.getSettings().setDomStorageEnabled(true);
webView.setWebViewClient(new WebViewClient());       // keep navigation in-process
webView.loadUrl("https://developer.android.com");`}
      />

      <Callout type="warning" title="Native libraries and app ABIs">
        Apps that bundle their own native libraries (via the NDK) must ship a
        <code>.so</code> for each supported ABI (<code>arm64-v8a</code>,
        <code>armeabi-v7a</code>, <code>x86_64</code>). At install time the package manager
        selects the matching ABI. Loading a library for the wrong ABI throws
        <code>UnsatisfiedLinkError</code>.
      </Callout>

      <QuizCard
        question="Which C library does Android use instead of glibc?"
        options={[
          'musl',
          'Bionic',
          'uClibc',
          'newlib'
        ]}
        correctIndex={1}
        explanation="Android ships Bionic, a BSD-derived libc optimized for small size and fast startup, which also integrates pthreads and the dynamic linker."
      />

      <QuizCard
        question="What is the primary role of libandroid_runtime.so?"
        options={[
          'It renders the status bar',
          'It stores app databases',
          'It bridges managed framework classes to native code via JNI and starts the ART VM',
          'It compresses APK files'
        ]}
        correctIndex={2}
        explanation="libandroid_runtime.so registers JNI methods backing framework classes and starts ART in each process (AndroidRuntime::start)."
      />

      <ExerciseCard
        title="Map framework APIs to native libraries"
        difficulty="Beginner"
        description="For each of the following framework APIs, name the native library that ultimately implements it: (1) android.util.Log, (2) SQLiteDatabase, (3) Canvas/GPU rendering, (4) low-overhead explicit graphics."
        solution="(1) android.util.Log -> liblog.so; (2) SQLiteDatabase -> libsqlite.so; (3) Canvas/GPU rendering via HWUI -> OpenGL ES (libGLESv2.so/libEGL.so) or Vulkan; (4) low-overhead explicit graphics -> libvulkan.so."
      />

      <h2>Summary</h2>
      <p>
        Android's native library layer provides the C/C++ foundation the rest of the platform
        stands on: Bionic (libc/libm) and the dynamic linker, liblog for logging,
        libandroid_runtime as the JNI bridge and VM launcher, OpenGL ES and Vulkan for
        graphics, SQLite for storage, and the Chromium engine for WebView. Managed framework
        APIs are frequently thin wrappers that call into these libraries through JNI.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/hal" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: HAL
        </Link>
        <Link to="/part2/art-dalvik" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: ART and Dalvik →
        </Link>
      </div>
    </div>
  )
}
