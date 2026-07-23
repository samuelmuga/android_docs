import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard } from '../../components/ui/exercise-card'
import { Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function StorageManagerPage() {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>StorageManager</h1>

      <h2>Definition</h2>
      <p>
        StorageManager is the system service that provides access to information about mounted
        storage volumes, including internal shared storage, adoptable external SD cards, and
        emulated storage paths. It is retrieved with
        <code>context.getSystemService(Context.STORAGE_SERVICE)</code>.
      </p>

      <h2>Purpose</h2>
      <p>
        Apps use StorageManager to inspect the file-system tree, determine which volumes are
        removable, and decide whether to read from or write to internal versus external storage.
        Starting with Android 10, scoped storage limits raw filesystem access, making
        StorageManager and Storage Access Framework essential for cross-volume compatibility.
      </p>

      <Diagram
        title="Storage Volume Topology"
        chart={`lowchart TD
    SM[StorageManager] --> SV[StorageVolume List]
    SV --> PS[Primary Storage]
    SV --> ES[External Storage]
    
    PS --> EMU[Emulated Path /data/media]
    ES --> ADOP[Adoptable Storage]
    ES --> PORT[Portable Storage]
    
    ADOP --> INT[Internal Partition]
    PORT --> EXT[SD Card / USB]
    
    EMU --> APP_SPEC[App-specific dirs]
    EMU --> PUB_SPEC[Public dirs Pictures Music]
    
    style SM fill:#8b5cf6
    style PS fill:#06b6d4
    style ES fill:#f59e0b`}
      />

      <h2>getStorageVolumes</h2>
      <p>
        <code>getStorageVolumes()</code> returns a list of <code>StorageVolume</code> objects.
        On most phones, the first element is the primary shared storage. Adoptable storage
        appears as an internal volume, while portable storage is reported as removable.
      </p>

      <CodeBlock
        title="Enumerating Storage Volumes"
        language="kotlin"
        code={`al sm = getSystemService(Context.STORAGE_SERVICE) as StorageManager
val volumes = sm.storageVolumes

for (volume in volumes) {
    val isPrimary = volume.isPrimary
    val isRemovable = volume.isRemovable
    val state = volume.state
    val path = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        volume?.directory?.absolutePath
    } else null

    Log.d("Storage", "primary=\$isPrimary removable=\$isRemovable state=\$state path=\$path")
}`}
      />

      <h2>Emulated vs Physical Storage</h2>
      <p>
        On devices without adoptable storage, external storage is emulated under
        <code>/data/media/</code>. The system maps <code>Environment.getExternalStorageDirectory()</code>
        to the emulated path. On devices with adoptable storage, the volume may become part of
        the internal partition and no longer report as removable.
      </p>

      <CodeBlock
        title="Primary Storage Path Resolution"
        language="kotlin"
        code={`al primary = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
    val sm = getSystemService(Context.STORAGE_SERVICE) as StorageManager
    sm.primaryStorageVolume
} else {
    null
}

val paths = mutableListOf<String>()
if (primary?.directory != null) {
    paths.add(primary.directory.absolutePath)
}

// App-specific directory on primary storage
val imageDir = getExternalFilesDir(Environment.DIRECTORY_PICTURES)
val absolutePath = imageDir?.absolutePath`}
      />

      <h2>Accessing App-Specific Directories</h2>
      <p>
        Use <code>getExternalFilesDirs()</code> to return an array of paths, one per mounted
        volume. Each path points to an app-specific directory that the app can write without
        requesting scoped-storage exemptions. The returned array always includes the primary
        storage at index 0.
      </p>

      <CodeBlock
        title="App-Specific Paths on Every Volume"
        language="kotlin"
        code={`al externalDirs = getExternalFilesDirs(null)
for (dir in externalDirs) {
    val absolute = dir?.absolutePath ?: "unavailable"
    val volume = storageVolumes.firstOrNull { it.directory?.absolutePath == dir?.parentFile?.absolutePath }
    val label = volume?.getDescription(context) ?: "Unknown"
    Log.d("Storage", "\$label => \$absolute")
}`}
      />

      <h2>Storage Access Framework (SAF)</h2>
      <p>
        When an app needs access to files it did not create, the Storage Access Framework
        provides system pickers (Storage Access Framework) without requesting broad external
        storage permissions. Use <code>Intent.ACTION_OPEN_DOCUMENT</code> to let the user pick
        a file, then persist access via <code>takePersistableUriPermission</code>.
      </p>

      <CodeBlock
        title="Opening a Document via SAF"
        language="kotlin"
        code={`al intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
    addCategory(Intent.CATEGORY_OPENABLE)
    type = "application/pdf"
}

startActivityForResult(intent, REQUEST_CODE_OPEN) {
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == REQUEST_CODE_OPEN && resultCode == Activity.RESULT_OK) {
            val uri = data?.data
            contentResolver.takePersistableUriPermission(
                uri!!,
                Intent.FLAG_GRANT_READ_URI_PERMISSION
            )
        }
    }
}`}
      />

      <Callout type="warning" title="Scoped Storage">
        On Android 10 and above, apps cannot freely list files in external storage directories
        they do not own. Use app-specific directories via <code>getExternalFilesDir()</code> or
        the Storage Access Framework. <code>getStorageVolumes()</code> returns metadata, not
        broad filesystem access.
      </Callout>

      <QuizCard
        question="Which method returns all mounted storage volumes?"
        options={['getExternalFilesDirs', 'getStorageVolumes', 'getExternalStorageDirectory', 'getAll storage']}
        correctIndex={1}
        explanation="StorageManager.getStorageVolumes returns a list of StorageVolume objects describing each mounted volume, including primary, adoptable, and portable storage."
      />

      <QuizCard
        question="Emulated external storage is primarily used on devices that do NOT have what feature?"
        options={['SD Cards', 'Adoptable Storage', 'USB OTG', 'eMMC']}
        correctIndex={1}
        explanation="Adoptable storage allows the system to treat removable media as internal storage. Without it, external storage is emulated under /data/media for compatibility."
      />

      <ExerciseCard
        title="Storage Volume Reporter"
        description="Write a BroadcastReceiver that listens for ACTION_MEDIA_MOUNTED and prints all currently mounted volumes with their path, removability, and state."
        difficulty="Intermediate"
        solution={`lass MountedStorageReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_MEDIA_MOUNTED) {
            val sm = context.getSystemService(Context.STORAGE_SERVICE) as StorageManager
            sm.storageVolumes.forEach { volume ->
                Log.d("Storage", "path=\${volume.directory} removable=\${volume.isRemovable} state=\${volume.state}")
            }
        }
    }
}`}
      />

      <h2>Summary</h2>
      <p>
        StorageManager and StorageVolume give your app the metadata needed to make informed
        storage choices. Combine them with scoped storage best practices, and always verify
        the current mount state before reading or writing.
      </p>

      <div className="flex items-center justify-between mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
        <Link to="/part4/shortcut-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          ← Previous: Shortcut Manager
        </Link>
        <Link to="/part4/subscription-manager" className="text-primary hover:text-primary-dark text-sm font-medium">
          Next: Subscription Manager →
        </Link>
      </div>
    </div>
  )
}
