import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function StylesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Styles &amp; Themes</h1>

      <h2>Definition</h2>
      <p>
        A <strong>style</strong> is a named collection of attribute values applied to a single
        <code>View</code> at inflation time, encoded in <code>res/values/styles.xml</code> as a
        <code>&lt;style&gt;</code> element. A <strong>theme</strong> is a special style applied to an
        entire <code>Context</code> (an <code>Activity</code>, an <code>Application</code>, or a
        <code>ViewGroup</code> subtree) that supplies default values for <code>?attr/</code>
        references used throughout that context. Styles change one widget; themes set the baseline that
        every widget inherits unless it specifies its own value.
      </p>

      <h2>How Attributes Resolve</h2>
      <p>
        During inflation, <code>LayoutInflater</code> builds each view through its
        <code>Context</code>&rsquo;s <code>Resources.Theme</code>. When an attribute is written as
        <code>?attr/colorPrimary</code>, the framework queries the active theme for the attribute
        named <code>colorPrimary</code> and substitutes its value. This means the same layout XML
        resolves to different colors, dimensions, and drawables depending on which theme the hosting
        <code>Context</code> was created with. The lookup chain for any attribute is: the view&rsquo;s
        own style, then the theme, then the theme&rsquo;s parent chain, then the platform base theme.
      </p>

      <Diagram
        title="Attribute Resolution Chain"
        chart={`flowchart TD
    A[View attribute ?attr/colorPrimary] --> B{View has own style value?}
    B -->|yes| C[use view style]
    B -->|no| D{Theme defines colorPrimary?}
    D -->|yes| E[use theme value]
    D -->|no| F[walk theme parent chain]
    F --> G[platform base theme]
    G --> H[final resolved value]`}
      />

      <h2>Styles</h2>
      <p>
        A style is declared with <code>&lt;style name="MyButton" parent="..."&gt;</code> containing
        <code>&lt;item name="..."&gt;</code> entries. The <code>parent</code> attribute (or the
        dotted <code>Parent.Child</code> naming convention for same-package inheritance) determines
        which style the items are merged onto. Items that are not view-specific attributes (for
        example <code>android:textColor</code>) are applied to the view directly; items that are theme
        attributes (<code>colorPrimary</code>) only take effect when the style is used as a theme.
      </p>

      <CodeBlock
        title="Defining and applying a style"
        kotlin={`<!-- res/values/styles.xml -->
<style name="Widget.MyApp.Button" parent="Widget.MaterialComponents.Button">
    <item name="android:minHeight">48dp</item>
    <item name="android:paddingHorizontal">16dp</item>
    <item name="cornerFamily">rounded</item>
    <item name="cornerSize">8dp</item>
</style>

// In Kotlin, apply programmatically
val btn = Button(ContextThemeWrapper(context, R.style.Widget_MyApp_Button))
// or reference from XML via style="@style/Widget.MyApp.Button"`}
        java={`<!-- res/values/styles.xml -->
<style name="Widget.MyApp.Button" parent="Widget.MaterialComponents.Button">
    <item name="android:minHeight">48dp</item>
    <item name="android:paddingHorizontal">16dp</item>
    <item name="cornerFamily">rounded</item>
    <item name="cornerSize">8dp</item>
</style>

// In Java, apply programmatically
Button btn = new Button(new ContextThemeWrapper(context, R.style.Widget_MyApp_Button));
// or reference from XML via style="@style/Widget.MyApp.Button"`}
      />

      <h2>Themes</h2>
      <p>
        A theme is simply a style assigned through <code>android:theme</code> on the
        <code>&lt;application&gt;</code> or <code>&lt;activity&gt;</code> tag in the manifest, or via
        <code>setTheme()</code> before <code>setContentView()</code>. Themes define the
        <code>?attr/</code> values used by every widget that does not override them. Material
        Components ships <code>Theme.MaterialComponents.*</code>, which layers app-level color and
        typography attributes on top of the platform <code>Platform.MaterialComponents</code> theme.
      </p>

      <CodeBlock
        title="Application theme with Material Components"
        kotlin={`<!-- res/values/themes.xml -->
<style name="Theme.MyApp" parent="Theme.MaterialComponents.DayNight.NoActionBar">
    <item name="colorPrimary">@color/brand_primary</item>
    <item name="colorPrimaryVariant">@color/brand_primary_dark</item>
    <item name="colorOnPrimary">@color/white</item>
    <item name="colorSecondary">@color/brand_secondary</item>
    <item name="colorSurface">@color/surface</item>
    <item name="android:colorBackground">@color/background</item>
    <item name="textAppearanceHeadline6">@style/TextAppearance.MyApp.Headline6</item>
</style>

// Applying a theme to a single Activity
<activity
    android:name=".SettingsActivity"
    android:theme="@style/Theme.MyApp" />`}
        java={`<!-- res/values/themes.xml -->
<style name="Theme.MyApp" parent="Theme.MaterialComponents.DayNight.NoActionBar">
    <item name="colorPrimary">@color/brand_primary</item>
    <item name="colorPrimaryVariant">@color/brand_primary_dark</item>
    <item name="colorOnPrimary">@color/white</item>
    <item name="colorSecondary">@color/brand_secondary</item>
    <item name="colorSurface">@color/surface</item>
    <item name="android:colorBackground">@color/background</item>
    <item name="textAppearanceHeadline6">@style/TextAppearance.MyApp.Headline6</item>
</style>

// Applying a theme in Java, before setContentView
@Override
protected void onCreate(Bundle savedInstanceState) {
    setTheme(R.style.Theme_MyApp);
    super.onCreate(savedInstanceState);
    setContentView(R.layout.activity_main);
}`}
      />

      <h2>Theme Overlays</h2>
      <p>
        A <strong>theme overlay</strong> is a theme whose <code>parent</code> is the special
        marker <code>ThemeOverlay</code> (e.g. <code>ThemeOverlay.MaterialComponents.Dark</code>).
        Overlays intentionally declare only a handful of attributes and are meant to be applied on top
        of an existing theme for a subtree, via <code>android:theme</code> on a
        <code>ViewGroup</code>. Because an overlay does not set <code>colorBackground</code> or
        window attributes, applying it does not repaint the whole screen &mdash; it only rebinds the
        few <code>?attr/</code> values it overrides for its descendants. This is the mechanism behind
        a dark toolbar on a light screen.
      </p>

      <CodeBlock
        title="Applying a theme overlay to a subtree"
        kotlin={`<!-- res/values/themes.xml -->
<style name="ThemeOverlay.MyApp.DarkToolbar" parent="ThemeOverlay.MaterialComponents.Dark">
    <item name="colorPrimary">@color/brand_primary</item>
    <item name="colorOnPrimary">@color/white</item>
</style>

<!-- In layout: only the toolbar and its children become dark-themed -->
<LinearLayout android:layout_width="match_parent" android:layout_height="match_parent">
    <com.google.android.material.appbar.MaterialToolbar
        android:theme="@style/ThemeOverlay.MyApp.DarkToolbar"
        android:layout_width="match_parent"
        android:layout_height="?attr/actionBarSize" />
</LinearLayout>`}
        java={`<!-- res/values/themes.xml -->
<style name="ThemeOverlay.MyApp.DarkToolbar" parent="ThemeOverlay.MaterialComponents.Dark">
    <item name="colorPrimary">@color/brand_primary</item>
    <item name="colorOnPrimary">@color/white</item>
</style>

// In Java you can wrap any view's context to achieve the same
ViewGroup toolbarHost = findViewById(R.id.toolbar_host);
ContextThemeWrapper wrapped =
    new ContextThemeWrapper(toolbarHost.getContext(), R.style.ThemeOverlay_MyApp_DarkToolbar);
LayoutInflater.from(wrapped).inflate(R.layout.toolbar, toolbarHost, true);`}
      />

      <Callout type="note" title="Overlay vs full theme">
        A full theme sets window background, status bar color, and dozens of attributes; applying it to
        a subtree would visually replace the screen background. A theme overlay declares almost
        nothing except the attributes you want to flip, so it composes with the surrounding theme
        instead of replacing it. Use overlays for localized context changes and full themes for
        top-level <code>Activity</code>/<code>Application</code> scope.
      </Callout>

      <h2>Day/Night Themes</h2>
      <p>
        AppCompat and Material Components support a <code>DayNight</code> theme variant that switches
        between a <code>values/</code> (light) and <code>values-night/</code> (dark) set of
        resources based on the system <code>uiMode</code> night flag. The mode is governed by
        <code>AppCompatDelegate.setDefaultNightMode()</code>, which accepts
        <code>MODE_NIGHT_FOLLOW_SYSTEM</code>, <code>MODE_NIGHT_YES</code>,
        <code>MODE_NIGHT_NO</code>, and <code>MODE_NIGHT_AUTO_BATTERY</code>. When the mode changes,
        the <code>Resources.Theme</code> of each <code>Context</code> is invalidated and the
        <code>Activity</code> is recreated (unless
        <code>configChanges="uiMode"</code> is handled manually) so that
        <code>?attr/</code> references rebind to the night-qualified values.
      </p>

      <Diagram
        title="Day/Night Resolution"
        chart={`flowchart TD
    A[AppCompatDelegate.setDefaultNightMode] --> B[update uiMode night flag]
    B --> C{Activity recreate?}
    C -->|default| D[Activity destroyed + recreated]
    D --> E[new Resources.Theme bound to -night config]
    E --> F[?attr/colorSurface -> values-night color]
    C -->|configChanges=uiMode| G[onConfigurationChanged]
    G --> H[manual theme re-apply + view refresh]`}
      />

      <CodeBlock
        title="Switching night mode in code"
        kotlin={`// Persist user choice and apply globally
AppCompatDelegate.setDefaultNightMode(AppCompatDelegate.MODE_NIGHT_YES)

// Per-Activity override that ignores the global default
AppCompatDelegate.setLocalNightMode(AppCompatDelegate.MODE_NIGHT_NO)

// React to the theme being applied
override fun onNightModeChanged(mode: Int) {
    val dark = mode == AppCompatDelegate.MODE_NIGHT_YES
    binding.root.isActivated = dark
}`}
        java={`// Persist user choice and apply globally
AppCompatDelegate.setDefaultNightMode(AppCompatDelegate.MODE_NIGHT_YES);

// Per-Activity override that ignores the global default
AppCompatDelegate.setLocalNightMode(AppCompatDelegate.MODE_NIGHT_NO);

// React to the theme being applied
@Override
public void onNightModeChanged(int mode) {
    boolean dark = mode == AppCompatDelegate.MODE_NIGHT_YES;
    binding.root.setActivated(dark);
}`}
      />

      <h2>Material Themes and the Bridge</h2>
      <p>
        The Material Components library splits a theme into <strong>bridge</strong> attributes that
        map onto framework attributes. <code>Theme.MaterialComponents</code> defines Material-specific
        attributes (<code>colorSecondary</code>, <code>shapeAppearanceMediumComponent</code>,
        <code>elevationOverlayEnabled</code>) and routes them into the framework
        <code>android:</code> attributes that widgets actually read. When migrating a legacy
        <code>Theme.AppCompat</code> app, switching the parent to
        <code>Theme.MaterialComponents.Bridge</code> lets Material widgets render correctly while
        non-Material framework widgets keep their old look, avoiding an all-at-once rewrite.
      </p>

      <h2>Default Style and the defStyleAttr Mechanism</h2>
      <p>
        When a view is inflated, its constructor receives three style sources: a direct
        <code>style</code> XML attribute, a theme-level <code>defStyleAttr</code> (the attribute in
        the theme that points to the widget&rsquo;s default style), and a
        <code>defStyleRes</code> fallback. The precedence at resolution time is: explicit
        <code>style</code> &gt; <code>defStyleAttr</code> theme value &gt;
        <code>defStyleRes</code> &gt; base attributes. This is why setting
        <code>materialButtonStyle</code> in your theme changes every
        <code>MaterialButton</code> without touching layout files.
      </p>

      <CodeBlock
        title="Overriding the default style for a widget family"
        kotlin={`<!-- res/values/themes.xml -->
<style name="Theme.MyApp" parent="Theme.MaterialComponents.DayNight">
    <!-- Every MaterialButton now uses our styled default -->
    <item name="materialButtonStyle">@style/Widget.MyApp.Button</item>
</style>

<!-- res/values/styles.xml -->
<style name="Widget.MyApp.Button" parent="Widget.MaterialComponents.Button">
    <item name="cornerSize">12dp</item>
    <item name="android:minHeight">52dp</item>
</style>`}
        java={`<!-- res/values/themes.xml -->
<style name="Theme.MyApp" parent="Theme.MaterialComponents.DayNight">
    <!-- Every MaterialButton now uses our styled default -->
    <item name="materialButtonStyle">@style/Widget.MyApp.Button</item>
</style>

<!-- res/values/styles.xml -->
<style name="Widget.MyApp.Button" parent="Widget.MaterialComponents.Button">
    <item name="cornerSize">12dp</item>
    <item name="android:minHeight">52dp</item>
</style>`}
      />

      <QuizCard
        question="What is the difference between a style and a theme?"
        options={[
          'A style applies to a Context subtree; a theme applies to a single View',
          'A style is a named set of attribute values for one View; a theme is a style applied to a whole Context that supplies ?attr/ defaults',
          'Themes are compiled, styles are not',
          'Styles only affect colors; themes only affect dimensions',
        ]}
        correctIndex={1}
        explanation="A style changes a single widget it is attached to. A theme is a style assigned to an Activity/Application/subtree that becomes the source of ?attr/ references for every descendant that does not override them."
      />

      <QuizCard
        question="Why must a theme overlay declare only a few attributes?"
        options={[
          'Because overlays are limited by the compiler to three items',
          'Because an overlay is composed on top of the existing theme; declaring window/background attributes would repaint the whole subtree instead of just flipping the intended values',
          'Because overlays cannot read color resources',
          'Because overlays only work on API 21+ and are size-limited',
        ]}
        correctIndex={1}
        explanation="Theme overlays are meant to rebind just the attributes you want changed for a subtree. If they set colorBackground or window attributes, the visual effect would replace the surrounding theme rather than compose with it."
      />

      <ExerciseCard
        title="Implement a Reversible Dark Toolbar"
        description="Create a light app theme and a dark ThemeOverlay. Apply the overlay to a MaterialToolbar so the toolbar is dark while the rest of the screen is light. Then add a toggle that switches the entire Activity between DayNight modes using AppCompatDelegate and confirm the toolbar still reads correctly in both states."
        difficulty="Intermediate"
        solution={`<!-- res/values/themes.xml -->
<style name="Theme.MyApp" parent="Theme.MaterialComponents.DayNight.NoActionBar">
    <item name="colorPrimary">@color/brand</item>
    <item name="android:colorBackground">@color/background</item>
</style>
<style name="ThemeOverlay.MyApp.DarkToolbar" parent="ThemeOverlay.MaterialComponents.Dark">
    <item name="colorPrimary">@color/brand</item>
</style>

<!-- layout -->
<com.google.android.material.appbar.MaterialToolbar
    android:id="@+id/toolbar"
    android:theme="@style/ThemeOverlay.MyApp.DarkToolbar"
    android:layout_width="match_parent"
    android:layout_height="?attr/actionBarSize" />

// Kotlin toggle
fun toggleNight() {
    val current = AppCompatDelegate.getDefaultNightMode()
    val next = if (current == AppCompatDelegate.MODE_NIGHT_YES)
        AppCompatDelegate.MODE_NIGHT_NO else AppCompatDelegate.MODE_NIGHT_YES
    AppCompatDelegate.setDefaultNightMode(next)
}
// Because DayNight is used, the Activity recreates and the dark
// toolbar overlay continues to resolve its ?attr/ values correctly.`}
      />

      <h2>Summary</h2>
      <p>
        Styles and themes are compile-time declarations of attribute values resolved at inflation
        through a <code>Context</code>&rsquo;s <code>Resources.Theme</code>. A style customizes one
        view; a theme supplies <code>?attr/</code> defaults for a whole context; a theme overlay
        composes a small set of overrides onto an existing theme for a subtree. Day/Night themes swap
        qualified resources by toggling the <code>uiMode</code> flag, and Material themes bridge
        library attributes onto framework ones. The <code>defStyleAttr</code> mechanism lets a theme
        redefine a widget family&rsquo;s default appearance globally.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/assets" className="text-primary hover:text-primary-dark text-sm font-medium">
          &larr; Previous: Assets
        </Link>
        <Link to="/part3/drawables" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Drawables &rarr;
        </Link>
      </div>
    </div>
  )
}
