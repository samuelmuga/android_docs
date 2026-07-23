import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function AssetsPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>Assets</h1>

      <h2>Definition</h2>
      <p>
        Assets are raw, opaque files bundled in the APK under the <code>assets/</code> directory,
        accessed at runtime through <code>AssetManager</code>. Unlike resources, assets are
        <em>not</em> compiled, not assigned integer IDs in <code>R</code>, and are referenced by
        path string. They are the correct storage for files that must retain their exact byte
        content &mdash; databases, fonts, HTML, JSON, or pre-bundled media &mdash; and for files whose
        names or structure are determined at runtime.
      </p>

      <h2>AssetManager</h2>
      <p>
        <code>AssetManager</code> is the native-backed handle (implemented in
        <code>android_content_AssetManager.cpp</code> over <code>libandroidfw</code>) that reads from
        the APK's <code>resources.arsc</code> and the <code>assets/</code> tree. An application
        obtains it via <code>Context.getAssets()</code>. Each <code>AssetManager</code> instance is
        bound to a set of APKs (the app plus its splits and overlays). The framework opens files in
        read-only mode through an in-APK file offset table, so no extraction to disk is required for
        read access.
      </p>

      <Diagram
        title="Asset Access Path"
        chart={`lowchart TD
    A[APK file on disk] --> B[assets/ directory tree]
    B --> C[AssetManager.open path]
    C --> D[libandroidfw locates entry offset in APK]
    D --> E[InputStream over compressed region]
    E --> F[App reads bytes / passes FD to native lib]`}
      />

      <h2>Reading Assets</h2>
      <p>
        <code>open(String path)</code> returns an <code>InputStream</code> for a file relative to the
        assets root; <code>openFd(String)</code> returns an <code>AssetFileDescriptor</code>
        exposing a file descriptor, which is required by media players and native libraries that
        cannot consume a Java stream. <code>list(String)</code> enumerates a directory; it returns
        <code>null</code> for a file and an empty array for an empty directory.
      </p>

      <CodeBlock
        title="Reading a JSON asset"
        language="kotlin"
        code={`un loadConfig(context: Context): JsonObject {
    val json = context.assets.open("config/settings.json").bufferedReader().use {
        it.readText()
    }
    return JsonParser.parseString(json).asJsonObject
}

// For media players that need a file descriptor
fun playIntro(context: Context) {
    val fd = context.assets.openFd("media/intro.mp4")
    val player = MediaPlayer()
    player.setDataSource(fd.fileDescriptor, fd.startOffset, fd.length)
    player.prepare()
    player.start()
}`}
      />

      <h2>Asset Compression</h2>
      <p>
        During packaging, <code>aapt2</code> / the bundletool compresses assets by file extension.
        Files with compressible extensions (<code>.txt</code>, <code>.json</code>,
        <code>.html</code>) are deflate-compressed; files already compressed
        (<code>.png</code>, <code>.jpg</code>, <code>.mp3</code>, <code>.mp4</code>,
        <code>.webp</code>) are stored uncompressed because re-compressing yields no benefit and
        blocks <code>mmap</code>/FD access. Critically, assets that you open via
        <code>openFd</code> (media, native libraries) <strong>must</strong> be stored uncompressed,
        otherwise <code>AssetFileDescriptor</code> offset/size semantics are invalid. You can force
        storage mode with <code>aaptOptions</code> in Gradle.
      </p>

      <CodeBlock
        title="Controlling compression in build.gradle"
        language="kotlin"
        code={`ndroid {
    aaptOptions {
        // These extensions are stored uncompressed so openFd works
        noCompress("mp4", "webm", "ogg", "db")
        // Never treat these as assets to compress
        ignoreAssetsPattern = "!.svn:!.git:!.ds_store"
    }
}`}
      />

      <Callout type="warning" title="openFd requires uncompressed assets">
        <code>AssetManager.openFd()</code> returns a descriptor valid only for uncompressed,
        contiguous regions of the APK. If a file is deflate-compressed, <code>openFd</code> will
        still return an FD but <code>startOffset</code>/<code>length</code> will be meaningless and
        media playback or native mmapping will fail or corrupt data. Exclude such extensions via
        <code>noCompress</code>.
      </Callout>

      <h2>Asset Packing and APK Splits</h2>
      <p>
        For large asset bundles, the Play Store's Dynamic Delivery model uses
        <em>asset packs</em> (<code>asset-pack</code> modules) rather than the base
        <code>assets/</code> directory. Asset packs are delivered on-demand or install-time and are
        mounted as separate APKs, each with its own <code>assets/</code> root visible to the same
        <code>AssetManager</code>. Install-time packs are merged into the base; fast-follow and
        on-demand packs are fetched after install. This keeps the initial download small while keeping
        the path-string access model identical.
      </p>

      <Diagram
        title="Asset Pack Delivery"
        chart={`lowchart LR
    subgraph Base[Base Module]
      A1[assets/core]
    end
    subgraph Install[Install-time Pack]
      A2[assets/textures]
    end
    subgraph OnDemand[On-demand Pack]
      A3[assets/levels]
    end
    Base --> AM[AssetManager sees unified tree]
    Install --> AM
    OnDemand -->|fetched later| AM`}
      />

      <h2>WebP and Density in Assets</h2>
      <p>
        Unlike <code>res/drawable-*</code>, the <code>assets/</code> tree has no density qualifier
        matching. A file at <code>assets/img/hero.png</code> is the same bytes on every device. If
        you ship density-specific assets, you must implement the selection logic yourself (e.g. read
        <code>displayMetrics.densityDpi</code> and pick <code>assets/img/xhdpi/hero.png</code>) or
        rely on vector/scalable formats. This is the principal reason most imagery belongs in
        <code>res/drawable</code> rather than <code>assets</code>.
      </p>

      <CodeBlock
        title="Manual density selection from assets"
        language="kotlin"
        code={`un openDensityAware(context: Context, name: String): InputStream {
    val dpi = context.resources.displayMetrics.densityDpi
    val folder = when {
        dpi >= DisplayMetrics.DENSITY_XXHIGH -> "xxhdpi"
        dpi >= DisplayMetrics.DENSITY_XHIGH  -> "xhdpi"
        dpi >= DisplayMetrics.DENSITY_HIGH   -> "hdpi"
        else -> "mdpi"
    }
    val path = "img/\$folder/\$name"
    return try {
        context.assets.open(path)
    } catch (e: FileNotFoundException) {
        context.assets.open("img/mdpi/\$name")
    }
}`}
      />

      <h2>Assets vs Resources: Decision Criteria</h2>
      <ul>
        <li>Use <strong>resources</strong> when you need compilation, ID references, localization, or density qualification.</li>
        <li>Use <strong>assets</strong> when you need raw bytes, runtime-determined filenames, a directory tree, or FD access for media/native code.</li>
        <li><code>raw/</code> resources are a middle ground: compiled into <code>R.raw</code> but otherwise opaque and accessed via <code>openRawResource</code> + <code>openRawResourceFd</code>.</li>
      </ul>

      <CodeBlock
        title="raw resource vs asset access"
        language="kotlin"
        code={`/ raw resource (has R id, still uncompressed, FD-capable)
val fdRaw = resources.openRawResourceFd(R.raw.intro)
mediaPlayer.setDataSource(fdRaw.fileDescriptor, fdRaw.startOffset, fdRaw.length)

// asset (path-based, no R id)
val fdAsset = assets.openFd("media/intro.mp4")
mediaPlayer.setDataSource(fdAsset.fileDescriptor, fdAsset.startOffset, fdAsset.length)`}
      />

      <QuizCard
        question="Why can compressed assets not be opened with openFd() for media playback?"
        options={[
          'Compressed assets are encrypted',
          'openFd relies on a contiguous uncompressed byte range in the APK; deflate compression breaks the offset/length mapping',
          'AssetManager does not support compression at all',
          'The file descriptor is only available for resources, never assets',
        ]}
        correctIndex={1}
        explanation="AssetFileDescriptor exposes startOffset and length into the physical APK file. Deflate-compressed entries are not stored contiguously in their original form, so those offsets do not correspond to valid media data. Such files must be listed in noCompress."
      />

      <QuizCard
        question="What is the key difference between reading from assets/ and from res/raw?"
        options={[
          'raw resources are compressed, assets are not',
          'assets are accessed by path string with no R id and no density qualification, while raw resources get an R id and are managed by the resource table',
          'assets require an Activity context, raw does not',
          'There is no difference; they are the same mechanism',
        ]}
        correctIndex={1}
        explanation="assets/ files are referenced by relative path via AssetManager and are never given R ids or configuration qualifiers. res/raw files are compiled into the resource table, receive R.raw.* ids, and are accessed through Resources."
      />

      <ExerciseCard
        title="On-Demand Asset Pack"
        description="Configure a 'maps' asset pack as on-demand, place a 50MB GeoJSON file under its assets/ directory marked noCompress, and write code that requests the pack via Play Asset Delivery, waits for its availability, then streams the file through AssetManager. Handle the not-installed case gracefully."
        difficulty="Advanced"
        solution={`/ build.gradle (:maps asset pack module, assetPack { packName "maps"; deliveryMode "on-demand" })
// assets/maps/regions.geojson  (noCompress in base module aaptOptions)

val assetPackManager = AssetPackManagerFactory.getInstance(context)
assetPackManager.registerListener { state ->
    if (state.status() == AssetPackStatus.COMPLETED) loadRegions()
}
assetPackManager.fetch(listOf("maps"))

fun loadRegions() {
    context.assets.open("maps/regions.geojson").bufferedReader().use {
        parse(it.readText())
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        Assets provide path-based, uncompiled, byte-exact file storage accessed through
        <code>AssetManager</code>. Compression is extension-driven and must be disabled for any asset
        opened by file descriptor. For very large bundles, asset packs deliver the same access model
        on demand. Choose assets over resources precisely when you need raw bytes, runtime-chosen
        paths, or FD access that the qualified resource system does not offer.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part3/resources" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Resources
        </Link>
        <Link to="/part3/styles" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Styles &amp; Themes →
        </Link>
      </div>
    </div>
  )
}
