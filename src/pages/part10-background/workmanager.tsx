import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function WorkManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>WorkManager</h1>

      <h2>Definition</h2>
      <p>
        WorkManager is a Jetpack library for deferrable, guaranteed background work that survives
        process death and device restarts. It chooses an appropriate underlying scheduler: on API
        23+ it uses <code>JobScheduler</code>; on older APIs it falls back to a combination of
        broadcast receivers and <code>AlarmManager</code>. Work is described declaratively and
        enqueued into an internal SQLite database, so pending work is not lost when the app exits.
      </p>

      <h2>WorkRequest and Worker</h2>
      <p>
        A <code>Worker</code> subclass implements <code>doWork(): Result</code>, returning
        <code>Result.success()</code>, <code>Result.retry()</code>, or <code>Result.failure()</code>.
        A <code>WorkRequest</code> wraps the worker with configuration. <code>OneTimeWorkRequest</code>
        runs once; <code>PeriodicWorkRequest</code> repeats on an interval (minimum 15 minutes on
        Android). Each request has a unique <code>UUID</code> used to track and observe it.
      </p>

      <CodeBlock
        title="Defining and running a Worker"
        language="kotlin"
        kotlin={`lass UploadWorker(ctx: Context, params: WorkerParameters) : Worker(ctx, params) {
    override fun doWork(): Result {
        val file = inputData.getString("path") ?: return Result.failure()
        return try {
            upload(file)
            Result.success(workDataOf("uploaded" to true))
        } catch (e: IOException) {
            Result.retry()
        }
    }
}

val request = OneTimeWorkRequestBuilder<UploadWorker>()
    .setInputData(workDataOf("path" to "/sdcard/a.jpg"))
    .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
    .build()

WorkManager.getInstance(context).enqueue(request)`}
        java={`ublic class UploadWorker extends Worker {
    public UploadWorker(Context c, WorkerParameters p) { super(c, p); }
    @Override public Result doWork() {
        String file = getInputData().getString("path");
        if (file == null) return Result.failure();
        return Result.success();
    }
}`}
      />

      <Diagram
        title="WorkManager internal scheduling"
        chart={`lowchart TD
    A[App enqueues WorkRequest] --> B[WorkManager DB]
    B --> C{Scheduler selection}
    C -->|API 23+| D[JobScheduler]
    C -->|older| E[AlarmManager + Receiver]
    D --> F[Worker.doWork on bg thread]
    E --> F
    F --> G[Result: success/retry/failure]`}
      />

      <h2>Constraints</h2>
      <p>
        A <code>Constraints</code> object restricts when work may run: network type
        (<code>CONNECTED</code>, <code>UNMETERED</code>, <code>NOT_ROAMING</code>,
        <code>METERED</code>), battery level (<code>requiresBatteryNotLow</code>), charging state,
        device idle, and storage not low. The scheduler holds the work until all constraints are
        satisfied. For periodic work, constraints gate each execution.
      </p>

      <CodeBlock
        title="Constraints and periodic work"
        language="kotlin"
        kotlin={`al constraints = Constraints.Builder()
    .setRequiredNetworkType(NetworkType.UNMETERED)
    .setRequiresCharging(true)
    .setRequiresBatteryNotLow(true)
    .build()

val sync = PeriodicWorkRequestBuilder<SyncWorker>(15, TimeUnit.MINUTES)
    .setConstraints(constraints)
    .build()

WorkManager.getInstance(context)
    .enqueueUniquePeriodicWork("daily-sync", ExistingPeriodicWorkPolicy.UPDATE, sync)`}
        java={`onstraints c = new Constraints.Builder()
    .setRequiredNetworkType(NetworkType.UNMETERED)
    .setRequiresCharging(true)
    .build();
PeriodicWorkRequest r = new PeriodicWorkRequest.Builder(
    SyncWorker.class, 15, TimeUnit.MINUTES).setConstraints(c).build();`}
      />

      <h2>Chaining</h2>
      <p>
        <code>WorkManager.beginWith(...).then(...).then(...)</code> builds a directed acyclic graph
        of dependent work. A downstream request runs only after its prerequisites succeed; if any
        prerequisite fails, dependent work is cancelled. <code>CombinedWork</code> via
        <code>WorkManager.combine()</code> lets several branches join before a merge step. Output
        data from a predecessor is passed as input to successors through <code>Data</code>.
      </p>

      <CodeBlock
        title="Sequential and parallel chains"
        language="kotlin"
        kotlin={`orkManager.getInstance(context)
    .beginWith(listOf(compressA, compressB))
    .then(uploadMerged)
    .enqueue()

// Unique chain replacement
WorkManager.getInstance(context)
    .beginUniqueWork("pipeline", ExistingWorkPolicy.REPLACE,
        listOf(step1, step2))
    .enqueue()`}
        java={`orkManager.getInstance(context)
    .beginWith(Arrays.asList(compressA, compressB))
    .then(uploadMerged)
    .enqueue();`}
      />

      <h2>Observing and Cancelling</h2>
      <p>
        Observe progress and state via <code>getWorkInfoByIdLiveData(uuid)</code> or the Flow
        variant. <code>WorkInfo</code> reports <code>State</code> (ENQUEUED, RUNNING, SUCCEEDED,
        FAILED, BLOCKED, CANCELLED) and output <code>Data</code>. Cancel with <code>cancelWorkById</code>,
        <code>cancelUniqueWork</code>, or <code>cancelAllWorkByTag</code>. Cancellation sets the
        state to CANCELLED and stops execution between units of work.
      </p>

      <Diagram
        title="Work state machine"
        chart={`tateDiagram-v2
    [*] --> ENQUEUED
    ENQUEUED --> BLOCKED: prerequisite not done
    ENQUEUED --> RUNNING: constraints met
    RUNNING --> SUCCEEDED: Result.success
    RUNNING --> FAILED: Result.failure
    RUNNING --> ENQUEUED: Result.retry
    RUNNING --> CANCELLED: cancel
    BLOCKED --> RUNNING`}
      />

      <Callout type="important" title="Not for precise timing">
        WorkManager is for deferrable work. It does not guarantee execution at an exact moment;
        periodic work has a 15-minute minimum interval and the system batches work for battery
        efficiency. For exact alarms or immediate foreground tasks, use AlarmManager with setExact
        or a foreground service.
      </Callout>

      <QuizCard
        question="Which scheduler does WorkManager use on API 23 and above?"
        options={['AlarmManager only', 'JobScheduler', 'Handler threads', 'ForegroundService']}
        correctIndex={1}
        explanation="On API 23+ WorkManager delegates to JobScheduler, which respects Doze and system batching. On older APIs it falls back to AlarmManager plus a boot receiver."
      />

      <QuizCard
        question="What is the minimum repeat interval for PeriodicWorkRequest?"
        options={['1 minute', '15 minutes', '1 hour', 'There is no minimum']}
        correctIndex={1}
        explanation="Android throttles periodic background work; PeriodicWorkRequest requires a minimum interval of 15 minutes, matching the JobScheduler/Doze batching floor."
      />

      <ExerciseCard
        title="Reliable upload pipeline"
        description="Build a unique one-time chain: compress image -> upload (requires UNMETERED network) -> notify. Use ExistingWorkPolicy.REPLACE so re-enqueuing cancels the prior chain. Observe the final WorkInfo and surface success/failure in the UI."
        difficulty="Intermediate"
        solution={`al compress = OneTimeWorkRequestBuilder<CompressWorker>().build()
val upload = OneTimeWorkRequestBuilder<UploadWorker>()
    .setConstraints(Constraints.Builder()
        .setRequiredNetworkType(NetworkType.UNMETERED).build())
    .build()
val notify = OneTimeWorkRequestBuilder<NotifyWorker>().build()

WorkManager.getInstance(ctx)
    .beginUniqueWork("upload-\$id", ExistingWorkPolicy.REPLACE, listOf(compress))
    .then(upload).then(notify).enqueue()

// UI
WorkManager.getInstance(ctx).getWorkInfosForUniqueWorkLiveData("upload-\$id")
    .observe(owner) { list -> /* inspect last SUCCEEDED/FAILED */ }`}
      />

      <h2>Summary</h2>
      <p>
        WorkManager provides guaranteed, deferrable background execution with constraints, retries,
        and chaining, backed by JobScheduler or AlarmManager. Use it for reliable syncs and uploads;
        reserve exact timing and foreground tasks for AlarmManager and foreground services.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part9/migrations" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Migrations
        </Link>
        <Link to="/part10/coroutines" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Coroutines →
        </Link>
      </div>
    </div>
  )
}
