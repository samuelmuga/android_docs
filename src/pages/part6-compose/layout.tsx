import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function LayoutPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Compose Layout System</h1>

      <h2>Definition</h2>
      <p>
        The Compose layout system arranges UI elements by running a three-pass measurement algorithm
        on a tree of composables. Unlike the imperative Android View system, Compose measures from
        the root downward, asking each child for its preferred size, then assigns positions in a
        second pass. Layout is itself a composable, and standard containers such as
        <code> Column</code>, <code>Row</code>, and <code>Box</code> are built on top of it.
      </p>

      <h2>Measurement and Placement</h2>
      <p>
        Each layout node performs a <em>measurement pass</em> where it measures its children using
        incoming <code>Constraints</code> (min/max width and height), then a <em>placement pass</em>{' '}
        where it positions each measured child with an offset. A node must measure each child at most
        once per pass; measuring a child more than once requires <code>SubcomposeLayout</code> or a
        measurable wrapper, otherwise the runtime throws.
      </p>

      <Diagram
        title="Compose measure/place passes"
        chart={`flowchart TD
    A[Root Layout] -->|Constraints| B[Measure children]
    B --> C[Child 1]
    B --> D[Child 2]
    C -->|MeasuredPlaceable| E[Place with offset]
    D -->|MeasuredPlaceable| E
    E --> F[Positioned subtree]`}
      />

      <CodeBlock
        title="Custom layout with Layout"
        kotlin={`import androidx.compose.foundation.layout.Layout
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.Placeable
import androidx.compose.ui.layout.layout

@Composable
fun VerticalStack(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    Layout(content, modifier) { measurables, constraints ->
        val placeables = measurables.map { it.measure(constraints) }
        val height = placeables.sumOf { it.height }
        val width = placeables.maxOfOrNull { it.width } ?: 0
        layout(width, height) {
            var y = 0
            placeables.forEach {
                it.placeRelative(0, y)
                y += it.height
            }
        }
    }
}`}
        java={`// Compose is Kotlin-first; Java cannot author composables.
// UI is defined in Kotlin using the Compose compiler plugin.`}
      />

      <h2>Column, Row, and Box</h2>
      <p>
        <code>Column</code> places children vertically, <code>Row</code> horizontally, and
        <code>Box</code> stacks children on top of each other by default (later children paint above
        earlier ones). Alignment and arrangement are controlled by <code>verticalArrangement</code>,
        <code>horizontalAlignment</code> (Column), <code>horizontalArrangement</code>, and
        <code>verticalAlignment</code> (Row), and <code>contentAlignment</code> (Box).
      </p>

      <CodeBlock
        title="Column, Row, Box usage"
        language="kotlin"
        code={`import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier

@Composable
fun Profile() {
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Name")
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Age:")
            Text("36", modifier = Modifier.padding(start = 4.dp))
        }
        Box(contentAlignment = Alignment.Center) {
            Text("Overlay")
        }
    }
}`}
      />

      <h2>Modifier Ordering</h2>
      <p>
        Modifiers are applied left-to-right and each wraps the subsequent one. Because layout
        modifiers such as <code>padding</code>, <code>size</code>, and <code>offset</code> consume
        and re-emit constraints, their order changes the resulting geometry. For example,
        <code>clickable().padding(8.dp)</code> makes the clickable area exclude the padding, while
        <code>padding(8.dp).clickable()</code> includes it.
      </p>

      <Callout type="warning" title="Modifier order matters">
        <code>size(100.dp).padding(16.dp)</code> yields a 100.dp box with 16.dp inner padding,
        whereas <code>padding(16.dp).size(100.dp)</code> produces a 100.dp content area plus 16.dp
        margin around it. The two are not equivalent.
      </Callout>

      <h2>ConstraintLayout in Compose</h2>
      <p>
        <code>ConstraintLayout</code> composes children relative to each other and to guidance lines,
        barriers, and chains using a declarative <code>ConstraintSet</code>. It is advantageous when
        many elements depend on sibling positions, avoiding deep nested Rows/Columns. Each referenced
        child is given a <code>createRef()</code> and constraints are linked via
        <code>linkTo</code> or the <code>Modifier.constrainAs</code> DSL.
      </p>

      <Diagram
        title="ConstraintLayout references"
        chart={`flowchart LR
    G["guideline 0.5"] --> A[Button A]
    G --> B[Button B]
    A -->|end linked to| B
    B -->|start linked to| A
    B -->|top linked to| A`}
      />

      <CodeBlock
        title="ConstraintLayout with constrainAs"
        language="kotlin"
        code={`import androidx.compose.foundation.layout.*
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.constraintlayout.compose.*

@Composable
fun LoginForm() {
    ConstraintLayout(Modifier.fillMaxWidth()) {
        val (title, email, pass) = createRefs()
        Text("Login", Modifier.constrainAs(title) {
            top.linkTo(parent.top, 16.dp)
            centerHorizontallyTo(parent)
        })
        TextField("",
            Modifier.constrainAs(email) {
                top.linkTo(title.bottom, 8.dp)
                centerHorizontallyTo(parent)
                width = Dimension.fillToConstraints
            }
        )
        TextField("",
            Modifier.constrainAs(pass) {
                top.linkTo(email.bottom, 8.dp)
                centerHorizontallyTo(parent)
            }
        )
    }
}`}
      />

      <h2>Intrinsic Measurements</h2>
      <p>
        <code>Row</code> cannot know a child's intrinsic width before measuring, which causes issues
        when one child must match another's size. <code>Intrinsics.minWidth</code> and
        <code>maxWidth</code> (and height variants) let a parent query a child's preferred size
        before committing measurement, enabling two-pass sizing such as equal-width buttons.
      </p>

      <CodeBlock
        title="Intrinsic sizing"
        language="kotlin"
        code={`Row(Modifier.height(IntrinsicSize.Min)) {
    Text("Short", Modifier.width(IntrinsicSize.Max))
    Divider(Modifier.fillMaxHeight().width(1.dp))
    Text("Much longer text here", Modifier.width(IntrinsicSize.Max))
}`}
      />

      <QuizCard
        question="Why must a layout node measure each child at most once per pass?"
        options={[
          'It is a style convention with no runtime effect',
          'Re-measuring throws a runtime error; use SubcomposeLayout for multiple measures',
          'It improves drawing performance only',
          'Compose prohibits child measurement entirely',
        ]}
        correctIndex={1}
        explanation="The Compose measure policy requires single measurement per child per pass. Multiple measurements need SubcomposeLayout or a measurable that defers, otherwise an IllegalStateException is thrown."
      />

      <QuizCard
        question="What is the effect of modifier order in `padding(8.dp).size(50.dp)` versus `size(50.dp).padding(8.dp)`?"
        options={[
          'They are identical',
          'The first adds outer margin then fixes content size; the second fixes size then adds inner padding',
          'Both add inner padding only',
          'Both add outer margin only',
        ]}
        correctIndex={1}
        explanation="Modifiers apply left-to-right, wrapping each other. Order changes whether padding is inside or outside the sized region, altering the final geometry and click areas."
      />

      <ExerciseCard
        title="Staggered vertical layout"
        description="Implement a custom Layout named StaggeredColumn that places children vertically but offsets every even-indexed child by 24.dp to the right. Respect incoming width constraints and sum child heights plus spacing. Write a preview composable placing five Boxes of varying sizes."
        difficulty="Intermediate"
        solution="In Layout, measure all measurables with constraints, compute total height = sum(heights)+spacing*(n-1) and width = max widths + 24. In placement, iterate children: place child i at x = if (i % 2 == 0) 0 else 24, y = running offset; advance y by height+spacing. Use LayoutScopeMarker-free placement via placeRelative."
      />

      <Link to="/" className="text-primary hover:text-primary-dark">← Back to Home</Link>
    </div>
  )
}
