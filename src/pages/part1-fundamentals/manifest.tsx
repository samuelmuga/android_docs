import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ManifestPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Application Manifest</h1>

      <p>
        The AndroidManifest.xml file is the central configuration document for every Android
        application. Declared before any application code runs, it specifies the application's
        package name, components, permissions, hardware requirements, and metadata needed by the
        system, Google Play, and other applications. The manifest is the contract between the
        application and the Android runtime.
      </p>

      <h2>Definition</h2>

      <p>
        The AndroidManifest.xml file is an XML document placed at the root of every application
        package. It is subclassed from <code>android.Manifest</code> in the framework schema and
        parsed by the <code>PackageManagerService</code> at install time and when the package is
        updated. It declares the application's <code>package</code> attribute, its
        <code>&lt;application&gt;</code> metadata, and every component that the system can
        instantiate: <code>&lt;activity&gt;</code>, <code>&lt;service&gt;</code>,
        <code>&lt;receiver&gt;</code>, and <code>&lt;provider&gt;</code>.
      </p>

      <h2>Purpose</h2>

      <p>
        The manifest exists to provide a single, structured, machine-readable description of the
        application to the Android framework. The package manager uses it to resolve intents,
        enforce permissions, manage backward-compatible API targeting, and declare hardware and
        software requirements. Without a valid manifest, the system cannot install the application,
        resolve component names, or enforce the access boundaries the developer intended.
      </p>

      <h2>Manifest Structure</h2>

      <Diagram
        title="AndroidManifest.xml Hierarchy"
        chart={`flowchart TD
    Root[&lt;manifest&gt; package, versionCode, versionName, sharedUid] --> Manifest[Manifest Root]
    Manifest --> App[&lt;application&gt; icon, label, theme, allowBackup, debuggable]
    Manifest --> UsesSdk[&lt;uses-sdk&gt; minSdk, targetSdk, compileSdk]
    Manifest --> Permissions[&lt;permission&gt; / &lt;permission-group&gt;]
    Manifest --> UsesPermission[&lt;uses-permission&gt;]
    Manifest --> UsesFeature[&lt;uses-feature&gt;]
    Manifest --> Providers[&lt;provider&gt; authorities, exported, permissions, grantUriPermissions]
    Manifest --> Activities[&lt;activity&gt; label, theme, exported, launchMode, intentFilters]
    Manifest --> Services[&lt;service&gt; exported, foregroundServiceType, intentFilters]
    Manifest --> Receivers[&lt;receiver&gt; exported, intentFilters]
    Manifest --> ContentProviders[&lt;provider&gt; authorities, exported, readPermission, writePermission]

    App --> Activities
    App --> Services
    App --> Receivers
    App --> ContentProviders

    style Root fill:#f59e0b
    style App fill:#06b6d4
    style UsesSdk fill:#10b981
    style UsesPermission fill:#ef4444`}
      />

      <h2>The &lt;manifest&gt; Element</h2>

      <p>
        The root <code>&lt;manifest&gt;</code> element declares the package name — the Java-style
        unique identifier for the application — and version information. The package name becomes
        the default namespace for component class names and the authority prefix for content
        URIs. The manifest must contain exactly one <code>&lt;manifest&gt;</code> element with the
        <code>package</code> attribute.
      </p>

      <h2>Application Attributes</h2>

      <p>
        The <code>&lt;application&gt;</code> element is a container for all components and global
        application metadata. It sets the application icon, label, theme, backup behavior,
        debuggability, and the allowBackup permission. The application element does not declare
        individual components; component declarations are nested inside it.
      </p>

      <ul>
        <li><code>android:icon</code> — the application launcher icon</li>
        <li><code>android:label</code> — the user-visible name</li>
        <li><code>android:theme</code> — the base theme applied to activities</li>
        <li><code>android:allowBackup</code> — permits auto-backup of application data</li>
        <li><code>android:debuggable</code> — should only be set by the build system</li>
        <li><code>android:supportsRtl</code> — enables right-to-left layout mirroring</li>
      </ul>

      <h2>Component Declarations</h2>

      <h3>Activities</h3>

      <p>
        Every Activity must be declared with an <code>&lt;activity&gt;</code> element. Additional
        attributes include <code>android:launchMode</code> (standard, singleTop, singleTask,
        singleInstance), <code>android:taskAffinity</code>, <code>android:screenOrientation</code>,
        and nested <code>&lt;intent-filter&gt;</code> elements. The <code>android:exported</code>
        attribute must be declared explicitly on API 31+ when an intent filter is present.
      </p>

      <h3>Services</h3>

      <p>
        Services are declared with <code>&lt;service&gt;</code>. On Android 14+, a foreground
        service type must be specified via <code>android:foregroundServiceType</code> if the
        service calls <code>startForeground()</code>.
      </p>

      <h3>Broadcast Receivers</h3>

      <p>
        Static receivers are declared with <code>&lt;receiver&gt;</code>. If an intent filter is
        present, <code>android:exported</code> must be explicit on API 31+. On Android 8.0+,
        most implicit broadcasts are blocked for manifest receivers; the system only delivers
        explicit broadcasts and a short list of whitelisted system broadcasts.
      </p>

      <h3>Content Providers</h3>

      <p>
        Providers are declared with <code>&lt;provider&gt;</code>. Required attributes include
        <code>android:name</code>, <code>android:authorities</code>, and
        <code>android:exported</code>. Optional security attributes are
        <code>android:readPermission</code>, <code>android:writePermission</code>, and
        <code>android:grantUriPermissions</code>.
      </p>

      <h2>Intent Filters in the Manifest</h2>

      <p>
        An <code>&lt;intent-filter&gt;</code> element is nested inside a component declaration and
        defines the intents the component can receive. Multiple filters can be added to a single
        component to broaden the set of intents it accepts. Filters must declare at least one
        <code>&lt;action&gt;</code> and can optionally declare <code>&lt;data&gt;</code> elements
        (scheme, host, port, path, MIME type) and <code>&lt;category&gt;</code> elements.
      </p>

      <h2>Permissions</h2>

      <p>
        The manifest declares two kinds of permissions: permissions the application defines for
        others to use, and permissions the application requires from the system or other apps.
        Defining permissions is optional and appropriate only when the application exposes
        protected functionality or data. Requesting permissions uses
        <code>&lt;uses-permission&gt;</code>, and permission groups are defined with
        <code>&lt;permission-group&gt;</code>.
      </p>

      <h2>Uses-SDK and Uses-Feature</h2>

      <p>
        The <code>&lt;uses-sdk&gt;</code> element defines the minimum, target, and maximum API
        levels supported. The <code>minSdk</code> attribute gates features to prevent the app
        from being installed on incompatible devices. <code>targetSdk</code> tells the system to
        apply target-version compatibility behaviors. The <code>&lt;uses-feature&gt;</code>
        element declares hardware and software features, and its <code>required</code> attribute
        (defaulting to <code>true</code>) determines whether Google Play filters the app from
        devices lacking the feature.
      </p>

      <Callout type="warning" title="Missing Permission Consequences">
        Declaring a component in the manifest without the required permission attribute exposes
        it to unrestricted access. For example, a <code>&lt;provider&gt;</code> without
        <code>android:exported</code> defaults to exported on API 30 and below, potentially
        leaking private data to any application on the device. Always audit permission and
        export declarations before release.
      </Callout>

      <h2>Kotlin Example: Complete Manifest</h2>

      <CodeBlock
        title="AndroidManifest.xml"
        language="xml"
        code={`&lt;?xml version="1.0" encoding="utf-8"?&gt;
&lt;manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.newsapp"&gt;

    &lt;uses-sdk
        android:minSdkVersion="24"
        android:targetSdkVersion="34" /&gt;

    &lt;uses-permission android:name="android.permission.INTERNET" /&gt;
    &lt;uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" /&gt;

    &lt;application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="NewsApp"
        android:theme="@style/Theme.App"&gt;

        &lt;activity
            android:name=".MainActivity"
            android:exported="true"&gt;
            &lt;intent-filter&gt;
                &lt;action android:name="android.intent.action.MAIN" /&gt;
                &lt;category android:name="android.intent.category.LAUNCHER" /&gt;
            &lt;/intent-filter&gt;
        &lt;/activity&gt;

        &lt;activity
            android:name=".ArticleActivity"
            android:exported="false"&gt;
            &lt;intent-filter&gt;
                &lt;action android:name="android.intent.action.VIEW" /&gt;
                &lt;data android:scheme="https" android:host="news.example.com" /&gt;
                &lt;category android:name="android.intent.category.DEFAULT" /&gt;
                &lt;category android:name="android.intent.category.BROWSABLE" /&gt;
            &lt;/intent-filter&gt;
        &lt;/activity&gt;

        &lt;service
            android:name=".SyncService"
            android:exported="false"
            android:foregroundServiceType="dataSync" /&gt;

        &lt;receiver
            android:name=".ConnectivityReceiver"
            android:exported="false"&gt;
            &lt;intent-filter&gt;
                &lt;action android:name="android.net.conn.CONNECTIVITY_CHANGE" /&gt;
            &lt;/intent-filter&gt;
        &lt;/receiver&gt;

    &lt;/application&gt;
&lt;/manifest&gt;`}
      />

      <h2>Java Equivalent: Manifest (Structure Only)</h2>

      <p>
        The manifest is authored as XML and does not change between Kotlin and Java
        applications. Java apps use the same <code>AndroidManifest.xml</code> structure to
        declare activities, services, receivers, and permissions.
      </p>

      <Callout type="tip" title="Manifest Merging">
        Library modules, build flavors, and build variants may contribute their own manifest
        files. The Android Gradle Plugin merges these files using a defined precedence order.
        Use <code>tools:node="replace"</code> or <code>tools:node="remove"</code> in library
        manifests to control the merge outcome. Inspect the merged manifest with
        <code>Build &gt; Analyze APK</code> or the merged manifest viewer in Android Studio.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Declare <code>android:exported</code> explicitly for every component with an intent filter</li>
        <li>Set <code>minSdk</code> based on the lowest API level you genuinely support and test</li>
        <li>Do not set <code>android:debuggable="true"</code> in release builds</li>
        <li>Use <code>uses-feature android:required="false"</code> for optional hardware to avoid Play Store filtering</li>
        <li>Keep the manifest minimal; declare only the features and permissions the app actually uses</li>
        <li>Use <code>tools:node</code> attributes to control manifest merging from libraries</li>
        <li>Inspect the merged manifest before release to catch unintended declarations from dependencies</li>
      </ul>

      <h2>Common Mistakes</h2>

      <ul>
        <li>Forgetting to declare <code>CATEGORY_DEFAULT</code> in activity intent filters, breaking implicit intent resolution</li>
        <li>Omitting <code>android:exported</code> on API 31+, causing install failures</li>
        <li>Requesting permissions the app does not use, increasing user friction and review risk</li>
        <li>Declaring <code>uses-feature</code> without <code>required="false"</code>, filtering the app from devices lacking the feature</li>
        <li>Leaving the default <code>android:debuggable="true"</code> in release builds</li>
        <li>Relying on library manifests without auditing the merged output</li>
        <li>Using a package name that conflicts with another application</li>
      </ul>

      <h2>Interview Questions</h2>

      <ul>
        <li>What is the purpose of AndroidManifest.xml, and when is it parsed?</li>
        <li>What is the difference between <code>minSdk</code>, <code>targetSdk</code>, and <code>compileSdk</code>?</li>
        <li>Why must <code>android:exported</code> be declared explicitly on API 31+ for components with intent filters?</li>
        <li>How does manifest merging affect the final installed package?</li>
        <li>What happens if an application requests a permission but does not use the protected API?</li>
        <li>How does declaring <code>uses-feature required="false"</code> affect Google Play filtering?</li>
      </ul>

      <QuizCard
        question="What must be declared explicitly on API 31+ when a component has an intent filter?"
        options={['android:label', 'android:icon', 'android:exported', 'android:enabled']}
        correctIndex={2}
        explanation="android:exported must be declared explicitly for every component that has an intent filter on API level 31 (Android 12) and higher. If omitted, the application fails to install. The attribute controls whether the component can be launched by other applications."
      />

      <QuizCard
        question="Which manifest element declares the minimum API level the app supports?"
        options={['&lt;uses-sdk&gt;', '&lt;application&gt;', '&lt;manifest&gt;', '&lt;compatible-screens&gt;']}
        correctIndex={0}
        explanation="&lt;uses-sdk android:minSdkVersion=&quot;...&quot;&gt; declares the minimum API level. The application element does not contain API level attributes. &lt;compatible-screens&gt; is deprecated and should not be used for API targeting."
      />

      <QuizCard
        question="What is the default value of the required attribute in &lt;uses-feature&gt;?"
        options={['false', 'true', 'null', 'It must always be specified']}
        correctIndex={1}
        explanation="The required attribute defaults to true. This means that if you declare &lt;uses-feature android:name=&quot;android.hardware.camera&quot;&gt; without required=&quot;false&quot;, Google Play will filter the app from devices that lack a camera."
      />

      <ExerciseCard
        title="Restrict a Camera App to Phones Only"
        description="Assume you are building a camera app that requires both a camera and telephony (because it sends MMS). Declare the necessary uses-feature and uses-permission elements, then restrict the app so it is filtered from Android TV and Wear OS devices by adding a uses-feature for touchscreen."
        difficulty="Intermediate"
        solution={`&lt;uses-permission android:name="android.permission.CAMERA" /&gt;
&lt;uses-permission android:name="android.permission.SEND_MMS" /&gt;

&lt;uses-feature android:name="android.hardware.camera.any" required="true" /&gt;
&lt;uses-feature android:name="android.hardware.telephony" required="true" /&gt;
&lt;uses-feature android:name="android.hardware.type.watch" required="false" /&gt;
&lt;uses-feature android:name="android.hardware.type.television" required="false" /&gt;
&lt;uses-feature android:name="android.hardware.touchscreen" required="true" /&gt;`}
      />

      <ExerciseCard
        title="Deep Link an Article Activity"
        description="Declare an Activity that opens when the user taps a link like https://news.example.com/article?id=42. Use an intent filter with BROWSABLE and DEFAULT categories. Then write the Kotlin code that retrieves the id query parameter inside the Activity."
        difficulty="Intermediate"
        solution={`// Manifest
&lt;activity android:name=".ArticleActivity"&gt;
    &lt;intent-filter&gt;
        &lt;action android:name="android.intent.action.VIEW" /&gt;
        &lt;data android:scheme="https"
              android:host="news.example.com"
              android:pathPrefix="/article" /&gt;
        &lt;category android:name="android.intent.category.DEFAULT" /&gt;
        &lt;category android:name="android.intent.category.BROWSABLE" /&gt;
    &lt;/intent-filter&gt;
&lt;/activity&gt;

// Activity
class ArticleActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val uri = intent.data
        val articleId = uri?.getQueryParameter("id")
        // Load article
    }
}`}
      />

      <h2>Summary</h2>

      <p>
        The AndroidManifest.xml file is the single source of truth describing an application's
        components, permissions, and platform requirements to the Android system. It declares
        the package name, version information, API restrictions, hardware features, and access
        controls. Proper manifest structure prevents install failures, inadvertent component
        exposure, and Play Store filtering errors. Declaring components, permissions, and
        exported attributes explicitly and auditing the merged manifest are essential steps
        before shipping any release.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part1/intents" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Intents
        </Link>
        <Link to="/part2/linux-kernel" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Linux Kernel →
        </Link>
      </div>
    </div>
  )
}
