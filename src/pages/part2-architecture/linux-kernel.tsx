import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function LinuxKernelPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Linux Kernel</h1>

      <h2>Definition</h2>
      <p>
        The Linux kernel is the core of the Android operating system. It is a monolithic kernel
        based on the Linux 2.6+ tree (with later versions moving toward newer upstream kernels).
        The kernel manages hardware resources, provides low-level abstractions, enforces security
        policies, and schedules processes and threads. Everything in Android—from the Binder driver
        to the filesystem—runs on top of the kernel.
      </p>

      <h2>Purpose</h2>
      <p>
        Android would not function without the kernel. It manages the CPU scheduler, memory
        allocator, block device drivers, network stack, power management, and the security
        framework. Every application runs as a Linux process, and the kernel is responsible for
        isolating these processes, mediating access to hardware, and reclaiming resources when the
        system is under memory pressure.
      </p>

      <Diagram
        title="Android Software Stack"
        chart={`lowchart TD
    APP[Application Layer<br/>Kotlin / Java] --> ART[ART / Dalvik]
    ART --> FW[Android Framework]
    FW --> KERNEL[Linux Kernel]

    subgraph Applications
        APP1[UI Apps]
        APP2[System Apps]
        APP3[Google Play Services]
    end

    subgraph Framework
        FW1[ActivityManagerService]
        FW2[PackageManagerService]
        FW3[WindowManagerService]
        FW4[Binder Driver]
    end

    subgraph Kernel
        K1[Process Scheduler CFS]
        K2[Memory Manager LMK]
        K3[Binder Kernel Driver]
        K4[SELinux]
        K5[Device Drivers]
    end

    APP --> APP1
    FW --> FW1
    KERNEL --> K1

    style APP fill:#8b5cf6
    style FW fill:#06b6d4
    style KERNEL fill:#f59e0b`}
      />

      <h2>Process Scheduling (CFS)</h2>
      <p>
        Android uses the Completely Fair Scheduler (CFS), the default Linux CPU scheduler since
        kernel 2.6.23. CFS assigns tasks a virtual runtime and selects the task with the smallest
        runtime for execution. The kernel tracks CPU usage with <code>nice</code> values and
        <code> cgroups</code>. Android additionally uses <code>cpusets</code> to restrict groups
        of threads to specific cores, and <code>schedtune</code> to bias task placement for power
        and performance goals.
      </p>

      <h2>Memory Management (LMK)</h2>
      <p>
        Android devices have limited RAM relative to typical desktop systems. The Low Memory
        Killer (LMK) monitors process priority levels and terminates background processes when
        available memory drops below configurable thresholds. Process priority is derived from the
        ActivityManagerService process state, but the kernel enforces the final kill decisions.
        <code>ashmem</code> (Android Shared Memory) provides a file-descriptor-based shared
        memory mechanism that the kernel can reclaim when memory is low.
      </p>

      <Diagram
        title="LMK Decision Flow"
        chart={`raph TD
    MEM[Free memory drops] --> THRESHOLD{Below threshold?}
    THRESHOLD -->|Yes| ADJ[Process adj values checked]
    THRESHOLD -->|No| WAIT[Continue monitoring]

    ADJ --> LOW_ADJ[adj 0-1: Foreground]
    LOW_ADJ --> SPARE_ADJ[adj 2-3: Visible / Service]
    SPARE_ADJ --> CACHED_ADJ[adj 4+: Background / Empty]

    CACHED_ADJ --> KILL[Send SIGKILL]

    style KILL fill:#ef4444
    style LOW_ADJ fill:#8b5cf6`}
      />

      <h2>Binder Driver Overview</h2>
      <p>
        The Binder driver lives in <code>drivers/staging/android/binder.c</code> in the Android
        kernel tree. It exposes the <code>/dev/binder</code> device to user space. The driver
        manages transaction queues, shared memory pools, reference counting, and thread pools.
        When a process opens <code>/dev/binder</code>, it registers a thread pool. Incoming
        transactions wake threads from that pool to deliver calls.
      </p>

      <h2>Security (SELinux)</h2>
      <p>
        Android relies on SELinux (Security-Enhanced Linux) to enforce mandatory access control.
        Every process and file is labeled with a security context, e.g.,
        <code>u:r:untrusted_app:s0:c152</code>. SELinux policies specify which subjects can
        access which objects. The policy denies all access by default; rules only permit what is
        explicitly required. This containment limits the damage from compromised apps and restricts
        system services from accessing hardware they do not need.
      </p>

      <h2>Kernel Modules</h2>
      <p>
        Android kernels can be built with loadable kernel modules (LKMs) but most production
        devices use a monolithic kernel with modules built in for performance and security.
        Vendor-specific hardware drivers (camera, radio, GPU) are often delivered as kernel modules
        or as part of a device tree overlay. The kernel and module ABI must be kept compatible
        across OTA updates.
      </p>

      <h2>Kotlin Example: Native Memory Statistics</h2>
      <CodeBlock
        title="Reading /proc/meminfo"
        language="kotlin"
        code={`/ Read /proc/meminfo via /proc pseudo-filesystem
fun parseMeminfo(): Map<String, Long> {
    val result = mutableMapOf<String, Long>()
    File("/proc/meminfo").forEachLine { line ->
        val parts = line.split(":", limit = 2)
        if (parts.size == 2) {
            val key = parts[0].trim()
            val value = parts[1].trim().split("s+".toRegex())[0].toLong()
            result[key] = value // Values are in kB
        }
    }
    return result
}

val info = parseMeminfo()
println("MemAvailable: \${info["MemAvailable"]} kB")
println("Active: \${info["Active"]} kB")
println("Inactive: \${info["Inactive"]} kB")`}
      />

      <h2>Java Equivalent</h2>
      <CodeBlock
        language="java"
        java={`ublic static Map<String, Long> parseMeminfo() throws IOException {
    Map<String, Long> result = new HashMap<>();
    BufferedReader br = new BufferedReader(new FileReader("/proc/meminfo"));
    String line;
    while ((line = br.readLine()) != null) {
        String[] parts = line.split(":", 2);
        if (parts.length == 2) {
            String key = parts[0].trim();
            long value = Long.parseLong(parts[1].trim().split("s+")[0]);
            result.put(key, value);
        }
    }
    br.close();
    return result;
}`}
      />

      <Callout type="note" title="Kernel Version and GKI">
        Starting with Android 10, Google introduced Generic Kernel Images (GKI). GKI separates
        the generic kernel from vendor modules, allowing system-on-a-chip vendors to provide
        proprietary modules without modifying the core kernel. This is important for security
        updates because the GKI image can be updated independently.
      </Callout>

      <QuizCard
        question="What mechanism does Android use to reclaim memory from background processes?"
        options={[
          'The Java garbage collector',
          'Low Memory Killer (LMK)',
          'The file system cache',
          'WorkManager'
        ]}
        correctIndex={1}
        explanation="The Low Memory Killer (LMK) is the kernel-level hook that terminates background processes when available memory falls below configured thresholds. While the Java GC reclaims heap memory within a process, LMK reclaims physical RAM by killing entire processes."
      />

      <ExerciseCard
        title="Process Priority Reader"
        description="Write a small native command (or use /proc/PID/oom_score_adj) to read the oom_adjustment of a foreground app versus a background app. Document how the values differ and explain what happens when memory is critically low."
        difficulty="Advanced"
        solution={`/ Kotlin example via /proc
fun getOomAdj(pid: Int): Int {
    return File("/proc/\$pid/oom_score_adj").readText().trim().toInt()
}

// Foreground app typically has oom_score_adj = 0
// Background app may have oom_score_adj = 900
// Cached empty process may have oom_score_adj = 1000`}
      />

      <h2>Summary</h2>
      <p>
        The Linux kernel is the foundation of the Android platform. It provides process isolation
        through Linux UIDs, CPU scheduling through CFS, memory reclamation through LMK and
        ashmem, and security through SELinux. The Binder kernel driver transforms the kernel into
        an IPC bus. Understanding the kernel layer is essential for diagnosing low-level performance
        issues, security audits, and memory bottlenecks.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/manifest" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: App Manifest
        </Link>
        <Link to="/part2/hal" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Hardware Abstraction Layer →
        </Link>
      </div>
    </div>
  )
}
