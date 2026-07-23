import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function PackageManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>PackageManager</h1>

      <h2>Definition</h2>
      <p>
        PackageManager is the system service that retrieves installed application and package
        metadata. It resolves intents to activities, reports installed packages, and exposes
        installed application details, signatures, and requested permissions. Every app obtains
        a PackageManager instance through <code>context.packageManager</code>.
      </p>

      <h2>Purpose</h2>
      <p>
        PackageManager acts as the central registry for every APK on the device. Use it to
        discover whether a specific package is installed, query all activities that can handle
        an implicit intent, inspect an application's declared permissions, or verify the signing
        certificates behind an installed package.
      </p>

      <h2>Core Retrieval APIs</h2>
      <p>
        PackageManager offers multiple retrieval methods depending on the caller's needs.
        <code>getPackageInfo()</code> returns detailed package metadata, <code>getApplicationInfo()</code>
        returns application-level metadata, and <code>getInstalledPackages()</code> returns a list
        of all packages matching the requested flags.
      </p>

      <Diagram
        title="PackageManager Query Flow"
        chart={`lowchart TD
    A[App] --> PM[PackageManager]
    PM --> GPI[getPackageInfo]
    PM --> GAI[getApplicationInfo]
    PM --> GIP[getInstalledPackages]
    PM --> QA[queryIntentActivities]
    PM --> QBR[queryBroadcastReceivers]
    
    GPI --> PI[PackageInfo]
    GAI --> AI[ApplicationInfo]
    GIP --> PI_LIST[PackageInfo List]
    
    PI --> SIG[signingInfo]
    PI --> VERS[versionCode / versionName]
    AI --> RP[requestedPermissions]
    QA --> RI[ResolveInfo List]
    
    style PM fill:#8b5cf6
    style PI fill:#06b6d4
    style AI fill:#10b981`}
      />

      <h2>Resolving an Intent</h2>
      <p>
        Before launching an intent, call <code>resolveActivity()</code> to verify that at least
        one app can handle it. The returned <code>ResolveInfo</code> contains the matched
        activity and its priority. If null is returned, the intent has no handler. This is especially
        important for implicit intents where handler availability cannot be guaranteed.
      </p>

      <CodeBlock
        title="Resolve an Activity"
        language="kotlin"
        code={`al pm = context.packageManager
val viewIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com"))

val resolveInfo = pm.resolveActivity(viewIntent, PackageManager.MATCH_DEFAULT_ONLY)
if (resolveInfo != null) {
    val packageName = resolveInfo.activityInfo.packageName
    val className = resolveInfo.activityInfo.name
} else {
    Log.w("PkgMgr", "No browser available")
}`}
      />

      <h2>Querying Intent Activities</h2>
      <p>
        <code>queryIntentActivities()</code> returns every activity that can satisfy an intent.
        It is commonly used to display a chooser to the user or verify that required handling
        exists before posting a share or view action. The returned list is ordered by priority.
      </p>

      <CodeBlock
        title="Query Intent Activities"
        language="kotlin"
        code={`al shareIntent = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, "Shared content")
}

val activities = pm.queryIntentActivities(shareIntent, 0)
for (info in activities) {
    val label = info.loadLabel(pm).toString()
    val pkg = info.activityInfo.packageName
}`}
      />

      <h2>PackageInfo and Signatures</h2>
      <p>
        <code>PackageInfo</code> provides the package name, version, first install time, last
        update time, and signing certificates. <code>signingInfo</code> exposes the current and
        legacy signing keys so apps can verify identity or detect that a package has been
        updated with a different certificate.
      </p>

      <CodeBlock
        title="Package and Signature Inspection"
        language="kotlin"
        code={`al pkgInfo = pm.getPackageInfo("com.example.app", PackageManager.GET_SIGNING_CERTIFICATES)
val version = pkgInfo.longVersionCode
val firstInstall = pkgInfo.firstInstallTime
val lastUpdate = pkgInfo.lastUpdateTime

val signingInfo = pkgInfo.signingInfo
val currentSigners = signingInfo?.apkContentsSigners ?: signingInfo?.signingCertificateHistory
for (sig in currentSigners ?: emptyArray()) {
    val hash = MessageDigest.getInstance("SHA-256").digest(sig.toByteArray())
}`}
      />

      <h2>ApplicationInfo and Permissions</h2>
      <p>
        <code>ApplicationInfo</code> exposes the source directory, data directory, target SDK,
        min SDK, flags, and <code>requestedPermissions</code>. The permission arrays are useful
        for auditing which dangerous permissions an installed package declares, and whether
        those permissions are currently granted.
      </p>

      <CodeBlock
        title="Inspecting Requested Permissions"
        language="kotlin"
        code={`al appInfo = pm.getApplicationInfo("com.example.app", 0)
val requested = appInfo.requestedPermissions ?: return
for (permission in requested) {
    val granted = pm.checkPermission(permission, "com.example.app") ==
        PackageManager.PERMISSION_GRANTED
}`}
      />

      <Callout type="warning" title="Package Visibility Changes">
        Android 11 introduced package visibility restrictions. If your app targets API 30 or higher,
        you must declare <code>QUERY_ALL_PACKAGES</code> and specific <code>&lt;queries&gt;</code> intents
        or packages in the manifest. Without these declarations, <code>queryIntentActivities()</code> and
        <code>getPackageInfo()</code> may return incomplete or empty results.
      </Callout>

      <QuizCard
        question="Which method returns every installed app's signing certificates?"
        options={['getPackageInfo', 'getApplicationInfo', 'queryIntentActivities', 'getInstalledPackages']}
        correctIndex={0}
        explanation="getPackageInfo returns PackageInfo, which contains signingInfo holding the signing certificates. GET_SIGNING_CERTIFICATES must be passed as the flags argument."
      />

      <QuizCard
        question="What must an app targeting Android 12+ declare to scan all packages?"
        options={['ACCESS_ALL_APPS', 'GET_PACKAGES', 'QUERY_ALL_PACKAGES', 'LIST_ALL_PACKAGES']}
        correctIndex={2}
        explanation="QUERY_ALL_PACKAGES is the normal permission required to query all installed packages. It is a high-risk permission and requires justification in Play Console submissions."
      />

      <ExerciseCard
        title="Installed Broadcast Receiver Detector"
        description="Write a helper that accepts an implicit ACTION_BOOT_COMPLETED intent and lists every package that has registered a receiver for it. Log the package names and display label of each resolved activity."
        difficulty="Intermediate"
        solution={`lass BootReceiverDetector(private val context: Context) {
    private val pm = context.packageManager
    private val bootIntent = Intent(Intent.ACTION_BOOT_COMPLETED)

    fun detectReceivers(): List<Pair<String, String>> {
        val receivers = pm.queryBroadcastReceivers(bootIntent, 0)
        return receivers.map { info ->
            info.activityInfo.packageName to info.loadLabel(pm).toString()
        }
    }
}

// Usage
val detector = BootReceiverDetector(this)
val receivers = detector.detectReceivers()
receivers.forEach { (pkg, label) ->
    Log.d("Receivers", "\$pkg / \$label")
}`}
      />

      <h2>Summary</h2>
      <p>
        PackageManager is the authoritative source for installed packages, resolved intents,
        and signing certificates. Always verify query results against your target SDK's
        package-visibility rules, and use signing information to protect your app against
        signature-spoofing attacks.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/notification-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Notification Manager
        </Link>
        <Link to="/part4/power-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Power Manager →
        </Link>
      </div>
    </div>
  )
}
