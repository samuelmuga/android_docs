import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function Material3Page() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Material 3 Components and Theming</h1>

      <h2>Definition</h2>
      <p>
        Material Design 3 (M3) is the recommended design system for Android and Compose. In Compose
        it is delivered through the <code>material3</code> artifact, which provides composables
        (<code>Button</code>, <code>TopAppBar</code>, <code>NavigationBar</code>) and a theme model
        centered on <code>MaterialTheme</code>, <code>ColorScheme</code>, <code>Typography</code>,
        and <code>Shapes</code>. M3 introduces dynamic color derived from a user's wallpaper and
        tonal elevation.
      </p>

      <h2>MaterialTheme and ColorScheme</h2>
      <p>
        <code>MaterialTheme</code> provides theme values through composition-local providers. The
        color container is a <code>ColorScheme</code> holding semantic slots: <code>primary</code>,
        <code>onPrimary</code>, <code>secondary</code>, <code>tertiary</code>,
        <code>surface</code>, <code>surfaceVariant</code>, <code>background</code>, and their
        <code>on*</code> counterparts. Components read these slots via
        <code>MaterialTheme.colorScheme</code>. A <code>ColorScheme</code> is generated either from a
        seed color (<code>lightColorScheme(seedColor)</code>) or from dynamic color.
      </p>

      <Diagram
        title="MaterialTheme composition structure"
        chart={`flowchart TD
    MT[MaterialTheme] --> CS[ColorScheme]
    MT --> T[Typography]
    MT --> S[Shapes]
    CS --> P[primary / onPrimary]
    CS --> SV[surfaceVariant]
    C[Button] -->|reads| CS
    C -->|reads| T`}
      />

      <CodeBlock
        title="Defining a Material 3 theme"
        kotlin={`import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Color(0xFF6750A4),
    secondary = Color(0xFF625B71),
    tertiary = Color(0xFF7D5260)
)

@Composable
fun HandbookTheme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit
) {
    val colors = if (darkTheme) darkColorScheme() else LightColors
    MaterialTheme(
        colorScheme = colors,
        typography = Typography(),
        shapes = Shapes(),
        content = content
    )
}`}
        java={`// Theming is Kotlin/Compose-only; no Java equivalent for composables.`}
      />

      <h2>Dynamic Color</h2>
      <p>
        Dynamic color reads a wallpaper-derived palette via the Android <code>WallpaperManager</code>{' '}
        and <code>DynamicColors</code> API (Android 12+/API 31). In Compose, calling
        <code>dynamicLightColorScheme(context)</code> or
        <code>dynamicDarkColorScheme(context)</code> returns a <code>ColorScheme</code> built from the
        system accent. Apps should fall back to a seed-based scheme on unsupported devices.
      </p>

      <CodeBlock
        title="Dynamic color with fallback"
        language="kotlin"
        code={`import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.foundation.isSystemInDarkTheme
import android.content.res.Configuration
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

@Composable
fun HandbookTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    content: @Composable () -> Unit
) {
    val ctx = LocalContext.current
    val colors = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ->
            if (darkTheme) dynamicDarkColorScheme(ctx)
            else dynamicLightColorScheme(ctx)
        darkTheme -> darkColorScheme()
        else -> lightColorScheme()
    }
    MaterialTheme(colorScheme = colors, content = content)
}`}
      />

      <Callout type="tip" title="Graceful degradation">
        Always provide a static seed-based ColorScheme as the fallback. Devices below API 31 and some
        OEM ROMs do not expose a dynamic palette, and dynamicLightColorScheme throws on unsupported
        versions.
      </Callout>

      <h2>Common M3 Components</h2>
      <p>
        M3 ships surface-styled components with built-in state layers: <code>Button</code> /
        <code>FilledTonalButton</code> / <code>OutlinedButton</code>, <code>TextButton</code>,
        <code>TopAppBar</code>, <code>NavigationBar</code> with <code>NavigationBarItem</code>,
        <code>Card</code> / <code>ElevatedCard</code>, <code>Switch</code>, <code>Slider</code>,
        <code>FloatingActionButton</code>, and <code>ModalNavigationDrawer</code>. All consume the
        active <code>ColorScheme</code> and <code>Typography</code> from <code>MaterialTheme</code>.
      </p>

      <CodeBlock
        title="M3 navigation bar and FAB"
        language="kotlin"
        code={`import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier

@Composable
fun ScaffoldDemo(onFab: () -> Unit) {
    var selected by remember { mutableStateOf(0) }
    Scaffold(
        topBar = { TopAppBar(title = { Text("Handbook") }) },
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = selected == 0,
                    onClick = { selected = 0 },
                    icon = { Icon(Icons.Default.Home, null) },
                    label = { Text("Home") }
                )
                NavigationBarItem(
                    selected = selected == 1,
                    onClick = { selected = 1 },
                    icon = { Icon(Icons.Default.Settings, null) },
                    label = { Text("Settings") }
                )
            }
        },
        floatingActionButton = {
            FloatingActionButton(onClick = onFab) {
                Icon(Icons.Default.Add, null)
            }
        }
    ) { padding ->
        Text("Content", Modifier.padding(padding))
    }
}`}
      />

      <h2>Typography and Shapes</h2>
      <p>
        <code>Typography</code> defines a scale of <code>TextStyle</code> slots
        (<code>displayLarge</code>, <code>headlineMedium</code>, <code>bodyLarge</code>,
        <code>labelSmall</code>, etc.). <code>Shapes</code> maps semantic categories
        (<code>small</code>, <code>medium</code>, <code>large</code>, plus <code>extraSmall</code>,
        <code>extraLarge</code>) to <code>CornerBasedShape</code> values. Components reference these
        slots so a single theme change restyles every surface.
      </p>

      <Diagram
        title="Tonal palette generation"
        chart={`flowchart LR
    W[Wallpaper] --> D[System dynamic palette]
    S[Seed color] --> G[M3 tonal palettes]
    D --> CS[ColorScheme]
    G --> CS
    CS --> UI[Components]`}
      />

      <CodeBlock
        title="Custom typography and shapes"
        language="kotlin"
        code={`import androidx.compose.material3.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.shape.RoundedCornerShape

val HandbookType = Typography(
    titleLarge = TextStyle(fontWeight = FontWeight.Bold),
    bodyMedium = TextStyle(fontWeight = FontWeight.Normal)
)

val HandbookShapes = Shapes(
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(28.dp)
)`}
      />

      <QuizCard
        question="On which API level does dynamic color (dynamicColorScheme) become available?"
        options={[
          'API 21',
          'API 23',
          'API 31 (Android 12)',
          'API 33',
        ]}
        correctIndex={2}
        explanation="Dynamic color relies on the Wallpaper-based monet engine introduced in Android 12, API level 31. Below that, dynamicLightColorScheme/DynamicColors are unavailable and throw."
      />

      <QuizCard
        question="Where do M3 components obtain their colors and text styles?"
        options={[
          'From hardcoded constants in each composable',
          'From the active MaterialTheme ColorScheme and Typography via composition locals',
          'From the AndroidManifest',
          'From resource qualifiers only',
        ]}
        correctIndex={1}
        explanation="MaterialTheme exposes ColorScheme, Typography, and Shapes through composition-local providers which every M3 component reads at composition time."
      />

      <ExerciseCard
        title="Theme with dark mode and dynamic color"
        description="Create a HandbookTheme composable that supports a forced dark/light override, uses dynamic color when available (API 31+), and otherwise falls back to a purple seed ColorScheme. Add a Switch in a TopAppBar that toggles dark theme state and a Button that prints the current primary color value."
        difficulty="Intermediate"
        solution="Track darkTheme in rememberSaveable. Compute colors via the dynamic-or-fallback branch shown above. Provide MaterialTheme. In content, TopAppBar actions host a Switch bound to darkTheme; a Button reads MaterialTheme.colorScheme.primary and logs it. The override flows through the colors variable recomputed on each theme change."
      />

      <Link to="/" className="text-primary hover:text-primary-dark">← Back to Home</Link>
    </div>
  )
}
