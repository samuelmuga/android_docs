import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DevicePolicyManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Device Policy Manager</h1>

      <h2>Overview</h2>
      <p>
        <strong>DevicePolicyManager</strong> (DPM) is the system API for device administration.
        It enables apps with device admin privileges to enforce security policies, control the
        lock screen, set password requirements, wipe data, and run in lock task (kiosk) mode.
        The replacement API, <strong>DevicePolicyController</strong>, is introduced in Android
        14 for device owner and profile owner apps.
      </p>

      <h2>Device Admin Receiver</h2>
      <p>
        A device admin receiver is a <code>BroadcastReceiver</code> that receives
        administrative callbacks. The user must enable the admin in system settings. Once
        enabled, the app can call DPM methods that would otherwise throw a
        <code>SecurityException</code>.
      </p>

      <Diagram
        title="Device Administration Architecture"
        chart={`flowchart TB
    subgraph User Space
        APP[App with DeviceAdminReceiver]
    end
    subgraph System Space
        DPM[DevicePolicyManager]
        DPC[DevicePolicyController\nAndroid 14+]
        SETTINGS[System Settings]
    end
    APP -->|1. Declare| REC[DeviceAdminReceiver]
    REC -->|2. User enables admin| SETTINGS
    SETTINGS -->|3. Admin active| DPM
    DPM -->|4. Enforce policy| DEVICE[Device State]
    DPC -.->|Replaces DPM for| DO[Device Owner]
    DPC -.->|Replaces DPM for| PO[Profile Owner]`}
      />

      <h2>Device Admin Setup</h2>
      <p>
        Register <code>DeviceAdminReceiver</code> in the manifest and provide a
        <code>device_admin.xml</code> that declares desired policies. Launch the enable admin
        action intent. The user sees a consent screen describing what permissions the admin
        app requests.
      </p>

      <CodeBlock
        title="Device Admin Setup"
        language="kotlin"
        code={`<receiver
    android:name=".MyDeviceAdminReceiver"
    android:permission="android.permission.BIND_DEVICE_ADMIN"
    android:exported="true">
    <meta-data
        android:name="android.app.device_admin"
        android:resource="@xml/device_admin" />
    <intent-filter>
        <action android:name="android.app.action.DEVICE_ADMIN_ENABLED" />
    </intent-filter>
</receiver>`}
      />

      <h2>Enforcing Password Policies</h2>
      <p>
        Use <code>setPasswordQuality()</code>, <code>setPasswordMinimumLength()</code>, and
        <code>setPasswordExpirationTimeout()</code> to force password complexity. Check
        compliance with <code>getPasswordQuality()</code> and
        <code>isActivePasswordSufficient()</code>. These apply to the primary user only.
      </p>

      <CodeBlock
        title="Enforcing Password Policy"
        language="kotlin"
        code={`val dpm = getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
val admin = ComponentName(this, MyDeviceAdminReceiver::class.java)

dpm.setPasswordQuality(admin, DevicePolicyManager.PASSWORD_QUALITY_NUMERIC)
dpm.setPasswordMinimumLength(admin, 6)
dpm.setPasswordExpirationTimeout(admin, TimeUnit.DAYS.toMillis(90))

if (!dpm.isActivePasswordSufficient) {
    val intent = Intent(DevicePolicyManager.ACTION_SET_NEW_PASSWORD)
    startActivity(intent)
}`}
      />

      <h2>Lock Task Mode (Kiosk)</h2>
      <p>
        <strong>Lock task mode</strong> locks the device to a single app. The device owner or
        a pinned mode user can start lock task. Users can only exit via the system-required
        back/home gestures or a <code>stopLockTask()</code> call from the locked app.
      </p>

      <h2>Wipe Data</h2>
      <p>
        <code>wipeData()</code> performs a factory reset. The flag <code>WIPE_EXTERNAL_STORAGE</code>
        also erases SD card data. This is irreversible and should be used cautiously, typically
        in enterprise Mobile Device Management (MDM) scenarios with explicit user consent.
      </p>

      <Callout type="warning" title="Device Admin Deprecation">
        Android 14 introduces DevicePolicyController as a drop-in replacement for device owner
        and profile owner scenarios. DevicePolicyManager is deprecated in those contexts but
        remains valid for ordinary device admin receivers.
      </Callout>

      <QuizCard
        question="Which DPM method is used to restrict the app to a single screen (kiosk mode)?"
        options={['setLockTaskPackages()', 'startLockTask()', 'setKeyguardDisabled()', 'lockNow()']}
        correctIndex={1}
        explanation="startLockTask() enters lock task mode. setLockTaskPackages() defines which packages are authorized to call it, and lockNow() locks the screen immediately without entering kiosk mode."
      />

      <ExerciseCard
        title="Lock Now"
        description="Use DevicePolicyManager to immediately lock the device screen when a button is clicked. The app must have device admin enabled first."
        difficulty="Beginner"
        solution={`val dpm = getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
val admin = ComponentName(this, MyDeviceAdminReceiver::class.java)
dpm.lockNow()`}
      />

      <h2>Summary</h2>
      <p>
        DevicePolicyManager gives device admin apps deep system control, from password enforcement
        to factory reset and kiosk mode. For new enterprise apps targeting Android 14+,
        migrate to DevicePolicyController.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/connectivity-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Connectivity Manager
        </Link>
        <Link to="/part4/display-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Display Manager →
        </Link>
      </div>
    </div>
  )
}
