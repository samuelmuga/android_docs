import { Link } from 'react-router-dom'
import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'

export default function FrameworkLayerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Framework Layer</h1>

      <h2>Definition</h2>
      <p>
        The framework layer is the set of Java/Kotlin APIs that applications call to build user
        interfaces, access data, and use device capabilities. It has two distinct parts that
        are frequently confused. The first is <strong>android.jar</strong>, the compile-time
        SDK an app builds against. The second is the collection of <strong>framework system
        services</strong> that run inside the <code>system_server</code> process and provide the
        actual implementations at runtime. App code links against stub APIs at compile time and
        reaches the real implementations at runtime through Binder IPC.
      </p>

      <h2>android.jar: The Compile-Time SDK</h2>
      <p>
        <code>android.jar</code> is a JAR shipped in each platform level of the SDK (for
        example <code>platforms/android-34/android.jar</code>). It contains the public API
        surface as compiled classes, but the method bodies are <strong>stubs</strong> — they
        typically throw <code>RuntimeException("Stub!")</code>. The compiler needs only the
        signatures to type-check and produce bytecode; the real implementations live on the
        device. This is why an app compiles against <code>android.jar</code> but never bundles
        it: the platform provides the running code.
      </p>

      <Diagram
        title="Compile-Time Stubs vs Runtime Implementation"
        chart={`graph LR
    subgraph BuildMachine[Build Machine]
      SRC[App source] --> C[compiler]
      JAR[android.jar stubs] --> C
      C --> APK[APK bytecode]
    end
    subgraph Device[Device]
      APK --> RT[App process]
      RT -- Binder --> SS[system_server real services]
    end

    style JAR fill:#8b5cf6
    style SS fill:#10b981`}
      />

      <Callout type="note" title="Why the stubs throw at runtime">
        The stub method bodies in android.jar are never meant to run; they exist only so the
        compiler has signatures. If you ever see 'Stub!' at runtime, it means the framework
        stub JAR ended up on the runtime classpath instead of the real platform classes.
      </Callout>

      <h2>The Public SDK, System APIs, and Hidden APIs</h2>
      <p>
        The framework exposes several tiers of API:
      </p>
      <ul>
        <li>
          <strong>Public SDK API</strong> — marked stable, present in <code>android.jar</code>,
          and available to all apps. Guaranteed across releases.
        </li>
        <li>
          <strong>System API</strong> (<code>@SystemApi</code>) — additional APIs available
          only to privileged, platform-signed, or system apps, shipped in a separate system
          stub JAR.
        </li>
        <li>
          <strong>Hidden / non-SDK API</strong> — internal framework classes and methods not
          in any stub. Since Android 9, these are restricted at runtime by greylists/blocklists
          that block or warn on reflective access.
        </li>
      </ul>

      <CodeBlock
        title="How an annotation determines API visibility"
        language="java"
        showLineNumbers={true}
        code={`// A public API: appears in android.jar, usable by all apps
public final class Vibrator {
    public void vibrate(VibrationEffect effect) { /* ... */ }
}

// A System API: available only to privileged/system apps
public final class DevicePolicyManager {
    @android.annotation.SystemApi
    public void setSystemSetting(ComponentName admin,
                                 String setting, String value) { /* ... */ }
}

// A hidden API: no stub generated; runtime restricts reflective access
public class ActivityManager {
    @android.annotation.hide  // conceptual: marked @hide in source
    public void forceStopPackage(String packageName) { /* ... */ }
}`}
      />

      <h2>Framework System Services</h2>
      <p>
        The real implementations behind framework APIs are <strong>system services</strong>
        that run in the <code>system_server</code> process, started by Zygote at boot. Examples
        include <code>ActivityManagerService</code> (process and task management),
        <code>PackageManagerService</code> (app installation and querying),
        <code>WindowManagerService</code> (window layout and z-order),
        <code>PowerManagerService</code>, and dozens more. Each registers itself with the
        <code>ServiceManager</code> so client code can look it up.
      </p>

      <Diagram
        title="App Calling a Manager That Proxies to a System Service"
        chart={`sequenceDiagram
    participant App as App process
    participant Mgr as PackageManager (client stub)
    participant SM as ServiceManager
    participant PMS as PackageManagerService (system_server)
    App->>Mgr: getInstalledPackages()
    Mgr->>SM: lookup "package"
    SM-->>Mgr: IBinder proxy
    Mgr->>PMS: Binder transaction
    PMS-->>Mgr: List<PackageInfo>
    Mgr-->>App: return result`}
      />

      <h2>Manager Classes as Thin Clients</h2>
      <p>
        App-facing classes such as <code>ActivityManager</code>, <code>PackageManager</code>,
        and <code>WindowManager</code> are thin client wrappers. They hold a Binder proxy to the
        corresponding system service and forward method calls across process boundaries. You
        obtain them from a <code>Context</code>, which resolves the correct service handle for
        the process. The manager marshals arguments into a Binder transaction, the service
        executes in <code>system_server</code>, and the result is marshaled back.
      </p>

      <CodeBlock
        title="Obtaining managers and calling services through Context"
        kotlin={`// getSystemService returns the client-side manager; its calls cross Binder.
val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
val memInfo = ActivityManager.MemoryInfo()
am.getMemoryInfo(memInfo)              // Binder call into ActivityManagerService

val pm = context.packageManager
val packages = pm.getInstalledPackages(0) // Binder call into PackageManagerService`}
        java={`// getSystemService returns the client-side manager; its calls cross Binder.
ActivityManager am =
    (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
ActivityManager.MemoryInfo memInfo = new ActivityManager.MemoryInfo();
am.getMemoryInfo(memInfo);             // Binder call into ActivityManagerService

PackageManager pm = context.getPackageManager();
List<PackageInfo> packages = pm.getInstalledPackages(0); // Binder into PackageManagerService`}
      />

      <h2>Permissions and API Enforcement</h2>
      <p>
        System services enforce permissions on the service side, not the client side. When a
        client calls a protected API, the service uses <code>Binder.getCallingUid()</code> and
        <code>getCallingPid()</code> to identify the caller, then checks whether the caller was
        granted the required permission. Because the check happens in
        <code>system_server</code>, a malicious client cannot bypass it by tampering with its
        own process.
      </p>

      <CodeBlock
        title="Server-side permission enforcement inside a system service"
        language="java"
        showLineNumbers={true}
        code={`// Simplified pattern used inside framework system services
public void setDeviceProvisioned(boolean provisioned) {
    // Identify the real caller via the Binder driver, not client-supplied data
    enforceCallingPermission(
        android.Manifest.permission.WRITE_SECURE_SETTINGS,
        "setDeviceProvisioned");

    long token = Binder.clearCallingIdentity();
    try {
        // perform the privileged operation as the system
        writeProvisionedFlag(provisioned);
    } finally {
        Binder.restoreCallingIdentity(token);
    }
}`}
      />

      <Callout type="warning" title="Do not rely on hidden APIs">
        Non-SDK (hidden) APIs are not part of the public contract and may be restricted or
        removed in any release. Since Android 9, reflective access to blocklisted members
        fails at runtime. Apps that depend on hidden APIs break on OS updates and are rejected
        by policy on Google Play.
      </Callout>

      <QuizCard
        question="Why does an app compile against android.jar but never ship it in the APK?"
        options={[
          'android.jar is too large to bundle',
          'android.jar contains only API stubs used for compilation; the real implementations run on the device',
          'The APK format forbids JAR files',
          'android.jar is encrypted per device'
        ]}
        correctIndex={1}
        explanation="android.jar provides signatures (stubs) for compilation. The actual framework code lives on the device and is reached at runtime through the platform classes and Binder services."
      />

      <QuizCard
        question="Where are framework permission checks enforced for a protected system API?"
        options={[
          'In the app process before the call',
          'In the compiler at build time',
          'In the system service using the caller UID/PID from the Binder driver',
          'In the APK signature only'
        ]}
        correctIndex={2}
        explanation="System services run in system_server and check the caller's identity (getCallingUid/getCallingPid) server-side, so a client cannot bypass the check by modifying its own process."
      />

      <ExerciseCard
        title="Trace getInstalledPackages end to end"
        difficulty="Intermediate"
        description="Explain what happens from the moment app code calls context.getPackageManager().getInstalledPackages(0) until it receives the list. Identify the compile-time artifact, the client manager, the IPC mechanism, and the process where the work actually runs."
        solution="At compile time the call type-checks against the PackageManager stub in android.jar. At runtime, getPackageManager() returns a client manager holding a Binder proxy obtained via ServiceManager lookup of the 'package' service. Calling getInstalledPackages marshals the arguments into a Binder transaction sent through /dev/binder to PackageManagerService running in system_server, which enumerates installed packages, applies permission/visibility filtering based on the caller UID, marshals a List<PackageInfo> back across Binder, and the client manager returns it to the app."
      />

      <h2>Summary</h2>
      <p>
        The framework layer separates the compile-time SDK (<code>android.jar</code> stubs)
        from the runtime implementation (system services in <code>system_server</code>). Public
        SDK, System, and hidden API tiers control who may call what. App-facing manager classes
        are thin Binder clients; the real work and permission enforcement happen server-side in
        the system services registered with the ServiceManager.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/runtime" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Android Runtime
        </Link>
        <Link to="/part2/application" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Application Layer →
        </Link>
      </div>
    </div>
  )
}
