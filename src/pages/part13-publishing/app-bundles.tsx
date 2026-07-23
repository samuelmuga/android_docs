import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AppBundlesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>App Bundles</h1>

      <h2>Definition</h2>
      <p>
        An Android App Bundle (AAB) is a publishing format that defers APK generation and
        signing to Google Play. Instead of uploading a universal APK, developers upload an AAB
        containing all compiled code and resources. Google Play then generates and serves
        optimized APKs tailored to each user device configuration, reducing download size and
        enabling dynamic feature delivery.
      </p>

      <h2>Purpose</h2>
      <p>
        The Android App Bundle replaces the legacy universal APK publishing model. It enables
        Google Play to serve only the resources and native libraries required for a specific
        device, reducing app download sizes by an average of 15% compared to universal APKs.
        App Bundles are also the entry point for Play Feature Delivery, which allows developers
        to deliver optional features on-demand rather than at install time.
      </p>

      <Diagram
        title="App Bundle to Split APK Delivery"
        chart={`flowchart TD
    DEV[Developer] -->|uploads| AAB[Android App Bundle<br/>(.aab)]
    AAB -->|analyzed by| GPS[Google Play Store]
    GPS -->|generates| BASE[Base APK]
    GPS -->|generates| CONF[Configuration APKs]
    GPS -->|generates| DYN[Dynamic Feature APKs]

    USER[End User] -->|requests app| GPS
    GPS -->|serves| BASE
    GPS -->|serves| CONF
    GPS -->|serves| DYN
    USER -->|installs| APP[Optimized App]

    style AAB fill:#06b6d4
    style GPS fill:#f59e0b
    style BASE fill:#8b5cf6
    style DYN fill:#10b981`}
      />

      <h2>bundletool</h2>
      <p>
        <code>bundletool</code> is the command-line utility provided by Google to build, sign,
        and validate app bundles locally. It allows developers to generate APK sets from an AAB
        and install them on connected devices or emulators for testing before uploading to the
        Play Console. The tool is also used internally by Google Play to generate split APKs.
      </p>

      <CodeBlock
        title="Building and Testing with bundletool"
        language="bash"
        code={`# Build the app bundle with Gradle
./gradlew bundleRelease

# Validate the bundle structure
bundletool validate --bundle=app-release.aab

# Generate a universal APK set (all features in one APK)
bundletool build-apks 
  --bundle=app-release.aab 
  --output=app.apks 
  --mode=universal

# Install on a connected device or emulator
bundletool install-apks --apks=app.apks`}
      />

      <h2>Dynamic Delivery and Split APKs</h2>
      <p>
        Dynamic Delivery is the mechanism by which Google Play serves split APKs from an app
        bundle. The Play Store generates three primary APK types: the base APK contains code
        and resources common to all device configurations; configuration APKs supply language,
        screen density, ABI, or locale-specific resources; dynamic feature APKs provide optional
        functionality that can be downloaded after the base install.
      </p>

      <CodeBlock
        title="Enabling Dynamic Feature Modules"
        language="kotlin"
        code={`// settings.gradle
include ':app'
include ':feature_watch'

// app/build.gradle.kts
android {
    dynamicFeatures = [':feature_watch']
}`}
      />

      <h2>Play Feature Delivery</h2>
      <p>
        Play Feature Delivery extends Dynamic Delivery by controlling when and how dynamic
        feature modules are downloaded. Delivery options include install-time (included in the
        base install), on-demand (downloaded when requested), conditional (downloaded
        automatically based on user attributes), and instant (available through Google Play
        Instant without installation).
      </p>

      <CodeBlock
        title="On-Demand Module Installation"
        language="kotlin"
        code={`class WatchFeatureModule : SplitCompatInstallActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val manager = SplitInstallManagerFactory.create(this)

        val request = SplitInstallRequest.newBuilder()
            .addModule("feature_watch")
            .build()

        manager.startInstall(request)
            .addOnSuccessListener { /* installing or installed */ }
            .addOnFailureListener { exception ->
                Log.e("SplitInstall", "Failed to install module", exception)
            }
    }

    override fun onResume() {
        super.onResume()
        val manager = SplitInstallManagerFactory.create(this)
        if (manager.installedModules.contains("feature_watch")) {
            // Feature is available; start the watch activity
        }
    }
}`}
      />

      <h2>Signing Configuration</h2>
      <p>
        When using app bundles, developers must enroll in Play App Signing. Google Play manages
        the app signing key, generates optimized APKs, and resigns them with the app signing
        certificate before distribution. The developer uses an upload key to authenticate with
        the Play Console. The upload key can be rotated if compromised, but the app signing key
        cannot.
      </p>

      <CodeBlock
        title="Gradle Signing Configuration"
        language="kotlin"
        code={`android {
    signingConfigs {
        create("release") {
            storeFile = file("keystore.jks")
            storePassword = System.getenv("KEYSTORE_PASSWORD")
            keyAlias = "upload"
            keyPassword = System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {
        getByName("release") {
            signingConfig = signingConfigs.getByName("release")
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
}`}
      />

      <Callout type="note" title="App Signing by Google Play">
        When using app bundles, you must enroll in Play App Signing. Google Play manages your
        app signing key, generates optimized APKs, and resigns them with the app signing
        certificate before distribution. Ensure you back up your upload key and enable Play
        App Signing before uploading your first AAB.
      </Callout>

      <QuizCard
        question="What is the primary benefit of Android App Bundles over universal APKs?"
        options={['Faster build times', 'Reduced download size through dynamic delivery', 'Eliminates the need for code signing', 'Increases runtime performance']}
        correctIndex={1}
        explanation="App Bundles enable Google Play to generate device-specific split APKs, delivering only the code and resources required for a particular device. This significantly reduces download size for users."
      />

      <QuizCard
        question="Which utility validates and generates APK sets from an AAB?"
        options={['apksigner', 'zipalign', 'bundletool', 'adb']}
        correctIndex={2}
        explanation="bundletool is the official command-line utility to build, validate, and generate APKs from an Android App Bundle. It is used both locally and by the Play Console."
      />

      <ExerciseCard
        title="Convert a Project to App Bundle"
        description="Update an existing project's build configuration to produce an Android App Bundle instead of a universal APK. Configure a dynamic feature module for an on-demand feature and test loading it with SplitInstallManager."
        difficulty="Intermediate"
        solution={`// app/build.gradle.kts
android {
    dynamicFeatures = [':feature_camera']
}

// feature_camera/build.gradle.kts
android {
    baseFeature = true
}

// Loading the module
val manager = SplitInstallManagerFactory.create(context)
val request = SplitInstallRequest.newBuilder()
    .addModule("feature_camera")
    .build()
manager.startInstall(request)`}
      />

      <h2>Summary</h2>
      <p>
        App Bundles replace universal APKs by deferring APK generation to Google Play. The
        bundle contains all code and resources; the store produces base, configuration, and
        dynamic feature APKs tailored to each device. Dynamic Delivery and Play Feature
        Delivery enable on-demand, conditional, and instant feature distribution. Developers
        build with <code>bundletool</code>, test split APK installation locally, and enroll in
        Play App Signing to ensure secure and optimized delivery.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part12/compose-testing" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Compose Testing
        </Link>
        <Link to="/part13/play-console" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Play Console →
        </Link>
      </div>
    </div>
  )
}
