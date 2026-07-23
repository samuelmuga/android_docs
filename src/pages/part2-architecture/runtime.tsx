import { Link } from 'react-router-dom'
import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'

export default function AndroidRuntimePage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Android Runtime (ART)</h1>

      <h2>Definition</h2>
      <p>
        The Android Runtime (ART) is the managed virtual machine that executes application and
        framework code in every Android process. Beyond executing DEX bytecode and compiled
        OAT code, ART provides the services a managed language requires at runtime: automatic
        memory management (garbage collection), class loading and linking, exception handling,
        thread management, reflection, and the Java Native Interface (JNI) that connects
        managed code to native libraries. A separate ART instance runs inside each app process,
        all forked from the Zygote process to share preloaded runtime state.
      </p>

      <h2>Runtime Components</h2>
      <Diagram
        title="ART Runtime Components in a Process"
        chart={`graph TD
    A[ART VM Instance] --> B[Execution Engine<br/>interpreter + JIT + AOT code]
    A --> C[Managed Heap<br/>garbage collected]
    A --> D[Class Linker<br/>loads and links DEX classes]
    A --> E[Thread List<br/>managed + JNI threads]
    A --> F[JNI Bridge<br/>native method dispatch]
    C --> G[GC Subsystem<br/>Concurrent Copying]

    style A fill:#3b82f6
    style C fill:#f59e0b
    style G fill:#10b981`}
      />

      <h2>The Zygote and Process Creation</h2>
      <p>
        ART is not started fresh for each app. At boot, the <strong>Zygote</strong> process
        starts one ART instance and preloads the framework classes and resources most apps
        use. When the system needs a new app process, it asks Zygote to <code>fork()</code>.
        The child inherits the already-initialized runtime and, thanks to copy-on-write memory,
        shares the preloaded pages with all other apps until it modifies them. This makes app
        startup fast and dramatically reduces per-process memory.
      </p>

      <Diagram
        title="Zygote Fork Creating an App Runtime"
        chart={`sequenceDiagram
    participant SS as system_server (AMS)
    participant Z as Zygote (ART preloaded)
    participant App as New App Process
    SS->>Z: request start process (uid, entry point)
    Z->>Z: fork()
    Z-->>App: child inherits ART + preloaded classes (COW)
    App->>App: specialize (set uid, mount, nice name)
    App->>App: run ActivityThread.main()`}
      />

      <h2>Garbage Collection</h2>
      <p>
        ART manages the Java heap and reclaims unreachable objects automatically. The default
        collector on modern Android is the <strong>Concurrent Copying (CC)</strong> collector,
        a generational, mostly-concurrent collector that compacts the heap to eliminate
        fragmentation. It runs most of its work on a background thread concurrently with the
        app, using read barriers so application threads can keep running while objects are
        moved. Only brief pauses are required to stop threads at safe points.
      </p>
      <p>
        The collector distinguishes a young generation (recently allocated objects, collected
        frequently) from older survivors (collected less often), based on the observation that
        most objects die young. When an object survives collections it is promoted, reducing
        the work of frequent minor collections.
      </p>

      <CodeBlock
        title="Observing GC behavior and reducing allocation pressure"
        kotlin={`// Excessive short-lived allocation in a hot loop increases GC frequency.
// BAD: allocates a new object every iteration
fun sumBad(items: List<Int>): Long {
    var total = 0L
    for (i in items) {
        val boxed: Integer = Integer.valueOf(i) // allocation per element
        total += boxed.toLong()
    }
    return total
}

// GOOD: no per-iteration heap allocation, fewer GC cycles
fun sumGood(items: IntArray): Long {
    var total = 0L
    for (i in items) total += i
    return total
}`}
        java={`// Excessive short-lived allocation in a hot loop increases GC frequency.
// BAD: allocates a new object every iteration
long sumBad(List<Integer> items) {
    long total = 0L;
    for (int i : items) {
        Integer boxed = Integer.valueOf(i); // allocation per element
        total += boxed.longValue();
    }
    return total;
}

// GOOD: no per-iteration heap allocation, fewer GC cycles
long sumGood(int[] items) {
    long total = 0L;
    for (int i : items) total += i;
    return total;
}`}
      />

      <Callout type="warning" title="GC pauses and jank">
        Even a mostly-concurrent collector requires short stop-the-world pauses at safe
        points. If an app allocates aggressively on the UI thread, frequent collections can
        cause frames to miss the 16.6 ms (60 Hz) budget, producing visible jank. Reducing
        allocations and reusing buffers is the most reliable way to lower GC-induced pauses.
      </Callout>

      <h2>Class Loading and Linking</h2>
      <p>
        ART loads classes lazily through a hierarchy of <code>ClassLoader</code> objects. The
        <strong>class linker</strong> reads a class definition from a DEX file, verifies its
        bytecode (unless already verified via the <code>.vdex</code>), resolves its
        superclass, interfaces, fields, and methods, and initializes static state on first
        use. Android uses a delegation model: <code>BootClassLoader</code> loads framework
        classes, <code>PathClassLoader</code> loads the app's own DEX, and
        <code>DexClassLoader</code> can load DEX from arbitrary paths (used by plugin systems
        and split APKs).
      </p>

      <CodeBlock
        title="The ClassLoader delegation hierarchy"
        kotlin={`// Every class is loaded by exactly one ClassLoader; loaders delegate upward first.
val appLoader = MainActivity::class.java.classLoader
println(appLoader)              // dalvik.system.PathClassLoader (app DEX)
println(appLoader?.parent)     // java.lang.BootClassLoader (framework)

// Loading a class explicitly triggers resolution and static init on first use
val clazz = Class.forName("com.example.feature.PluginEntry", true, appLoader)
val instance = clazz.getDeclaredConstructor().newInstance()`}
        java={`// Every class is loaded by exactly one ClassLoader; loaders delegate upward first.
ClassLoader appLoader = MainActivity.class.getClassLoader();
System.out.println(appLoader);            // dalvik.system.PathClassLoader (app DEX)
System.out.println(appLoader.getParent()); // java.lang.BootClassLoader (framework)

// Loading a class explicitly triggers resolution and static init on first use
Class<?> clazz = Class.forName("com.example.feature.PluginEntry", true, appLoader);
Object instance = clazz.getDeclaredConstructor().newInstance();`}
      />

      <h2>Java Native Interface (JNI)</h2>
      <p>
        JNI is the contract that lets managed code call C/C++ functions and lets native code
        call back into the runtime. A method declared <code>native</code> in Java is bound to
        a C/C++ function either by name-mangling convention or explicitly through
        <code>RegisterNatives</code>. During a native call, the calling thread must be attached
        to the ART VM; it obtains a <code>JNIEnv*</code> pointer used to access fields, invoke
        methods, and create objects. References passed to native code are either local
        (auto-released when the call returns) or global (explicitly managed).
      </p>

      <CodeBlock
        title="A native method and its JNI implementation"
        language="cpp"
        showLineNumbers={true}
        code={`// Kotlin/Java declaration:
//   external fun nativeAdd(a: Int, b: Int): Int

#include <jni.h>

extern "C"
JNIEXPORT jint JNICALL
Java_com_example_Native_nativeAdd(JNIEnv* env, jobject thiz,
                                  jint a, jint b) {
    // env gives access back into the ART runtime;
    // thiz is a local reference to the calling object.
    return a + b;
}`}
      />

      <Callout type="note" title="Attaching threads to the VM">
        A native thread created outside the runtime cannot use a <code>JNIEnv*</code> until it
        calls <code>AttachCurrentThread</code>, which registers it with ART's thread list so it
        participates in GC safe points. Failing to detach a thread before it exits corrupts the
        runtime's thread bookkeeping.
      </Callout>

      <QuizCard
        question="Why is a per-app ART instance forked from Zygote rather than started fresh?"
        options={[
          'To encrypt the app process',
          'To share preloaded classes and resources via copy-on-write, reducing memory and startup time',
          'To bypass the garbage collector',
          'To avoid using DEX files'
        ]}
        correctIndex={1}
        explanation="Forking from Zygote lets each app inherit an already-initialized runtime with preloaded framework classes, shared copy-on-write until modified, which speeds startup and saves memory."
      />

      <QuizCard
        question="What does ART's Concurrent Copying collector do to prevent heap fragmentation?"
        options={[
          'It never frees memory',
          'It compacts the heap by moving live objects, using read barriers so app threads keep running',
          'It stops all threads for the entire collection',
          'It stores objects in native code only'
        ]}
        correctIndex={1}
        explanation="The CC collector is a compacting, mostly-concurrent, generational collector. It relocates live objects and uses read barriers so application threads continue while objects move, with only brief safe-point pauses."
      />

      <ExerciseCard
        title="Diagnose GC-induced jank"
        difficulty="Intermediate"
        description="An app drops frames while scrolling a list. logcat shows frequent 'Background concurrent copying GC' lines during scroll. Explain the likely cause and describe two concrete changes to reduce GC pressure on the UI thread."
        solution="Frequent GC during scroll indicates heavy short-lived allocation on the UI thread (e.g., creating new objects, autoboxing, or new bitmaps per bind). Fixes: (1) reuse objects and buffers, avoid autoboxing, and use primitive arrays/collections; (2) move allocations out of onBindViewHolder / hot paths, cache decoded bitmaps or use a view-recycling image loader, and precompute data off the UI thread. Both reduce the young-generation allocation rate, lowering GC frequency and safe-point pauses."
      />

      <h2>Summary</h2>
      <p>
        ART is the per-process managed runtime that executes DEX/OAT code and provides memory
        management, class loading, threading, and the JNI bridge. It is forked from Zygote to
        share preloaded state, collects garbage with a compacting concurrent collector, links
        classes lazily through a delegating ClassLoader hierarchy, and connects to native code
        through JNI environments bound to attached threads.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/art-dalvik" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: ART and Dalvik
        </Link>
        <Link to="/part2/framework" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Framework Layer →
        </Link>
      </div>
    </div>
  )
}
