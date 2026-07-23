import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function JobSchedulerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>JobScheduler</h1>

      <p>
        JobScheduler is a system API introduced in Android 5.0 (API 21) that enables apps to
        schedule background tasks subject to system constraints. The scheduler batches and defers
        work to optimize battery usage and device resources, running tasks only when conditions
        are met.
      </p>

      <h2>Definition</h2>

      <p>
        JobScheduler is a framework service that manages deferred, constraint-aware background
        work. A job is encapsulated in a <code>JobService</code> subclass and described by a
        <code>JobInfo</code> object built via <code>JobInfo.Builder</code>. The system persists
        jobs across reboots and app restarts, executing them when the specified constraints are
        satisfied.
      </p>

      <h2>Purpose</h2>

      <p>
        JobScheduler allows applications to perform background work in a battery-efficient
        manner. Instead of starting services immediately, the system collects jobs and runs them
        at an optimal time when constraints such as network availability, charging state, and
        device idle status are met. This approach reduces radio wake-ups, CPU spikes, and overall
        power consumption.
      </p>

      <h2>Architecture</h2>

      <Diagram
        title="JobScheduler Architecture"
        chart={`lowchart TD
    App[Application] -->|1. create| JI[JobInfo.Builder]
    JI -->|2. setService| JS[JobService]
    JI -->|3. setConstraints| JC[Constraints]
    App -->|4. schedule| SYS[JobScheduler Service]
    SYS -->|5. persist| DB[System DB]
    DB -->|6. monitor| MON[Constraint Monitor]
    MON -->|7. trigger| JS
    JS -->|8. onStartJob| APP[App Process]
    APP -->|9. jobFinished| SYS

    style JS fill:#06b6d4
    style SYS fill:#10b981
    style MON fill:#f59e0b`}
      />

      <h2>JobService</h2>

      <p>
        A <code>JobService</code> is the base class for a job. It requires two callback methods:
        <code>onStartJob()</code>, which is invoked on the main thread when the job is
        triggered, and <code>onStopJob()</code>, which is called when the system cancels the
        job before <code>jobFinished()</code> is called. If the work is short-lived, return
        <code>false</code> from <code>onStartJob()</code>. For longer operations, return
        <code>true</code> and perform work on a background thread, calling
        <code>jobFinished()</code> when complete.
      </p>

      <h2>Constraints</h2>

      <p>
        JobScheduler supports four primary constraints that must all be met before the system
        will run the job:
      </p>

      <ul>
        <li><strong>Network type</strong> — <code>setRequiredNetworkType()</code> restricts execution to unmetered, not-roaming, or connected networks.</li>
        <li><strong>Charging</strong> — <code>setRequiresCharging(true)</code> requires the device to be charging.</li>
        <li><strong>Idle</strong> — <code>setRequiresDeviceIdle(true)</code> requires the device to be idle (screen off, no movement).</li>
        <li><strong>Battery not low</strong> — <code>setRequiresBatteryNotLow(true)</code> requires battery level above the low threshold.</li>
      </ul>

      <h2>Scheduling a Job</h2>

      <p>
        Jobs are scheduled through the <code>JobScheduler</code> system service obtained from the
        application context. The <code>JobInfo.Builder</code> configures the job, including the
        component name of the <code>JobService</code>, the constraints, and whether the job is
        periodic or one-off.
      </p>

      <CodeBlock
        title="Scheduling a Job with JobScheduler"
        language="kotlin"
        code={`mport android.app.Activity
        import android.app.job.JobInfo
        import android.app.job.JobScheduler
        import android.content.ComponentName
        import android.net.ConnectivityManager
        import android.os.PersistableBundle
        import android.widget.Toast

        class MainActivity : Activity() {
            fun scheduleImageUpload() {
                val componentName = ComponentName(this, ImageUploadJobService::class.java)

                val extras = PersistableBundle().apply {
                    putString("image_url", "https://example.com/photo.jpg")
                }

                val jobInfo = JobInfo.Builder(1, componentName)
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED)
                    .setRequiresCharging(true)
                    .setRequiresDeviceIdle(false)
                    .setPersisted(true)
                    .setBackoffCriteria(5000, JobInfo.BACKOFF_POLICY_LINEAR)
                    .setExtras(extras)
                    .build()

                val scheduler = getSystemService(JobScheduler::class.java)
                val result = scheduler.schedule(jobInfo)

                if (result == JobScheduler.RESULT_SUCCESS) {
                    Toast.makeText(this, "Job scheduled", Toast.LENGTH_SHORT).show()
                } else {
                    Toast.makeText(this, "Job failed to schedule", Toast.LENGTH_SHORT).show()
                }
            }
        }`}
      />

      <h2>JobService Implementation</h2>

      <CodeBlock
        title="ImageUploadJobService"
        language="kotlin"
        code={`mport android.app.Notification
        import android.app.NotificationChannel
        import android.app.NotificationManager
        import android.app.job.JobParameters
        import android.app.job.JobService
        import android.content.Context
        import android.os.Build
        import android.util.Log

        class ImageUploadJobService : JobService() {
            override fun onStartJob(params: JobParameters?): Boolean {
                Log.d("JobService", "Job started: \${params?.jobId}")

                val imageUrl = params?.extras?.getString("image_url")
                Log.d("JobService", "Uploading: \\$imageUrl")

                Thread {
                    try {
                        uploadImage(imageUrl)
                        jobFinished(params, false)
                    } catch (e: Exception) {
                        Log.e("JobService", "Upload failed", e)
                        jobFinished(params, true)
                    }
                }.start()

                return true
            }

            override fun onStopJob(params: JobParameters?): Boolean {
                Log.d("JobService", "Job stopped")
                return true
            }

            private fun uploadImage(url: String?) {
                Thread.sleep(2000)
                Log.d("JobService", "Upload complete")
            }
        }`}
      />

      <h2>Periodic Jobs</h2>

      <p>
        Periodic jobs repeat on an interval. The minimum interval is 15 minutes for
        JobScheduler. Backoff policy controls how the system reschedules failed jobs — linear
        backoff increases the delay, while exponential backoff caps the delay.
      </p>

      <CodeBlock
        title="Periodic Job"
        language="kotlin"
        code={`al jobInfo = JobInfo.Builder(2, componentName)
    .setPeriodic(15 * 60 * 1000)
    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_NOT_ROAMING)
    .setPersisted(true)
    .build()`}
      />

      <h2>JobScheduler vs WorkManager</h2>

      <Callout type="warning" title="When to Use JobScheduler">
        JobScheduler is available only on API 21+. For backward compatibility, use
        WorkManager, which abstracts the underlying scheduling mechanism. WorkManager uses
        JobScheduler on API 23+, AlarmManager + BroadcastReceiver on API 14-22, and provides
        observable, lifecycle-aware task execution. Prefer WorkManager for most deferrable
        background work unless you need API-21-specific JobScheduler features.
      </Callout>

      <table>
        <thead>
          <tr>
            <th>Feature</th>
            <th>JobScheduler</th>
            <th>WorkManager</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>API Level</td>
            <td>21+</td>
            <td>14+ (via AndroidX)</td>
          </tr>
          <tr>
            <td>Constraints</td>
            <td>Network, charging, idle, battery</td>
            <td>Network, charging, battery, storage, content URI triggers</td>
          </tr>
          <tr>
            <td>Backoff Policy</td>
            <td>Linear, exponential</td>
            <td>Exponential, linear</td>
          </tr>
          <tr>
            <td>Chaining</td>
            <td>No built-in chaining</td>
            <td>WorkContinuation supports complex chains</td>
          </tr>
          <tr>
            <td>Input/Output</td>
            <td>PersistableBundle</td>
            <td>Data class input/output</td>
          </tr>
          <tr>
            <td>Observability</td>
            <td>No built-in observers</td>
            <td>LiveData / Flow of WorkInfo</td>
          </tr>
        </tbody>
      </table>

      <h2>JobInfo Parameters</h2>

      <ul>
        <li><code>setMinimumLatency()</code> — earliest time to run</li>
        <li><code>setOverrideDeadline()</code> — latest time to run regardless of constraints</li>
        <li><code>setBackoffCriteria()</code> — backoff policy and initial delay for retries</li>
        <li><code>setPersisted(true)</code> — survive across device reboots</li>
        <li><code>setRequiredNetworkType()</code> — network requirement</li>
        <li><code>setRequiresCharging()</code> — require charging state</li>
        <li><code>setRequiresDeviceIdle()</code> — require device idle</li>
        <li><code>setRequiresBatteryNotLow()</code> — require battery above low threshold</li>
      </ul>

      <h2>Java Equivalent</h2>

      <CodeBlock
        language="java"
        java={`mport android.app.Activity;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.net.ConnectivityManager;
import android.os.PersistableBundle;
import android.widget.Toast;

public class MainActivity extends Activity {
    public void scheduleImageUpload() {
        ComponentName componentName = new ComponentName(this, ImageUploadJobService.class);

        PersistableBundle extras = new PersistableBundle();
        extras.putString("image_url", "https://example.com/photo.jpg");

        JobInfo jobInfo = new JobInfo.Builder(1, componentName)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED)
                .setRequiresCharging(true)
                .setPersisted(true)
                .setBackoffCriteria(5000, JobInfo.BACKOFF_POLICY_LINEAR)
                .setExtras(extras)
                .build();

        JobScheduler scheduler = getSystemService(JobScheduler.class);
        int result = scheduler.schedule(jobInfo);

        if (result == JobScheduler.RESULT_SUCCESS) {
            Toast.makeText(this, "Job scheduled", Toast.LENGTH_SHORT).show();
        }
    }
}`}
      />

      <Callout type="tip" title="Transient Constraints">
        A job may be rescheduled if a transient constraint is lost. For example, if the device
        was charging when the job started but is now unplugged, the system calls
        <code>onStopJob()</code> and reschedules with the backoff policy. Return
        <code>true</code> from <code>onStopJob()</code> to request rescheduling.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Prefer WorkManager over JobScheduler for cross-API compatibility</li>
        <li>Keep <code>onStartJob()</code> work short; offload to a background thread and call <code>jobFinished()</code></li>
        <li>Return <code>true</code> from <code>onStopJob()</code> only if the job should be retried</li>
        <li>Use <code>setPersisted(true)</code> only for critical jobs that must survive reboots</li>
        <li>Do not rely on exact timing; the system may defer jobs to optimize resources</li>
        <li>Declare the <code>android.permission.BIND_JOB_SERVICE</code> permission in the manifest for the <code>JobService</code></li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Assuming jobs run exactly when constraints are met — the system may defer execution</li>
        <li>Using periodic jobs with intervals shorter than 15 minutes</li>
        <li>Forgetting to call <code>jobFinished()</code> in asynchronous jobs</li>
        <li>Not requesting scheduling with the proper <code>ComponentName</code></li>
        <li>Ignoring <code>onStopJob()</code> return value, causing missed retries</li>
        <li>Relying on JobScheduler alone for Android versions below API 21</li>
      </ul>

      <QuizCard
        question="What is the minimum interval for a periodic JobScheduler job?"
        options={['1 minute', '5 minutes', '15 minutes', '30 minutes']}
        correctIndex={2}
        explanation="The minimum periodic interval for JobScheduler is 15 minutes. Attempting to schedule a periodic job with a shorter interval will throw an IllegalArgumentException."
      />

      <QuizCard
        question="Which method must a JobService call when background work is complete?"
        options={['onDone()', 'finish()', 'jobFinished()', 'completeJob()']}
        correctIndex={2}
        explanation="jobFinished() must be called to notify the system that the job has completed. The first parameter is the JobParameters, and the second is a boolean indicating whether the job should be rescheduled."
      />

      <ExerciseCard
        title="Periodic Sync Job"
        description="Create a JobService that syncs data from a REST API. The job should require unmetered network and charging. Schedule it as a periodic job with a 15-minute minimum interval."
        difficulty="Intermediate"
        solution={`lass SyncJobService : JobService() {
    override fun onStartJob(params: JobParameters?): Boolean {
        Thread {
            try {
                syncWithNetwork()
                jobFinished(params, false)
            } catch (e: Exception) {
                jobFinished(params, true)
            }
        }.start()
        return true
    }

    override fun onStopJob(params: JobParameters?): Boolean = true
}

// Scheduling
val component = ComponentName(this, SyncJobService::class.java)
val jobInfo = JobInfo.Builder(1, component)
    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED)
    .setRequiresCharging(true)
    .setPeriodic(15 * 60 * 1000)
    .setPersisted(true)
    .build()
(getSystemService(JobScheduler::class.java)).schedule(jobInfo)`}
      />

      <ExerciseCard
        title="Retry with Backoff"
        description="Update your SyncJobService to use an exponential backoff policy with an initial delay of 3000ms. Verify the job is retried after failure by logging reschedule attempts."
        difficulty="Advanced"
        solution={`al jobInfo = JobInfo.Builder(1, component)
    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED)
    .setRequiresCharging(true)
    .setBackoffCriteria(3000, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
    .setPersisted(true)
    .build()

// In onStopJob, return true to request reschedule
override fun onStopJob(params: JobParameters?): Boolean = true`}
      />

      <h2>Summary</h2>

      <p>
        JobScheduler provides a constraint-aware, battery-efficient mechanism for deferrable
        background work on Android 5.0+. It persists jobs across reboots, batches work with the
        system, and supports charging, network, idle, and battery constraints. For most modern
        apps, WorkManager is the preferred abstraction due to its backward compatibility and
        observable task API, but JobScheduler remains relevant when fine-grained system
        scheduling control is required on API 21+.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part10/workmanager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: WorkManager
        </Link>
        <Link to="/part11/sensors" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Sensors →
        </Link>
      </div>
    </div>
  )
}
