import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ResourcesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>The Resource System</h1>

      <h2>Definition</h2>
      <p>
        Android resources are externalized, compiled artifacts (XML, images, raw files) kept under
        <code> res/</code> in a module. At build time, the <code>aapt2</code> (Android Asset Packaging
        Tool) compiles them into a binary format and assigns each a stable integer ID in the
        generated <code>R.java</code> / <code>R.class</code>. At runtime, the
        <code>Resources</code> object resolves the correct variant for the current device
        configuration through a qualifier-matching algorithm.
      </p>

      <h2>The Resource Table</h2>
      <p>
        <code>aapt2</code> produces an <code>resources.arsc</code> file inside the APK containing a
        global resource table: a map from resource ID to (type, entry name, and a list of
        configuration-specific values). String, style, and array resources are stored as pooled,
        indexed entries; drawables and layouts reference files by path. The
        <code>AssetManager</code> loads <code>resources.arsc</code> and is the low-level handle that
        <code>Resources</code> uses to perform lookups.
      </p>

      <Diagram
        title="Resource Resolution Pipeline"
        chart={`flowchart TD
    A[res/values, res/layout, res/drawable-*] --> B[aapt2 compiles to binary + resources.arsc]
    B --> C[Generate R.java with integer IDs]
    B --> D[APK contains resources.arsc + res/ files]
    D --> E[Runtime: Resources.getDrawable / getString id]
    E --> F[AssetManager consults resources.arsc]
    F --> G[Match best configuration qualifier]
    G --> H[Return resolved resource]`}
      />

      <h2>Configuration Qualifiers</h2>
      <p>
        The device configuration is a tuple: locale, screen size/density, orientation, night mode,
        smallest width (<code>sw</code>), available width (<code>w</code>), API level
        (<code>v</code>), and more. Directories append qualifiers in a fixed precedence order, e.g.
        <code>res/values-en-rUS-land-night-v29/</code>. When a resource is requested, the framework
        computes the best-matching directory by applying qualifiers most-specific-first and discarding
        any directory whose qualifier conflicts with the current configuration. The MCC/MNC, language,
        and density qualifiers have the highest priority.
      </p>

      <CodeBlock
        title="Qualifier directory examples"
        language="text"
        code={`res/
  drawable-mdpi/        # ~160 dpi screens
  drawable-hdpi/        # ~240 dpi screens
  drawable-xhdpi/       # ~320 dpi screens
  values/               # default (fallback) strings
  values-es/            # Spanish locale
  values-night/         # night theme overrides
  layout-sw600dp/       # smallest width >= 600dp (7" tablets)
  layout-w720dp/        # current width >= 720dp
  mipmap-anydpi-v26/    # adaptive icons, API 26+`}
      />

      <h2>Resource Types</h2>
      <ul>
        <li><strong>values/</strong> &mdash; <code>strings.xml</code>, <code>dimens.xml</code>, <code>colors.xml</code>, <code>styles.xml</code>, <code>arrays.xml</code>, <code>plurals.xml</code>, <code>attrs.xml</code>.</li>
        <li><strong>layout/</strong> &mdash; view hierarchies in XML, inflated by <code>LayoutInflater</code>.</li>
        <li><strong>drawable/ &amp; mipmap/</strong> &mdash; bitmaps, nine-patches, vectors, adaptive icons.</li>
        <li><strong>menu/</strong> &mdash; option and context menus.</li>
        <li><strong>anim/ &amp; animator/</strong> &mdash; view animations and property animations.</li>
        <li><strong>raw/</strong> &mdash; arbitrary files accessed as a stream via <code>openRawResource</code>.</li>
        <li><strong>xml/</strong> &mdash; arbitrary XML read via <code>getXml</code> (e.g. <code>PreferenceScreen</code>).</li>
        <li><strong>font/</strong> &mdash; font resources, including downloadable fonts.</li>
      </ul>

      <CodeBlock
        title="Accessing resources in code"
        language="kotlin"
        code={`val appName = resources.getString(R.string.app_name)
val icon = ResourcesCompat.getDrawable(resources, R.drawable.ic_launcher, theme)
val density = resources.displayMetrics.density

// Typed access with theme applied (required for ?attr/ references)
val typed = obtainStyledAttributes(intArrayOf(R.attr.colorPrimary))
val primary = typed.getColor(0, 0)
typed.recycle()`}
      />

      <h2>R.java</h2>
      <p>
        <code>R</code> is a generated class with nested static final <code>int</code> fields grouped
        by type (<code>R.string</code>, <code>R.drawable</code>, <code>R.id</code>,
        <code>R.layout</code>). IDs are partitioned by package to avoid collisions: application
        resources live in the app's <code>R</code>; library resources are namespaced under the
        library's package (since AAPT2 namespace enforcement, <code>@lib/pkg:drawable/x</code>). The
        same integer IDs are stable within a build but not across builds, so they must never be
        persisted. <code>R</code> is regenerated on every build that changes resources.
      </p>

      <CodeBlock
        title="Generated R.java fragment"
        language="java"
        code={`public final class R {
    public static final class string {
        public static final int app_name = 0x7f0a0012;
        public static final int greeting = 0x7f0a0013;
    }
    public static final class drawable {
        public static final int ic_launcher = 0x7f020000;
    }
    public static final class id {
        public static final int submit_button = 0x7f070008;
    }
}`}
      />

      <Callout type="note" title="ID namespaces">
        Resource IDs use the high byte for the package (0x7f for the app), the next for the type, and
        the low two bytes for the entry index. Library modules get distinct package bytes so the same
        name in app and library does not collide. This is why referencing a library resource by a
        plain <code>@drawable/x</code> still resolves to the correct package at link time.
      </Callout>

      <h2>Runtime Configuration Changes</h2>
      <p>
        When the configuration changes (rotation, locale switch, dark mode toggle), the
        <code>Resources</code> object for the active <code>Context</code> is swapped for one bound to
        the new configuration. Activities are, by default, recreated so that the correct qualified
        resources are re-inflated. The <code>Configuration</code> object exposed through
        <code>resources.configuration</code> reflects the active qualifier set at any moment.
      </p>

      <Diagram
        title="Qualifier Matching Precedence"
        chart={`flowchart LR
    Q1[MCC/MNC] --> Q2[Language]
    Q2 --> Q3[Smallest Width sw]
    Q3 --> Q4[Available Width w / Height h]
    Q4 --> Q5[Orientation]
    Q5 --> Q6[Night Mode]
    Q6 --> Q7[Screen Density dpi]
    Q7 --> Q8[API Level v]`}
      />

      <CodeBlock
        title="Checking active configuration in code"
        language="kotlin"
        code={`val config = resources.configuration
val isNight = (config.uiMode and Configuration.UI_MODE_NIGHT_MASK) ==
    Configuration.UI_MODE_NIGHT_YES
val densityDpi = config.densityDpi
val locale = if (Build.VERSION.SDK_INT >= 24) {
    config.locales[0]
} else {
    @Suppress("DEPRECATION") config.locale
}`}
      />

      <QuizCard
        question="How does Android pick which qualified directory to use at runtime?"
        options={[
          'It always uses the directory with the most qualifiers',
          'It discards directories whose qualifier conflicts with the current device config, then picks the best remaining match by qualifier precedence',
          'It randomly samples and caches the first match',
          'It merges all matching directories into one',
        ]}
        correctIndex={1}
        explanation="The framework eliminates any qualified directory that contradicts the live device configuration, then selects the best surviving match using the fixed qualifier precedence order (MCC/MNC, language, size, etc.)."
      />

      <QuizCard
        question="Why must you never persist a resource ID such as R.drawable.ic_launcher?"
        options={[
          'Resource IDs change between builds',
          'Resource IDs are too large to store',
          'Resource IDs are private to the app process',
          'Resource IDs are strings, not integers',
        ]}
        correctIndex={0}
        explanation="R.java is regenerated on each build, and integer IDs are not guaranteed stable across builds or across app updates. Persisting an ID and reading it back later can resolve to a completely different resource."
      />

      <ExerciseCard
        title="Density-Aware Resource Setup"
        description="Add a string in values/, a Spanish translation in values-es/, a night-mode color override in values-night/, and a 600dp tablet layout in layout-sw600dp/. Then write code that logs which configuration is active after toggling system dark mode and changing the device language, confirming the framework selects the correct variant."
        difficulty="Beginner"
        solution={`1. res/values/strings.xml   -> <string name="hello">Hello</string>
2. res/values-es/strings.xml -> <string name="hello">Hola</string>
3. res/values/colors.xml     -> <color name="bg">#FFFFFF</color>
4. res/values-night/colors.xml -> <color name="bg">#000000</color>
5. res/layout/activity_main.xml        (phone layout)
6. res/layout-sw600dp/activity_main.xml (tablet layout)

Log:
Log.d("cfg", getString(R.string.hello))           // changes with locale
Log.d("cfg", resources.configuration.toString())  // shows uiMode night flag, locale
// After toggling dark mode the activity recreates and R.color.bg resolves
// to the night variant automatically.`}
      />

      <h2>Summary</h2>
      <p>
        The Android resource system externalizes UI content into compiled, ID-indexed artifacts. The
        build tool (<code>aapt2</code>) produces <code>resources.arsc</code> and the
        <code>R</code> class; at runtime <code>Resources</code> + <code>AssetManager</code> select the
        best-matching qualified variant for the live device configuration. Qualifier precedence and
        ID namespacing are the mechanisms that make localization, density scaling, and theming
        work without code branches.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/layouts" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Layouts
        </Link>
        <Link to="/part3/assets" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Assets →
        </Link>
      </div>
    </div>
  )
}
