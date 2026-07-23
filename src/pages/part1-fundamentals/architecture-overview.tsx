import { Diagram } from '../../components/ui/diagram'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ArchitectureOverviewPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Android Architecture Overview</h1>

      <p>
        Android is a multi-layered software stack built on top of the Linux kernel.
        Understanding the architecture is essential for writing efficient, secure, and
        maintainable applications.
      </p>

      <h2>Definition</h2>
      <p>
        The Android architecture is a layered system where each layer provides services
        to the layer above it. The stack consists of five primary layers: Application,
        Application Framework, Libraries, Android Runtime, and Linux Kernel.
      </p>

      <h2>Architecture Diagram</h2>
      <Diagram
        title="Android Software Stack"
        chart={`graph TB
    A[Applications] --> B[Application Framework]
    B --> C[Libraries]
    C --> D[Android Runtime ART]
    D --> E[Linux Kernel]
    
    A --> F[System Apps]
    B --> G[Activity Manager]
    B --> H[Window Manager]
    B --> I[Content Providers]
    C --> J[Surface Manager]
    C --> K[OpenGL ES]
    C --> L[SQLite]
    D --> M[Core Libraries]
    D --> N[DEX Compiler]
    E --> O[Hardware Drivers]
    E --> P[Memory Management]
    E --> Q[Process Management]
    
    style A fill:#3b82f6
    style B fill:#8b5cf6
    style C fill:#06b6d4
    style D fill:#10b981
    style E fill:#f59e0b`}
      />

      <h2>Layers</h2>

      <h3>1. Applications Layer</h3>
      <p>
        The topmost layer where user-facing applications run. This includes both system
        applications (phone, contacts, browser) and third-party applications installed
        from the Play Store or side-loaded.
      </p>

      <h3>2. Application Framework</h3>
      <p>
        The Application Framework provides high-level services to applications through
        Java APIs. Key components include:
      </p>
      <ul>
        <li><strong>Activity Manager</strong> &mdash; Manages application lifecycle and activity stack</li>
        <li><strong>Window Manager</strong> &mdash; Manages windows and displays</li>
        <li><strong>Content Providers</strong> &mdash; Enables data sharing between applications</li>
        <li><strong>View System</strong> &mdash; UI components and layout management</li>
        <li><strong>Resource Manager</strong> &mdash; Non-code resources (strings, layouts, drawables)</li>
        <li><strong>Notification Manager</strong> &mdash; Display notifications to users</li>
      </ul>

      <h3>3. Native Libraries</h3>
      <p>
        Android includes a set of C/C++ libraries that provide core functionality. These
        are exposed to the application framework through Java wrappers:
      </p>
      <ul>
        <li><strong>Surface Manager</strong> &mdash; Composites display buffers from multiple sources</li>
        <li><strong>OpenGL ES</strong> &mdash; 3D graphics rendering</li>
        <li><strong>SQLite</strong> &mdash; Lightweight relational database</li>
        <li><strong>WebKit</strong> &mdash; Web browser engine</li>
        <li><strong>FreeType</strong> &mdash; Font rendering</li>
        <li><strong>Media Framework</strong> &mdash; Audio and video codecs</li>
      </ul>

      <h3>4. Android Runtime</h3>
      <p>
        Android Runtime (ART) is the managed runtime environment for executing applications.
        Each application runs in its own process with its own instance of ART.
      </p>
      <p>Key components:</p>
      <ul>
        <li><strong>Core Libraries</strong> &mdash; Java API framework, including utilities, I/O, and data structures</li>
        <li><strong>ART</strong> &mdash; Ahead-of-time (AOT) compiler, garbage collection, and runtime optimizations</li>
        <li><strong>DEX Compiler</strong> &mdash; Converts Java bytecode to DEX (Dalvik Executable) format</li>
      </ul>

      <h3>5. Linux Kernel</h3>
      <p>
        Android relies on the Linux kernel for core system services: hardware abstraction,
        memory management, process management, security, and networking. The kernel provides
        the foundation upon which the entire stack operates.
      </p>

      <h2>Process Model</h2>
      <p>
        Android uses a process model where each application runs in its own Linux process.
        The system manages process lifecycle based on application importance, memory pressure,
        and user interaction.
      </p>

      <Diagram
        title="Android Process Model"
        chart={`graph LR
    A[Zygote] --> B[Fork Process]
    B --> C[App Process]
    B --> D[App Process]
    B --> E[App Process]
    
    C --> F[ART Instance]
    D --> G[ART Instance]
    E --> H[ART Instance]
    
    F --> I[App Code]
    G --> J[App Code]
    H --> K[App Code]
    
    style A fill:#f59e0b
    style C fill:#3b82f6
    style D fill:#8b5cf6
    style E fill:#06b6d4`}
      />

      <h2>Security Model</h2>
      <p>
        Android security is built on the Linux kernel's security model:
      </p>
      <ul>
        <li>Each application runs as a unique Linux UID</li>
        <li>Application sandboxing enforced by kernel-level permissions</li>
        <li>Declarative permissions in the manifest</li>
        <li>Binder IPC for controlled inter-process communication</li>
        <li>Application signing for update verification</li>
      </ul>

      <Callout type="important" title="Key Principle">
        Understanding the layered architecture helps you identify where performance bottlenecks
        occur, which APIs to use, and how to optimize your application at each level.
      </Callout>

      <QuizCard
        question="Which layer of the Android architecture is responsible for managing application lifecycle?"
        options={['Linux Kernel', 'Native Libraries', 'Application Framework', 'Android Runtime']}
        correctIndex={2}
        explanation="The Application Framework provides high-level services including Activity Manager, which handles application lifecycle and activity stack management."
      />

      <ExerciseCard
        title="Architecture Diagram"
        description="Draw a complete Android architecture diagram labeling all layers and their key components."
        difficulty="Intermediate"
        solution="The diagram should show five layers: Applications (System Apps + User Apps), Application Framework (Activity Manager, Window Manager, Content Providers, View System, Resource Manager, Notification Manager), Native Libraries (Surface Manager, OpenGL ES, SQLite, WebKit, FreeType, Media Framework), Android Runtime (ART, Core Libraries, DEX Compiler), and Linux Kernel (Hardware Drivers, Memory Management, Process Management, Security)."
      />

      <h2>Summary</h2>
      <p>
        The Android architecture is a multi-layered stack built on the Linux kernel.
        Each layer provides services to the layer above it, creating a clean separation
        of concerns. Understanding this architecture is fundamental to becoming an
        effective Android engineer.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="text-sm text-slate-500">
          Previous: <span className="text-slate-400">Getting Started</span>
        </div>
        <Link to="/part1/components" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Application Components →
        </Link>
      </div>
    </div>
  )
}
