import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function BinderIPCPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Binder IPC</h1>

      <h2>Definition</h2>
      <p>
        Binder is a kernel-level inter-process communication (IPC) mechanism in Android. It enables
        processes running in different address spaces to communicate with each other by marshalling
        data through a shared memory model. Binder is the foundation of Android's component model,
        allowing Activities, Services, and ContentProviders to interact across process boundaries.
      </p>

      <h2>Purpose</h2>
      <p>
        Android applications run in isolated application sandboxes. Each app typically has its own
        Linux user ID and runs in its own process. When a component in one process needs to invoke
        a method on a component in another process, the system must facilitate cross-process
        communication. Binder handles this by managing object references, marshalling method
        calls across process boundaries, enforcing access control, and reclaiming resources when
        the remote process terminates.
      </p>

      <h2>Architecture</h2>
      <p>
        The Binder subsystem consists of user-space drivers in each process and a kernel driver.
        The <code>/dev/binder</code> device node is the entry point to the kernel driver. When a
        process wants to communicate, it writes a transaction to the driver. The driver
        identifies the destination process, copies the data into a shared memory buffer if needed,
        and notifies the target thread. The receiving thread reads the transaction from the driver
        and executes the corresponding method.
      </p>

      <Diagram
        title="Binder IPC Architecture"
        chart={`flowchart LR
    subgraph Process A
        A1[Client Proxy] --> A2[Parcel Write]
        A2 --> A3[/dev/binder]
    end

    subgraph Kernel
        K1[Binder Driver]
        K1 --> K2[Transaction Queue]
        K2 --> K3[Shared Memory Ref]
    end

    subgraph Process B
        B1[/dev/binder] --> B2[Parcel Read]
        B2 --> B3[Remote Service]
    end

    A3 --> K1
    K1 --> B1

    style A3 fill:#8b5cf6
    style K1 fill:#f59e0b
    style B1 fill:#8b5cf6`}
      />

      <h2>Parcel</h2>
      <p>
        A <code>Parcel</code> is a lightweight, high-performance serializer container for Binder
        transactions. Parcels are not general-purpose serialization mechanisms; they are optimized
        for inter-process transport. A <code>Parcelable</code> object implements a contract to
        flatten itself into a Parcel and reconstruct itself. Parcelable is the preferred Android
        mechanism for passing complex data between processes because it avoids the reflection cost
        of Java serialization.
      </p>

      <Diagram
        title="Parcel Read/Write Flow"
        chart={`graph TD
    PW1[writeString] --> PW2[writeParcelable] --> PW3[writeInt] --> PW4[writeByteArray]
    PW4 --> PW5[Parcel data buffer]
    PW5 --> PW6[Marshall into /dev/binder]

    PR1[Unmarshall from /dev/binder] --> PR2[readInt] --> PR3[readString] --> PR4[readParcelable]
    PR4 --> PR5[Reconstruct object graph]

    style PW5 fill:#06b6d4
    style PR4 fill:#8b5cf6`}
      />

      <h2>AIDL</h2>
      <p>
        Android Interface Definition Language (AIDL) is used to define interfaces that clients use
        to interact with remote services. An AIDL file declares methods, parameters, and return
        types. The Android build system generates a stub class containing a transaction handler
        and a proxy class that marshals method calls into Parcels. Developers write the stub class
        for one-way methods or methods that require custom threading.
      </p>

      <h2>Death Notification</h2>
      <p>
        When a remote process hosting a Binder object dies, the system releases the object's
        reference. Clients can register a <code>DeathRecipient</code> on the IBinder to receive
        a callback. This mechanism is essential for recovering from unexpected service termination,
        cleaning up resources, and reconnecting to a restarted service if appropriate.
      </p>

      <Diagram
        title="Binder Threading Model"
        chart={`stateDiagram-v2
    [*] --> PoolCreated
    PoolCreated --> RetrievedFromPool: Thread required for incoming call
    RetrievedFromPool --> InPool: After call completes
    InPool --> RetrievedFromPool: Next call arrives
    RetrievedFromPool --> Transacting: dispatchTransaction
    Transacting --> RetrievedFromPool: Return value marshalled
    RetrievedFromPool --> InPool
    InPool --> PoolRecycled: Process shutting down
    PoolRecycled --> [*]`}
      />

      <h2>Kotlin Example: AIDL Stub and Proxy</h2>
      <CodeBlock
        title="RemoteService.aidl"
        language="kotlin"
        code={`// ICalculator.aidl
package com.example.remote

interface ICalculator {
    int add(int a, int b)
    void ping()
}`}
      />

      <h2>Kotlin Example: AIDL Implementation</h2>
      <CodeBlock
        title="RemoteService.kt"
        language="kotlin"
        code={`class RemoteService : Service() {
    private val binder = object : ICalculator.Stub() {
        override fun add(a: Int, b: Int): Int = a + b

        override fun ping() {
            // One-way call, no return value
        }

        override fun onTransact(code: Int, data: Parcel, reply: Parcel?, flags: Int): Boolean {
            // Called from a Binder thread pool thread
            return super.onTransact(code, data, reply, flags)
        }
    }

    override fun onBind(intent: Intent): IBinder = binder

    private val deathRecipient = object : IBinder.DeathRecipient() {
        override fun binderDied() {
            // Remote process died
        }
    }

    override fun dump(fd: FileDescriptor, args: Array<out String>?) {
        super.dump(fd, args)
    }
}`}
      />

      <h2>Java Equivalent</h2>
      <CodeBlock
        language="java"
        java={`public class RemoteService extends Service {
    private final ICalculator.Stub binder = new ICalculator.Stub() {
        @Override
        public int add(int a, int b) { return a + b; }

        @Override
        public void ping() { }

        @Override
        public boolean onTransact(int code, Parcel data, Parcel reply, int flags)
                throws RemoteException {
            return super.onTransact(code, data, reply, flags);
        }
    };

    @Override
    public IBinder onBind(Intent intent) { return binder; }
}`}
      />

      <Callout type="warning" title="Binder Threading">
        Binder calls from other processes arrive on a pool of pooled threads in the receiving
        process, not on the main thread. If your service performs UI work, you must dispatch
        back to the main thread. Blocking these pooled threads blocks all incoming calls to that
        process.
      </Callout>

      <QuizCard
        question="Which of the following is true about Binder transactions?"
        options={[
          'They always execute on the main thread of the receiving process',
          'They are serialized through the /dev/binder device node',
          'They require objects to implement java.io.Serializable',
          'They do not support method return values'
        ]}
        correctIndex={1}
        explanation="Binder transactions are serialized through the /dev/binder device node in the kernel. They execute on pooled Binder threads in the receiving process, not the main thread. They use Parcelable, not Serializable, and support return values natively."
      />

      <ExerciseCard
        title="Parcelable Data Class"
        description="Create a data class User that implements Parcelable. Write it to a Parcel and read it back, verifying that all fields survive the round-trip."
        difficulty="Intermediate"
        solution={`@Parcelize
data class User(val id: Int, val name: String, val email: String) : Parcelable

// Writing
val user = User(1, "Zhang Wei", "zhang@example.com")
val parcel = Parcel.obtain()
user.writeToParcel(parcel, 0)

// Reading
parcel.setDataPosition(0)
val readUser = User.CREATOR.createFromParcel(parcel)
println(readUser.name) // Zhang Wei`}
      />

      <h2>Summary</h2>
      <p>
        Binder is Android's distributed component model. The kernel driver manages transaction
        queues, reference counting, and shared memory. Parcel provides efficient serialization;
        AIDL generates stubs so developers can express interfaces declaratively; DeathRecipient
        lets clients react to process failure. Correct Binder usage depends on understanding the
        one-way versus two-way distinction, the non-main-thread dispatch, and the shared memory
        overhead of large Parcels.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part2/linux-kernel" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Linux Kernel
        </Link>
        <Link to="/part2/application" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Application Framework →
        </Link>
      </div>
    </div>
  )
}
