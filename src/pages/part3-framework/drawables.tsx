import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function DrawableResourcesPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Drawable Resources</h1>

      <h2>Definition</h2>
      <p>
        A <code>Drawable</code> (package <code>android.graphics.drawable</code>) is an abstraction
        for something that can be drawn onto a <code>Canvas</code> within a given bounding rectangle.
        Unlike a raw <code>Bitmap</code>, a Drawable is resolution- and size-aware: it receives its
        bounds via <code>setBounds(Rect)</code> and renders into whatever area it is given. Drawables
        are used as view backgrounds, as <code>ImageView</code> sources, and as state indicators
        (e.g. a button&rsquo;s pressed/disabled appearance). Every concrete type extends the abstract
        <code>Drawable</code> class and implements <code>draw(Canvas)</code>,
        <code>setAlpha</code>, <code>setColorFilter</code>, and <code>getIntrinsicWidth/Height</code>.
      </p>

      <h2>Drawable Types</h2>
      <ul>
        <li><strong>BitmapDrawable</strong> &mdash; wraps a <code>Bitmap</code>; honors
          <code>gravity</code> and nine-patch padding.</li>
        <li><strong>NinePatchDrawable</strong> &mdash; a <code>.9.png</code> with stretch and content
          regions encoded in a 1px border.</li>
        <li><strong>VectorDrawable</strong> &mdash; an XML description of paths, groups, and clips
          rendered at any size without rasterization artifacts.</li>
        <li><strong>ShapeDrawable / GradientDrawable</strong> &mdash; programmatic rectangles, ovals,
          lines, and rings with solid, gradient, or stroke fills.</li>
        <li><strong>StateListDrawable</strong> &mdash; selects a child drawable based on the view&rsquo;s
          state set (pressed, enabled, selected).</li>
        <li><strong>LayerDrawable</strong> &mdash; stacks multiple drawables with per-layer insets.</li>
        <li><strong>LevelListDrawable</strong> &mdash; selects a child by an integer level
          (<code>setLevel</code>), used by progress and battery indicators.</li>
        <li><strong>TransitionDrawable</strong> &mdash; cross-fades between two layers.</li>
        <li><strong>InsetDrawable / ClipDrawable / ScaleDrawable</strong> &mdash; wrappers that modify
          a child&rsquo;s bounds, clip, or scale.</li>
        <li><strong>AnimatedStateListDrawable / AnimatedVectorDrawable</strong> &mdash; state- and
          vector-based animation.</li>
      </ul>

      <Diagram
        title="Drawable Class Hierarchy"
        chart={`classDiagram
    class Drawable {
        +draw(Canvas)
        +setBounds(Rect)
        +setAlpha(int)
        +setColorFilter(ColorFilter)
    }
    Drawable <|-- BitmapDrawable
    Drawable <|-- VectorDrawable
    Drawable <|-- GradientDrawable
    Drawable <|-- StateListDrawable
    Drawable <|-- LayerDrawable
    Drawable <|-- TransitionDrawable
    Drawable <|-- InsetDrawable
    Drawable <|-- ClipDrawable
    StateListDrawable <|-- AnimatedStateListDrawable
    VectorDrawable <|-- AnimatedVectorDrawable`}
      />

      <h2>Vector Drawables</h2>
      <p>
        A <code>VectorDrawable</code> is defined in <code>res/drawable/</code> as
        <code>&lt;vector&gt;</code> with a <code>viewportWidth/Height</code> coordinate space and one
        or more <code>&lt;path&gt;</code> elements carrying SVG-like path data. At draw time the
        system scales the viewport to the drawable&rsquo;s bounds, so a single vector file replaces the
        <code>-mdpi/-hdpi/-xhdpi</code> PNG set. On API &lt; 21, the build system generates a
        PNG per density from <code>vectorDrawables.generatedDensities</code> (the legacy
        &ldquo;generate PNGs&rdquo; path); on API 21+ the vector is rendered directly via
        <code>VectorDrawableCompat</code> / the platform. <code>AnimatedVectorDrawable</code> binds
        <code>ObjectAnimator</code>s to path or group properties to morph or move parts.
      </p>

      <CodeBlock
        title="Vector drawable and animated vector"
        kotlin={`<!-- res/drawable/ic_check.xml -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp"
    android:viewportWidth="24" android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M9 16.2 L4.8 12 L3.4 13.4 L9 19 L21 7 L19.6 5.6 Z" />
</vector>

<!-- res/drawable/av_check.xml animates the path stroke -->
<animated-vector
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:drawable="@drawable/ic_check">
    <target android:name="stroke" android:animation="@animator/trim_path" />
</animated-vector>`}
        java={`<!-- res/drawable/ic_check.xml -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp"
    android:viewportWidth="24" android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M9 16.2 L4.8 12 L3.4 13.4 L9 19 L21 7 L19.6 5.6 Z" />
</vector>

// In Java, start an animated vector
Drawable d = imageView.getDrawable();
if (d instanceof Animatable) {
    ((Animatable) d).start();
}`}
      />

      <h2>State List Drawables and Selectors</h2>
      <p>
        A <code>StateListDrawable</code> (&lt;selector&gt;) maps ordered
        <code>&lt;item android:state_xxx&gt;</code> declarations to child drawables. The framework
        walks the items top-to-bottom and selects the first whose state mask is a subset of the
        view&rsquo;s current state set (<code>Drawable.setState(int[])</code>). Order matters: a
        generic item with no state must be last as a fallback. The same selector mechanism backs
        <code>color</code> selectors (<code>ColorStateList</code>) used for text and tint colors.
      </p>

      <CodeBlock
        title="Button background selector"
        kotlin={`<!-- res/drawable/bg_button.xml -->
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true">
        <shape android:shape="rectangle">
            <solid android:color="@color/brand_pressed" />
            <corners android:radius="8dp" />
        </shape>
    </item>
    <item android:state_enabled="false">
        <shape android:shape="rectangle">
            <solid android:color="@color/brand_disabled" />
            <corners android:radius="8dp" />
        </shape>
    </item>
    <item>
        <shape android:shape="rectangle">
            <solid android:color="@color/brand" />
            <corners android:radius="8dp" />
        </shape>
    </item>
</selector>`}
        java={`<!-- res/drawable/bg_button.xml -->
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true" android:drawable="@drawable/bg_pressed" />
    <item android:state_enabled="false" android:drawable="@drawable/bg_disabled" />
    <item android:drawable="@drawable/bg_normal" />
</selector>

// In Java, drive a LevelListDrawable
LevelListDrawable levels = (LevelListDrawable) imageView.getDrawable();
levels.setLevel(batteryPercent); // selects the matching <item android:maxLevel>`}
      />

      <Callout type="warning" title="Intrinsic size vs explicit bounds">
        A Drawable does not know its display size until <code>setBounds()</code> is called. An
        <code>ImageView</code> with <code>wrap_content</code> uses <code>getIntrinsicWidth/Height</code>
        (the vector viewport or bitmap pixel size); if you assign the drawable to a
        <code>TextView</code> compound drawable or a background, its bounds come from the host view,
        and an infinite intrinsic size (e.g. a ShapeDrawable with no size) must be constrained or it
        will not render.
      </Callout>

      <h2>StateListAnimator</h2>
      <p>
        A <code>StateListAnimator</code> (<code>res/animator/</code>, referenced via
        <code>android:stateListAnimator</code>) is the lift-on-press behavior of Material widgets.
        Unlike <code>StateListDrawable</code>, which swaps pixels, a StateListAnimator swaps
        <code>Animator</code>s keyed by view state. When the state set changes, the animator for the
        new state is started and the previous one is canceled. The canonical use is raising
        <code>elevation</code> and scaling on <code>state_pressed</code>. The framework applies it
        through <code>View.setStateListAnimator()</code> and triggers
        <code>onStateChanged</code> during <code>draw</code>.
      </p>

      <CodeBlock
        title="State list animator for elevation"
        kotlin={`<!-- res/animator/raise.xml -->
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true">
        <objectAnimator
            android:propertyName="elevation"
            android:valueTo="8dp"
            android:valueType="floatType"
            android:duration="100" />
    </item>
    <item>
        <objectAnimator
            android:propertyName="elevation"
            android:valueTo="2dp"
            android:valueType="floatType"
            android:duration="100" />
    </item>
</selector>

// Attach in XML: android:stateListAnimator="@animator/raise"
// Or in code:
view.stateListAnimator = AnimatorInflater.loadStateListAnimator(context, R.animator.raise)`}
        java={`<!-- res/animator/raise.xml -->
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true">
        <objectAnimator android:propertyName="elevation"
            android:valueTo="8dp" android:valueType="floatType" android:duration="100" />
    </item>
    <item>
        <objectAnimator android:propertyName="elevation"
            android:valueTo="2dp" android:valueType="floatType" android:duration="100" />
    </item>
</selector>

// Attach in Java
view.setStateListAnimator(
    AnimatorInflater.loadStateListAnimator(context, R.animator.raise));`}
      />

      <h2>Transitions and Cross-Fades</h2>
      <p>
        A <code>TransitionDrawable</code> holds exactly two layers and animates a cross-fade and/or
        move/scale between them when <code>startTransition(duration)</code> is called (and
        <code>reverseTransition</code> to go back). It is the low-level primitive behind
        <code>DrawableCompat</code> cross-fades and is useful for swapping a placeholder for a loaded
        image. For multi-drawable or scene transitions, the Transition framework
        (<code>TransitionManager</code>) operates on view hierarchies rather than drawables.
      </p>

      <CodeBlock
        title="Cross-fading two images"
        kotlin={`<!-- res/drawable/transition_logo.xml -->
<transition xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@drawable/logo_old" />
    <item android:drawable="@drawable/logo_new" />
</transition>

// In Kotlin
(imageView.background as? TransitionDrawable)?.let {
    it.startTransition(400)
}`}
        java={`<!-- res/drawable/transition_logo.xml -->
<transition xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@drawable/logo_old" />
    <item android:drawable="@drawable/logo_new" />
</transition>

// In Java
TransitionDrawable td = (TransitionDrawable) imageView.getBackground();
if (td != null) td.startTransition(400);`}
      />

      <h2>Shape Drawables</h2>
      <p>
        A <code>GradientDrawable</code> (the runtime class behind both <code>&lt;shape&gt;</code> and
        <code>&lt;gradient&gt;</code>) renders rectangles, ovals, lines, and rings. It supports solid
        fills, linear/radial/sweep gradients, stroke with dash, and per-corner radii. Because it is
        procedural, it never needs a density-specific asset and can be modified at runtime via
        <code>mutate()</code> + setter calls. Always call <code>mutate()</code> before changing a
        shared drawable, otherwise the constant state is altered for every view referencing the same
        resource.
      </p>

      <Diagram
        title="Drawable Constant State Sharing"
        chart={`flowchart TD
    R[(R.drawable.bg)] --> CS[GradientDrawable.ConstantState]
    CS --> D1[Drawable instance A]
    CS --> D2[Drawable instance B]
    D1 -->|mutate| CS2[new ConstantState for A]
    CS2 --> D1
    D2 -->|shares original| CS
    note[Without mutate, edits to A affect B]`}
      />

      <CodeBlock
        title="Programmatic shape with mutate"
        kotlin={`val bg = ContextCompat.getDrawable(context, R.drawable.bg_chip)!!.mutate()
if (bg is GradientDrawable) {
    bg.setColor(ContextCompat.getColor(context, R.color.selected))
    bg.setStroke(2, ContextCompat.getColor(context, R.color.stroke))
}
view.background = bg

// Inflating the same resource twice shares one ConstantState,
// so mutate() is required before per-instance edits.`}
        java={`GradientDrawable bg =
    (GradientDrawable) ContextCompat.getDrawable(context, R.drawable.bg_chip).mutate();
bg.setColor(ContextCompat.getColor(context, R.color.selected));
bg.setStroke(2, ContextCompat.getColor(context, R.color.stroke));
view.setBackground(bg);

// inflate twice, both share ConstantState; mutate() before editing`}
      />

      <QuizCard
        question="Why is mutate() required before changing a drawable obtained from a resource?"
        options={[
          'Because drawables are immutable by language design',
          'Because multiple views share one ConstantState; mutate() detaches an instance so edits do not leak to other views',
          'Because mutate() compresses the drawable',
          'Because without mutate() the drawable cannot be drawn',
        ]}
        correctIndex={1}
        explanation="Resources are cached and multiple views reference the same ConstantState. mutate() creates a private ConstantState for that instance, so setColor/setStroke only affect it and not every other view using the same resource."
      />

      <QuizCard
        question="What distinguishes a StateListAnimator from a StateListDrawable?"
        options={[
          'They are the same class with different names',
          'StateListDrawable swaps drawable pixels by state; StateListAnimator swaps property Animators by state',
          'StateListAnimator only works on API 33+',
          'StateListDrawable animates, StateListAnimator does not',
        ]}
        correctIndex={1}
        explanation="StateListDrawable selects a static drawable for a state set; StateListAnimator starts a property Animator (e.g. elevation) when the state changes, producing motion such as the Material lift-on-press effect."
      />

      <ExerciseCard
        title="Build an Animated Checkbox Icon"
        description="Create a VectorDrawable of an empty circle and a separate stroked path for a checkmark. Combine them into an AnimatedVectorDrawable that draws the check stroke (trimPathStart animation) when toggled to checked, and reverses when unchecked. Wire it to a custom view's checked state and confirm the animation runs on both transitions."
        difficulty="Advanced"
        solution={`<!-- res/drawable/av_checkbox.xml -->
<animated-vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:drawable="@drawable/ic_checkbox">
    <target android:name="check"
        android:animation="@animator/check_draw" />
</animated-vector>

<!-- res/animator/check_draw.xml -->
<objectAnimator xmlns:android="http://schemas.android.com/apk/res/android"
    android:propertyName="trimPathEnd"
    android:valueFrom="0" android:valueTo="1"
    android:valueType="floatType" android:duration="200" />

// Kotlin
fun setChecked(checked: Boolean) {
    (checkbox.drawable as? Animatable)?.start()
    // reverse by animating trimPathEnd 1 -> 0 when unchecked
}`}
      />

      <h2>Summary</h2>
      <p>
        Drawables are bounds-aware rendering units that back every background, icon, and state
        indicator in Android. Vectors eliminate density-specific PNGs by scaling a viewport at draw
        time; StateListDrawable and ColorStateList select pixels by the view&rsquo;s state set;
        StateListAnimator selects property Animators for the same states; TransitionDrawable and
        AnimatedVectorDrawable add motion. Constant-state sharing means you must call
        <code>mutate()</code> before editing a drawable that more than one view references.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/styles" className="text-primary hover:text-primary-dark text-sm font-medium">
          &larr; Previous: Styles &amp; Themes
        </Link>
        <Link to="/part3/animation" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Animation &rarr;
        </Link>
      </div>
    </div>
  )
}
