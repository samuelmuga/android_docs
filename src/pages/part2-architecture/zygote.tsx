import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ZygoteandSystemServerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Zygote and System Server</h1>

      <h2>Definition</h2>
      <p>
        The Zygote process is the parent of every application and many system processes on
        Android. It is a special Linux process started by the <code>init</code> daemon at boot.
        The Zygote loads the core Java classes into the Android Runtime (ART), preloads
        resources and commonly used native libraries, and then waits for requests to
        <code>fork()</code> new processes. When the system needs a new app process or the
        system_server process, it asks Zygote to fork. The child inherits the pre-initialized
        runtime via copy-on-write memory, avoiding the cost of re-loading classes and libraries
        on every launch.
      </p>

      <h2>Position in the Boot Sequence</h2>
      <Diagram
        title="Boot Sequence: init to Zygote to system_server"
        chart={`sequenceDiagram
    participant I as init
    participant Z as Zygote
    participant S as system_server
    participant A as App Process
    I->>Z: start via init.rc / zygote64
    Z->>Z: preload classes, resources, native libs
    Z->>Z: open socket /dev/socket/zygote
    S->>Z: request via Zygote socket
    Z->>Z: fork()
    Z-->>S: child runs system_server
    S->>S: start ActivityManagerService, etc.
    A->>Z: request via Zygote socket
    Z->>Z: fork()
    Z-->>A: child runs app main()`}
      />

      <h2>Zygote Process Initialization</h2>
      <p>
        The Zygote executable is a native C++ binary (or a shell script that invokes one). It
        calls into <code>libandroid_runtime.so</code> to create the ART VM, then executes
        <code>com.android.internal.os.ZygoteInit</code>. Inside <code>ZygoteInit.main()</code>,
        the runtime:
      </p>
      <ol>
        <li>Registers the <code>Zygote</code> class and its socket-accepting native peer.</li>
        <li>Preloads framework classes via the boot classpath.</li>
        <li>Preloads resources (<code>android.R</code> drawables, colors, and strings).</li>
        <li>Preloads commonly used native libraries (e.g., <code>libandroid_runtime.so</code>,
          <code>libwebviewchromium.so</code>, <code>libc.so</code>).</li>
        <li>Opens the abstract local socket <code>zygote</code> and enters an accept loop.</li>
      </ol>

      <CodeBlock
        title="ZygoteInit.java - simplified fork path"
        language="java"
        showLineNumbers={true}
        code={`// Frameworks/base/core/java/com/android/internal/os/ZygoteInit.java
public static void main(String[] argv) {
    // 1. Start the runtime (creates ART VM)
    Runtime.initNativePeer();

    // 2. Preload classes, resources, and shared native libraries
    preloadClasses();      // android.app.*, android.view.*, etc.
    preloadResources();    // themes, drawables, layouts
    preloadNativeLibraries();

    // 3. Open the zygote socket and begin accepting run requests
    registerServerSocket();
    EventLoop.runSelectLoop();
}

// The accept loop receives run requests and calls forkAndSpecialize
static void runZygoteServer() {
    while (true) {
        ZygoteConnection conn = serverSocket.accept();
        Runnable request = conn.readCommand();
        // Delegates to Zygote.forkAndSpecializeCommon()
        int pid = Zygote.forkAndSpecializeCommon(...);
        if (pid == 0) {
            // Child: run the application or system_server
            conn.runOnce();
        }
        // Parent: close client socket and continue accepting
    }
}`}
      />

      <Callout type="important" title="Copy-on-write and shared memory">
        Because Zygote forks with <code>fork()</code> rather than starting a fresh VM, the child
        inherits the entire pre-initialized heap. The Linux kernel's copy-on-write (COW) pages
        mean that no memory is duplicated until either the parent or child modifies a page.
        This is why Zygote fork is fast and why per-process memory overhead is low compared to
        starting a new VM.
      </Callout>

      <h2>The Fork and Specialize Path</h2>
      <p>
        When Zygote receives a request, it performs a <code>fork()</code> followed immediately
        by a series of <strong>specialization</strong> steps in the child before it runs the
        application code. Specialization detaches the child from Zygote's runtime state so it
        can become an independent process with the correct UID, GID, capabilities, mount
        namespace, and environment.
      </p>
      <ul>
        <li>
          <code>setrlimit()</code> — sets process limits (file descriptors, address space).
        </li>
        <li>
          <code>setuid()</code> / <code>setgid()</code> — changes to the app's UID/GID.
        </li>
        <li>
          <code>setgroups()</code> — sets supplementary groups.
        </li>
        <li>
          <code>setresgid()</code> / <code>setresuid()</code> — sets real, effective, and
          saved IDs.
        </li>
        <li>
          <code>umask()</code> / <code>clearenv()</code> — sanitizes the environment.
        </li>
        <li>
          <code>set_sched_policy()</code> — assigns the process to a scheduling policy
          (top-app, background, etc.).
        </li>
        <li>
          <code>mount namespace</code> — mounts <code>/data</code> and <code>/obb</code> into
          the new mount namespace.
        </li>
      </ul>

      <Diagram
        title="Zygote forkAndSpecialize Steps"
        chart={`graph TD
    R[Request via Zygote Socket] --> F[Zygote.forkAndSpecializeCommon]
    F --> F1[Create child process]
    F1 --> P{pid == 0 ?}
    P -- Yes (child) --> S[Specialize child]
    S --> S1[setresuid / setresgid]
    S --> S2[setgroups supplementary]
    S --> S3[setrlimit]
    S --> S4[set_sched_policy]
    S --> S5[Mount namespace for /data /obb]
    S5 --> X[Close zygote sockets]
    X --> E[Run app entry point]
    P -- No (parent) --> A[Close client, return to accept loop]

    style F1 fill:#10b981
    style S fill:#f59e0b
    style E fill:#3b82f6`}
      />

      <CodeBlock
        title="Zygote connection and specialization in C++"
        language="cpp"
        showLineNumbers={true}
        code={`// Zygote receives a command and calls the specialize fork path.
// frameworks/base/core/jni/com_android_internal_os_Zygote.cpp

static void zygoteSpecializeCommon(JNIEnv* env, uid_t uid, gid_t gid,
                                  jintArray* gids, jint debug_flags,
                                  jintArray* rlimits, jboolean is_system_server,
                                  jstring nice_name) {
    if (is_system_server) {
        // system_server gets a different set of capabilities and limits
        setgroups(gids->length, gids->data);
        setgid(gid);
        setuid(uid);
        // ... mount namespace, SELinux context, etc.
    }

    // Close the Zygote socket fd before running user code
    close_socket();

    // Set the nice name for debugging
    if (nice_name) {
        set_process_name(env, nice_name);
    }

    // Run the entry point (ActivityThread.main or system_server)
    if (is_system_server) {
        runtime->start("com.android.server.SystemServer", "system_server");
    } else {
        runtime->start("android.app.ActivityThread", "activity_thread");
    }
}`}
      />

      <h2>System Server</h2>
      <p>
        The first process Zygote forks after the runtime itself is the
        <code>system_server</code>. This process hosts the core framework services that provide
        the actual behavior behind the framework APIs. <code>ActivityManagerService</code>,
        <code>PackageManagerService</code>, <code>WindowManagerService</code>,
        <code>PowerManagerService</code>, and dozens more are all instantiated here. They
        register themselves with <code>ServiceManager</code>, which maintains a map of service
        names to Binder tokens. Client processes look up services through ServiceManager and
        communicate with them over Binder IPC.
      </p>

      <h2>Preloading</h2>
      <p>
        Zygote preloading is a trade-off: loading more classes and resources into Zygote makes
        every app startup faster because those pages are shared via COW, but it increases the
        resident memory of the Zygote process itself and may waste memory on classes or
        resources that few apps use. Android measures preloading coverage and tunes the preload
        list to target code and resources actually used by most apps.
      </p>

      <Callout type="warning" title="Zygote preloading and memory bloat">
        Every class and resource preloaded into Zygote is pinned in memory for the lifetime of
        the Zygote process. Because Zygote never exits, excessive preloading permanently inflates
        the baseline memory footprint of every app on the device.
      </Callout>

      <QuizCard
        question="Why does Android fork app processes from Zygote instead of spawning a fresh runtime?"
        options={[
          'To encrypt all app bytecode',
          'To share preloaded framework classes and resources via copy-on-write, reducing memory and startup time',
          'To eliminate the need for garbage collection',
          'To allow apps to bypass the permission system'
        ]}
        correctIndex={1}
        explanation="Forking from Zygote lets the child inherit an already-initialized ART VM with preloaded classes, resources, and native libraries, all shared via COW pages until modified."
      />

      <QuizCard
        question="What is the correct order of operations when Zygote forks an app process?"
        options={[
          'Fork -> setuid -> setgid -> close socket -> run app entry point',
          'Run app -> fork -> setuid -> close socket',
          'setuid -> fork -> close socket -> run app',
          'Fork -> run app -> setuid -> setgid'
        ]}
        correctIndex={0}
        explanation="Zygote forks, then the child specializes by setting its UID/GID/groups/limits, closes the Zygote socket, and finally executes the app's main entry point."
      />

      <ExerciseCard
        title="Trace system_server startup"
        difficulty="Advanced"
        description="Describe how system_server is created and what it does before the device is ready. Identify the Zygote fork, the specialization differences between system_server and an app process, and the first services started."
        solution="Zygote forks system_server as the first child after its own initialization. The child process is specialized differently from an app: it receives the system_server UID (system or root-level), sets up mount namespaces, SELinux context, and other privileged configurations. The entry point is com.android.server.SystemServer. Inside SystemServer.main(), the process initializes the Looper and then starts core services in dependency order: ActivityManagerService, PackageManagerService, WindowManagerService, PowerManagerService, etc. Once critical services are up, SystemServer reports that the system is boot completed."
      />

      <h2>Summary</h2>
      <p>
        The Zygote process is the parent of all app and system_server processes. It initializes
        the ART runtime, preloads classes and resources, and listens on a socket for fork
        requests. When asked, it forks and specializes the child with the correct UID, GID,
        capabilities, and mount namespace before running the app or system_server entry point.
        This architecture makes app startup fast and memory-efficient through copy-on-write
        sharing of the pre-initialized runtime.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/application" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Application Layer
        </Link>
        <Link to="/part2/linux-kernel" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Linux Kernel →
        </Link>
      </div>
    </div>
  )
}
