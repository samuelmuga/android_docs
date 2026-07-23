import { Link } from 'react-router-dom'
import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'

export default function ARTandDalvikPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>ART and Dalvik</h1>

      <h2>Definition</h2>
      <p>
        The Android Runtime (ART) and its predecessor Dalvik are the managed execution
        environments that run Android application code. Android apps are written in Java or
        Kotlin, compiled to Java bytecode (<code>.class</code> files), then translated into
        the Dalvik Executable format (<code>.dex</code>). Both Dalvik and ART execute this
        DEX bytecode, but they use different compilation strategies. Dalvik was used through
        Android 4.4; ART became the default in Android 5.0 and completely replaced Dalvik.
      </p>

      <h2>Dalvik vs ART</h2>
      <p>
        Dalvik used a <strong>Just-In-Time (JIT)</strong> compiler: DEX bytecode was
        interpreted, and hot methods were compiled to native code at runtime, on every app
        launch. This kept installs fast and storage small but paid a repeated warm-up cost
        and steady interpretation overhead.
      </p>
      <p>
        ART introduced <strong>Ahead-Of-Time (AOT)</strong> compilation. Originally, ART
        compiled the entire app to native code at install time, producing faster steady-state
        execution and lower CPU usage at the cost of long installs and large storage. Since
        Android 7.0, ART uses a <strong>hybrid</strong> model that combines an interpreter, a
        JIT compiler, and profile-guided AOT compilation performed during device idle time.
      </p>

      <Diagram
        title="Dalvik JIT vs ART Hybrid Compilation"
        chart={`graph TD
    subgraph Dalvik[Dalvik - up to Android 4.4]
      D1[DEX bytecode] --> D2[Interpreter]
      D2 --> D3[JIT compile hot methods at runtime]
    end
    subgraph ART[ART - Android 7.0+]
      A1[DEX bytecode] --> A2[Interpreter]
      A2 --> A3[JIT compile hot methods]
      A3 --> A4[Record profile]
      A4 --> A5[AOT compile hot methods when idle]
    end

    style D3 fill:#f59e0b
    style A5 fill:#10b981`}
      />

      <h2>The DEX Format</h2>
      <p>
        A <code>.dex</code> file is a register-based bytecode container, in contrast to the
        stack-based Java <code>.class</code> format. A single DEX file holds all classes for
        an application (or a shard of them), sharing constant pools across classes to reduce
        size. The file has a header, followed by pooled tables of strings, types, prototypes,
        fields, and methods, and then the class definitions and their bytecode. Because the
        DEX method reference index is 16 bits, a single DEX file can reference at most 65,536
        methods; larger apps use <strong>multidex</strong>, splitting classes across
        <code>classes.dex</code>, <code>classes2.dex</code>, and so on.
      </p>

      <CodeBlock
        title="Java source, class bytecode, and DEX bytecode compared"
        language="text"
        showLineNumbers={true}
        code={`// Java source
int sum(int a, int b) { return a + b; }

// JVM .class bytecode (stack-based)
iload_1        // push a
iload_2        // push b
iadd           // pop two, push sum
ireturn        // return top of stack

// DEX bytecode (register-based)
add-int v0, v1, v2   // v0 = v1 + v2  (operands are registers)
return v0`}
      />

      <Callout type="note" title="Register-based vs stack-based">
        The DEX register-based design uses fewer instructions per operation than the
        stack-based JVM format because operands are addressed as registers rather than pushed
        and popped. Fewer dispatched instructions reduces interpreter overhead, which mattered
        for early low-power devices.
      </Callout>

      <h2>The Compilation Pipeline</h2>
      <p>
        The toolchain converts source to installable bytecode in these stages:
      </p>
      <ol>
        <li><code>javac</code> / the Kotlin compiler produces <code>.class</code> files.</li>
        <li><strong>D8</strong> dexes <code>.class</code> files into <code>.dex</code>.</li>
        <li><strong>R8</strong> optionally shrinks, optimizes, and obfuscates while dexing.</li>
        <li>
          <strong>dex2oat</strong> compiles DEX into an <code>.oat</code> file (native code
          plus metadata) at install time or during idle maintenance.
        </li>
      </ol>

      <Diagram
        title="Source to Native: The dex2oat Pipeline"
        chart={`graph LR
    S[Java/Kotlin source] --> C[javac / kotlinc]
    C --> B[.class bytecode]
    B --> D[D8 / R8]
    D --> X[.dex bytecode inside APK]
    X --> O[dex2oat]
    O --> N[.oat / .odex + .vdex + .art]

    style D fill:#8b5cf6
    style O fill:#10b981`}
      />

      <h2>OAT, VDEX, and ART Files</h2>
      <p>
        The <strong>dex2oat</strong> compiler produces several artifacts stored under
        <code>/data/dalvik-cache</code> or the app's <code>oat</code> directory:
      </p>
      <ul>
        <li>
          <strong>.oat / .odex</strong> — an ELF file containing AOT-compiled native code
          for the selected methods, plus a header linking back to the DEX.
        </li>
        <li>
          <strong>.vdex</strong> — the verified DEX. Bytecode verification is expensive, so
          ART stores the verification result and the (possibly quickened) DEX here to skip
          re-verification on later runs.
        </li>
        <li>
          <strong>.art</strong> — an image of pre-initialized Java objects and class data
          that is memory-mapped at startup to avoid re-creating common runtime structures.
        </li>
      </ul>

      <CodeBlock
        title="Inspecting and controlling compilation with the compiler filter"
        language="bash"
        showLineNumbers={true}
        code={`# Force full AOT compilation of an installed app
adb shell cmd package compile -m speed -f com.example.app

# Compile using the collected runtime profile (default background mode)
adb shell cmd package compile -m speed-profile -f com.example.app

# Reset to interpreter/JIT only (verify-only)
adb shell cmd package compile -m verify -f com.example.app

# Dump the OAT status for a package
adb shell dumpsys package com.example.app | grep -A4 "dexopt"`}
      />

      <h2>Compiler Filters</h2>
      <p>
        ART's behavior is selected by a <strong>compiler filter</strong>. The important ones:
      </p>
      <ul>
        <li><code>verify</code> — verify DEX only; run under interpreter + JIT.</li>
        <li>
          <code>speed-profile</code> — AOT-compile methods listed in the collected profile;
          the default steady-state mode.
        </li>
        <li><code>speed</code> — AOT-compile everything; largest, fastest cold start.</li>
        <li>
          <code>everything</code> — compile all methods including those normally left to the
          interpreter (used for diagnostics).
        </li>
      </ul>

      <Callout type="warning" title="Why not always compile everything?">
        Full AOT compilation (<code>speed</code>) increases storage use and lengthens
        install and update time, and it wastes effort compiling code paths the user never
        runs. Profile-guided compilation (<code>speed-profile</code>) targets only hot code,
        balancing startup performance against storage and battery spent compiling.
      </Callout>

      <QuizCard
        question="What was the key difference between Dalvik and the original ART?"
        options={[
          'Dalvik used AOT compilation; ART used interpretation only',
          'Dalvik JIT-compiled hot methods at runtime; original ART AOT-compiled apps at install time',
          'They executed different bytecode formats',
          'ART removed the need for DEX files'
        ]}
        correctIndex={1}
        explanation="Both run DEX bytecode. Dalvik relied on runtime JIT compilation; the original ART shifted compilation to install-time AOT (dex2oat)."
      />

      <QuizCard
        question="What does the .vdex file store?"
        options={[
          'Compiled native code for every method',
          'The verified DEX and verification metadata to avoid re-verifying bytecode',
          'A snapshot of the app UI',
          'Encrypted user data'
        ]}
        correctIndex={1}
        explanation="The .vdex caches DEX verification results (and quickened bytecode) so ART can skip the expensive verification step on subsequent runs."
      />

      <ExerciseCard
        title="Explain a fast install, then a fast launch"
        difficulty="Advanced"
        description="Since Android 7.0, an app can install quickly yet still launch fast after being used a few times. Explain how the interpreter, JIT, profile collection, and background dex2oat interact over the life of an app to produce this behavior."
        solution="At install, ART only verifies the DEX (fast install, no full AOT). On first runs the code runs in the interpreter; hot methods are JIT-compiled and the runtime records a profile of which methods are hot. During device idle/charging, the background dexopt job runs dex2oat with the speed-profile filter, AOT-compiling exactly the profiled hot methods into .oat/.art files. Subsequent cold launches memory-map the .art image and execute AOT native code for hot paths, giving fast startup without the storage/time cost of compiling everything."
      />

      <h2>Summary</h2>
      <p>
        Android apps run as DEX bytecode in a managed runtime. Dalvik interpreted DEX and
        JIT-compiled hot methods per run; ART replaced it, first with install-time AOT and
        then with a hybrid interpreter + JIT + profile-guided AOT model. The dex2oat compiler
        produces <code>.oat</code>, <code>.vdex</code>, and <code>.art</code> artifacts, and
        the compiler filter controls how aggressively code is compiled ahead of time.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/native-libraries" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Native Libraries
        </Link>
        <Link to="/part2/runtime" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Android Runtime →
        </Link>
      </div>
    </div>
  )
}
