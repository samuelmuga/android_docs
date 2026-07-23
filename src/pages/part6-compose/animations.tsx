import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AnimationsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Compose Animations</h1>

      <p>
        Jetpack Compose provides several APIs for animating UI changes, from simple
        property animations using <code>animate*AsState</code> to complex continuous
        animations with <code>updateTransition</code>. Animations in Compose are driven
        by state changes, making them declarative and interruptible.
      </p>

      <h2>Definition</h2>

      <p>
        Compose animations interpolate values between a starting and ending state over
        time. They are built on top of the compose runtime and support coroutines for
        timing, cancellation, and interruption. When the target value changes before the
        animation completes, Compose automatically starts a new animation from the current
        position.
      </p>

      <h2>animate*AsState APIs</h2>

      <p>
        <code>animate*AsState</code> functions animate a single value based on a target
        state. There are specialized versions for Float, Dp, Color, Size, and other types.
        They are the simplest way to animate property changes.
      </p>

      <CodeBlock
        title="animateFloatAsState"
        language="kotlin"
        code={`@Composable
fun AnimatedCard(expanded: Boolean) {
    val cardElevation by animateDpAsState(
        targetValue = if (expanded) 16.dp else 2.dp,
        animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy)
    )

    val cardAlpha by animateFloatAsState(
        targetValue = if (expanded) 1f else 0.5f,
        animationSpec = tween(durationMillis = 300)
    )

    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = cardElevation),
        modifier = Modifier.alpha(cardAlpha)
    ) {
        Text(if (expanded) "Expanded" else "Collapsed")
    }
}`}
      />

      <h2>updateTransition</h2>

      <p>
        <code>updateTransition</code> creates a transition that tracks a state and
        animates between multiple animated values simultaneously. It is useful when
        multiple properties need to animate on a state change and you want to coordinate
        them or reference child animations.
      </p>

      <CodeBlock
        title="updateTransition"
        language="kotlin"
        code={`@Composable
fun AnimationDemo() {
    var selected by remember { mutableStateOf(false) }
    val transition = updateTransition(targetState = selected, label = "selection")

    val cardSize by transition.animateDp(
        transitionSpec = { spring() },
        label = "size"
    ) { isSelected -&gt;
        if (isSelected) 120.dp else 80.dp
    }

    val cardAlpha by transition.animateFloat(
        transitionSpec = { tween(500) },
        label = "alpha"
    ) { isSelected -&gt;
        if (isSelected) 1f else 0.4f
    }

    Card(
        modifier = Modifier
            .size(cardSize)
            .alpha(cardAlpha)
            .clickable { selected = !selected }
    )
}`}
      />

      <h2>AnimatedVisibility</h2>

      <p>
        <code>AnimatedVisibility</code> animates the appearance and disappearance of its
        content. By default, it fades and expands/clips. You can customize the enter and
        exit transitions using <code>EnterTransition</code> and <code>ExitTransition</code>.
      </p>

      <CodeBlock
        title="AnimatedVisibility"
        language="kotlin"
        code={`@Composable
fun ExpandableCard(title: String, content: String) {
    var expanded by remember { mutableStateOf(false) }

    Column {
        Row(
            modifier = Modifier.clickable { expanded = !expanded },
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(title, style = MaterialTheme.typography.titleMedium)
            Icon(
                imageVector = if (expanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                contentDescription = null
            )
        }

        AnimatedVisibility(
            visible = expanded,
            enter = fadeIn() + expandVertically(),
            exit = fadeOut() + shrinkVertically()
        ) {
            Text(content, style = MaterialTheme.typography.bodyMedium)
        }
    }
}`}
      />

      <h2>Crossfade</h2>

      <p>
        <code>Crossfade</code> creates a crossfade animation between two composables
        when the target state changes. It uses <code>fadeIn</code> and <code>fadeOut</code>
        by default but supports custom animation specs.
      </p>

      <CodeBlock
        title="Crossfade"
        language="kotlin"
        code={`@Composable
fun ScreenWithLoading(isLoading: Boolean, content: @Composable () -&gt; Unit) {
    Crossfade(
        targetState = isLoading,
        animationSpec = tween(durationMillis = 500)
    ) { loading -&gt;
        if (loading) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
        } else {
            Box(modifier = Modifier.fillMaxSize()) {
                content()
            }
        }
    }
}`}
      />

      <Diagram
        title="Compose Animation APIs"
        chart={`flowchart LR
    A[Animated Value] --> B{API Level}
    
    B -->|Simple| C[animate*AsState]
    B -->|Multi-property| D[updateTransition]
    B -->|Visibility| E[AnimatedVisibility]
    B -->|Crossfade| F[Crossfade]
    B -->|Repeat| G[rememberInfiniteTransition]
    B -->|Custom| H[Animatable]
    
    C --> I[duration, spring, keyframes]
    D --> J[Child Animations]
    E --> K[Enter/Exit Transitions]
    F --> L[Two States]
    G --> M[Infinite Repeat]
    H --> N[Manual Control]`}
      />

      <h2>Infinite Transitions</h2>

      <p>
        <code>rememberInfiniteTransition</code> creates an animation that repeats
        indefinitely. Use it to drive animations such as pulsing indicators, loading
        spinners, or repeating background effects.
      </p>

      <CodeBlock
        title="Infinite Transition"
        language="kotlin"
        code={`@Composable
fun PulsingDot() {
    val infiniteTransition = rememberInfiniteTransition(label = "pulse")
    val alpha by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 0.3f,
        animationSpec = infiniteRepeatable(
            animation = tween(1000),
            repeatMode = RepeatMode.Reverse
        ),
        label = "alpha"
    )

    Box(
        modifier = Modifier
            .size(24.dp)
            .background(CircleShape, color = Color.Blue.copy(alpha = alpha))
    )
}

@Composable
fun LoadingIndicator() {
    val infiniteTransition = rememberInfiniteTransition(label = "rotate")
    val angle by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(1500, easing = LinearOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "rotation"
    )

    CircularProgressIndicator(
        modifier = Modifier.rotate(angle)
    )
}`}
      />

      <h2>Keyframes and Spring Physics</h2>

      <p>
        <code>keyframes</code> defines a timeline with specific values at specific times,
        enabling non-linear motion. <code>spring</code> applies physics-based motion with
        configurable stiffness and damping, ideal for natural-feeling interactions.
      </p>

      <CodeBlock
        title="Keyframes and Spring"
        language="kotlin"
        code={`val bounceSpec = keyframes {
    durationMillis = 500
    0f at 0
    200f at 100 using LinearOutSlowInEasing
    150f at 200 using FastOutLinearInEasing
    170f at 300
    100f at 400
    0f at 500
}

val springSpec = spring(
    dampingRatio = Spring.DampingRatioMediumBouncy,
    stiffness = Spring.StiffnessLow
)

// Usage in animateFloatAsState
val offsetY by animateFloatAsState(
    targetValue = if (expanded) 0f else 100f,
    animationSpec = spring(
        dampingRatio = Spring.DampingRatioNoBouncy,
        stiffness = Spring.StiffnessMedium
    )
)`}
      />

      <h2>Lerp and Custom Animations</h2>

      <p>
        <code>lerp</code> linearly interpolates between two values. It is useful for
        animating colors, sizes, or any custom type with a start and end value. For
        advanced control, use <code>Animatable</code> to drive animations manually.
      </p>

      <CodeBlock
        title="Custom Animation with Animatable"
        language="kotlin"
        code={`@Composable
fun SwipeToDismiss(
    item: DismissibleItem,
    onDismissed: () -&gt; Unit
) {
    val offsetX = remember { Animatable(0f) }

    LaunchedEffect(Unit) {
        if (item.shouldDismiss) {
            offsetX.animateTo(
                targetValue = size.width.toFloat(),
                animationSpec = tween(300)
            ) {
                onDismissed()
            }
        }
    }

    Box(
        modifier = Modifier.offset { IntOffset(offsetX.value.roundToInt(), 0) }
    ) {
        ItemContent(item)
    }
}`}
      />

      <Callout type="tip" title="Animation Interruption">
        Compose animations are interruptible. If the target value changes before the
        animation completes, Compose starts a new animation from the current position.
        This results in smooth, responsive interactions without manual cancellation logic.
      </Callout>

      <h2>Best Practices</h2>

      <ul>
        <li>Use <code>animate*AsState</code> for simple property transitions</li>
        <li>Use <code>updateTransition</code> when multiple properties animate together</li>
        <li>Keep animations short (200-400ms) for UI feedback</li>
        <li>Prefer <code>spring</code> for natural motion and <code>tween</code> for precise timing</li>
        <li>Never block the main thread during animations</li>
        <li>Use <code>AnimatedVisibility</code> instead of manual conditional rendering</li>
      </ul>

      <QuizCard
        question="How does Compose handle an interrupted animation?"
        options={[
          'Reverts to the start value',
          'Starts a new animation from the current position',
          'Cancels the animation instantly',
          'Blends the old and new animation paths'
        ]}
        correctIndex={1}
        explanation="Compose animations are interruptible and reversible. When the target value changes, Compose starts a new animation from the current animated value, producing smooth transitions without jumps."
      />

      <QuizCard
        question="Which API is used to coordinate multiple animations that share the same state?"
        options={['animateFloatAsState', 'updateTransition', 'AnimatedVisibility', 'rememberInfiniteTransition']}
        correctIndex={1}
        explanation="updateTransition tracks a single targetState and coordinates multiple child animations. It ensures all child animations start together and can be referenced by name."
      />

      <ExerciseCard
        title="Animated Login Button"
        description="Create a login button that transitions between 'Sign In', 'Loading', and 'Success' states with smooth crossfade and scaling animations. Include a circular progress indicator during loading and a checkmark on success."
        difficulty="Intermediate"
        solution={`@Composable
fun LoginButton(onClick: () -&gt; Unit) {
    var isLoading by remember { mutableStateOf(false) }
    var isSuccess by remember { mutableStateOf(false) }

    Button(
        onClick = {
            isLoading = true
            onClick()
        },
        modifier = Modifier.width(200.dp),
        enabled = !isLoading && !isSuccess
    ) {
        Crossfade(targetState = Triple(isLoading, isSuccess, false)) { (loading, success, _) -&gt;
            when {
                loading -&gt; Row {
                    CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Signing in...")
                }
                success -&gt; Row {
                    Icon(Icons.Default.Check, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Welcome!")
                }
                else -&gt; Text("Sign In")
            }
        }
    }
}`}
      />

      <h2>Summary</h2>

      <p>
        Compose animations declaratively describe UI motion in response to state. Start
        with <code>animate*AsState</code> for simple transitions, progress to
        <code>updateTransition</code> for coordinated multi-property animations, and use
        specialized components like <code>AnimatedVisibility</code> and
        <code>Crossfade</code> for common patterns.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part6/material3" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Material 3
        </Link>
        <Link to="/part6/performance" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Performance →
        </Link>
      </div>
    </div>
  )
}
