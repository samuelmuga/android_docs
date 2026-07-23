import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function LayoutsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Layouts</h1>

      <h2>Definition</h2>
      <p>
        A <code>ViewGroup</code> is a <code>View</code> that contains other views and defines a
        policy for positioning and sizing its children. Concrete layout subclasses translate that
        policy into coordinates during <code>onLayout</code>. The choice of layout determines the
        depth of the view hierarchy and therefore the cost of every measure/layout/draw traversal.
      </p>

      <h2>LayoutParams</h2>
      <p>
        Each child carries a <code>LayoutParams</code> object, instantiated by the parent via
        <code>generateLayoutParams</code>. These parameters are layout-specific (e.g.
        <code>LinearLayout.LayoutParams</code> adds <code>weight</code> and
        <code>gravity</code>; <code>RelativeLayout.LayoutParams</code> adds verb-relative rules). The
        child cannot choose its own <code>LayoutParams</code> type &mdash; the parent enforces it.
      </p>

      <Diagram
        title="ViewGroup Layout Contract"
        chart={`flowchart TD
    A[ViewGroup.addView child] --> B[generateLayoutParams assigns type]
    B --> C[onMeasure: each child measured with derived MeasureSpec]
    C --> D[onLayout: child.layout l,t,r,b using LayoutParams]
    D --> E[Child renders at assigned rect]
    C -->|sizes depend on weight/rules| F[Internal passes: measure + resolve + final]
    F --> D`}
      />

      <h2>LinearLayout</h2>
      <p>
        <code>LinearLayout</code> measures children sequentially along one axis
        (<code>HORIZONTAL</code> or <code>VERTICAL</code>). With <code>orientation=vertical</code>, the
        cross-axis size is constrained to the parent; the main axis is the sum of children unless
        <code>weight</code> redistributes free space. Weight resolution requires a first measurement
        pass at size 0 when any child has weight &gt; 0, then a second pass distributing remaining
        pixels proportionally. This double pass is why deep weighted linear layouts are expensive.
      </p>

      <CodeBlock
        title="LinearLayout with weight distribution"
        language="xml"
        code={`<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">

    <TextView
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:text="Top (1/3)" />

    <TextView
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="2"
        android:text="Bottom (2/3)" />
</LinearLayout>`}
      />

      <h2>RelativeLayout</h2>
      <p>
        <code>RelativeLayout</code> positions children relative to the parent and to each other via
        rules such as <code>layout_below</code>, <code>layout_alignParentEnd</code>, and
        <code>layout_toEndOf</code>. Because child positions can depend on siblings, it performs two
        measure passes: a horizontal pass and a vertical pass, sorting dependencies into topological
        order. Circular dependencies (A below B and B below A) throw a
        <code>RuntimeException</code>. Its multi-pass cost made it the canonical slow layout before
        <code>ConstraintLayout</code>.
      </p>

      <CodeBlock
        title="RelativeLayout rules"
        language="xml"
        code={`<RelativeLayout
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <TextView
        android:id="@+id/label"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_alignParentStart="true"
        android:layout_centerVertical="true"
        android:text="Name" />

    <EditText
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_toEndOf="@id/label"
        android:layout_alignTop="@id/label"
        android:layout_alignBottom="@id/label" />
</RelativeLayout>`}
      />

      <h2>ConstraintLayout</h2>
      <p>
        <code>ConstraintLayout</code> is a flat, single-pass layout engine (powered by the
        <code>ConstraintWidgetContainer</code> solver, a Cassowary-style linear constraint system).
        Every child declares constraints to anchors (other widgets, guidelines, barriers, or the
        parent). Because the solver resolves all positions in one pass with no nesting, it produces a
        hierarchy of depth 2 regardless of UI complexity, eliminating the nested-measure penalty of
        LinearLayout and RelativeLayout. Constraints are expressed with
        <code>app:layout_constraint*</code> attributes and percentage bias
        (<code>layout_constraintVertical_bias</code>).
      </p>

      <CodeBlock
        title="ConstraintLayout flat chain"
        language="xml"
        code={`<androidx.constraintlayout.widget.ConstraintLayout
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <Button
        android:id="@+id/submit"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toStartOf="@id/cancel"
        app:layout_constraintHorizontal_weight="2"
        android:text="Submit" />

    <Button
        android:id="@+id/cancel"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintStart_toEndOf="@id/submit"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintHorizontal_weight="1"
        android:text="Cancel" />

    <androidx.constraintlayout.widget.Guideline
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:id="@+id/guide"
        android:orientation="vertical"
        app:layout_constraintGuide_percent="0.5" />
</androidx.constraintlayout.widget.ConstraintLayout>`}
      />

      <h2>FrameLayout</h2>
      <p>
        <code>FrameLayout</code> is the simplest container: it measures each child against the parent
        spec and stacks them, applying optional <code>layout_gravity</code> to offset each within the
        frame. It does a single measure pass per child and ignores ordering for positioning (later
        children draw on top). It is the default container for the system
        <code>DecorView</code> content area and is ideal for single-child hosts such as
        <code>FragmentContainerView</code>.
      </p>

      <CodeBlock
        title="FrameLayout stacking with gravity"
        language="xml"
        code={`<FrameLayout
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <ImageView
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:scaleType="centerCrop"
        android:src="@drawable/background" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_gravity="bottom|center_horizontal"
        android:text="Overlay caption" />
</FrameLayout>`}
      />

      <Callout type="warning" title="match_parent inside ConstraintLayout">
        Using <code>android:layout_width="match_parent"</code> on a child of ConstraintLayout is
        almost always a mistake: the constraint system expects <code>0dp</code> (MATCH_CONSTRAINT) to
        mean "size from constraints." A literal match_parent escapes the solver and can produce
        unexpected positions. Use <code>0dp</code> with start/end constraints instead.
      </Callout>

      <Diagram
        title="Hierarchy Depth Comparison"
        chart={`graph TD
    subgraph Nested[LinearLayout nesting - depth 4]
      L1[LinearLayout] --> L2[LinearLayout]
      L2 --> L3[LinearLayout]
      L3 --> V1[View]
    end
    subgraph Flat[ConstraintLayout - depth 2]
      C[ConstraintLayout] --> C1[View]
      C --> C2[View]
      C --> C3[View]
    end`}
      />

      <h2>Choosing a Layout</h2>
      <ul>
        <li><strong>FrameLayout</strong> &mdash; single child or overlapping layers; lowest overhead.</li>
        <li><strong>LinearLayout</strong> &mdash; simple 1D sequences without deep weighting; avoid nesting.</li>
        <li><strong>RelativeLayout</strong> &mdash; legacy; replaced by ConstraintLayout in practice.</li>
        <li><strong>ConstraintLayout</strong> &mdash; complex, responsive, flat UIs; default for new screens.</li>
      </ul>

      <CodeBlock
        title="Converting nested weights to a ConstraintLayout chain"
        language="kotlin"
        code={`// Programmatic constraints are resolved by the Solver, not by re-measuring
val set = ConstraintSet()
set.clone(constraintLayout)
set.createHorizontalChain(
    ConstraintSet.PARENT_ID, ConstraintSet.LEFT,
    ConstraintSet.PARENT_ID, ConstraintSet.RIGHT,
    intArrayOf(viewA.id, viewB.id),
    floatArrayOf(0.7f, 0.3f),
    ConstraintSet.CHAIN_SPREAD
)
set.applyTo(constraintLayout)`}
      />

      <QuizCard
        question="Why does a LinearLayout with weighted children require more than one measure pass?"
        options={[
          'Because weights are computed on the GPU',
          'Because it must first measure children at zero size to find free space, then re-measure distributing that space by weight',
          'Because weights require a layout pass before measurement',
          'Because each weighted child measures its own parent',
        ]}
        correctIndex={1}
        explanation="LinearLayout first measures weighted children as if their size were 0 to determine the leftover space, then performs a second pass assigning that space proportionally to weight. This double pass is the source of its cost in deep hierarchies."
      />

      <QuizCard
        question="What makes ConstraintLayout faster than deeply nested LinearLayouts?"
        options={[
          'It caches child positions across frames',
          'It uses a single-pass constraint solver and keeps the hierarchy flat, avoiding nested measure passes',
          'It skips the draw phase for off-screen children',
          'It measures children in parallel threads',
        ]}
        correctIndex={1}
        explanation="ConstraintLayout resolves all positions in one solver pass and keeps depth at 2 regardless of complexity, whereas nested LinearLayouts multiply the number of measure/layout passes traversed per frame."
      />

      <ExerciseCard
        title="Migrate a Nested Layout"
        description="Take a three-level nested LinearLayout/RelativeLayout screen and rewrite it as a single ConstraintLayout. Measure and compare the number of measure calls per frame using the Layout Inspector's '3-dot' overdraw/measure counter, and confirm the resulting hierarchy depth is 2."
        difficulty="Intermediate"
        solution={`Steps:
1. Replace the root and all intermediate containers with a single
   androidx.constraintlayout.widget.ConstraintLayout.
2. Convert every android:layout_weight / linear dependency into
   app:layout_constraintHorizontal_weight chains or guidelines.
3. Convert every RelativeLayout rule (layout_below, layout_toEndOf)
   into constraint anchors between the referenced view ids.
4. Replace all nested match_parent widths with 0dp + start/end constraints.
5. Open Layout Inspector, select the root, and confirm the tree shows
   ConstraintLayout -> [children] with no intermediate ViewGroup nodes
   (depth = 2). Confirm per-frame measure counts drop because each child
   is now measured exactly once instead of once per nesting level.`}
      />

      <h2>Summary</h2>
      <p>
        Layouts are <code>ViewGroup</code> subclasses that encode a positioning policy executed in
        <code>onLayout</code>. LinearLayout, RelativeLayout, and FrameLayout each trade off pass
        count against expressiveness; ConstraintLayout subsumes the first two with a flat, single-pass
        solver. Prefer shallow hierarchies and <code>0dp</code> constraints to keep per-frame
        traversal within the 16.6&nbsp;ms budget.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/view-system" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: View System
        </Link>
        <Link to="/part3/resources" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Resources →
        </Link>
      </div>
    </div>
  )
}
