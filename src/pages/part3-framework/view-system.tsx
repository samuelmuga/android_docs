import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function ViewSystemPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>The View System</h1>

      <h2>Definition</h2>
      <p>
        A <code>View</code> is the fundamental building block for user interface components in
        Android. It occupies a rectangular area on the screen and is responsible for drawing and
        event handling. <code>ViewGroup</code> is a special subclass of <code>View</code> that
        contains other views (and other view groups), forming a tree known as the view hierarchy.
        Every pixel the user sees in an app is ultimately produced by a <code>View</code> instance
        traversing its measure, layout, and draw phases.
      </p>

      <h2>Anatomy of the View Class</h2>
      <p>
        The <code>android.view.View</code> class stores its geometry as four integers:
        <code> mLeft</code>, <code>mTop</code>, <code>mRight</code>, and <code>mBottom</code>, measured
        relative to the parent. The rendered width is <code>mRight - mLeft</code> and the height is
        <code>mBottom - mTop</code>. A view also holds a reference to its parent (<code>mParent</code>,
        a <code>ViewParent</code>), a drawing cache, a set of transformation properties (translation,
        rotation, scale, alpha), and an internal state flag machine (<code>mPrivateFlags</code>) that
        tracks dirtiness, drawn state, and whether a layout pass is pending.
      </p>

      <Diagram
        title="The Measure-Layout-Draw Pipeline"
        chart={`flowchart TD
    A[ViewRootImpl.requestLayout] --> B[measure traversal top-down]
    B --> C[View.onMeasure: compute mMeasuredWidth/Height]
    C --> D[layout traversal top-down]
    D --> E[View.onLayout: assign mLeft/mTop/mRight/mBottom]
    E --> F[draw traversal top-down]
    F --> G[View.draw: render to Canvas via HWUI/OpenGL]
    G --> H[SurfaceFlinger composites to display]`}
      />

      <h2>The Measure Phase</h2>
      <p>
        Measurement is initiated at the root by <code>ViewRootImpl</code> and propagates down the
        tree. Each view receives a <code>MeasureSpec</code> from its parent, encoded as a packed
        <code>int</code> combining a <em>mode</em> and a <em>size</em>. The three modes are:
      </p>
      <ul>
        <li><strong>UNSPECIFIED</strong> &mdash; parent imposes no constraint; the child may be any size (used by <code>ScrollView</code>, <code>ListView</code>).</li>
        <li><strong>EXACTLY</strong> &mdash; parent has determined an exact size; the child must use it (e.g. <code>match_parent</code>, fixed <code>dp</code>).</li>
        <li><strong>AT_MOST</strong> &mdash; child may be up to the given size; used by <code>wrap_content</code>.</li>
      </ul>
      <p>
        A view must call <code>setMeasuredDimension(width, height)</code> exactly once inside
        <code>onMeasure()</code>. The framework asserts this; failing to call it throws
        <code>IllegalStateException</code>.
      </p>

      <CodeBlock
        title="Default onMeasure in View"
        language="java"
        code={`protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
    setMeasuredDimension(
        getDefaultSize(getSuggestedMinimumWidth(), widthMeasureSpec),
        getDefaultSize(getSuggestedMinimumHeight(), heightMeasureSpec));
}

public static int getDefaultSize(int size, int measureSpec) {
    int result = size;
    int specMode = MeasureSpec.getMode(measureSpec);
    int specSize = MeasureSpec.getSize(measureSpec);
    switch (specMode) {
        case MeasureSpec.UNSPECIFIED:
            result = size;
            break;
        case MeasureSpec.AT_MOST:
        case MeasureSpec.EXACTLY:
            result = specSize;
            break;
    }
    return result;
}`}
      />

      <h2>The Layout Phase</h2>
      <p>
        After measurement, <code>layout(int l, int t, int r, int b)</code> is invoked on each view
        by its parent, assigning the final position. <code>ViewGroup.layoutChildren()</code> (or the
        specific subclass's <code>onLayout</code>) computes child positions based on measured
        dimensions and layout parameters. <code>onLayout</code> in a leaf <code>View</code> is a no-op;
        it exists only to position children. Overriding <code>onLayout</code> in a custom
        <code>ViewGroup</code> is mandatory.
      </p>

      <CodeBlock
        title="Custom onLayout positioning children"
        language="kotlin"
        code={`class VerticalStackLayout @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : ViewGroup(context, attrs) {

    override fun onMeasure(widthSpec: Int, heightSpec: Int) {
        var totalHeight = 0
        var maxWidth = 0
        for (i in 0 until childCount) {
            val child = getChildAt(i)
            if (child.visibility == GONE) continue
            measureChild(child, widthSpec, heightSpec)
            totalHeight += child.measuredHeight
            maxWidth = max(maxWidth, child.measuredWidth)
        }
        setMeasuredDimension(
            resolveSize(maxWidth, widthSpec),
            resolveSize(totalHeight, heightSpec)
        )
    }

    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
        var y = t
        for (i in 0 until childCount) {
            val child = getChildAt(i)
            if (child.visibility == GONE) continue
            child.layout(l, y, l + child.measuredWidth, y + child.measuredHeight)
            y += child.measuredHeight
        }
    }
}`}
      />

      <h2>The Draw Phase</h2>
      <p>
        Drawing is performed by <code>View.draw(Canvas)</code>, which runs six internal steps:
        (1) draw background, (2) save canvas layers if needed, (3) draw content via
        <code>onDraw(Canvas)</code>, (4) draw children through <code>dispatchDraw</code>,
        (5) draw decorations (scrollbars, foreground), (6) restore layers. The <code>Canvas</code> is
        backed by the HWUI rendering pipeline (OpenGL ES or Vulkan) when hardware acceleration is
        enabled (default since API 14). The actual pixels are written to a <code>Surface</code>, which
        <code>SurfaceFlinger</code> composites on the display.
      </p>

      <Callout type="warning" title="view.invalidate() vs view.requestLayout()">
        <code>invalidate()</code> schedules a redraw only &mdash; it re-runs the draw phase but
        assumes geometry is unchanged. <code>requestLayout()</code> marks the view and its ancestors
        as dirty and triggers a full measure + layout + draw traversal. Calling
        <code>invalidate()</code> after changing a size-dependent property skips remeasuring and
        produces incorrect rendering.
      </Callout>

      <h2>Custom Views</h2>
      <p>
        A custom view extends <code>View</code> (for a leaf widget) or <code>ViewGroup</code> (for a
        container). The minimum contract is: a constructor that calls an
        <code>init</code> block to read attributes, an <code>onMeasure</code> that reports a meaningful
        size for <code>wrap_content</code>, an <code>onDraw</code> that paints to the canvas, and an
        <code>onTouchEvent</code> if it is interactive. Well-behaved views also honor
        <code>saveHierarchyState</code>/<code>restoreHierarchyState</code> and are PFLAG-aware for
        accessibility.
      </p>

      <CodeBlock
        title="A minimal custom View with attribute support"
        language="kotlin"
        code={`class CircleView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    var radiusRatio = 0.4f
        set(value) {
            field = value
            invalidate()
        }

    init {
        context.theme.obtainStyledAttributes(
            attrs, R.styleable.CircleView, defStyleAttr, 0
        ).apply {
            try {
                radiusRatio = getFloat(R.styleable.CircleView_radiusRatio, 0.4f)
                paint.color = getColor(R.styleable.CircleView_fillColor, Color.RED)
            } finally {
                recycle()
            }
        }
    }

    override fun onMeasure(widthSpec: Int, heightSpec: Int) {
        val size = resolveSize(min(
            MeasureSpec.getSize(widthSpec),
            MeasureSpec.getSize(heightSpec)
        ), widthSpec)
        setMeasuredDimension(size, size)
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = height / 2f
        canvas.drawCircle(cx, cy, min(width, height) * radiusRatio, paint)
    }
}`}
      />

      <h2>The View Hierarchy and Traversal Order</h2>
      <p>
        The view tree is anchored at the <code>DecorView</code>, owned by <code>ViewRootImpl</code>.
        Traversal is depth-first. During event dispatch, <code>dispatchTouchEvent</code> walks down to
        the deepest intersecting child; during draw, <code>draw</code> renders parents before
        children so children paint on top. A deep or overly complex hierarchy increases per-frame
        traversal cost &mdash; this is the rationale behind flattening layouts and using
        <code>ConstraintLayout</code>.
      </p>

      <Diagram
        title="View Hierarchy for a Typical Screen"
        chart={`graph TD
    DecorView[DecorView] --> FrameLayout[ContentFrameLayout]
    FrameLayout --> LinearLayout[LinearLayout]
    LinearLayout --> TextView[TextView title]
    LinearLayout --> Constraint[ConstraintLayout]
    Constraint --> Button[Button]
    Constraint --> ImageView[ImageView]
    Constraint --> EditText[EditText]
    LinearLayout --> RecyclerView[RecyclerView]
    RecyclerView --> Item1[Row 1]
    RecyclerView --> Item2[Row 2]
    RecyclerView --> Item3[Row 3]`}
      />

      <h2>Performance and Overdraw</h2>
      <p>
        Each <code>View</code> adds a node to the traversal; the system budgets roughly 60 frames per
        second (16.6&nbsp;ms per frame). <code>onMeasure</code>, <code>onLayout</code>, and
        <code>onDraw</code> must complete within the frame budget. Double drawing in the same pixel
        (overdraw) is visible through the GPU overdraw debug overlay. Backgrounds on stacked
        containers are the most common cause and should be removed where the parent already paints.
      </p>

      <CodeBlock
        title="Flattening a nested hierarchy"
        language="xml"
        code={`<!-- Before: nested LinearLayouts, 3 levels of measure cost -->
<LinearLayout android:orientation="vertical">
    <LinearLayout android:orientation="horizontal">
        <TextView android:layout_weight="1" />
        <Button />
    </LinearLayout>
</LinearLayout>

<!-- After: single ConstraintLayout, flat hierarchy -->
<androidx.constraintlayout.widget.ConstraintLayout>
    <TextView
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintEnd_toStartOf="@id/btn" />
    <Button
        android:id="@+id/btn"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintTop_toTopOf="parent" />
</androidx.constraintlayout.widget.ConstraintLayout>`}
      />

      <QuizCard
        question="What is the correct relationship between measure, layout, and draw phases?"
        options={[
          'Layout runs first, then measure, then draw',
          'Measure determines size, layout determines position, draw renders pixels',
          'Draw runs first to allocate the canvas, then measure, then layout',
          'Measure and layout are the same phase; only draw renders',
        ]}
        correctIndex={1}
        explanation="The traversal order is measure (compute mMeasuredWidth/Height from MeasureSpec), then layout (assign mLeft/mTop/mRight/mBottom), then draw (render via Canvas). Each phase depends on the output of the prior phase."
      />

      <QuizCard
        question="Why must a custom View override onMeasure if it supports wrap_content?"
        options={[
          'Because the default onMeasure always returns 0 for wrap_content',
          'Because the default getDefaultSize treats AT_MOST the same as EXACTLY, making wrap_content behave like match_parent',
          'Because onMeasure is abstract in the View class',
          'Because wrap_content is not a valid value and must be converted',
        ]}
        correctIndex={1}
        explanation="getDefaultSize maps both AT_MOST (wrap_content) and EXACTLY (match_parent/fixed) to specSize. A view that wants wrap_content must compute its own content-based size and call setMeasuredDimension with it, otherwise it fills the parent."
      />

      <ExerciseCard
        title="Implement a FlowLayout"
        description="Build a custom ViewGroup named FlowLayout that lays out its children left-to-right and wraps to a new line when the current line exceeds the available width. It must correctly implement onMeasure (accounting for wrap) and onLayout. Verify it with a RecyclerView-free static set of 12 views of varying widths."
        difficulty="Advanced"
        solution={`class FlowLayout @JvmOverloads constructor(
    context: Context, attrs: AttributeSet? = null
) : ViewGroup(context, attrs) {

    override fun onMeasure(widthSpec: Int, heightSpec: Int) {
        val width = MeasureSpec.getSize(widthSpec)
        var lineWidth = 0
        var lineHeight = 0
        var totalHeight = 0
        for (i in 0 until childCount) {
            val child = getChildAt(i)
            if (child.visibility == GONE) continue
            measureChild(child, widthSpec, heightSpec)
            val lp = child.layoutParams as MarginLayoutParams
            val cw = child.measuredWidth + lp.leftMargin + lp.rightMargin
            val ch = child.measuredHeight + lp.topMargin + lp.bottomMargin
            if (lineWidth + cw > width && lineWidth > 0) {
                totalHeight += lineHeight
                lineWidth = 0
                lineHeight = 0
            }
            lineWidth += cw
            lineHeight = max(lineHeight, ch)
        }
        totalHeight += lineHeight
        setMeasuredDimension(
            resolveSize(width, widthSpec),
            resolveSize(totalHeight, heightSpec)
        )
    }

    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
        var x = l
        var y = t
        var lineHeight = 0
        for (i in 0 until childCount) {
            val child = getChildAt(i)
            if (child.visibility == GONE) continue
            val lp = child.layoutParams as MarginLayoutParams
            val cw = child.measuredWidth + lp.leftMargin + lp.rightMargin
            if (x + cw > r && x > l) {
                x = l
                y += lineHeight
                lineHeight = 0
            }
            val cl = x + lp.leftMargin
            val ct = y + lp.topMargin
            child.layout(cl, ct, cl + child.measuredWidth, ct + child.measuredHeight)
            x += cw
            lineHeight = max(lineHeight, child.measuredHeight + lp.topMargin + lp.bottomMargin)
        }
    }

    override fun generateLayoutParams(attrs: AttributeSet?): LayoutParams =
        MarginLayoutParams(context, attrs)
}`}
      />

      <h2>Summary</h2>
      <p>
        The Android UI is a tree of <code>View</code> objects rendered through a strict three-phase
        pipeline: measure resolves size from <code>MeasureSpec</code> constraints, layout resolves
        position, and draw writes pixels to a hardware-accelerated <code>Canvas</code>. Custom views
        and view groups participate in that pipeline by overriding <code>onMeasure</code>,
        <code>onLayout</code>, and <code>onDraw</code>. Keeping the hierarchy flat and respecting
        <code>invalidate</code>/<code>requestLayout</code> semantics is the basis of a 60fps UI.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/styles" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Styles &amp; Themes
        </Link>
        <Link to="/part3/layouts" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Layouts →
        </Link>
      </div>
    </div>
  )
}
