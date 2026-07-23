import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AnimationSystemPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Animation System</h1>

      <h2>Definition</h2>
      <p>
        Android provides three largely independent animation subsystems. The <strong>property
        animation</strong> system (API 11+, <code>android.animation</code>) animates object
        properties over time by invoking setters on the target. The legacy <strong>view
        animation</strong> system (<code>android.view.animation</code>) applies transformation
        matrices to a view&rsquo;s drawing without altering its actual layout or hit-testing
        geometry. The <strong>transition framework</strong> (API 19+, extended in 21) animates
        between two view hierarchies or scenes, including shared-element transitions between
        Activities and Fragments. They differ in what is animated (real property vs. cosmetic matrix)
        and in their driving clock (<code>Choreographer</code> vs. <code>ValueAnimator</code>&rsquo;s
        internal handler).
      </p>

      <Diagram
        title="Three Animation Subsystems"
        chart={`lowchart TD
    A[Animation request] --> B{What is animated?}
    B -->|object property| C[Property Animator\nValueAnimator / ObjectAnimator]
    B -->|cosmetic matrix| D[View Animation\nTranslate/Scale/Rotate/AlphaAnimation]
    B -->|scene / hierarchy| E[Transition Framework\nTransitionManager / Scene]
    C --> F[Choreographer frame callbacks]
    D --> F
    E --> F`}
      />

      <h2>Property Animation</h2>
      <p>
        <code>ValueAnimator</code> computes a timed interpolation between a start and end value and
        emits updates through an <code>AnimatorUpdateListener</code>; it does not touch any object by
        itself. <code>ObjectAnimator</code> extends it by resolving a property name to a getter/setter
        pair on the target (convention <code>getX()</code>/<code>setX()</code>) and applying each
        frame&rsquo;s value automatically. <code>PropertyValuesHolder</code> and
        <code>AnimatorSet</code> let multiple properties or child animators run together or in
        sequence. The time source is <code>Choreographer</code>, which fires once per display refresh
        (16.6&nbsp;ms at 60Hz), so animation updates are inherently frame-aligned.
      </p>

      <CodeBlock
        title="ObjectAnimator and AnimatorSet"
        kotlin={`/ Animate translationX and alpha together
ObjectAnimator.ofFloat(view, "translationX", 0f, 240f).apply {
    duration = 300
    interpolator = AccelerateDecelerateInterpolator()
    start()
}

// Compose multiple properties with AnimatorSet
val move = ObjectAnimator.ofFloat(view, "translationY", 0f, -80f)
val fade = ObjectAnimator.ofFloat(view, "alpha", 1f, 0f)
AnimatorSet().apply {
    playTogether(move, fade)
    duration = 250
    start()
}

// Low-level ValueAnimator driving a custom value
ValueAnimator.ofFloat(0f, 1f).apply {
    addUpdateListener { v ->
        val t = v.animatedValue as Float
        progressView.progress = (t * 100).toInt()
    }
    duration = 1000
    start()
}`}
        java={`/ Animate translationX and alpha together
ObjectAnimator translate = ObjectAnimator.ofFloat(view, "translationX", 0f, 240f);
translate.setDuration(300);
translate.setInterpolator(new AccelerateDecelerateInterpolator());
translate.start();

// Compose multiple properties with AnimatorSet
ObjectAnimator move = ObjectAnimator.ofFloat(view, "translationY", 0f, -80f);
ObjectAnimator fade = ObjectAnimator.ofFloat(view, "alpha", 1f, 0f);
AnimatorSet set = new AnimatorSet();
set.playTogether(move, fade);
set.setDuration(250);
set.start();

// Low-level ValueAnimator driving a custom value
ValueAnimator v = ValueAnimator.ofFloat(0f, 1f);
v.addUpdateListener(anim -> {
    float t = (float) anim.getAnimatedValue();
    progressView.setProgress((int) (t * 100));
});
v.setDuration(1000);
v.start();`}
      />

      <h2>Interpolators and Evaluation</h2>
      <p>
        An <code>Interpolator</code> maps the normalized elapsed time [0,1] to a transformed
        progress value, shaping the feel of the motion (ease-in, overshoot, bounce). The
        <code>TypeEvaluator</code> (or the built-in <code>FloatEvaluator</code>,
        <code>ArgbEvaluator</code>) converts that progress into the concrete property value. For
        color, <code>ArgbEvaluator</code> interpolates each ARGB channel independently. The split
        between time-interpolation (interpolator) and value-evaluation (evaluator) is why the same
        physical effect can be applied to position, color, or rotation uniformly.
      </p>

      <h2>View Animation (Legacy)</h2>
      <p>
        <code>TranslateAnimation</code>, <code>ScaleAnimation</code>,
        <code>RotateAnimation</code>, and <code>AlphaAnimation</code> subclass
        <code>Animation</code> and produce an <code>android.graphics.Matrix</code> applied during the
        view&rsquo;s <code>draw</code> pass. Critically, the view&rsquo;s <code>mLeft/mTop/mRight/mBottom</code>
        and its touch hit-rect are unchanged, so a view moved with
        <code>TranslateAnimation</code> still receives clicks at its original location. This is the
        principal limitation that made property animation the recommended approach since API 11.
        View animations are still used for simple, non-interactive effects and for
        <code>&lt;set&gt;</code> XML tween definitions.
      </p>

      <CodeBlock
        title="Tween XML vs programmatic view animation"
        kotlin={`!-- res/anim/slide_in.xml -->
<set xmlns:android="http://schemas.android.com/apk/res/android">
    <translate android:fromXDelta="-100%" android:toXDelta="0"
        android:duration="300" />
    <alpha android:fromAlpha="0" android:toAlpha="1" android:duration="300" />
</set>

// Kotlin
view.startAnimation(AnimationUtils.loadAnimation(context, R.anim.slide_in))

// Note: after the animation ends, the matrix is cleared unless
// fillAfter="true"; the view's layout bounds are never changed.
val a = TranslateAnimation(0f, 200f, 0f, 0f)
a.fillAfter = true
a.duration = 300
view.startAnimation(a)`}
        java={`!-- res/anim/slide_in.xml -->
<set xmlns:android="http://schemas.android.com/apk/res/android">
    <translate android:fromXDelta="-100%" android:toXDelta="0"
        android:duration="300" />
    <alpha android:fromAlpha="0" android:toAlpha="1" android:duration="300" />
</set>

// Java
view.startAnimation(AnimationUtils.loadAnimation(context, R.anim.slide_in));

// fillAfter keeps the matrix applied after the animation ends,
// but the hit-rect remains at the original layout position.
TranslateAnimation a = new TranslateAnimation(0f, 200f, 0f, 0f);
a.setFillAfter(true);
a.setDuration(300);
view.startAnimation(a);`}
      />

      <Callout type="warning" title="View animation does not move hit-testing">
        A <code>TranslateAnimation</code> only warps the pixels on screen. The view&rsquo;s measured
        rectangle and therefore its touch target stay where the layout placed them. If you need the
        view to be clickable at its visual position, use <code>ViewPropertyAnimator</code> or
        <code>ObjectAnimator</code> on <code>translationX/Y</code> instead, which update the
        rendered and hit-tested transform consistently.
      </Callout>

      <h2>Transition Framework</h2>
      <p>
        The transition framework animates changes between two <em>scenes</em>. A <code>Scene</code>
        captures a view hierarchy state; <code>TransitionManager.go(scene, transition)</code> diffs
        the outgoing and incoming scenes and produces <code>Animator</code>s for views that are added,
        removed, resized, or repositioned. Built-in transitions include <code>ChangeBounds</code>
        (interpolates layout position/size), <code>Fade</code>, <code>Slide</code>,
        <code>Explode</code>, and <code>AutoTransition</code> (fade + change bounds + resize). For
        Activity/Fragment transitions, <code>Window.setEnterTransition</code> /
        <code>setSharedElementEnterTransition</code> hook into the same machinery, driven by the
        WindowManager when the new window is added.
      </p>

      <Diagram
        title="Scene Transition Diffing"
        chart={`lowchart TD
    A[Scene A captured] --> B[Scene B loaded]
    B --> C[TransitionManager.beginDelayedTransition or go]
    C --> D[Diff: added / removed / changed views]
    D --> E[ChangeBounds -> animate layout rect]
    D --> F[Fade -> animate alpha for add/remove]
    E --> G[Choreographer drives frames]
    F --> G`}
      />

      <CodeBlock
        title="AutoTransition between layout scenes"
        kotlin={`al root = findViewById<ViewGroup>(R.id.container)

// Begin a transition, then mutate the layout; the framework animates it
TransitionManager.beginDelayedTransition(root, AutoTransition())
// Example: hide one view and expand another
findViewById<View>(R.id.card).visibility = View.GONE
findViewById<View>(R.id.detail).visibility = View.VISIBLE

// Fragment shared-element setup
enterSharedElementCallback = object : SharedElementCallback() {
    override fun onMapSharedElements(names: MutableList<String>,
        sharedElements: MutableMap<String, View>) {
        sharedElements[names[0]] = binding.heroImage
    }
}`}
        java={`iewGroup root = findViewById(R.id.container);

// Begin a transition, then mutate the layout; the framework animates it
TransitionManager.beginDelayedTransition(root, new AutoTransition());
findViewById(R.id.card).setVisibility(View.GONE);
findViewById(R.id.detail).setVisibility(View.VISIBLE);

// Fragment shared-element setup
setEnterSharedElementCallback(new SharedElementCallback() {
    @Override
    public void onMapSharedElements(List<String> names,
        Map<String, View> sharedElements) {
        sharedElements.put(names.get(0), binding.heroImage);
    }
});`}
      />

      <h2>Shared Element Transitions</h2>
      <p>
        A shared-element transition animates a view that exists in both the outgoing and incoming
        scenes (typically an image or title) by matching it through a shared transition name
        (<code>android:transitionName</code> / <code>View.setTransitionName</code>). The
        <code>Window</code> collects the shared elements from both activities, computes a
        <code>ChangeImageTransform</code> / <code>ChangeBounds</code> <code>Animator</code> mapping
        the source rect to the destination rect, and runs it on the overlay layer above both windows.
        For Fragments, <code>FragmentTransaction.addSharedElement(view, name)</code> registers the
        pair; the <code>FragmentManager</code> defers the transaction until both fragments have been
        measured so the rects are known.
      </p>

      <CodeBlock
        title="Shared element between Activities"
        kotlin={`/ Source Activity
val options = ActivityOptions.makeSceneTransitionAnimation(
    this,
    Pair(binding.heroImage, "hero")
)
startActivity(intent, options.toBundle())

// Both layouts must declare the same transitionName
// source: android:transitionName="hero"
// destination: android:transitionName="hero"

// Destination Activity
override fun onCreate(savedInstanceState: Bundle?) {
    window.sharedElementEnterTransition = ChangeImageTransform().apply {
        duration = 300
    }
    super.onCreate(savedInstanceState)
}`}
        java={`/ Source Activity
ActivityOptions options = ActivityOptions.makeSceneTransitionAnimation(
    this,
    new Pair<>(binding.heroImage, "hero"));
startActivity(intent, options.toBundle());

// Both layouts must declare the same transitionName ("hero")

// Destination Activity
@Override
protected void onCreate(Bundle savedInstanceState) {
    getWindow().setSharedElementEnterTransition(
        new ChangeImageTransform().setDuration(300));
    super.onCreate(savedInstanceState);
}`}
      />

      <h2>ViewPropertyAnimator</h2>
      <p>
        <code>ViewPropertyAnimator</code> is a fluent, allocation-light wrapper returned by
        <code>View.animate()</code> that batches multiple property animations (x, y, alpha, scale,
        rotation) into a single internally-managed <code>ValueAnimator</code>. It is the recommended
        API for one-off view motions because it reuses a single animator per view rather than
        allocating an <code>ObjectAnimator</code> per property.
      </p>

      <CodeBlock
        title="ViewPropertyAnimator fluent API"
        kotlin={`iew.animate()
    .translationY(-120f)
    .alpha(0f)
    .setDuration(250)
    .setInterpolator(FastOutLinearInInterpolator())
    .withEndAction { view.visibility = View.GONE }
    .start()`}
        java={`iew.animate()
    .translationY(-120f)
    .alpha(0f)
    .setDuration(250)
    .setInterpolator(new FastOutLinearInInterpolator())
    .withEndAction(() -> view.setVisibility(View.GONE))
    .start();`}
      />

      <QuizCard
        question="What is the key behavioral difference between View animation (TranslateAnimation) and property animation (ObjectAnimator on translationX)?"
        options={[
          'They are identical; only the API differs',
          'View animation only changes the drawn matrix and leaves the hit-test rect at the original layout position; property animation updates the transform consistently so the view is clickable at its new position',
          'Property animation cannot move a view off screen',
          'View animation is faster because it runs on a background thread',
        ]}
        correctIndex={1}
        explanation="TranslateAnimation applies a cosmetic Matrix during draw, so the view's mLeft/mTop and touch target stay put. ObjectAnimator on translationX updates the rendered transform used for both drawing and hit-testing."
      />

      <QuizCard
        question="How does a shared-element transition match a view across two Activities?"
        options={[
          'By comparing view IDs',
          'By matching the android:transitionName / setTransitionName string on both the outgoing and incoming views',
          'By comparing the view class',
          'By comparing bitmap pixels',
        ]}
        correctIndex={1}
        explanation="The framework collects views with the same transitionName from both windows and animates a single rect from the source bounds to the destination bounds on the overlay layer."
      />

      <ExerciseCard
        title="Implement a Detail Shared-Element Transition"
        description="Build a master list (RecyclerView) and a detail Fragment. Give the list item's thumbnail a transitionName unique per item. On click, open the detail Fragment with addSharedElement(thumbnail, name) and a ChangeImageTransform enter transition. Confirm the image appears to fly from the list position into the detail header."
        difficulty="Advanced"
        solution={`/ Adapter: set a unique transitionName per item
fun bind(item: Item, pos: Int) {
    binding.thumb.transitionName = "thumb_\$pos"
    binding.thumb.setOnClickListener {
        val detail = DetailFragment().apply {
            arguments = Bundle().apply { putInt("pos", pos) }
        }
        parentFragmentManager.beginTransaction()
            .addSharedElement(binding.thumb, "thumb_\$pos")
            .replace(R.id.detail_host, detail)
            .addToBackStack(null)
            .commit()
    }
}

// DetailFragment onCreate: request the same transition
sharedElementEnterTransition = ChangeImageTransform().apply { duration = 300 }
// Its header ImageView must use transitionName "thumb_\$pos"
binding.headerImage.transitionName = "thumb_\$pos"`}
      />

      <h2>Summary</h2>
      <p>
        Android animation splits into property animation (real object properties via
        <code>ValueAnimator</code>/<code>ObjectAnimator</code>, frame-aligned to
        <code>Choreographer</code>), legacy view animation (cosmetic matrices that do not move
        hit-testing), and the transition framework (scene diffing and shared-element rect morphing).
        <code>Interpolator</code>s shape time, <code>TypeEvaluator</code>s shape values.
        <code>ViewPropertyAnimator</code> is the lightweight fluent API for single-view motion.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/drawables" className="text-primary hover:text-primary-dark text-sm font-medium">
          &larr; Previous: Drawables
        </Link>
        <Link to="/part3/input" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Input &rarr;
        </Link>
      </div>
    </div>
  )
}
